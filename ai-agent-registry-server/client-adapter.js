const express = require('express');
const axios = require('axios');
const ip = require('ip');

/**
 * EurekaLikeClient acts as a combined adapter and AI agent host.
 * It manages registration with the registry server and hosts the agent's API.
 */
class AIAgentClient {
    constructor(config) {
        this.agentType = config.agentType.toUpperCase();
        this.servicePort = config.servicePort;
        this.registryUrl = config.registryUrl;
        this.capabilities = config.capabilities || [];
        this.host = ip.address(); 

        this.agentId = null;
        this.heartbeatInterval = null;
        this.currentLoad = 0; // Track the agent's current workload

        this.app = express(); 
        this.server = null;
        
        this.setupBaseEndpoints();
        this.setupTerminationHandlers();
    }

    /**
     * Set up the essential health endpoint required by the registry system.
     */
    setupBaseEndpoints() {
        // Expose the health check endpoint
        this.app.get('/health', (req, res) => {
            res.status(200).json({ 
                status: 'READY', 
                agentId: this.agentId,
                agentType: this.agentType,
                load: this.currentLoad
            });
        });
    }

    /**
     * Start the Express server and register with the AI Agent registry.
     */
    async startAgentService() {
        this.server = this.app.listen(this.servicePort, async () => {
            console.log(`${this.agentType} Agent running on port ${this.servicePort}`);
            await this.register();
        });
    }

    /**
     * Register the agent instance with the registry server, including capabilities.
     */
    async register() {
        console.log(`Registering ${this.agentType} at ${this.host}:${this.servicePort}...`);
        try {
            const response = await axios.post(`${this.registryUrl}/register`, {
                agentType: this.agentType,
                host: this.host,
                port: this.servicePort,
                capabilities: this.capabilities
            });
            this.agentId = response.data.agentId;
            console.log(`Registered with Agent ID: ${this.agentId}`);
            this.startHeartbeats();
        } catch (error) {
            console.error('Agent registration failed:', error.message);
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
                //console.log(`Heartbeat sent for ${this.agentId}. Load: ${this.currentLoad}`);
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
        console.log(`Deregistering ${this.agentId}...`);
        clearInterval(this.heartbeatInterval);
        try {
            await axios.post(`${this.registryUrl}/deregister`, {
                agentId: this.agentId
            });
            console.log('Deregistration complete. Shutting down server.');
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
        // criteria can be { type: 'NLP_PROCESSOR', capability: 'sentiment-analysis' }
        try {
            const params = new URLSearchParams(criteria).toString();
            const response = await axios.get(`${this.registryUrl}/discover?${params}`);
            // Returns a list sorted by lowest load first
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

module.exports = AIAgentClient;
