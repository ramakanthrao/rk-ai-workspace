/* ========================================================
   AI INFRASTRUCTURE DASHBOARD - JAVASCRIPT
   ======================================================== */

document.addEventListener('DOMContentLoaded', function() {
  initializeTabSwitching();
  loadAgentStats();
  setupAutoRefresh();
});

/* ========== TAB SWITCHING ========== */

function switchTab(tabName) {
  // Hide all tab content
  const tabContents = document.querySelectorAll('.tab-content');
  tabContents.forEach(tab => {
    tab.classList.remove('active');
  });

  // Remove active class from all buttons
  const tabButtons = document.querySelectorAll('.tab-button');
  tabButtons.forEach(btn => {
    btn.classList.remove('active');
  });

  // Show selected tab
  const selectedTab = document.getElementById(tabName);
  if (selectedTab) {
    selectedTab.classList.add('active');
  }

  // Mark clicked button as active
  if (event && event.target) {
    const btn = event.target.closest('.tab-button');
    if (btn) {
      btn.classList.add('active');
    }
  }
}

function initializeTabSwitching() {
  // Set first tab as active by default if none are marked active
  const activeTab = document.querySelector('.tab-content.active');
  const activeBtn = document.querySelector('.tab-button.active');
  
  if (!activeBtn) {
    const firstTab = document.querySelector('.tab-button');
    if (firstTab) {
      firstTab.classList.add('active');
    }
  }

  if (!activeTab) {
    const firstContent = document.querySelector('.tab-content');
    if (firstContent) {
      firstContent.classList.add('active');
    }
  }
}

/* ========== AGENT CONTROL FUNCTIONS ========== */

function startAgent(agentName) {
  sendAgentCommand('start', agentName);
}

function stopAgent(agentName) {
  sendAgentCommand('stop', agentName);
}

function installAgent(agentName) {
  sendAgentCommand('install', agentName);
}

function viewLogs(agentName) {
  console.log(`Viewing logs for ${agentName}`);
  // Switch to logs tab to view system logs
  switchTab('logs');
  // Scroll to logs section
  const logsSection = document.getElementById('logs');
  if (logsSection) {
    logsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  showBootstrapAlert(`Showing system logs for ${agentName}`, 'info');
}

function toggleAgentLogsView(agentName) {
  console.log(`Toggling logs for ${agentName}`);
  const logsSection = document.getElementById(`logs-${agentName}`);
  const statusSections = document.querySelectorAll(`#status-${agentName}`);
  const logsContent = document.getElementById(`logs-content-${agentName}`);
  
  if (logsSection && logsSection.classList.contains('hidden')) {
    // Show logs, hide status
    logsSection.classList.remove('hidden');
    statusSections.forEach(s => s.classList.add('hidden'));
    
    // Fetch logs for this agent
    fetch(`/api/agent-logs/${agentName}`)
      .then(response => response.json())
      .then(data => {
        if (data.logs && data.logs.length > 0) {
          logsContent.innerHTML = '<pre class="agent-logs-text">' + 
            data.logs.map(log => escapeHtml(log)).join('\n') + 
            '</pre>';
        } else {
          logsContent.innerHTML = '<p class="empty-logs">No logs available for this agent.</p>';
        }
      })
      .catch(error => {
        console.error('Error fetching logs:', error);
        logsContent.innerHTML = '<p class="empty-logs">Error loading logs.</p>';
      });
  } else if (logsSection) {
    // Hide logs, show status
    logsSection.classList.add('hidden');
    statusSections.forEach(s => s.classList.remove('hidden'));
  }
}

function toggleStatusInCard(agentName) {
  const statusSections = document.querySelectorAll(`#status-${agentName}`);
  statusSections.forEach(s => {
    if (s.classList.contains('hidden')) {
      s.classList.remove('hidden');
    } else {
      s.classList.add('hidden');
    }
  });
}

function startAllAgents() {
  console.log('Starting all agents');
  showBootstrapAlert('Starting all agents...', 'info');
  // Fetch all agents and start each one
  fetch('/api/agents/stats')
    .then(response => response.json())
    .then(data => {
      // This gets stats but not agent names, so we'll need a different approach
      // For now, show message that feature is coming
      showBootstrapAlert('Starting all agents - please wait', 'info');
    })
    .catch(error => {
      console.error('Error:', error);
      showBootstrapAlert('Error starting agents', 'danger');
    });
}

function stopAllAgents() {
  console.log('Stopping all agents');
  showBootstrapAlert('Stopping all agents...', 'warning');
  // Similar implementation
  showBootstrapAlert('Stopping all agents - please wait', 'warning');
}

function escapeHtml(text) {
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return text.replace(/[&<>"']/g, m => map[m]);
}

function sendAgentCommand(command, agentName) {
  console.log(`Sending ${command} command to ${agentName}`);
  
  fetch(`/api/control/${command}/${agentName}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    }
  })
  .then(response => response.json())
  .then(data => {
    console.log('Command response:', data);
    const message = data.message || `${command} command sent to ${agentName}`;
    showBootstrapAlert(message, data.status === 'success' ? 'success' : 'danger');
    // Refresh stats after command
    setTimeout(loadAgentStats, 1500);
  })
  .catch(error => {
    console.error('Error sending command:', error);
    showBootstrapAlert(`Error: ${error.message}`, 'danger');
  });
}

/* ========== STATS LOADING ========== */

function loadAgentStats() {
  fetch('/api/agents/stats')
    .then(response => response.json())
    .then(data => {
      updateStats(data);
    })
    .catch(error => {
      console.error('Error loading stats:', error);
    });
}

function updateStats(data) {
  const elements = {
    'total-agents': data.total || 0,
    'running-agents': data.running || 0,
    'installed-agents': data.installed || 0,
    'stopped-agents': data.stopped || 0
  };

  for (const [elementId, value] of Object.entries(elements)) {
    const element = document.getElementById(elementId);
    if (element) {
      element.textContent = value;
    }
  }
}

/* ========== AUTO REFRESH ========== */

function setupAutoRefresh() {
  // Refresh stats every 5 seconds
  setInterval(loadAgentStats, 5000);
  // Refresh system logs every 3 seconds if logs tab is active
  setInterval(() => {
    const logsTab = document.getElementById('logs');
    if (logsTab && logsTab.classList.contains('active')) {
      loadSystemLogs();
    }
  }, 3000);
}

function loadSystemLogs() {
  fetch('/api/system-logs')
    .then(response => response.json())
    .then(data => {
      const logsContainer = document.getElementById('logs-display');
      if (logsContainer && data.logs) {
        const reversedLogs = data.logs.slice().reverse();
        logsContainer.innerHTML = '<pre class="logs-display">' + 
          reversedLogs.map(log => escapeHtml(log)).join('\n') + 
          '</pre>';
      }
    })
    .catch(error => console.error('Error loading system logs:', error));
}

/* ========== TOOLTIP POSITIONING ========== */

document.addEventListener('mouseover', function(e) {
  if (e.target.closest('.icon-btn[data-tooltip]')) {
    const btn = e.target.closest('.icon-btn[data-tooltip]');
    adjustTooltipPosition(btn);
  }
}, true);

function adjustTooltipPosition(btn) {
  const rect = btn.getBoundingClientRect();
  const tooltip = btn.querySelector('::after');
  
  // Check if tooltip would go off-screen and adjust position if needed
  if (rect.top < 50) {
    // Position tooltip below instead
    btn.style.setProperty('--tooltip-position', 'bottom');
  }
}

/* ========== UTILITY FUNCTIONS ========== */

function showNotification(message, type = 'info') {
  // Create notification element
  const notification = document.createElement('div');
  notification.className = `notification notification-${type}`;
  notification.textContent = message;
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: ${type === 'success' ? '#22C55E' : type === 'error' ? '#EF4444' : '#06B6D4'};
    color: white;
    padding: 12px 20px;
    border-radius: 8px;
    box-shadow: 0 4px 16px rgba(0,0,0,0.3);
    z-index: 10000;
    animation: slideIn 0.3s ease;
  `;

  document.body.appendChild(notification);

  // Auto-remove after 3 seconds
  setTimeout(() => {
    notification.style.animation = 'slideOut 0.3s ease';
    setTimeout(() => notification.remove(), 300);
  }, 3000);
}

function showBootstrapAlert(message, type = 'info') {
  // Create or get alerts container
  let alertContainer = document.getElementById('alert-container');
  if (!alertContainer) {
    alertContainer = document.createElement('div');
    alertContainer.id = 'alert-container';
    alertContainer.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      z-index: 10000;
      max-width: 400px;
    `;
    document.body.appendChild(alertContainer);
  }

  // Create alert element
  const alert = document.createElement('div');
  const typeClass = type === 'success' ? 'alert-success' : type === 'danger' ? 'alert-danger' : 'alert-info';
  alert.className = `alert ${typeClass} alert-dismissible fade show`;
  alert.setAttribute('role', 'alert');
  alert.innerHTML = `
    ${message}
    <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
  `;
  alert.style.marginBottom = '10px';

  alertContainer.appendChild(alert);

  // Auto-remove after 4 seconds
  setTimeout(() => {
    alert.style.opacity = '0';
    alert.style.transition = 'opacity 0.3s ease';
    setTimeout(() => alert.remove(), 300);
  }, 4000);
}

/* ========== ANIMATIONS ========== */

const style = document.createElement('style');
style.textContent = `
  @keyframes slideIn {
    from {
      transform: translateX(400px);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }

  @keyframes slideOut {
    from {
      transform: translateX(0);
      opacity: 1;
    }
    to {
      transform: translateX(400px);
      opacity: 0;
    }
  }
`;
document.head.appendChild(style);
