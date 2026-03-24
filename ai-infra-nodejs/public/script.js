// public/script.js

// Store agent logs
const agentLogs = {};

function controlAgent(agentName, action) {
    const notifications = document.getElementById('notifications');
    notifications.innerHTML = `Sending command "${action}" to ${agentName}...`;

    fetch(`/api/control/${action}/${agentName}`, { method: 'POST' })
        .then(response => response.json())
        .then(data => {
            notifications.innerHTML = `Success: ${data.message}. Refreshing dashboard in 3s...`;
            setTimeout(() => window.location.reload(), 3000);
        })
        .catch(error => {
            notifications.innerHTML = `ERROR: ${error.message}`;
        });
}

function installDeps(agentName) {
    const notifications = document.getElementById('notifications');
    notifications.innerHTML = `Installing dependencies for ${agentName}...`;

    fetch(`/api/control/install/${agentName}`, { method: 'POST' })
        .then(response => response.json())
        .then(data => {
            notifications.innerHTML = `Success: ${data.message}. Refreshing dashboard in 3s...`;
            setTimeout(() => window.location.reload(), 3000);
        })
        .catch(error => {
            notifications.innerHTML = `ERROR: ${error.message}`;
        });
}

// Initialize log display on page load
document.addEventListener('DOMContentLoaded', function() {
    // Get all agent log containers
    const logContainers = document.querySelectorAll('[id^="log-output-"]');
    
    logContainers.forEach(container => {
        const agentName = container.id.replace('log-output-', '');
        agentLogs[agentName] = [];
        
        // Initialize with placeholder text
        container.textContent = 'Logs will appear here when the agent is running...';
    });
    
    // Poll for agent logs
    setInterval(updateAgentLogs, 1000);
    
    // Poll for system logs
    setInterval(updateSystemLogs, 2000);
});

function updateAgentLogs() {
    // Get all agent names from the log containers
    const logContainers = document.querySelectorAll('[id^="log-output-"]');
    
    logContainers.forEach(container => {
        const agentName = container.id.replace('log-output-', '');
        
        fetch(`/api/agent-logs/${agentName}`)
            .then(response => response.json())
            .then(data => {
                if (data.logs && data.logs.length > 0) {
                    container.textContent = data.logs.join('\n');
                    // Auto-scroll to bottom
                    const logBody = document.getElementById(`logs-body-${agentName}`);
                    if (logBody) {
                        logBody.scrollTop = logBody.scrollHeight;
                    }
                }
            })
            .catch(error => console.error(`Error fetching logs for ${agentName}:`, error));
    });
}

function updateSystemLogs() {
    const systemLogOutput = document.getElementById('system-log-output');
    if (!systemLogOutput) return;
    
    fetch('/api/system-logs')
        .then(response => response.json())
        .then(data => {
            if (data.logs && data.logs.length > 0) {
                systemLogOutput.textContent = data.logs.join('\n');
                // Auto-scroll to bottom
                const systemLogsBody = document.getElementById('system-logs-body');
                if (systemLogsBody) {
                    systemLogsBody.scrollTop = systemLogsBody.scrollHeight;
                }
            }
        })
        .catch(error => console.error('Error fetching system logs:', error));
}

// Function to start all agents could be implemented similarly by looping through known agent names
