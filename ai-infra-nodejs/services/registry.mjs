import express from 'express';
import shortid from 'shortid';
import { LowSync } from 'lowdb';
import { JSONFileSync } from 'lowdb/node';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * RegistryServer - Service discovery and agent management
 */
export class RegistryService {
    constructor(config = {}) {
        this.port = config.port || 3000;
        this.logFn = config.logFn || console.log;
        this.dbPath = config.dbPath || path.join(__dirname, '../registry.json');
        this.app = config.app || null;
        this.router = express.Router();

        const adapter = new JSONFileSync(this.dbPath);
        this.db = new LowSync(adapter, { agents: [] });
        this.db.read();
        if (!this.db.data || !Array.isArray(this.db.data.agents)) {
            this.db.data = { agents: [] };
            this.db.write();
        }

        this.setupEndpoints();
        this.startCleanup();
    }

    startCleanup() {
        setInterval(() => {
            const twentySecondsAgo = Date.now() - 20000;
            this.db.data.agents = this.db.data.agents.filter(a => a.lastHeartbeat >= twentySecondsAgo);
            this.db.write();
        }, 10000);
    }

    setupEndpoints() {
        // API Routes under /registry/api/*
        this.router.post('/api/register', (req, res) => {
            const { agentType, host, port, capabilities = [] } = req.body;
            if (!agentType || !host || !port) {
                return res.status(400).send('Missing agentType, host, or port');
            }

            const agentId = `${agentType}-${shortid.generate()}`;
            const agentInstance = {
                agentId, agentType, host, port, capabilities,
                status: 'READY', currentLoad: 0, lastHeartbeat: Date.now()
            };

            this.db.data.agents.push(agentInstance);
            this.db.write();
            this.logFn(`[REGISTRY] ✅ Registered Agent: ${agentId}`);
            res.status(201).json({ agentId, message: 'Agent registered successfully' });
        });

        this.router.post('/api/deregister', (req, res) => {
            const { agentId } = req.body;
            this.db.data.agents = this.db.data.agents.filter(a => a.agentId !== agentId);
            this.db.write();
            this.logFn(`[REGISTRY] ❌ Deregistered Agent: ${agentId}`);
            res.status(200).send('Agent deregistered');
        });

        this.router.post('/api/heartbeat', (req, res) => {
            const { agentId, currentLoad, status } = req.body;
            const agent = this.db.data.agents.find(a => a.agentId === agentId);

            if (agent) {
                if (currentLoad !== undefined) agent.currentLoad = currentLoad;
                if (status !== undefined) agent.status = status;
                agent.lastHeartbeat = Date.now();
                this.db.write();
                res.status(200).send('Heartbeat and status updated');
            } else {
                res.status(404).send('Agent not found, please re-register');
            }
        });

        this.router.get('/api/discover/one', (req, res) => {
            const { type, capability } = req.query;
            let agents = this.db.data.agents.filter(a => a.status === 'READY' || a.status === 'UP');
            if (type) agents = agents.filter(a => a.agentType === type.toUpperCase());
            if (capability) agents = agents.filter(a => a.capabilities.includes(capability));
            agents.sort((a, b) => a.currentLoad - b.currentLoad);
            const bestAgent = agents[0] || null;

            if (bestAgent) {
                res.status(200).json(bestAgent);
            } else {
                res.status(404).send('No suitable agents found.');
            }
        });

        this.router.get('/api/discover/all', (req, res) => {
            res.status(200).json(this.db.data.agents);
        });

        this.router.get('/api/agents/:agentId', (req, res) => {
            const agent = this.db.data.agents.find(a => a.agentId === req.params.agentId);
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

        this.router.get('/api/health', (req, res) => {
            res.status(200).json({
                status: 'ok',
                service: 'registry',
                agents: this.db.data.agents.length
            });
        });

        // UI Routes under /registry/ui
        this.router.get('/ui', (req, res) => {
            if (this.app) {
                // Use the app's render method if available
                this.app.render('registry/dashboard', {
                    agents: this.db.data.agents
                }, (err, html) => {
                    if (err) {
                        res.status(500).json({ error: 'Failed to render template', message: err.message });
                    } else {
                        res.send(html);
                    }
                });
            } else {
                res.json({ agents: this.db.data.agents });
            }
        });

        this.router.get('/ui/health', (req, res) => {
            res.status(200).json({
                status: 'ok',
                uiUrl: '/ui'
            });
        });
    }

    getRouter() {
        return this.router;
    }
}

export default RegistryService;
