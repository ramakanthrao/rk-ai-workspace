// EndClientAdaptor.mjs
import axios from 'axios';

class EndClientAdaptor {
    constructor(registryUrl) {
        this.registryUrl = registryUrl || 'http://localhost:3000';
    }

    /**
     * Discover a single, least-loaded agent of a specific type.
     */
    async discoverOneAgent(agentType) {
        try {
            // Use the registry server's specialized discovery endpoint
            const response = await axios.get(`${this.registryUrl}/discover/one?type=${agentType.toUpperCase()}`);
            console.log(`Discovering agent of type ${agentType}...`);
            console.log('Discovery request sent to:', `${this.registryUrl}/discover/one?type=${agentType.toUpperCase()}`);
            console.log('Discovered agent response:', response);
            // The server should return the best available agent instance details
            const agentDetails = response.data

            if (agentDetails && agentDetails.host && agentDetails.port) {
                console.log(`Discovered agent ${agentType}: ${agentDetails.agentId}`);
                return `http://${agentDetails.host}:${agentDetails.port}`;
            } else {
                return null;
            }
            
        } catch (error) {
            console.error(`Discovery failed for ${agentType}:`, error.message);
            return null;
        }
    }
}

export default EndClientAdaptor;
