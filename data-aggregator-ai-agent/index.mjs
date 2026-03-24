// data-aggregator-agent.mjs

import AIAgentClient from './client-adapter.mjs'; 
import express from 'express';
import axios from 'axios'; // Used for the internal service-to-service HTTP call
import EndClientAdaptor from './EndClientAdaptor.mjs'; // Import the new adaptor

// Configuration for the data aggregator agent
const agentConfig = {
    agentType: 'DATA-AGGREGATOR',
    servicePort: 6000, // Suggest starting at 6000
    registryUrl: 'http://localhost:3000', 
    capabilities: ['data-preparation', 'results-aggregation']
};

// No longer hardcode the URL, initialize the adaptor instead
const REGISTRY_URL = 'http://localhost:3000';
const clientAdaptor = new EndClientAdaptor(REGISTRY_URL);
const aggregatorClient = new AIAgentClient(agentConfig);
aggregatorClient.expressApp.use(express.json());

console.log("Data Aggregator Agent is starting up...");


/**
 * Helper function that runs a processing job by dynamically discovering an NLP agent.
 */
async function runAnalysisJob(textToProcess) {
    console.log(`\nAggregator starting job: Looking for a free NLP processor agent...`);

    // 1. Discover the best available agent
    const targetAgent = await clientAdaptor.discoverOneAgent('NLP_PROCESSOR');
    console.log("Discovered Target Agent:", targetAgent);

    if (!targetAgent ) {
        console.error('Job Failed: No active NLP agents found.');
        return null;
    }

    console.log(`Job Routing: Sending task to agent: ${targetAgent.agentId}`);

    // 2. Route the request data to the discovered agent's specific endpoint
    try {
        console.log("Downstream agent URL", `http://${targetAgent.host}:${targetAgent.port}/process-text`);
        console.log("Downstream textToProcess :", textToProcess);
        const downstreamResponse = await axios.post(
            `http://${targetAgent.host}:${targetAgent.port}/process-text`, 
            { text: textToProcess }
        );

        // 3. Process the result locally
        console.log("Downstream Response Data:", downstreamResponse.data);
        return downstreamResponse.data.result; // e.g., "Processed Data Mockup"

    } catch (error) {
        console.error("Job Failed: Error communicating with downstream NLP agent:", error.message);
        return null;
    }
}


// --- Define this agent's API endpoint to trigger the internal job ---

aggregatorClient.expressApp.post('/trigger-analysis', async (req, res) => {
    const text = req.body.text || "Default text to analyze.";
    
    // Call the internal function to perform discovery and communication
    const finalResult = await runAnalysisJob(text); 

    if (finalResult) {
        res.status(200).json({ 
            status: "Analysis Job Completed",
            requestedText: text,
            finalAggregatedResult: finalResult
        });
    } else {
        res.status(500).send("Analysis job failed due to agent communication error.");
    }
});


// --- Start the Aggregator Agent Service ---
await aggregatorClient.startAgentService();
