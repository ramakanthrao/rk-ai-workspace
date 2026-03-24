# AI Infrastructure Server - Architecture

## Overview

The AI Infrastructure Server has been refactored into a modular, scalable architecture with three main components:

1. **Orchestrator** - Main control plane for agent lifecycle management
2. **Registry Service** - Service discovery and agent registration
3. **Log Service** - Centralized logging and aggregation

All services run on a **single port (3000)** for streamlined deployment, with the Orchestrator accessible on port 7000.

---

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                   Orchestrator (Port 7000)                  │
│                                                             │
│  • Agent Lifecycle Management                              │
│  • Dashboard & UI                                          │
│  • Agent Control (Start/Stop/Install)                      │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
         ┌───────────────────────────────────┐
         │    Services (Single Port 3000)    │
         ├───────────────────────────────────┤
         │                                   │
         │  ┌──────────────────────────────┐ │
         │  │   Registry Service           │ │
         │  │  • Agent Registration        │ │
         │  │  • Service Discovery         │ │
         │  │  • Heartbeat Management      │ │
         │  │  • UI: /ui                   │ │
         │  └──────────────────────────────┘ │
         │                                   │
         │  ┌──────────────────────────────┐ │
         │  │   Log Service                │ │
         │  │  • Log Aggregation           │ │
         │  │  • Agent Log Tracking        │ │
         │  │  • Dashboard: /logs/ui       │ │
         │  └──────────────────────────────┘ │
         │                                   │
         └───────────────────────────────────┘
```

---

## File Structure

```
ai-infra-nodejs/
├── index.mjs                          # Main orchestrator server
├── package.json                        # Dependencies
├── registry.json                       # Registry database
├── logs.json                           # Logs database
│
├── services/
│   ├── registry.mjs                   # Registry Service class
│   └── log.mjs                        # Log Service class
│
├── views/
│   ├── index.ejs                      # Orchestrator home page
│   ├── dashboard.ejs                  # Agent management dashboard
│   ├── theme.ejs                      # Theme reference
│   ├── registry/
│   │   └── dashboard.ejs              # Registry UI
│   └── logs/
│       ├── dashboard.ejs              # Log aggregator dashboard
│       └── agent.ejs                  # Per-agent logs
│
└── public/
    ├── css/
    │   └── style.css
    └── script.js
```

---

## Key Components

### 1. Orchestrator (index.mjs)

**Responsibilities:**
- Agent lifecycle management (start, stop, install)
- Workspace configuration
- Dashboard UI
- Process management using child_process spawning

**Endpoints:**
- `GET /` - Initial workspace configuration
- `POST /set-workspace` - Update workspace path
- `GET /dashboard` - Agent management dashboard
- `POST /api/control/:action/:agentName` - Control agents
- `GET /api/system-logs` - Fetch system logs
- `GET /api/agent-logs/:agentName` - Fetch agent-specific logs

**Key Functions:**
- `startAgent(agentName, agentDir)` - Start agent process
- `stopAgent(agentName)` - Stop agent process
- `runNpmCommand(command, cwd)` - Execute npm commands

### 2. Registry Service (services/registry.mjs)

**Responsibilities:**
- Agent registration/deregistration
- Service discovery
- Heartbeat monitoring
- Agent health tracking

**API Endpoints:**
- `POST /api/register` - Register new agent
- `POST /deregister` - Remove agent from registry
- `POST /heartbeat` - Update agent heartbeat
- `GET /api/discover/one` - Find single agent by type/capability
- `GET /api/discover/all` - Get all registered agents
- `GET /api/health` - Service health check
- `GET /ui` - Registry dashboard

**Data Structure:**
```json
{
  "agents": [
    {
      "agentId": "TYPE-xxxxx",
      "agentType": "NLP_AGENT",
      "host": "localhost",
      "port": 3002,
      "capabilities": ["nlp", "sentiment"],
      "status": "READY",
      "currentLoad": 0,
      "lastHeartbeat": 1733681234567
    }
  ]
}
```

### 3. Log Service (services/log.mjs)

**Responsibilities:**
- Centralized log aggregation
- Per-agent log tracking
- Log persistence
- Dashboard UI

**API Endpoints:**
- `GET /api/logs/:agentName` - Fetch logs with pagination
- `POST /api/logs/:agentName` - Add single log entry
- `POST /api/logs/:agentName/batch` - Add multiple log entries
- `PUT /api/logs/:agentName/status` - Update agent status
- `DELETE /api/logs/:agentName` - Clear agent logs
- `GET /api/health` - Service health check
- `GET /ui` - Log aggregator dashboard
- `GET /ui/agent/:agentName` - Per-agent log view

**Data Structure:**
```json
{
  "agents": {
    "nlp-ai-agent": {
      "name": "nlp-ai-agent",
      "logs": [
        {
          "id": "nlp-ai-agent-1733681234567",
          "timestamp": "2025-12-08T10:00:00Z",
          "level": "INFO",
          "message": "Agent started",
          "receivedAt": "2025-12-08T10:00:01Z"
        }
      ],
      "status": "Active",
      "createdAt": "2025-12-08T10:00:00Z",
      "lastUpdated": "2025-12-08T10:00:01Z"
    }
  }
}
```

---

## Single Port Architecture Benefits

### **Port 3000 - All Services**

All internal services (Registry + Log Server) share a single Express app running on port 3000:

```javascript
// Main services app
let servicesApp = express();
servicesApp.set('views', path.join(__dirname, 'views'));
servicesApp.set('view engine', 'ejs');

// Mount both services
servicesApp.use('/', registryService.getRouter());
servicesApp.use('/', logService.getRouter());

// Listen on single port
servicesApp.listen(3000);
```

**Benefits:**
✅ Simplified deployment - single server to manage  
✅ Reduced resource consumption - one Node process  
✅ Easier firewall rules - only one port to open  
✅ Simplified routing - no inter-service port mapping  
✅ Modular code - easy to add/remove services  

**Trade-offs Accepted:**
- Less isolation between services (acceptable for internal services)
- Harder to independently scale services (not needed for this use case)

---

## Service Configuration

### Environment Variables

```bash
# Orchestrator configuration
INFRA_PORT=7000                        # Orchestrator port
SERVICES_PORT=3000                     # Registry + Log services port
AGENT_WORKSPACE="D:\projects\ai-agents-workspace"

# Service configuration (embedded in index.mjs)
CONFIG.ORCHESTRATOR_PORT = 7000        # Main UI
CONFIG.SERVICES_PORT = 3000            # Registry + Logs
CONFIG.WORKSPACE = "D:\projects\ai-agents-workspace"
```

### Startup Sequence

1. **Initialize services** on port 3000:
   - Registry Service starts
   - Log Service starts and registers with Registry
   
2. **Initialize Orchestrator** on port 7000:
   - Dashboard loads
   - Agent management ready

3. **User accesses**:
   - Orchestrator UI: http://localhost:7000
   - Registry Dashboard: http://localhost:3000/ui
   - Logs Dashboard: http://localhost:3000/ui (at /logs/ui path)

---

## API Usage Examples

### Register an Agent

```bash
curl -X POST http://localhost:3000/api/register \
  -H "Content-Type: application/json" \
  -d '{
    "agentType": "NLP_AGENT",
    "host": "localhost",
    "port": 3002,
    "capabilities": ["nlp", "sentiment"]
  }'
```

### Send Heartbeat

```bash
curl -X POST http://localhost:3000/api/heartbeat \
  -H "Content-Type: application/json" \
  -d '{
    "agentId": "NLP_AGENT-xxxxx",
    "currentLoad": 0.5,
    "status": "READY"
  }'
```

### Add Log Entry

```bash
curl -X POST http://localhost:3000/api/logs/nlp-ai-agent \
  -H "Content-Type: application/json" \
  -d '{
    "message": "Processing text",
    "level": "INFO"
  }'
```

### Discover Agents

```bash
# Find any ready agent
curl http://localhost:3000/api/discover/one

# Find specific agent type
curl "http://localhost:3000/api/discover/one?type=NLP_AGENT"

# Get all agents
curl http://localhost:3000/api/discover/all
```

---

## Deployment Checklist

- [x] Services split into modular architecture
- [x] Single port (3000) for all services
- [x] Orchestrator on separate port (7000)
- [x] View engine configured for services
- [x] All routes properly mounted
- [x] Environment variables centralized
- [x] Error handling implemented
- [x] Graceful shutdown support

---

## Future Enhancements

1. **Horizontal Scaling** - Deploy services to separate containers
2. **Load Balancing** - Add reverse proxy for load distribution
3. **Authentication** - Add JWT/API key authentication
4. **Metrics** - Integrate Prometheus for monitoring
5. **Persistence** - Upgrade from JSON to database (MongoDB/PostgreSQL)
6. **Clustering** - Support multi-node deployments

---

## Troubleshooting

### View Engine Errors

**Error**: `No default engine was specified and no extension was provided`

**Solution**: Ensure `servicesApp.set('view engine', 'ejs')` is called before mounting routers.

### Port Already in Use

**Error**: `Error: listen EADDRINUSE: address already in use :::3000`

**Solution**: 
```bash
# Kill the process on port 3000
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

### Service Not Responding

**Check health endpoints:**
```bash
curl http://localhost:3000/api/health
curl http://localhost:7000/api/system-logs
```

---

## References

- Express.js: https://expressjs.com/
- EJS Templates: https://ejs.co/
- Node.js Child Process: https://nodejs.org/api/child_process.html
- LowDB: https://github.com/typicode/lowdb
