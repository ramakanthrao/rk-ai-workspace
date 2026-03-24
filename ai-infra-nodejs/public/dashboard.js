// Dashboard JavaScript - Registry check and UI interactions

// Update button visibility based on agent statuses
function updateAllButtonsVisibility() {
    const startBtns = document.querySelectorAll('.start-agent-btn:not([data-agent="ai-agent-registry-server"])');
    const stopBtns = document.querySelectorAll('[id^="stop-agent-btn-"]');
    
    let hasStoppedAgents = false;
    let hasRunningAgents = false;
    
    // Check if any agents are stopped or running
    startBtns.forEach(btn => {
        if (!btn.disabled) {
            hasStoppedAgents = true;
        }
    });
    
    stopBtns.forEach(btn => {
        if (!btn.disabled) {
            hasRunningAgents = true;
        }
    });
    
    // Show Start All if there are stopped agents
    const startAllBtn = document.getElementById('start-all-btn');
    if (startAllBtn) {
        startAllBtn.style.display = hasStoppedAgents ? 'inline-block' : 'none';
    }
    
    // Show Stop All if there are running agents (excluding registry)
    const stopAllBtn = document.getElementById('stop-all-btn');
    if (stopAllBtn) {
        stopAllBtn.style.display = hasRunningAgents ? 'inline-block' : 'none';
    }
}

// Start all agents - registry first, then others (only not running)
async function startAllAgents() {
    const notifications = document.getElementById('notifications');
    const startAllBtn = document.getElementById('start-all-btn');
    
    // Disable the button during operation
    startAllBtn.disabled = true;
    notifications.innerHTML = 'Checking registry server status...';
    
    try {
        // Check if registry is already running
        let registryResponse = await fetch('/api/check-registry', { method: 'GET' });
        let registryData = await registryResponse.json();
        
        if (!registryData.running) {
            // Registry not running, start it first
            notifications.innerHTML = 'Starting registry server first...';
            let response = await fetch('/api/control/start/ai-agent-registry-server', { method: 'POST' });
            let data = await response.json();
            
            if (!response.ok) {
                notifications.innerHTML = `Error starting registry server: ${data.message}`;
                startAllBtn.disabled = false;
                updateAllButtonsVisibility();
                return;
            }
            
            // Wait a moment for registry to start
            await new Promise(resolve => setTimeout(resolve, 3000));
        } else {
            notifications.innerHTML = 'Registry server already running...';
        }
        
        notifications.innerHTML = 'Starting other agents...';
        
        // Get all start buttons for non-registry agents
        const startBtns = document.querySelectorAll('.start-agent-btn:not([data-agent="ai-agent-registry-server"])');
        
        // Start only agents that are not running
        for (let btn of startBtns) {
            if (btn.disabled) {
                continue; // Skip if already running or disabled
            }
            
            const agentName = btn.getAttribute('data-agent');
            await fetch(`/api/control/start/${agentName}`, { method: 'POST' });
            await new Promise(resolve => setTimeout(resolve, 1000)); // Wait between starts
        }
        
        notifications.innerHTML = 'All agents started successfully! Refreshing dashboard in 3s...';
        setTimeout(() => window.location.reload(), 3000);
    } catch (error) {
        notifications.innerHTML = `ERROR: ${error.message}`;
        startAllBtn.disabled = false;
        updateAllButtonsVisibility();
    }
}

// Stop all agents - stop all except registry first, then registry
async function stopAllAgents() {
    const notifications = document.getElementById('notifications');
    const stopAllBtn = document.getElementById('stop-all-btn');
    
    // Disable the button during operation
    stopAllBtn.disabled = true;
    notifications.innerHTML = 'Stopping all agents (excluding registry)...';
    
    try {
        // Get all stop buttons for non-registry agents
        const stopBtns = document.querySelectorAll('[id^="stop-agent-btn-"]');
        
        // Stop all agents except registry sequentially
        for (let btn of stopBtns) {
            if (btn.disabled) {
                continue; // Skip if already stopped
            }
            
            const agentName = btn.id.replace('stop-agent-btn-', '');
            if (agentName === 'ai-agent-registry-server') {
                continue; // Skip registry for now
            }
            
            await fetch(`/api/control/stop/${agentName}`, { method: 'POST' });
            await new Promise(resolve => setTimeout(resolve, 1000)); // Wait between stops
        }
        
        notifications.innerHTML = 'Other agents stopped. Stopping registry server...';
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // Finally stop the registry server
        await fetch('/api/control/stop/ai-agent-registry-server', { method: 'POST' });
        
        notifications.innerHTML = 'All agents stopped successfully! Refreshing dashboard in 3s...';
        setTimeout(() => window.location.reload(), 3000);
    } catch (error) {
        notifications.innerHTML = `ERROR: ${error.message}`;
        stopAllBtn.disabled = false;
        updateAllButtonsVisibility();
    }
}

// Check if ai-agent-registry-server is running (robust)
function checkRegistryServer() {
    fetch('/api/check-registry', { method: 'GET' })
        .then(response => {
            // If server responded with 200 OK treat it as running even if JSON parse fails
            if (!response.ok) {
                return { running: false, status: response.status };
            }
            return response.json().catch(() => ({ running: response.status === 200 }));
        })
        .then(data => {
            const running = !!data.running;
            const startBtns = document.querySelectorAll('.start-agent-btn:not([data-agent="ai-agent-registry-server"])');

            if (!running) {
                // Disable all start buttons except registry server
                startBtns.forEach(btn => {
                    btn.disabled = true;
                    btn.setAttribute('aria-disabled', 'true');
                    btn.title = 'Registry server is not running. Start it first.';
                    btn.classList.add('opacity-50');
                });
                console.debug('Registry check: not running', data);
            } else {
                // Enable start buttons that are not for running agents
                startBtns.forEach(btn => {
                    const status = btn.getAttribute('data-status') || '';
                    // Normalize status comparison
                    if (status.toLowerCase() !== 'running') {
                        btn.disabled = false;
                        btn.removeAttribute('aria-disabled');
                        btn.title = 'Start Agent';
                        btn.classList.remove('opacity-50');
                    }
                });
                console.debug('Registry check: running', data);
            }
        })
        .catch(error => {
            console.error('Error checking registry server:', error);
            // On error, be conservative and disable start buttons
            const startBtns = document.querySelectorAll('.start-agent-btn:not([data-agent="ai-agent-registry-server"])');
            startBtns.forEach(btn => {
                btn.disabled = true;
                btn.setAttribute('aria-disabled', 'true');
                btn.title = 'Registry server is not running. Start it first.';
                btn.classList.add('opacity-50');
            });
        });
}

// Check registry server on page load and recheck periodically
document.addEventListener('DOMContentLoaded', function() {
    checkRegistryServer();
    updateAllButtonsVisibility();
});

// Recheck registry server every 10 seconds
setInterval(function() {
    checkRegistryServer();
    updateAllButtonsVisibility();
}, 10000);

// Initialize tooltips
document.addEventListener('DOMContentLoaded', function() {
    var tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'))
    var tooltipList = tooltipTriggerList.map(function (tooltipTriggerEl) {
        return new bootstrap.Tooltip(tooltipTriggerEl)
    })
    
    // Initialize tooltips for header buttons with data-tooltip attribute
    var headerTooltipList = [].slice.call(document.querySelectorAll('[data-tooltip]'))
    headerTooltipList.forEach(function(element) {
        if (!element.hasAttribute('data-bs-toggle')) {
            new bootstrap.Tooltip(element, {
                placement: 'bottom',
                trigger: 'hover'
            })
        }
    })
});

// Toggle visibility between agent cards and system logs
document.getElementById('toggle-system-logs-btn').addEventListener('click', function () {
    const agentCardsContainer = document.getElementById('agent-cards-container');
    const systemLogsPanel = document.getElementById('system-logs-panel');

    if (systemLogsPanel.style.display === 'block') {
        // Hide system logs and show agent cards
        systemLogsPanel.style.display = 'none';
        agentCardsContainer.style.display = 'flex';
    } else {
        // Show system logs and hide agent cards
        systemLogsPanel.style.display = 'block';
        agentCardsContainer.style.display = 'none';
    }
});

// Add toggle functionality for all agent card bodies and logs
document.querySelectorAll('[id^="toggle-agent-logs-btn-"]').forEach(button => {
    button.addEventListener('click', function () {
        const agentName = this.id.split('toggle-agent-logs-btn-')[1];
        const agentCardBody = document.getElementById(`agent-card-body-${agentName}`);
        const logsContainer = document.getElementById(`logs-${agentName}`);

        if (logsContainer.style.display === 'block') {
            // Hide logs and show agent card body
            logsContainer.style.display = 'none';
            agentCardBody.style.display = 'block';
        } else {
            // Show logs and hide agent card body
            logsContainer.style.display = 'block';
            agentCardBody.style.display = 'none';
        }
    });
});
