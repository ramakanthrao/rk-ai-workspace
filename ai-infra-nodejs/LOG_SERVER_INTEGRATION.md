# AI Infrastructure Consolidation

## Changes Made

### Log Server Integration
The separate `ai-agent-log-server` has been consolidated into `ai-infra-nodejs` as the `LogServer` class.

**Benefits:**
- Single infrastructure server running on port 7000 (orchestrator) and 3005 (log server via embedded LogServer)
- Reduced number of processes to manage
- Unified configuration and dependencies
- Simplified deployment

### What's New in ai-infra-nodejs

1. **LogServer Class**: A complete logging service with:
   - REST API endpoints for log submission (`POST /api/logs/:agentName`)
   - Batch logging (`POST /api/logs/:agentName/batch`)
   - Log retrieval (`GET /api/logs/:agentName`)
   - Status management (`PUT /api/logs/:agentName/status`)
   - Web UI dashboard for viewing agent logs
   - LowDB-based persistent storage

2. **New Views**:
   - `views/log-dashboard.ejs` - Main log dashboard showing all agents
   - `views/log-agent.ejs` - Individual agent log viewer

3. **Auto-Registration**: The LogServer automatically:
   - Finds an available port (starting from 3005)
   - Registers with the registry as `LOG-SERVER`
   - Sends periodic heartbeats
   - Handles graceful shutdown

### How Agents Discover the Log Server

Agents use the `AgentLogClient` class (embedded in each agent's `client-adapter.mjs`) to:
1. Query the registry for `LOG-SERVER` type agents
2. Discover the log server URL dynamically
3. Batch send logs to the log server every 30 seconds
4. Fall back to `http://localhost:3005` if discovery fails

### Startup

Simply run:
```bash
cd ai-infra-nodejs
npm install
npm start
```

This will:
- Start the orchestrator on port 7000
- Start the log server on port 3005 (auto-allocated)
- Both services are managed as a single process

### Migration Notes

The `ai-agent-log-server` directory can be kept as reference but is no longer needed for normal operation. All functionality has been migrated to `ai-infra-nodejs`.

### Environment Variables

No changes needed. The log server uses defaults:
- Base port: 3005
- Registry URL: http://localhost:3000

Can be overridden in code if needed.
