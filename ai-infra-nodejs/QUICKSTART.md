# Quick Start Guide

## Installation

```bash
cd ai-infra-nodejs
npm install
```

## Start the Infrastructure

```bash
npm start
```

## Access Points

| Component | URL | Purpose |
|-----------|-----|---------|
| **Orchestrator** | http://localhost:7000 | Main dashboard - agent management |
| **Registry** | http://localhost:3000/ui | Service discovery - registered agents |
| **Logs** | http://localhost:3000/ui/logs | Log aggregation - agent logs |

## Key Ports

- **7000** - Orchestrator (Agent control & dashboard)
- **3000** - Services (Registry + Logs)
- **3001** - API Gateway Agent
- **3002** - NLP AI Agent
- **3003** - Data Aggregator AI Agent
- **3004** - Chat UI App

## Common Tasks

### Start an Agent
1. Go to http://localhost:7000/dashboard
2. Click "Start" button for the agent
3. Monitor logs in real-time

### View Agent Logs
1. Go to http://localhost:3000/ui/logs
2. Select an agent from the list
3. View all logs with pagination

### Register a Custom Agent
```bash
curl -X POST http://localhost:3000/api/register \
  -H "Content-Type: application/json" \
  -d '{
    "agentType": "MY_AGENT",
    "host": "localhost",
    "port": 3010,
    "capabilities": ["custom"]
  }'
```

### Send Logs from Agent
```bash
curl -X POST http://localhost:3000/api/logs/my-agent \
  -H "Content-Type: application/json" \
  -d '{
    "message": "Task completed",
    "level": "INFO"
  }'
```

### Send Agent Heartbeat
```bash
curl -X POST http://localhost:3000/api/heartbeat \
  -H "Content-Type: application/json" \
  -d '{
    "agentId": "MY_AGENT-xxxxx",
    "currentLoad": 0.3,
    "status": "READY"
  }'
```

## Troubleshooting

### Port Already in Use
```bash
# Find and kill process on port 3000 or 7000
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

### Dependencies Missing
```bash
# Clear and reinstall
rm -r node_modules package-lock.json
npm install
```

### View Engine Error
Check that `servicesApp.set('view engine', 'ejs')` is in index.mjs

## Architecture

```
┌─────────────────────────────────────────┐
│      Orchestrator (Port 7000)           │
│  • Agent management                     │
│  • Dashboard UI                         │
└──────────────────┬──────────────────────┘
                   │
                   ▼
    ┌──────────────────────────────────┐
    │   Services (Port 3000)           │
    │                                  │
    │  ┌────────────────────────────┐  │
    │  │  Registry Service          │  │
    │  │  • Service discovery       │  │
    │  │  • Agent registration      │  │
    │  └────────────────────────────┘  │
    │                                  │
    │  ┌────────────────────────────┐  │
    │  │  Log Service               │  │
    │  │  • Log aggregation         │  │
    │  │  • Dashboard               │  │
    │  └────────────────────────────┘  │
    └──────────────────────────────────┘
```

## API Reference

### Registry API

**Register Agent**
```
POST /api/register
{
  "agentType": "NLP",
  "host": "localhost",
  "port": 3002,
  "capabilities": ["nlp", "sentiment"]
}
```

**Discover Agents**
```
GET /api/discover/one?type=NLP          # Find one agent
GET /api/discover/all                    # Find all agents
```

**Heartbeat**
```
POST /api/heartbeat
{
  "agentId": "NLP-xxxxx",
  "currentLoad": 0.5,
  "status": "READY"
}
```

### Log Service API

**Add Log**
```
POST /api/logs/:agentName
{
  "message": "Something happened",
  "level": "INFO"
}
```

**Get Logs**
```
GET /api/logs/:agentName?limit=50&offset=0
```

**Batch Add**
```
POST /api/logs/:agentName/batch
{
  "logs": [
    { "message": "First log", "level": "INFO" },
    { "message": "Second log", "level": "ERROR" }
  ]
}
```

## Files Overview

```
ai-infra-nodejs/
├── index.mjs                 # Main orchestrator
├── package.json              # Dependencies
├── registry.json             # Registry database
├── logs.json                 # Logs database
├── ARCHITECTURE.md           # Detailed architecture
├── IMPLEMENTATION_SUMMARY.md # What was refactored
├── QUICKSTART.md             # This file
│
├── services/
│   ├── registry.mjs          # Registry service
│   └── log.mjs               # Log service
│
├── views/
│   ├── index.ejs             # Home page
│   ├── dashboard.ejs         # Agent dashboard
│   ├── registry/dashboard.ejs
│   └── logs/
│       ├── dashboard.ejs
│       └── agent.ejs
│
└── public/
    ├── css/style.css
    └── script.js
```

## Support

For issues or questions:
1. Check ARCHITECTURE.md for detailed info
2. Check IMPLEMENTATION_SUMMARY.md for changes
3. Review error logs in terminal output
4. Verify all ports are available
5. Ensure Node.js 16+ is installed

---

**Ready to go!** 🚀
