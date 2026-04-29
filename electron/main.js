const { app, BrowserWindow, Menu, ipcMain } = require('electron');
const path = require('path');
const isDev = require('electron-is-dev');
const ProcessManager = require('../manager/ProcessManager');
const ConfigLoader = require('../manager/ConfigLoader');
const Logger = require('../manager/Logger');

const logger = new Logger();
let mainWindow;
let processManager;
let configLoader;

// Handle Squirrel startup on Windows
if (require('electron-squirrel-startup')) {
  app.quit();
}

const createWindow = () => {
  mainWindow = new BrowserWindow({
    width: 900,
    height: 700,
    minWidth: 600,
    minHeight: 500,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
      enableRemoteModule: false,
    },
    icon: path.join(__dirname, '../assets/icon.png'),
  });

  const startURL =
    isDev && process.argv.includes('--dev')
      ? 'http://localhost:3000'
      : `file://${path.join(__dirname, '../electron/index.html')}`;

  mainWindow.loadURL(startURL);

  if (isDev || process.argv.includes('--dev')) {
    mainWindow.webContents.openDevTools();
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
};

const createMenu = () => {
  const template = [
    {
      label: 'File',
      submenu: [
        {
          label: 'Exit',
          accelerator: 'CmdOrCtrl+Q',
          click: () => {
            app.quit();
          },
        },
      ],
    },
    {
      label: 'Edit',
      submenu: [
        { role: 'undo' },
        { role: 'redo' },
        { type: 'separator' },
        { role: 'cut' },
        { role: 'copy' },
        { role: 'paste' },
      ],
    },
    {
      label: 'Help',
      submenu: [
        {
          label: 'About',
          click: () => {
            logger.info('FluxHost - Personal Web Hosting Dashboard v1.0.0');
          },
        },
      ],
    },
  ];

  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
};

app.on('ready', () => {
  try {
    // Initialize configuration and process manager
    configLoader = new ConfigLoader();
    const config = configLoader.loadConfig();
    
    processManager = new ProcessManager(config, logger);
    
    // Setup IPC handlers
    setupIpcHandlers();
    
    createWindow();
    createMenu();

    logger.info('FluxHost started successfully');

    // Auto-start if enabled
    if (config.autoStart) {
      setTimeout(() => {
        processManager.startAll().catch(err => {
          logger.error(`Auto-start failed: ${err.message}`);
        });
      }, 1000);
    }
  } catch (error) {
    logger.error(`Failed to start app: ${error.message}`);
    app.quit();
  }
});

app.on('before-quit', async () => {
  try {
    if (processManager) {
      await processManager.stopAll();
    }
  } catch (error) {
    logger.error(`Error during app shutdown: ${error.message}`);
  }
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

const setupIpcHandlers = () => {
  // Start all processes
  ipcMain.handle('start-server', async () => {
    try {
      const result = await processManager.startAll();
      return { success: true, data: result };
    } catch (error) {
      logger.error(`Start failed: ${error.message}`);
      return { success: false, error: error.message };
    }
  });

  // Stop all processes
  ipcMain.handle('stop-server', async () => {
    try {
      await processManager.stopAll();
      return { success: true };
    } catch (error) {
      logger.error(`Stop failed: ${error.message}`);
      return { success: false, error: error.message };
    }
  });

  // Get current status
  ipcMain.handle('get-status', async () => {
    try {
      const status = processManager.getStatus();
      return { success: true, data: status };
    } catch (error) {
      return { success: false, error: error.message };
    }
  });

  // Get logs
  ipcMain.handle('get-logs', async () => {
    try {
      const logs = logger.getLogs();
      return { success: true, data: logs };
    } catch (error) {
      return { success: false, error: error.message };
    }
  });

  // Clear logs
  ipcMain.handle('clear-logs', async () => {
    try {
      logger.clearLogs();
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  });

  // Get configuration
  ipcMain.handle('get-config', async () => {
    try {
      const config = configLoader.loadConfig();
      return { success: true, data: config };
    } catch (error) {
      return { success: false, error: error.message };
    }
  });

  // Update configuration
  ipcMain.handle('update-config', async (event, newConfig) => {
    try {
      configLoader.saveConfig(newConfig);
      // Reload in process manager
      processManager.updateConfig(newConfig);
      return { success: true };
    } catch (error) {
      logger.error(`Config update failed: ${error.message}`);
      return { success: false, error: error.message };
    }
  });

  // Get tunnel URL
  ipcMain.handle('get-tunnel-url', async () => {
    try {
      const url = processManager.getTunnelUrl();
      return { success: true, data: url };
    } catch (error) {
      return { success: false, error: error.message };
    }
  });

  // Copy to clipboard
  ipcMain.handle('copy-to-clipboard', async (event, text) => {
    try {
      require('electron').clipboard.writeText(text);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  });
};
