import { LowSync } from 'lowdb';
import { JSONFileSync } from 'lowdb/node'; 
import express from 'express'; 
import shortid from 'shortid';
import path from 'path';
import { fileURLToPath } from 'url';

// ESM specific path management helpers
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Initialize the database with the correct constructor syntax (v7 syntax)
const adapter = new JSONFileSync('registry.json');
const db = new LowSync(adapter, { agents: [] }); 

// Manually read the database file into memory on startup
await db.read(); 

const app = express();
app.use(express.json());

// --- Express Config for UI (if needed, otherwise remove these lines) ---
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));
app.use('/css/bootstrap', express.static(path.join(__dirname, 'node_modules/bootstrap/dist/css')));

const PORT = 3000;

// Helper to remove outdated agents (v7 syntax)
const cleanupRegistry = async () => {
    const twentySecondsAgo = Date.now() - 20000; 
    // Filter the array directly
    db.data.agents = db.data.agents.filter(a => a.lastHeartbeat >= twentySecondsAgo);
    await db.write(); // Persist changes
};
// Use async IIFE to run cleanup as setInterval doesn't respect async directly well
setInterval(() => { cleanupRegistry(); }, 10000); 

// --- API Endpoints (v7 syntax) ---

// 1. Register an AI Agent
app.post('/register', async (req, res) => {
    const { agentType, host, port, capabilities = [] } = req.body;
    if (!agentType || !host || !port) {
        return res.status(400).send('Missing agentType, host, or port');
    }
    
    const agentId = `${agentType}-${shortid.generate()}`;
    const agentInstance = {
        agentId, agentType, host, port, capabilities,
        status: 'READY', currentLoad: 0, lastHeartbeat: Date.now()
    };

    db.data.agents.push(agentInstance); // Direct data manipulation
    await db.write(); // Persist changes
    console.log(`Registered Agent: ${agentId}`);
    res.status(201).json({ agentId, message: 'Agent registered successfully' });
});

// 2. Deregister an AI Agent
app.post('/deregister', async (req, res) => {
    const { agentId } = req.body;
    db.data.agents = db.data.agents.filter(a => a.agentId !== agentId);
    await db.write();
    console.log(`Deregistered Agent: ${agentId}`);
    res.status(200).send('Agent deregistered');
});

// 3. Heartbeat endpoint
app.post('/heartbeat', async (req, res) => {
    const { agentId, currentLoad, status } = req.body;
    const agent = db.data.agents.find(a => a.agentId === agentId);

    if (agent) {
        if (currentLoad !== undefined) agent.currentLoad = currentLoad;
        if (status !== undefined) agent.status = status;
        agent.lastHeartbeat = Date.now();
        await db.write(); // Persist updates
        res.status(200).send('Heartbeat and status updated');
    } else {
        res.status(404).send('Agent not found, please re-register');
    }
});

// 4. DISCOVERY: Find the single, least-loaded active agent
app.get('/discover/one', (req, res) => {
    cleanupRegistry();
    const { type, capability } = req.query;

    let agents = db.data.agents.filter(a => a.status === 'READY' || a.status === 'UP');
    if (type) agents = agents.filter(a => a.agentType === type.toUpperCase());
    if (capability) agents = agents.filter(a => a.capabilities.includes(capability));

    agents.sort((a, b) => a.currentLoad - b.currentLoad); 
    const bestAgent = agents[0] || null; // Access the first element of the filtered array

    if (bestAgent) {
        res.status(200).json(bestAgent);
    } else {
        res.status(404).send('No suitable agents found.');
    }
});

// 5. LIST ALL: List all agents
app.get('/discover/all', (req, res) => {
     cleanupRegistry();
     res.status(200).json(db.data.agents);
});

// 6. Get details for a specific agent by ID
app.get('/agents/:agentId', (req, res) => {
    const agent = db.data.agents.find(a => a.agentId === req.params.agentId);

    if (agent) {
        if (agent.lastHeartbeat >= (Date.now() - 20000)) {
             res.status(200).json(agent);
        } else {
             res.status(404).send('Agent is offline/inactive');
        }
    } else {
        res.status(404).send('Agent instance not found');
    }
});

// 7. Web UI Endpoint (v7 syntax)
app.get('/ui', (req, res) => {
    cleanupRegistry();
    const agents = db.data.agents;
    res.render('index', { 
        agents: agents,
        pageTitle: 'AI Agent Registry Dashboard'
    });
});

app.get('/health', (req, res) => {
    res.status(200).json({ 
        status: 'ok',
        uiUrl: 'http://localhost:3000/ui'
    });
});

app.get('/ui', (req, res) => {
    res.type('text/html');
    res.send(generateRegistryUIDashboard(db.data.agents));
});

function generateRegistryUIDashboard(agents) {
    const agentRows = agents.map(agent => `
        <tr>
            <td><code>${agent.agentId}</code></td>
            <td><strong>${agent.agentType}</strong></td>
            <td><code>${agent.host}:${agent.port}</code></td>
            <td><span class="badge badge-success">Active</span></td>
            <td>${agent.capabilities ? agent.capabilities.join(', ') : 'N/A'}</td>
        </tr>
    `).join('');

    return `
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>AI Agent Registry Dashboard</title>
            <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
            <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.10.0/font/bootstrap-icons.css" rel="stylesheet">
            <style>
                body {
                    background-color: #1a1a1a;
                    color: #e0e0e0;
                    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
                }
                .navbar {
                    background-color: #2d2d2d !important;
                    border-bottom: 1px solid #404040;
                }
                .card {
                    background-color: #2d2d2d !important;
                    border-color: #404040 !important;
                    color: #e0e0e0 !important;
                }
                .card-header {
                    background-color: #333333 !important;
                    border-bottom-color: #404040 !important;
                }
                .badge-success {
                    background-color: #28a745 !important;
                }
                .table-dark {
                    background-color: #2d2d2d;
                }
                .table-dark thead th {
                    border-bottom-color: #404040;
                    background-color: #333333;
                }
                .table-dark td {
                    border-bottom-color: #404040;
                }
                code {
                    background-color: #333333;
                    color: #76d7c4;
                    padding: 2px 6px;
                    border-radius: 3px;
                }
                .metric-value {
                    font-size: 1.5rem;
                    font-weight: bold;
                    color: #17a2b8;
                }
            </style>
        </head>
        <body>
            <nav class="navbar navbar-dark">
                <div class="container-fluid">
                    <span class="navbar-brand mb-0 h1">
                        <i class="bi bi-diagram-3"></i> AI Agent Registry
                    </span>
                </div>
            </nav>

            <div class="container-fluid p-4">
                <div class="card mb-4">
                    <div class="card-header">
                        <h5 class="mb-0"><i class="bi bi-bar-chart"></i> Registry Status</h5>
                    </div>
                    <div class="card-body">
                        <div class="row">
                            <div class="col-md-4 mb-3">
                                <p class="text-muted mb-1">Total Agents</p>
                                <div class="metric-value">${agents.length}</div>
                            </div>
                            <div class="col-md-4 mb-3">
                                <p class="text-muted mb-1">Status</p>
                                <span class="badge bg-success">Active</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="card">
                    <div class="card-header">
                        <h5 class="mb-0"><i class="bi bi-list"></i> Registered Agents</h5>
                    </div>
                    <div class="card-body p-0">
                        <div style="overflow-x: auto;">
                            <table class="table table-dark table-striped table-hover mb-0">
                                <thead>
                                    <tr>
                                        <th>Agent ID</th>
                                        <th>Type</th>
                                        <th>Address</th>
                                        <th>Status</th>
                                        <th>Capabilities</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${agents.length > 0 ? agentRows : '<tr><td colspan="5" class="text-center text-muted py-4">No agents registered</td></tr>'}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>

            <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
        </body>
        </html>
    `;
}

let registryServerInstance; 

function gracefulShutdown(signal) {
    console.log(`\n${signal} signal received for Registry Server. Shutting down gracefully.`);
    
    // Attempt to close the Express server first
    registryServerInstance.close(() => {
        console.log('Registry Server closed existing connections.');
        
        // Ensure data is written
        db.write(); 
        
        console.log('Process terminated successfully.');
        process.exit(0); // Explicitly exit
    });

    // Add a timeout fallback in case the server close or db.write hangs
    setTimeout(() => {
        console.error('Graceful shutdown timeout exceeded. Forcing exit.');
        process.exit(1); // Exit with failure code
    }, 5000); // 5 second timeout

}

// Listen for termination signals
process.on('SIGINT', () => gracefulShutdown('SIGINT'));
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));


registryServerInstance = app.listen(PORT, () => {
    console.log(`AI Agent Registry Server running on http://localhost:${PORT}`);
    console.log(`View UI Dashboard at http://localhost:${PORT}/ui`);
});


