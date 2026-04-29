const { spawn, exec } = require('child_process');
const path = require('path');
const fs = require('fs');
const os = require('os');

class ProcessManager {
  constructor(config, logger) {
    this.config = config;
    this.logger = logger;
    this.processes = new Map(); // appName -> process object
    this.tunnelProcess = null;
    this.isRunning = false;
    this.tunnelUrl = null;
    this.startTime = null;
  }

  /**
   * Start all configured apps and tunnel
   */
  async startAll() {
    if (this.isRunning) {
      throw new Error('Server is already running');
    }

    this.logger.info('Starting server...');
    this.startTime = Date.now();

    try {
      // Start all configured apps
      if (this.config.apps && Array.isArray(this.config.apps)) {
        for (const appConfig of this.config.apps) {
          await this.startApp(appConfig);
        }
      }

      // Give apps time to start
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Start tunnel
      await this.startTunnel();

      this.isRunning = true;
      this.logger.info('Server started successfully');
      return { success: true, message: 'All processes started' };
    } catch (error) {
      this.logger.error(`Failed to start server: ${error.message}`);
      await this.stopAll();
      throw error;
    }
  }

  /**
   * Stop all processes and tunnel
   */
  async stopAll() {
    this.logger.info('Stopping server...');

    try {
      // Stop tunnel first
      if (this.tunnelProcess) {
        await this.stopProcess(this.tunnelProcess, 'tunnel');
        this.tunnelProcess = null;
        this.tunnelUrl = null;
      }

      // Stop all apps
      for (const [appName, process] of this.processes.entries()) {
        await this.stopProcess(process, appName);
      }

      this.processes.clear();
      this.isRunning = false;
      this.startTime = null;

      this.logger.info('Server stopped successfully');
      return { success: true };
    } catch (error) {
      this.logger.error(`Error stopping server: ${error.message}`);
      throw error;
    }
  }

  /**
   * Start a single application
   */
  async startApp(appConfig) {
    return new Promise((resolve, reject) => {
      try {
        const { name, command, port, cwd } = appConfig;
        
        this.logger.info(`Starting app: ${name}`);

        // Check if port is already in use
        this.isPortInUse(port).then(inUse => {
          if (inUse) {
            this.logger.warn(`Port ${port} is already in use for app ${name}`);
          }
        });

        // Parse command
        const commandParts = command.split(' ');
        const executable = commandParts[0];
        const args = commandParts.slice(1);

        // Determine working directory
        const workingDir = cwd || process.cwd();

        // Start process
        const process = spawn(executable, args, {
          cwd: workingDir,
          stdio: ['ignore', 'pipe', 'pipe'],
          detached: false,
          shell: true,
        });

        // Handle stdout
        process.stdout.on('data', (data) => {
          this.logger.info(`[${name}] ${data.toString().trim()}`);
        });

        // Handle stderr
        process.stderr.on('data', (data) => {
          this.logger.warn(`[${name}] ${data.toString().trim()}`);
        });

        // Handle process exit
        process.on('exit', (code) => {
          this.logger.error(`App ${name} exited with code ${code}`);
          this.processes.delete(name);
          
          // Auto-restart if configured
          if (this.config.autoRestart && this.isRunning) {
            setTimeout(() => {
              this.logger.info(`Auto-restarting ${name}...`);
              this.startApp(appConfig).catch(err => {
                this.logger.error(`Failed to auto-restart ${name}: ${err.message}`);
              });
            }, 3000);
          }
        });

        // Handle errors
        process.on('error', (error) => {
          this.logger.error(`Failed to start ${name}: ${error.message}`);
          reject(error);
        });

        // Store process reference
        this.processes.set(name, process);
        this.logger.info(`App ${name} started (PID: ${process.pid})`);
        
        resolve({ name, pid: process.pid, port });
      } catch (error) {
        reject(error);
      }
    });
  }

  /**
   * Start Cloudflare tunnel
   */
  async startTunnel() {
    return new Promise((resolve, reject) => {
      try {
        const tunnelConfigPath = this.config.tunnelConfigPath || 
          path.join(process.cwd(), 'tunnel.yml');

        // Verify tunnel config exists
        if (!fs.existsSync(tunnelConfigPath)) {
          throw new Error(`Tunnel config not found: ${tunnelConfigPath}`);
        }

        this.logger.info(`Starting tunnel with config: ${tunnelConfigPath}`);

        // Start cloudflared process
        const tunnel = spawn('cloudflared', ['tunnel', 'run'], {
          cwd: path.dirname(tunnelConfigPath),
          stdio: ['ignore', 'pipe', 'pipe'],
          detached: false,
          shell: true,
        });

        // Capture tunnel URL from output
        let tunnelUrlFound = false;
        tunnel.stdout.on('data', (data) => {
          const output = data.toString();
          this.logger.info(`[Tunnel] ${output.trim()}`);

          // Try to extract tunnel URL
          if (!tunnelUrlFound) {
            const urlMatch = output.match(/https:\/\/[^\s]+/);
            if (urlMatch) {
              this.tunnelUrl = urlMatch[0];
              tunnelUrlFound = true;
              this.logger.info(`Tunnel URL detected: ${this.tunnelUrl}`);
            }
          }
        });

        tunnel.stderr.on('data', (data) => {
          this.logger.warn(`[Tunnel] ${data.toString().trim()}`);
        });

        tunnel.on('exit', (code) => {
          this.logger.error(`Tunnel process exited with code ${code}`);
          this.tunnelProcess = null;
          this.tunnelUrl = null;
        });

        tunnel.on('error', (error) => {
          this.logger.error(`Tunnel error: ${error.message}`);
          reject(error);
        });

        this.tunnelProcess = tunnel;
        this.logger.info(`Tunnel started (PID: ${tunnel.pid})`);
        
        // Resolve after 3 seconds (give time to get URL)
        setTimeout(resolve, 3000);
      } catch (error) {
        reject(error);
      }
    });
  }

  /**
   * Stop a single process gracefully
   */
  async stopProcess(process, name) {
    return new Promise((resolve) => {
      if (!process) {
        resolve();
        return;
      }

      this.logger.info(`Stopping ${name}...`);

      // Try graceful kill first
      try {
        if (process.pid) {
          if (process.platform === 'win32') {
            exec(`taskkill /PID ${process.pid} /T /F`, (error) => {
              if (error) {
                this.logger.warn(`Error killing process ${name}: ${error.message}`);
              }
              resolve();
            });
          } else {
            process.kill('SIGTERM');
            setTimeout(() => {
              if (!process.killed) {
                process.kill('SIGKILL');
              }
              resolve();
            }, 2000);
          }
        }
      } catch (error) {
        this.logger.error(`Error stopping ${name}: ${error.message}`);
        resolve();
      }
    });
  }

  /**
   * Get current status
   */
  getStatus() {
    const backendRunning = this.processes.size > 0;
    const tunnelRunning = this.tunnelProcess && !this.tunnelProcess.killed;

    let overall = 'OFFLINE';
    if (backendRunning && tunnelRunning) {
      overall = 'LIVE';
    } else if (backendRunning || tunnelRunning) {
      overall = 'STARTING';
    } else if (!backendRunning && !tunnelRunning && this.startTime) {
      overall = 'ERROR';
    }

    const apps = [];
    if (this.config.apps && Array.isArray(this.config.apps)) {
      for (const appConfig of this.config.apps) {
        const isRunning = this.processes.has(appConfig.name);
        apps.push({
          name: appConfig.name,
          port: appConfig.port,
          command: appConfig.command,
          status: isRunning ? 'RUNNING' : 'STOPPED',
        });
      }
    }

    return {
      overall,
      backend: backendRunning ? 'Running' : 'Stopped',
      tunnel: tunnelRunning ? 'Connected' : 'Disconnected',
      tunnelUrl: this.tunnelUrl,
      apps,
      timestamp: Date.now(),
    };
  }

  /**
   * Get tunnel URL
   */
  getTunnelUrl() {
    return this.tunnelUrl;
  }

  /**
   * Update configuration
   */
  updateConfig(newConfig) {
    this.config = newConfig;
  }

  /**
   * Check if port is in use
   */
  async isPortInUse(port) {
    return new Promise((resolve) => {
      const server = require('net').createServer()
        .once('error', () => resolve(true))
        .once('listening', () => {
          server.close();
          resolve(false);
        })
        .listen(port);
    });
  }
}

module.exports = ProcessManager;
