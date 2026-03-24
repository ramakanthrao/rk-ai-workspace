/**
 * AgentLogClient - Utility for agents to send logs to the central log server
 * 
 * Usage in agent:
 *   import AgentLogClient from './agent-log-client.mjs';
 *   const logClient = new AgentLogClient('agent-name', 'http://localhost:3005');
 *   logClient.info('Agent started');
 *   logClient.error('Something went wrong', new Error('details'));
 */

import axios from 'axios';

class AgentLogClient {
    constructor(agentName, registryUrl = 'http://localhost:3000') {
        this.agentName = agentName;
        this.registryUrl = registryUrl;
        this.logServerUrl = null;
        this.logBuffer = [];
        this.bufferSize = 50; // Batch send after 50 logs
        this.isHealthy = true;
        this.discoveryAttempts = 0;
        this.maxDiscoveryAttempts = 5;

        // Initialize async discovery
        this.initialize();

        // Setup periodic health check
        this.healthCheckInterval = setInterval(() => this.checkHealth(), 30000);

        // Setup periodic flush (every 30 seconds)
        this.flushInterval = setInterval(() => this.flush(), 30000);

        // Graceful shutdown
        process.on('exit', () => this.shutdown());
        process.on('SIGINT', () => this.shutdown());
        process.on('SIGTERM', () => this.shutdown());
    }

    /**
     * Initialize by discovering log server from registry
     */
    async initialize() {
        try {
            console.log(`[AgentLogClient] Attempting to discover LOG-SERVER from registry...`);
            
            // Try to discover LOG-SERVER from registry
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
            
            // Retry discovery after delay
            if (this.discoveryAttempts < this.maxDiscoveryAttempts) {
                setTimeout(() => this.initialize(), 5000);
            } else {
                // Fall back to default URL
                this.logServerUrl = 'http://localhost:3005';
                console.warn(`[AgentLogClient] ⚠️  Using fallback log server: ${this.logServerUrl}`);
            }
        }
    }

    /**
     * Check if log server is healthy
     */
    async checkHealth() {
        if (!this.logServerUrl) return;
        
        try {
            await axios.get(`${this.logServerUrl}/api/health`, { timeout: 5000 });
            this.isHealthy = true;
        } catch (error) {
            this.isHealthy = false;
            console.warn(`[AgentLogClient] ⚠️  Log server health check failed: ${error.message}`);
        }
    }

    /**
     * Send a log entry to the server
     * @param {string} message - Log message
     * @param {string} level - Log level (INFO, WARN, ERROR, DEBUG)
     */
    async log(message, level = 'INFO') {
        if (!message) return;

        const logEntry = {
            message: String(message),
            level: level.toUpperCase(),
            timestamp: new Date().toISOString()
        };

        // Add to buffer
        this.logBuffer.push(logEntry);

        // Also console log for local debugging
        const timestamp = new Date().toLocaleTimeString();
        const levelColor = {
            'INFO': '\x1b[36m',      // Cyan
            'WARN': '\x1b[33m',      // Yellow
            'ERROR': '\x1b[31m',     // Red
            'DEBUG': '\x1b[90m'      // Gray
        }[level] || '\x1b[0m';

        console.log(`${levelColor}[${timestamp}] [${level}]${'\x1b[0m'} ${message}`);

        // Flush if buffer is full
        if (this.logBuffer.length >= this.bufferSize) {
            await this.flush();
        }
    }

    /**
     * Log info level message
     */
    info(message) {
        return this.log(message, 'INFO');
    }

    /**
     * Log warning level message
     */
    warn(message) {
        return this.log(message, 'WARN');
    }

    /**
     * Log error level message
     */
    error(message, error = null) {
        const fullMessage = error ? `${message}: ${error.message}` : message;
        return this.log(fullMessage, 'ERROR');
    }

    /**
     * Log debug level message
     */
    debug(message) {
        return this.log(message, 'DEBUG');
    }

    /**
     * Flush buffered logs to server
     */
    async flush() {
        if (this.logBuffer.length === 0 || !this.isHealthy || !this.logServerUrl) {
            return;
        }

        try {
            const logsToSend = [...this.logBuffer];
            this.logBuffer = [];

            console.log(`[AgentLogClient] 📤 Sending ${logsToSend.length} log(s) to ${this.logServerUrl}`);

            if (logsToSend.length === 1) {
                // Single log - use single endpoint
                await axios.post(
                    `${this.logServerUrl}/api/logs/${this.agentName}`,
                    logsToSend[0],
                    { timeout: 5000 }
                );
            } else {
                // Multiple logs - use batch endpoint
                await axios.post(
                    `${this.logServerUrl}/api/logs/${this.agentName}/batch`,
                    { logs: logsToSend },
                    { timeout: 5000 }
                );
            }
        } catch (error) {
            // Restore buffer on failure (keep recent logs)
            this.logBuffer = this.logBuffer.slice(-100);
            console.error(`[AgentLogClient] ❌ Failed to send logs: ${error.message}`);
            this.isHealthy = false;
        }
    }

    /**
     * Update agent status on the log server
     */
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

    /**
     * Graceful shutdown
     */
    async shutdown() {
        clearInterval(this.healthCheckInterval);
        clearInterval(this.flushInterval);
        await this.flush();
        await this.updateStatus('Stopped');
    }
}

export default AgentLogClient;
