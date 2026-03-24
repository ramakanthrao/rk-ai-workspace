import express from 'express';
import axios from 'axios';
import net from 'net';
import os from 'os';
import { LowSync } from 'lowdb';
import { JSONFileSync } from 'lowdb/node';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * LogService - Centralized log aggregation
 */
export class LogService {
    constructor(config = {}) {
        this.port = config.port || 3005;
        this.registryUrl = config.registryUrl || 'http://localhost:3000';
        this.logFn = config.logFn || console.log;
        this.dbPath = config.dbPath || path.join(__dirname, '../logs.json');
        this.app = config.app || null;
        this.router = express.Router();
        this.host = this.getLocalIpAddress();
        this.servicePort = null;
        this.agentId = null;
        this.heartbeatInterval = null;

        const adapter = new JSONFileSync(this.dbPath);
        this.db = new LowSync(adapter, { agents: {} });
        this.db.read();
        if (!this.db.data) {
            this.db.data = { agents: {} };
            this.db.write();
        }

        this.setupEndpoints();
    }

    getLocalIpAddress() {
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

    async isPortAvailable(port) {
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

    setupEndpoints() {
        // API Routes under /logs/api/*
        this.router.get('/api/logs/:agentName', (req, res) => {
            const { agentName } = req.params;
            const { limit = 100, offset = 0 } = req.query;

            const agent = this.db.data.agents[agentName];
            if (!agent) {
                return res.status(404).json({ error: `Agent "${agentName}" not found` });
            }

            const logs = agent.logs || [];
            const totalLogs = logs.length;
            const paginatedLogs = logs.slice(Math.max(0, totalLogs - limit - offset), totalLogs - offset).reverse();

            res.json({
                agentName,
                totalLogs,
                limit: parseInt(limit),
                offset: parseInt(offset),
                logs: paginatedLogs,
                status: agent.status || 'Unknown',
                lastUpdated: agent.lastUpdated || null
            });
        });

        this.router.post('/api/logs/:agentName', (req, res) => {
            const { agentName } = req.params;
            const { message, level = 'INFO', timestamp = new Date().toISOString() } = req.body;

            if (!message) {
                return res.status(400).json({ error: 'Message is required' });
            }

            if (!this.db.data.agents[agentName]) {
                this.db.data.agents[agentName] = {
                    name: agentName,
                    logs: [],
                    status: 'Active',
                    createdAt: new Date().toISOString(),
                    lastUpdated: new Date().toISOString()
                };
            }

            const logEntry = {
                id: `${agentName}-${Date.now()}`,
                timestamp,
                level,
                message,
                receivedAt: new Date().toISOString()
            };

            this.db.data.agents[agentName].logs.push(logEntry);
            this.db.data.agents[agentName].lastUpdated = new Date().toISOString();

            if (this.db.data.agents[agentName].logs.length > 1000) {
                this.db.data.agents[agentName].logs.shift();
            }

            this.db.write();

            res.status(201).json({
                success: true,
                message: 'Log entry added',
                logId: logEntry.id
            });
        });

        this.router.post('/api/logs/:agentName/batch', (req, res) => {
            const { agentName } = req.params;
            const { logs = [] } = req.body;

            if (!Array.isArray(logs) || logs.length === 0) {
                return res.status(400).json({ error: 'Logs array is required' });
            }

            if (!this.db.data.agents[agentName]) {
                this.db.data.agents[agentName] = {
                    name: agentName,
                    logs: [],
                    status: 'Active',
                    createdAt: new Date().toISOString(),
                    lastUpdated: new Date().toISOString()
                };
            }

            const addedLogs = [];
            for (const log of logs) {
                const { message, level = 'INFO', timestamp = new Date().toISOString() } = log;
                if (!message) continue;

                const logEntry = {
                    id: `${agentName}-${Date.now()}-${Math.random()}`,
                    timestamp,
                    level,
                    message,
                    receivedAt: new Date().toISOString()
                };

                this.db.data.agents[agentName].logs.push(logEntry);
                addedLogs.push(logEntry);
            }

            this.db.data.agents[agentName].lastUpdated = new Date().toISOString();

            if (this.db.data.agents[agentName].logs.length > 1000) {
                this.db.data.agents[agentName].logs = this.db.data.agents[agentName].logs.slice(-1000);
            }

            this.db.write();

            res.status(201).json({
                success: true,
                message: `${addedLogs.length} log entries added`,
                logsAdded: addedLogs.length,
                logIds: addedLogs.map(l => l.id)
            });
        });

        this.router.put('/api/logs/:agentName/status', (req, res) => {
            const { agentName } = req.params;
            const { status } = req.body;

            if (!status) {
                return res.status(400).json({ error: 'Status is required' });
            }

            if (!this.db.data.agents[agentName]) {
                this.db.data.agents[agentName] = {
                    name: agentName,
                    logs: [],
                    status,
                    createdAt: new Date().toISOString(),
                    lastUpdated: new Date().toISOString()
                };
            } else {
                this.db.data.agents[agentName].status = status;
                this.db.data.agents[agentName].lastUpdated = new Date().toISOString();
            }

            this.db.write();

            res.json({
                success: true,
                message: `Agent status updated to ${status}`,
                agentName,
                status
            });
        });

        this.router.delete('/api/logs/:agentName', (req, res) => {
            const { agentName } = req.params;

            if (!this.db.data.agents[agentName]) {
                return res.status(404).json({ error: `Agent "${agentName}" not found` });
            }

            const logCount = this.db.data.agents[agentName].logs ? this.db.data.agents[agentName].logs.length : 0;
            this.db.data.agents[agentName].logs = [];
            this.db.data.agents[agentName].lastUpdated = new Date().toISOString();

            this.db.write();

            res.json({
                success: true,
                message: `Cleared ${logCount} log entries for agent "${agentName}"`,
                agentName,
                clearedCount: logCount
            });
        });

        this.router.get('/api/health', (req, res) => {
            res.json({
                status: 'READY',
                agentId: this.agentId,
                service: 'log-server',
                totalAgents: Object.keys(this.db.data.agents).length,
                totalLogs: Object.values(this.db.data.agents).reduce((sum, agent) => sum + (agent.logs ? agent.logs.length : 0), 0)
            });
        });

        // UI Routes under /logs/ui
        this.router.get('/ui', (req, res) => {
            const agentSummary = Object.keys(this.db.data.agents).map(agentName => ({
                name: agentName,
                logCount: this.db.data.agents[agentName].logs ? this.db.data.agents[agentName].logs.length : 0,
                lastLog: this.db.data.agents[agentName].logs && this.db.data.agents[agentName].logs.length > 0
                    ? this.db.data.agents[agentName].logs[this.db.data.agents[agentName].logs.length - 1].timestamp
                    : null,
                status: this.db.data.agents[agentName].status || 'Unknown'
            }));

            const data = {
                agents: agentSummary,
                totalAgents: Object.keys(this.db.data.agents).length,
                totalLogs: Object.values(this.db.data.agents).reduce((sum, agent) => sum + (agent.logs ? agent.logs.length : 0), 0)
            };
            if (this.app) {
                this.app.render('logs/dashboard', data, (err, html) => {
                    if (err) res.status(500).json({ error: 'Failed to render', message: err.message });
                    else res.send(html);
                });
            } else {
                res.json(data);
            }
        });

        this.router.get('/ui/agent/:agentName', (req, res) => {
            const { agentName } = req.params;
            const agent = this.db.data.agents[agentName];

            if (!agent) {
                const data = {
                    agentName,
                    logs: [],
                    error: `Agent "${agentName}" not found`
                };
                if (this.app) {
                    this.app.render('logs/agent', data, (err, html) => {
                        if (err) res.status(404).json({ error: 'Not found' });
                        else res.status(404).send(html);
                    });
                } else {
                    res.status(404).json(data);
                }
                return;
            }

            const logs = agent.logs || [];
            const sortedLogs = [...logs].reverse();

            const data = {
                agentName,
                logs: sortedLogs,
                logCount: logs.length,
                status: agent.status || 'Unknown'
            };
            if (this.app) {
                this.app.render('logs/agent', data, (err, html) => {
                    if (err) res.status(500).json({ error: 'Failed to render', message: err.message });
                    else res.send(html);
                });
            } else {
                res.json(data);
            }
        });

        this.router.get('/ui/health', (req, res) => {
            res.status(200).json({
                status: 'ok',
                uiUrl: '/ui'
            });
        });
    }

    async register() {
        if (!this.servicePort) {
            this.logFn(`[LOG-SERVER] ⚠️ Service port not set yet. Retrying in 1 second...`);
            setTimeout(() => this.register(), 1000);
            return;
        }
        try {
            const response = await axios.post(`${this.registryUrl}/api/registry/api/register`, {
                agentType: 'LOG-SERVER',
                host: this.host,
                port: this.servicePort,
                capabilities: ['log-aggregation', 'log-retrieval', 'log-persistence']
            });
            this.agentId = response.data.agentId;
            this.logFn(`[LOG-SERVER] ✅ Registered with ID: ${this.agentId}`);
            this.startHeartbeats();
        } catch (error) {
            this.logFn(`[LOG-SERVER] ❌ Registration failed: ${error.message}`);
            setTimeout(() => this.register(), 10000);
        }
    }

    startHeartbeats() {
        this.heartbeatInterval = setInterval(async () => {
            try {
                await axios.post(`${this.registryUrl}/api/registry/api/heartbeat`, {
                    agentId: this.agentId,
                    currentLoad: 0,
                    status: 'READY'
                });
            } catch (error) {
                this.logFn(`[LOG-SERVER] ⚠️ Heartbeat failed: ${error.message}`);
            }
        }, 10000);
    }

    async deregister() {
        if (!this.agentId) return;
        try {
            await axios.post(`${this.registryUrl}/api/registry/api/deregister`, { agentId: this.agentId });
            this.logFn(`[LOG-SERVER] ✅ Deregistered`);
        } catch (error) {
            this.logFn(`[LOG-SERVER] ❌ Deregistration failed: ${error.message}`);
        }
    }

    getRouter() {
        return this.router;
    }

    async shutdown() {
        this.logFn('[LOG-SERVER] 🛑 Shutting down...');
        clearInterval(this.heartbeatInterval);
        await this.deregister();
    }
}

export default LogService;
