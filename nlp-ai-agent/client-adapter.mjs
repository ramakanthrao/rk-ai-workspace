import express from 'express';
import axios from 'axios';
import net from 'net'; 
import os from 'os';

// ============================================================================
// AGENT LOG CLIENT - Embedded logging utility
// ============================================================================

class AgentLogClient {
    constructor(agentName, registryUrl = 'http://localhost:3000') {
        this.agentName = agentName;
        this.registryUrl = registryUrl;
        this.logServerUrl = null;
        this.logBuffer = [];
        this.bufferSize = 50;
        this.isHealthy = true;
        this.discoveryAttempts = 0;
        this.maxDiscoveryAttempts = 5;

        this.initialize();
        this.healthCheckInterval = setInterval(() => this.checkHealth(), 30000);
        this.flushInterval = setInterval(() => this.flush(), 30000);

        process.on('exit', () => this.shutdown());
        process.on('SIGINT', () => this.shutdown());
        process.on('SIGTERM', () => this.shutdown());
    }

    async initialize() {
        try {
            console.log(`[AgentLogClient] Attempting to discover LOG-SERVER from registry...`);
            const response = await axios.get(
                `${this.registryUrl}/discover/one?type=LOG-SERVER`,
                { timeout: 5000 }
            );

            if (response.data && response.data.host && response.data.port) {
                this.logServerUrl = `http://${response.data.host}:${response.data.port}`;
                console.log(`[AgentLogClient] ✅ Discovered LOG-SERVER at ${this.logServerUrl}`);
            }
        } catch (error) {
            this.discoveryAttempts++;
            console.warn(`[AgentLogClient] ⚠️  Discovery attempt ${this.discoveryAttempts}/${this.maxDiscoveryAttempts} failed: ${error.message}`);
            
            if (this.discoveryAttempts < this.maxDiscoveryAttempts) {
                setTimeout(() => this.initialize(), 5000);
            } else {
                this.logServerUrl = 'http://localhost:3005';
                console.warn(`[AgentLogClient] ⚠️  Using fallback log server: ${this.logServerUrl}`);
            }
        }
    }

    async checkHealth() {
        if (!this.logServerUrl) return;
        try {
            await axios.get(`${this.logServerUrl}/health`, { timeout: 5000 });
            this.isHealthy = true;
        } catch (error) {
            this.isHealthy = false;
            console.warn(`[AgentLogClient] ⚠️  Log server health check failed: ${error.message}`);
        }
    }

    async log(message, level = 'INFO') {
        if (!message) return;

        const logEntry = {
            message: String(message),
            level: level.toUpperCase(),
            timestamp: new Date().toISOString()
        };

        this.logBuffer.push(logEntry);

        const timestamp = new Date().toLocaleTimeString();
        const levelColor = {
            'INFO': '\x1b[36m',
            'WARN': '\x1b[33m',
            'ERROR': '\x1b[31m',
            'DEBUG': '\x1b[90m'
        }[level] || '\x1b[0m';

        console.log(`${levelColor}[${timestamp}] [${level}]\x1b[0m ${message}`);

        if (this.logBuffer.length >= this.bufferSize) {
            await this.flush();
        }
    }

    info(message) { return this.log(message, 'INFO'); }
    warn(message) { return this.log(message, 'WARN'); }
    error(message, error = null) {
        const fullMessage = error ? `${message}: ${error.message}` : message;
        return this.log(fullMessage, 'ERROR');
    }
    debug(message) { return this.log(message, 'DEBUG'); }

    async flush() {
        if (this.logBuffer.length === 0 || !this.isHealthy || !this.logServerUrl) {
            return;
        }

        try {
            const logsToSend = [...this.logBuffer];
            this.logBuffer = [];

            console.log(`[AgentLogClient] 📤 Sending ${logsToSend.length} log(s) to ${this.logServerUrl}`);

            if (logsToSend.length === 1) {
                await axios.post(
                    `${this.logServerUrl}/api/logs/${this.agentName}`,
                    logsToSend[0],
                    { timeout: 5000 }
                );
            } else {
                await axios.post(
                    `${this.logServerUrl}/api/logs/${this.agentName}/batch`,
                    { logs: logsToSend },
                    { timeout: 5000 }
                );
            }
        } catch (error) {
            this.logBuffer = this.logBuffer.slice(-100);
            console.error(`[AgentLogClient] ❌ Failed to send logs: ${error.message}`);
            this.isHealthy = false;
        }
    }

    async updateStatus(status) {
        if (!this.logServerUrl) return;
        try {
            await axios.put(
                `${this.logServerUrl}/api/logs/${this.agentName}/status`,
                { status },
                { timeout: 5000 }
            );
        } catch (error) {
            console.warn(`[AgentLogClient] ⚠️  Failed to update status: ${error.message}`);
        }
    }

    async shutdown() {
        clearInterval(this.healthCheckInterval);
        clearInterval(this.flushInterval);
        await this.flush();
        await this.updateStatus('Stopped');
    }
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

function isPortAvailable(port) {
    return new Promise((resolve, reject) => {
        const tester = net.createServer()
            .once('error', (err) => {
                if (err.code === 'EADDRINUSE') {
                    resolve(false);
                } else {
                    reject(err);
                }
            })
            .once('listening', () => {
                tester.once('close', () => resolve(true)).close();
            })
            .listen(port);
    });
}

function getLocalIpAddress() {
    const interfaces = os.networkInterfaces();
    for (const name of Object.keys(interfaces)) {
        for (const iface of interfaces[name]) {
            if (iface.family === 'IPv4' && !iface.internal) {
                return iface.address;
            }
        }
    }
    return '127.0.0.1'; 
}

// ============================================================================
// AI AGENT CLIENT - Combined adapter and service host
// ============================================================================
class AIAgentClient {
    constructor(config) {
        this.agentType = config.agentType.toUpperCase();
        // Use a base port suggestion, default to 4000
        this.basePort = config.servicePort || 4000; 
        this.registryUrl = config.registryUrl;
        this.capabilities = config.capabilities || [];
        // Use our new function instead of the vulnerable 'ip.address()'
        this.host = getLocalIpAddress(); 
        
        this.servicePort = null; // This will hold the actual assigned port

        this.agentId = null;
        this.heartbeatInterval = null;
        this.currentLoad = 0; 

        // Initialize log client with registry URL for discovery
        this.logClient = new AgentLogClient(config.agentType, this.registryUrl);

        this.app = express(); 
        this.server = null;
        
        this.setupBaseEndpoints();
        this.setupTerminationHandlers();
    }

    /**
     * Set up the essential health endpoint required by the registry system.
     */
    setupBaseEndpoints() {
        this.app.get('/health', (req, res) => {
            const protocol = req.protocol || 'http';
            const host = req.get('host') || `${this.host}:${this.servicePort}`;
            res.status(200).json({ 
                status: 'READY', 
                agentId: this.agentId,
                agentType: this.agentType,
                load: this.currentLoad,
                uiUrl: `http://${this.host}:${this.servicePort}/ui`
            });
        });

        // UI Dashboard endpoint
        this.app.get('/ui', (req, res) => {
            res.send(this.generateUIDashboard());
        });
    }

    /**
     * Generate HTML for the agent UI dashboard
     */
    generateUIDashboard() {
        return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${this.agentType} Agent Dashboard</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.0/font/bootstrap-icons.css">
    <style>
        body { background-color: #1a1a1a; color: #e0e0e0; }
        .navbar { background-color: #2d2d2d; border-bottom: 2px solid #444; }
        .card { background-color: #2d2d2d; border-color: #444; color: #e0e0e0; }
        .badge { margin-right: 0.5rem; }
        .code-block { background-color: #1a1a1a; border: 1px solid #444; padding: 1rem; border-radius: 0.25rem; overflow-x: auto; }
        .endpoint { background-color: #2d2d2d; border-left: 4px solid #007bff; padding: 1rem; margin-bottom: 1rem; }
        .endpoint.post { border-left-color: #28a745; }
        .endpoint.get { border-left-color: #0066cc; }
        .metric-card { background-color: #3d3d3d; padding: 1rem; border-radius: 0.5rem; text-align: center; }
        .metric-value { font-size: 2rem; font-weight: bold; color: #4CAF50; }
    </style>
</head>
<body>
    <nav class="navbar navbar-dark">
        <div class="container-fluid">
            <span class="navbar-brand mb-0 h1"><i class="bi bi-robot"></i> ${this.agentType} Agent Dashboard</span>
        </div>
    </nav>

    <div class="container-fluid p-4">
        <!-- Metrics Section -->
        <div class="row mb-4">
            <div class="col-md-3">
                <div class="metric-card">
                    <div class="metric-value">${this.currentLoad}</div>
                    <div>Current Load</div>
                </div>
            </div>
            <div class="col-md-3">
                <div class="metric-card">
                    <div class="metric-value">${this.agentId || 'N/A'}</div>
                    <div>Agent ID</div>
                </div>
            </div>
            <div class="col-md-3">
                <div class="metric-card">
                    <div class="metric-value">READY</div>
                    <div>Status</div>
                </div>
            </div>
            <div class="col-md-3">
                <div class="metric-card">
                    <div class="metric-value">${this.servicePort}</div>
                    <div>Service Port</div>
                </div>
            </div>
        </div>

        <!-- Agent Information -->
        <div class="row mb-4">
            <div class="col-md-6">
                <div class="card">
                    <div class="card-header">
                        <h5 class="card-title mb-0">Agent Information</h5>
                    </div>
                    <div class="card-body">
                        <p><strong>Type:</strong> ${this.agentType}</p>
                        <p><strong>Host:</strong> ${this.host}</p>
                        <p><strong>Port:</strong> ${this.servicePort}</p>
                        <p><strong>Agent ID:</strong> ${this.agentId || 'Not registered'}</p>
                    </div>
                </div>
            </div>
            <div class="col-md-6">
                <div class="card">
                    <div class="card-header">
                        <h5 class="card-title mb-0">Capabilities</h5>
                    </div>
                    <div class="card-body">
                        ${this.capabilities.length > 0 ? 
                            this.capabilities.map(cap => `<span class="badge bg-info text-dark">${cap}</span>`).join('') :
                            '<span class="text-muted">No capabilities defined</span>'
                        }
                    </div>
                </div>
            </div>
        </div>

        <!-- API Endpoints Documentation -->
        <div class="card">
            <div class="card-header">
                <h5 class="card-title mb-0">API Endpoints</h5>
            </div>
            <div class="card-body">
                <div class="endpoint get">
                    <strong class="text-info">GET</strong> /health
                    <p class="mb-2">Health check endpoint that returns agent status and metrics.</p>
                    <div class="code-block">
                        <strong>Response:</strong>
                        <pre><code>{
  "status": "READY",
  "agentId": "${this.agentId}",
  "agentType": "${this.agentType}",
  "load": ${this.currentLoad},
  "uiUrl": "http://${this.host}:${this.servicePort}/ui"
}</code></pre>
                    </div>
                </div>
                <div class="endpoint get">
                    <strong class="text-info">GET</strong> /ui
                    <p class="mb-2">Returns this dashboard.</p>
                </div>
            </div>
        </div>
    </div>

    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
</body>
</html>
        `;
    }

    /**
     * Finds the next available port starting from the base port.
     */
    async findAvailablePort() {
        let currentPort = this.basePort;
        const MAX_PORT_SEARCH = 100; // Stop searching after 100 tries to prevent infinite loops

        for (let i = 0; i < MAX_PORT_SEARCH; i++) {
            if (await isPortAvailable(currentPort)) {
                return currentPort;
            }
            this.logClient.debug(`Port ${currentPort} in use, trying next...`);
            currentPort++;
        }
        throw new Error(`Could not find an available port starting from ${this.basePort} within ${MAX_PORT_SEARCH} attempts.`);
    }


    /**
     * Start the Express server and register with the AI Agent registry.
     * This method now dynamically finds an available port using built-in modules.
     */
    async startAgentService() {
        try {
            this.servicePort = await this.findAvailablePort();

            this.server = this.app.listen(this.servicePort, async () => {
                this.logClient.info(`${this.agentType} Agent running on dynamically assigned port ${this.servicePort}`);
                await this.register();
            });

            this.server.on('error', (err) => {
                console.error(`Fatal error starting server on port ${this.servicePort}:`, err.message);
                this.logClient.error(`Fatal error starting server`, err);
                process.exit(1);
            });

        } catch (error) {
            console.error(error.message);
            this.logClient.error(`Error starting agent service`, error);
            process.exit(1);
        }
    }

    /**
     * Register the agent instance with the registry server, including capabilities.
     */
    async register() {
        this.logClient.info(`Registering ${this.agentType} at ${this.host}:${this.servicePort}...`);
        try {
            const response = await axios.post(`${this.registryUrl}/register`, {
                agentType: this.agentType,
                host: this.host,
                port: this.servicePort, // Use the dynamically assigned port
                capabilities: this.capabilities
            });
            this.agentId = response.data.agentId;
            this.logClient.info(`Registered with Agent ID: ${this.agentId}`);
            await this.logClient.updateStatus('Active');
            this.startHeartbeats();
        } catch (error) {
            console.error('Agent registration failed:', error.message);
            this.logClient.error('Agent registration failed', error);
        }
    }

    /**
     * Start the periodic heartbeat process to maintain registration status and load info.
     */
    startHeartbeats() {
        // Send heartbeat every 10 seconds, including current load
        this.heartbeatInterval = setInterval(async () => {
            try {
                await axios.post(`${this.registryUrl}/heartbeat`, {
                    agentId: this.agentId,
                    currentLoad: this.currentLoad,
                    status: this.currentLoad > 0 ? 'BUSY' : 'READY' // Simple status logic
                });
                ////console.log(`Heartbeat sent for ${this.agentId}. Load: ${this.currentLoad}`);
            } catch (error) {
                console.error(`Heartbeat failed: ${error.message}.`);
            }
        }, 10000); 
    }

    /**
     * Deregister the agent instance and shut down the server gracefully.
     */
    async deregister() {
        if (!this.agentId) return;
        this.logClient.info(`Deregistering ${this.agentId}...`);
        clearInterval(this.heartbeatInterval);
        try {
            await axios.post(`${this.registryUrl}/deregister`, {
                agentId: this.agentId
            });
            this.logClient.info('Deregistration complete. Shutting down server.');
            this.server.close(); 
        } catch (error) {
            console.error('Deregistration failed:', error.message);
        }
    }

    /**
     * Handle graceful termination signals (e.g., Ctrl+C).
     */
    setupTerminationHandlers() {
        process.on('SIGINT', async () => {
            await this.deregister();
            process.exit();
        });
    }

    /**
     * Interface for the agent to discover other agents by type or capability.
     */
    async discoverAgents(criteria = {}) {
        try {
            const params = new URLSearchParams(criteria).toString();
            // Assuming server uses /discover/all or /discover endpoints
            const response = await axios.get(`${this.registryUrl}/discover/all?${params}`);
            return response.data;
        } catch (error) {
            console.error(`Discovery failed for criteria ${JSON.stringify(criteria)}:`, error.message);
            return [];
        }
    }

    /**
     * Method to manually update the agent's current load
     */
    updateLoad(load) {
        this.currentLoad = load;
    }

    /**
     * Provide access to the internal Express application instance so users can 
     * define their own agent-specific endpoints (e.g., /process-text).
     */
    get expressApp() {
        return this.app;
    }
}

// Export the class using ES Modules syntax
export default AIAgentClient;
