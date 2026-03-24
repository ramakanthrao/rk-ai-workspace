// api-gateway-agent.mjs

import AIAgentClient from './client-adapter.mjs'; 
import express from 'express';
import axios from 'axios';

// Configuration for the gateway agent
const agentConfig = {
    agentType: 'API-GATEWAY-AGENT',
    servicePort: 5000, // Suggest starting at 5000 (adapter will find first free port >= 5000)
    registryUrl: 'http://localhost:3000', 
    capabilities: ['request-routing', 'load-balancing-proxy']
};

const gatewayClient = new AIAgentClient(agentConfig);
gatewayClient.expressApp.use(express.json());

console.log("Gateway Agent is starting up...");

// --- Main Gateway Endpoint ---

// This endpoint receives a request and proxies it to an available NLP agent
gatewayClient.expressApp.post('/route-to-nlp', async (req, res) => {
    console.log("Gateway received a request for NLP processing. Discovering agents...");

    // 1. Discover the best available agent (least loaded, ready status)
    // We request an agent matching the criteria { type: 'NLP_PROCESSOR' }
    // The registry server (server.mjs) handles the load balancing logic and returns the best node
    
    const agents = await gatewayClient.discoverAgents({ type: 'NLP_PROCESSOR' });

    if (!agents || agents.length === 0) {
        return res.status(503).send('Service Unavailable: No active NLP agents found.');
    }

    // In a production setup, we might pick the very first one returned as the server sorts by load
    const targetAgent = agents[0]; 

    console.log(`Routing request to agent: ${targetAgent.agentId} at http://${targetAgent.host}:${targetAgent.port}`);

    // 2. Route the original request data to the discovered agent's specific endpoint
    try {
        const downstreamResponse = await axios.post(
            `http://${targetAgent.host}:${targetAgent.port}/process-text`, 
            req.body // Pass the original request body data downstream
        );

        // 3. Return the response from the downstream service back to the original caller
        return res.status(downstreamResponse.status).json(downstreamResponse.data);

    } catch (error) {
        console.error("Error communicating with downstream NLP agent:", error.message);
        return res.status(500).send("Internal gateway error during processing.");
    }
});

// --- Start the Gateway Agent Service ---
await gatewayClient.startAgentService();
