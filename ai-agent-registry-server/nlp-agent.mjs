// my-nlp-agent.mjs

import AIAgentClient from './client-adapter.mjs'; 
import express from 'express'; // Need to import express to use its middleware

// Configuration for your specific agent instance
const agentConfig = {
    agentType: 'NLP_PROCESSOR',
    // servicePort: 4001, // Optional: You can remove this; adapter will find a free port automatically (starts search at 4000)
    registryUrl: 'http://localhost:3000', // URL of the AI Agent Registry Server
    capabilities: ['text-embedding', 'sentiment-analysis', 'language-detection']
};

// Initialize the client adapter
const agentClient = new AIAgentClient(agentConfig);

// Enable middleware for parsing JSON request bodies
agentClient.expressApp.use(express.json());

// --- Define your agent's unique API endpoints here ---

// Main processing endpoint
agentClient.expressApp.post('/process-text', async (req, res) => {
    // Check if body has text to process
    if (!req.body || !req.body.text) {
        return res.status(400).send('Please provide text to process.');
    }

    console.log(`Received request to process text: "${req.body.text.substring(0, 30)}..."`);

    // Simulate processing time and update load status
    agentClient.updateLoad(1); 
    
    // In a real scenario, integrate your AI model/logic here...
    await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate 2 second processing
    
    res.json({ 
        success: true, 
        agentId: agentClient.agentId, 
        result: "Processed Data Mockup" 
    });
    
    // Reset load after processing is complete
    agentClient.updateLoad(0); 
    console.log("Finished processing request.");
});

// Example of how this agent would discover other agents (e.g., an Image Generator)
agentClient.expressApp.get('/find-image-agents', async (req, res) => {
    // This uses the discoverAgents method in the client-adapter.mjs
    const imageAgents = await agentClient.discoverAgents({ type: 'IMAGE_GENERATOR' });
    res.json({ 
        message: `Found ${imageAgents.length} image generation agents`,
        agents: imageAgents 
    });
});

// --- Start the agent service ---

// Use 'await' as startAgentService is an asynchronous function
await agentClient.startAgentService();
console.log('NLP Agent service is up and running.');