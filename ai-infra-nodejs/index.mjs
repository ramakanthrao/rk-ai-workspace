// AI Infrastructure Server - Unified Single Port (3000) Architecture
import express from 'express';
import { spawn } from 'child_process';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import os from 'os';
import http from 'http';
import { RegistryService } from './services/registry.mjs';
import { LogService } from './services/log.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log(`__dirname: ${__dirname}`);
const currentFolderName = path.basename(__dirname);
console.log(`Current folder name: ${currentFolderName}`);

// ========== CONFIGURATION ==========
const CONFIG = {
    PORT: 3000,  // Single port for everything
    WORKSPACE: 'D:\\projects\\ai-agents-workspace'
};

// ========== INITIALIZE MAIN APP ==========
const app = express();
let AGENT_WORKSPACE = CONFIG.WORKSPACE;
const runningAgents = new Map();
const systemLogs = [];
const agentLogs = new Map();

app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');
app.use(express.static(path.join(__dirname, 'public')));
app.use('/css/bootstrap', express.static(path.join(__dirname, 'node_modules/bootstrap/dist/css')));
app.use('/js/bootstrap', express.static(path.join(__dirname, 'node_modules/bootstrap/dist/js')));
app.use('/fonts/bootstrap-icons', express.static(path.join(__dirname, 'node_modules/bootstrap-icons/font')));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// ========== UTILITY FUNCTIONS ==========

function log(message) {
    console.log(message);
    systemLogs.push(`[${new Date().toLocaleTimeString()}] ${message}`);
    if (systemLogs.length > 100) systemLogs.shift();
}

async function runNpmCommand(command, cwd) {
    log(`Running 'npm ${command}' in ${cwd}`);
    return new Promise((resolve, reject) => {
        const npmProcess = spawn('npm', [command], { cwd, shell: true });
        npmProcess.stdout.on('data', (data) => log(`[${command} STDOUT]: ${data.toString().trim()}`));
        npmProcess.stderr.on('data', (data) => console.error(`[${command} STDERR]: ${data.toString().trim()}`));
        npmProcess.on('close', (code) => {
            if (code === 0) {
                resolve();
            } else {
                reject(new Error(`Command 'npm ${command}' failed with code ${code}`));
            }
        });
    });
}

async function startAgent(agentName, agentDir) {
    if (runningAgents.has(agentName)) {
        return `${agentName} is already running.`;
    }

    if (!agentLogs.has(agentName)) {
        agentLogs.set(agentName, []);
    }

    const agentProcess = spawn('cmd.exe', ['/c', 'npm', 'start'], {
        cwd: agentDir
    });
    
    agentProcess.stdout.on('data', (data) => {
        const message = data.toString().trim();
        log(`[AGENT ${agentName}]: ${message}`);
        const agentLog = agentLogs.get(agentName) || [];
        agentLog.push(`[${new Date().toLocaleTimeString()}] ${message}`);
        if (agentLog.length > 100) agentLog.shift();
        agentLogs.set(agentName, agentLog);
    });

    agentProcess.stderr.on('data', async (data) => {
        const errorOutput = data.toString().trim();
        console.error(`[AGENT ${agentName} ERROR]: ${errorOutput}`);
        
        if (errorOutput.includes('Cannot find module') || errorOutput.includes('MODULE_NOT_FOUND')) {
            log(`[AGENT ${agentName}]: Missing modules detected. Attempting npm install...`);
            await runNpmCommand('install', agentDir); 
            log(`[AGENT ${agentName}]: Install finished. Please use the UI button to start the agent again.`);
        }
    });
    
    agentProcess.on('exit', (code) => {
        log(`[AGENT ${agentName}]: Process exited with code ${code}`);
        runningAgents.delete(agentName);
    });

    runningAgents.set(agentName, agentProcess);
    return `Successfully started ${agentName} (PID: ${agentProcess.pid})`;
}

function stopAgent(agentName) {
    const agentProcess = runningAgents.get(agentName);
    if (agentProcess) {
        const pid = agentProcess.pid;
        
        if (os.platform() === 'win32') {
            try {
                spawn('taskkill', ['/pid', pid, '/f', '/t']);
                return `Sent termination command via taskkill for ${agentName} (PID: ${pid}).`;
            } catch (e) {
                console.error(`Failed to kill process tree for ${agentName} via taskkill:`, e.message);
                runningAgents.delete(agentName);
                return `Error stopping ${agentName}.`;
            }
        } else {
            agentProcess.kill('SIGINT'); 
            return `Sent SIGINT to ${agentName} (PID: ${pid}). Waiting for exit...`;
        }
    }
    return `${agentName} not found or not running.`;
}

async function fetchAgentHealthInfo(agentName) {
    try {
        // Try to get agent info from registry first (agents register dynamically)
        const response = await new Promise((resolve, reject) => {
            const req = http.get(`http://localhost:3000/api/registry/discover/all`, (res) => {
                let data = '';
                res.on('data', chunk => data += chunk);
                res.on('end', () => {
                    try {
                        const agents = JSON.parse(data);
                        const agent = agents.find(a => a.agentType.toLowerCase() === agentName.toLowerCase().replace('-', '_'));
                        if (agent) {
                            resolve(`http://${agent.host}:${agent.port}/ui`);
                        } else {
                            resolve(null);
                        }
                    } catch (e) {
                        resolve(null);
                    }
                });
            });
            req.on('error', reject);
        });
        return response;
    } catch (error) {
        return null;
    }
}

function getAgentUIUrl(agentName) {
    // Return a generic fallback - actual URL will come from registry
    // Agents auto-register, so we don't need hardcoded mappings anymore
    return null;
}

// ========== ORCHESTRATOR UI ENDPOINTS ==========

// Home/Login page
app.get('/', (req, res) => {
    res.render('infra/login', { workspace: AGENT_WORKSPACE });
});

// Infra home page - set workspace
app.get('/ui/infra/home', (req, res) => {
    res.render('infra/login', { workspace: AGENT_WORKSPACE });
});

// Set workspace
app.post('/set-workspace', (req, res) => {
    const rawPath = req.body.workspacePath;
    AGENT_WORKSPACE = path.resolve(rawPath); 
    log(`Workspace set to: ${AGENT_WORKSPACE}`);
    res.redirect('/ui/infra/dashboard');
});

// Infra dashboard
app.get('/ui/infra/dashboard', async (req, res) => {
    let agentDetails = [];
    try {
        const files = await fs.readdir(AGENT_WORKSPACE, { withFileTypes: true });
        const agentFolders = files.filter(dirent => dirent.isDirectory()).map(dirent => dirent.name);

        for (const folderName of agentFolders) {
            if(folderName.includes(currentFolderName) || folderName.startsWith('.')) continue;
            const agentDir = path.join(AGENT_WORKSPACE, folderName);
            try {
                const packageJsonPath = path.join(agentDir, 'package.json');
                const packageJsonData = JSON.parse(await fs.readFile(packageJsonPath, 'utf-8'));
                
                const nodeModulesPath = path.join(agentDir, 'node_modules');
                let installStatus = 'Not Installed';
                try {
                    await fs.access(nodeModulesPath);
                    installStatus = 'Installed (Ready)';
                } catch (e) {}

                // Check if agent is registered in registry (running) or in runningAgents map
                // Special handling for agent-registry-server - it's always running as it's the registry service itself
                let isRunning = false;
                if (folderName === 'ai-agent-registry-server' || folderName === 'agent-registry-server') {
                    isRunning = true; // Registry server is running as part of this app
                } else {
                    isRunning = runningAgents.has(folderName) || 
                               (registryService.db.data.agents && 
                                registryService.db.data.agents.some(a => {
                                    if (!a.agentType) return false;
                                    // Match by folder name or by agentType
                                    const agentTypeNorm = a.agentType.toLowerCase().replace('-', '_').replace(' ', '');
                                    const folderNameNorm = folderName.toLowerCase().replace('-', '_').replace(' ', '');
                                    return agentTypeNorm.includes(folderNameNorm) || folderNameNorm.includes(agentTypeNorm);
                                }));
                }
                const status = isRunning ? 'Running' : 'Stopped';
                
                let uiUrl = null;
                if (status === 'Running') {
                    uiUrl = await fetchAgentHealthInfo(folderName);
                }
                
                if (!uiUrl) {
                    uiUrl = getAgentUIUrl(folderName);
                }

                agentDetails.push({
                    name: folderName,
                    description: packageJsonData.description || 'N/A',
                    version: packageJsonData.version,
                    status: status,
                    installStatus: installStatus,
                    uiUrl: uiUrl
                });

            } catch (e) {
                agentDetails.push({ name: folderName, error: 'package.json missing or invalid' });
            }
        }

    } catch (error) {
        log(`Error reading workspace: ${error.message}`);
        return res.status(500).render('infra/dashboard', { error: 'Invalid workspace path.', agents: [], registry: registryService.db.data.agents || [], logs: [], workspace: AGENT_WORKSPACE });
    }
    
    res.render('infra/dashboard', { agents: agentDetails, registry: registryService.db.data.agents || [], logs: systemLogs, workspace: AGENT_WORKSPACE });
});

// Infra API Documentation
app.get('/ui/infra/docs', (req, res) => {
    res.render('docs/infra', { apiVersion: '1.0.0' });
});

// ========== API ENDPOINTS ==========

app.get('/api/check-registry', (req, res) => {
    res.json({ running: true });
});

app.get('/api/system-logs', (req, res) => {
    res.json({ logs: systemLogs });
});

app.get('/api/agent-logs/:agentName', (req, res) => {
    const { agentName } = req.params;
    const logs = agentLogs.get(agentName) || [];
    res.json({ logs });
});

app.post('/api/control/:action/:agentName', async (req, res) => {
    const { action, agentName } = req.params;
    const agentDir = path.join(AGENT_WORKSPACE, agentName);
    let message = `Action ${action} for ${agentName} triggered.`;

    try {
        switch (action) {
            case 'start':
                message = await startAgent(agentName, agentDir);
                break;
            case 'stop':
                message = stopAgent(agentName);
                break;
            case 'install':
                await runNpmCommand('install', agentDir);
                message = `${agentName} dependencies installed.`;
                break;
            default:
                message = `Unknown action: ${action}`;
        }
        log(message);
        res.status(200).json({ status: 'success', message });
    } catch (error) {
        log(`ERROR during action ${action}: ${error.message}`);
        res.status(500).json({ status: 'error', message: error.message });
    }
});

// ========== REGISTRY SERVICE ENDPOINTS ==========

// Initialize Registry Service (without separate port)
const registryService = new RegistryService({
    port: CONFIG.PORT,
    logFn: log,
    dbPath: path.join(__dirname, 'registry.json'),
    app: app
});
app.use('/api/registry', registryService.getRouter());

// Registry UI Dashboard
app.get('/ui/registry/dashboard', (req, res) => {
    const agents = registryService.db.data.agents;
    if (registryService.app) {
        registryService.app.render('registry/dashboard', {
            agents: agents
        }, (err, html) => {
            if (err) {
                res.status(500).json({ error: 'Failed to render', message: err.message });
            } else {
                res.send(html);
            }
        });
    } else {
        res.json({ agents: agents });
    }
});

// Registry API Docs
app.get('/ui/registry/docs', (req, res) => {
    res.render('docs/registry', { apiVersion: '1.0.0', port: CONFIG.PORT });
});

// ========== LOG SERVICE ENDPOINTS ==========

// Initialize Log Service (without separate port)
const logService = new LogService({
    port: CONFIG.PORT,
    registryUrl: `http://localhost:${CONFIG.PORT}`,
    logFn: log,
    dbPath: path.join(__dirname, 'logs.json'),
    app: app
});
app.use('/api/logs', logService.getRouter());

// Logs UI Dashboard
app.get('/ui/logs/dashboard', (req, res) => {
    const agentSummary = Object.keys(logService.db.data.agents).map(agentName => ({
        name: agentName,
        logCount: logService.db.data.agents[agentName].logs ? logService.db.data.agents[agentName].logs.length : 0,
        lastLog: logService.db.data.agents[agentName].logs && logService.db.data.agents[agentName].logs.length > 0
            ? logService.db.data.agents[agentName].logs[logService.db.data.agents[agentName].logs.length - 1].timestamp
            : null,
        status: logService.db.data.agents[agentName].status || 'Unknown'
    }));

    if (logService.app) {
        logService.app.render('logs/dashboard', {
            agents: agentSummary,
            totalAgents: Object.keys(logService.db.data.agents).length,
            totalLogs: Object.values(logService.db.data.agents).reduce((sum, agent) => sum + (agent.logs ? agent.logs.length : 0), 0)
        }, (err, html) => {
            if (err) {
                res.status(500).json({ error: 'Failed to render', message: err.message });
            } else {
                res.send(html);
            }
        });
    } else {
        res.json({ agents: agentSummary });
    }
});

// Logs API Docs
app.get('/ui/logs/docs', (req, res) => {
    res.render('docs/logs', { apiVersion: '1.0.0', port: CONFIG.PORT });
});

// ========== ROUTE ORGANIZATION ==========

// Agent Statistics endpoint
app.get('/api/agents/stats', async (req, res) => {
    try {
        let agentDetails = [];
        const files = await fs.readdir(AGENT_WORKSPACE, { withFileTypes: true });
        const agentFolders = files.filter(dirent => dirent.isDirectory()).map(dirent => dirent.name);

        let stats = {
            total: 0,
            running: 0,
            installed: 0,
            stopped: 0
        };

        for (const folderName of agentFolders) {
            if(folderName.includes(currentFolderName) || folderName.startsWith('.')) continue;
            
            stats.total++;
            
            // Check if agent is registered in registry (running) or in runningAgents map
            // Special handling for agent-registry-server - it's always running as it's the registry service itself
            let isRunning = false;
            if (folderName === 'ai-agent-registry-server' || folderName === 'agent-registry-server') {
                isRunning = true; // Registry server is running as part of this app
            } else {
                isRunning = runningAgents.has(folderName) || 
                           (registryService.db.data.agents && 
                            registryService.db.data.agents.some(a => {
                                if (!a.agentType) return false;
                                // Match by folder name or by agentType
                                const agentTypeNorm = a.agentType.toLowerCase().replace('-', '_').replace(' ', '');
                                const folderNameNorm = folderName.toLowerCase().replace('-', '_').replace(' ', '');
                                return agentTypeNorm.includes(folderNameNorm) || folderNameNorm.includes(agentTypeNorm);
                            }));
            }
            const status = isRunning ? 'Running' : 'Stopped';
            
            if (status === 'Running') {
                stats.running++;
            } else {
                stats.stopped++;
            }

            const agentDir = path.join(AGENT_WORKSPACE, folderName);
            const nodeModulesPath = path.join(agentDir, 'node_modules');
            try {
                await fs.access(nodeModulesPath);
                stats.installed++;
            } catch (e) {}
        }

        res.json(stats);
    } catch (error) {
        console.error('Error getting agent stats:', error);
        res.status(500).json({ error: error.message });
    }
});

// Organize endpoints by namespace
app.get('/api/health', (req, res) => {
    res.json({
        status: 'ok',
        service: 'ai-infrastructure',
        port: CONFIG.PORT,
        agents: runningAgents.size
    });
});

// ========== STARTUP ==========

async function start() {
    try {
        // Register log service with registry
        logService.servicePort = CONFIG.PORT;
        setTimeout(async () => {
            await logService.register();
        }, 500);

        app.listen(CONFIG.PORT, '0.0.0.0', () => {
            log(`\n╔════════════════════════════════════════╗`);
            log(`║   🎯 AI INFRASTRUCTURE SERVER         ║`);
            log(`║      All Services on Port ${CONFIG.PORT}         ║`);
            log(`╚════════════════════════════════════════╝\n`);
            log(`✅ Server running on http://localhost:${CONFIG.PORT}`);
            log(`\n📊 UI ENDPOINTS:`);
            log(`   • Home:               http://localhost:${CONFIG.PORT}/`);
            log(`   • Infra Home:         http://localhost:${CONFIG.PORT}/ui/infra/home`);
            log(`   • Infra Dashboard:    http://localhost:${CONFIG.PORT}/ui/infra/dashboard`);
            log(`   • Infra Docs:         http://localhost:${CONFIG.PORT}/ui/infra/docs`);
            log(`   • Registry Dashboard: http://localhost:${CONFIG.PORT}/ui/registry/dashboard`);
            log(`   • Registry Docs:      http://localhost:${CONFIG.PORT}/ui/registry/docs`);
            log(`   • Logs Dashboard:     http://localhost:${CONFIG.PORT}/ui/logs/dashboard`);
            log(`   • Logs Docs:          http://localhost:${CONFIG.PORT}/ui/logs/docs`);
            log(`\n🔗 API ENDPOINTS:`);
            log(`   • Health:             http://localhost:${CONFIG.PORT}/api/health`);
            log(`   • System Logs:        http://localhost:${CONFIG.PORT}/api/system-logs`);
            log(`   • Registry API:       http://localhost:${CONFIG.PORT}/api/registry/*`);
            log(`   • Logs API:           http://localhost:${CONFIG.PORT}/api/logs/*`);
            log(`\n🚀 Open http://localhost:${CONFIG.PORT} in your browser\n`);
        });

        // Graceful shutdown
        const shutdown = async (signal) => {
            log(`\n${signal} signal received. Shutting down...`);
            await logService.shutdown();
            process.exit(0);
        };

        process.on('SIGINT', () => shutdown('SIGINT'));
        process.on('SIGTERM', () => shutdown('SIGTERM'));
    } catch (error) {
        log(`❌ Failed to start: ${error.message}`);
        process.exit(1);
    }
}

start();

export { app };
