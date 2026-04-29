let statusCheckInterval;
let uptimeInterval;
let startTime = null;

// Initialize UI on load
window.addEventListener('DOMContentLoaded', () => {
  initializeUI();
  loadConfiguration();
  startStatusPolling();
  startUptimeTimer();
});

const initializeUI = () => {
  // Load initial status
  updateStatus();
  updateLogs();
};

const loadConfiguration = async () => {
  try {
    const result = await window.electronAPI.getConfig();
    if (result.success && result.data) {
      document.getElementById('autoStartCheck').checked = result.data.autoStart || false;
    }
  } catch (error) {
    console.error('Error loading configuration:', error);
  }
};

const handleStart = async () => {
  const startBtn = document.getElementById('startBtn');
  const stopBtn = document.getElementById('stopBtn');
  
  startBtn.disabled = true;
  updateStatusUI('starting');
  
  try {
    const result = await window.electronAPI.startServer();
    if (result.success) {
      updateStatusUI('live');
      startBtn.disabled = true;
      stopBtn.disabled = false;
      startTime = Date.now();
      addLog('✓ Server started successfully', 'success');
    } else {
      updateStatusUI('error');
      addLog(`✗ Failed to start server: ${result.error}`, 'error');
      startBtn.disabled = false;
    }
  } catch (error) {
    updateStatusUI('error');
    addLog(`✗ Error: ${error.message}`, 'error');
    startBtn.disabled = false;
  }
};

const handleStop = async () => {
  const startBtn = document.getElementById('startBtn');
  const stopBtn = document.getElementById('stopBtn');
  
  stopBtn.disabled = true;
  updateStatusUI('stopping');
  
  try {
    const result = await window.electronAPI.stopServer();
    if (result.success) {
      updateStatusUI('offline');
      startBtn.disabled = false;
      stopBtn.disabled = true;
      startTime = null;
      updateUptimeDisplay();
      document.getElementById('publicUrl').value = '';
      document.getElementById('copyUrlBtn').disabled = true;
      addLog('✓ Server stopped', 'info');
    } else {
      updateStatusUI('error');
      addLog(`✗ Failed to stop server: ${result.error}`, 'error');
      stopBtn.disabled = false;
    }
  } catch (error) {
    updateStatusUI('error');
    addLog(`✗ Error: ${error.message}`, 'error');
    stopBtn.disabled = false;
  }
};

const updateStatus = async () => {
  try {
    const result = await window.electronAPI.getStatus();
    if (result.success && result.data) {
      const status = result.data;
      
      // Update overall status
      if (status.overall === 'LIVE') {
        updateStatusUI('live');
      } else if (status.overall === 'STARTING') {
        updateStatusUI('starting');
      } else if (status.overall === 'ERROR') {
        updateStatusUI('error');
      } else {
        updateStatusUI('offline');
      }

      // Update backend status
      document.getElementById('backendStatus').textContent = status.backend || 'Stopped';
      
      // Update tunnel status
      document.getElementById('tunnelStatus').textContent = status.tunnel || 'Disconnected';

      // Update apps list
      updateAppsDisplay(status.apps || []);

      // Update public URL if available
      if (status.overall === 'LIVE' && status.tunnelUrl) {
        document.getElementById('publicUrl').value = status.tunnelUrl;
        document.getElementById('copyUrlBtn').disabled = false;
      }

      // Update button states
      const startBtn = document.getElementById('startBtn');
      const stopBtn = document.getElementById('stopBtn');
      
      if (status.overall === 'LIVE') {
        startBtn.disabled = true;
        stopBtn.disabled = false;
      } else if (status.overall === 'OFFLINE') {
        startBtn.disabled = false;
        stopBtn.disabled = true;
      } else {
        startBtn.disabled = true;
        stopBtn.disabled = true;
      }
    }
  } catch (error) {
    console.error('Error updating status:', error);
  }
};

const updateStatusUI = (status) => {
  const statusIndicator = document.getElementById('statusIndicator');
  const statusText = document.getElementById('statusText');
  const statusDot = statusIndicator.querySelector('.status-dot');

  // Remove all status classes
  statusDot.classList.remove('offline', 'starting', 'live', 'error');

  switch (status) {
    case 'offline':
      statusDot.classList.add('offline');
      statusText.textContent = 'OFFLINE';
      break;
    case 'starting':
      statusDot.classList.add('starting');
      statusText.textContent = 'STARTING';
      break;
    case 'live':
      statusDot.classList.add('live');
      statusText.textContent = 'LIVE';
      break;
    case 'stopping':
      statusDot.classList.add('starting');
      statusText.textContent = 'STOPPING';
      break;
    case 'error':
      statusDot.classList.add('error');
      statusText.textContent = 'ERROR';
      break;
  }
};

const updateAppsDisplay = (apps) => {
  const container = document.getElementById('appsContainer');
  
  if (apps.length === 0) {
    container.innerHTML = '<p class="logs-empty">No applications configured</p>';
    return;
  }

  container.innerHTML = apps.map(app => `
    <div class="app-item">
      <div class="app-info">
        <div class="app-name">${app.name}</div>
        <div class="app-details">Port: ${app.port} • ${app.command}</div>
      </div>
      <div class="app-status ${app.status?.toLowerCase() || 'stopped'}">
        ${app.status || 'STOPPED'}
      </div>
    </div>
  `).join('');
};

const updateLogs = async () => {
  try {
    const result = await window.electronAPI.getLogs();
    if (result.success && result.data) {
      displayLogs(result.data);
    }
  } catch (error) {
    console.error('Error updating logs:', error);
  }
};

const displayLogs = (logs) => {
  const container = document.getElementById('logsContainer');
  
  if (!logs || logs.length === 0) {
    container.innerHTML = '<p class="logs-empty">No logs yet</p>';
    return;
  }

  container.innerHTML = logs.map(log => {
    const timestamp = new Date(log.timestamp).toLocaleTimeString();
    const level = log.level.toLowerCase();
    return `<div class="log-entry ${level}">[${timestamp}] ${log.message}</div>`;
  }).join('');

  // Auto-scroll to bottom
  container.scrollTop = container.scrollHeight;
};

const addLog = (message, level = 'info') => {
  // This adds a log to the display without updating from server
  const container = document.getElementById('logsContainer');
  
  if (container.querySelector('.logs-empty')) {
    container.innerHTML = '';
  }

  const timestamp = new Date().toLocaleTimeString();
  const logEntry = document.createElement('div');
  logEntry.className = `log-entry ${level}`;
  logEntry.textContent = `[${timestamp}] ${message}`;
  container.appendChild(logEntry);
  container.scrollTop = container.scrollHeight;
};

const clearLogs = async () => {
  try {
    const result = await window.electronAPI.clearLogs();
    if (result.success) {
      document.getElementById('logsContainer').innerHTML = 
        '<p class="logs-empty">No logs yet</p>';
      addLog('✓ Logs cleared', 'info');
    }
  } catch (error) {
    addLog(`✗ Error clearing logs: ${error.message}`, 'error');
  }
};

const copyUrl = async () => {
  const urlInput = document.getElementById('publicUrl');
  const url = urlInput.value;

  if (!url) return;

  try {
    await window.electronAPI.copyToClipboard(url);
    
    // Show feedback
    const btn = document.getElementById('copyUrlBtn');
    const originalText = btn.textContent;
    btn.textContent = '✓ Copied!';
    btn.style.backgroundColor = '#28a745';
    
    setTimeout(() => {
      btn.textContent = originalText;
      btn.style.backgroundColor = '';
    }, 2000);

    addLog(`✓ URL copied to clipboard: ${url}`, 'success');
  } catch (error) {
    addLog(`✗ Error copying URL: ${error.message}`, 'error');
  }
};

const handleAutoStartChange = async () => {
  const autoStartCheck = document.getElementById('autoStartCheck');
  try {
    const config = (await window.electronAPI.getConfig()).data;
    config.autoStart = autoStartCheck.checked;
    const result = await window.electronAPI.updateConfig(config);
    if (result.success) {
      addLog(
        `✓ Auto-start ${autoStartCheck.checked ? 'enabled' : 'disabled'}`,
        'info'
      );
    }
  } catch (error) {
    addLog(`✗ Error updating auto-start: ${error.message}`, 'error');
  }
};

const openConfig = () => {
  addLog('ℹ Edit the config.json file in the FluxHost directory to configure apps', 'info');
};

const startStatusPolling = () => {
  // Update status every 2 seconds
  statusCheckInterval = setInterval(updateStatus, 2000);
  
  // Update logs every 3 seconds
  setInterval(updateLogs, 3000);
};

const startUptimeTimer = () => {
  uptimeInterval = setInterval(updateUptimeDisplay, 1000);
};

const updateUptimeDisplay = () => {
  const uptimeElement = document.getElementById('uptime');
  
  if (!startTime) {
    uptimeElement.textContent = '00:00:00';
    return;
  }

  const elapsed = Math.floor((Date.now() - startTime) / 1000);
  const hours = Math.floor(elapsed / 3600);
  const minutes = Math.floor((elapsed % 3600) / 60);
  const seconds = elapsed % 60;

  uptimeElement.textContent = 
    `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
};

// Cleanup on window close
window.addEventListener('beforeunload', () => {
  clearInterval(statusCheckInterval);
  clearInterval(uptimeInterval);
});
