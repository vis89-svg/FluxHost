const fs = require('fs');
const path = require('path');

class ConfigLoader {
  constructor() {
    this.configPath = path.join(process.cwd(), 'config.json');
    this.defaultConfig = {
      autoStart: false,
      autoRestart: true,
      tunnelConfigPath: path.join(process.cwd(), 'tunnel.yml'),
      apps: [
        {
          name: 'Example App',
          command: 'node app.js',
          port: 8000,
          cwd: './',
        },
      ],
    };
  }

  /**
   * Load configuration from file
   */
  loadConfig() {
    try {
      // Check if config exists
      if (fs.existsSync(this.configPath)) {
        const rawData = fs.readFileSync(this.configPath, 'utf8');
        const config = JSON.parse(rawData);
        
        // Merge with defaults (in case new fields were added)
        return {
          ...this.defaultConfig,
          ...config,
        };
      } else {
        // Create default config
        this.saveConfig(this.defaultConfig);
        return this.defaultConfig;
      }
    } catch (error) {
      console.error('Error loading config:', error);
      return this.defaultConfig;
    }
  }

  /**
   * Save configuration to file
   */
  saveConfig(config) {
    try {
      const configJson = JSON.stringify(config, null, 2);
      fs.writeFileSync(this.configPath, configJson, 'utf8');
    } catch (error) {
      console.error('Error saving config:', error);
      throw error;
    }
  }

  /**
   * Validate configuration
   */
  validateConfig(config) {
    const errors = [];

    if (!config.apps || !Array.isArray(config.apps)) {
      errors.push('apps must be an array');
    }

    if (config.apps && config.apps.length > 0) {
      config.apps.forEach((app, index) => {
        if (!app.name) errors.push(`App ${index}: name is required`);
        if (!app.command) errors.push(`App ${index}: command is required`);
        if (!app.port) errors.push(`App ${index}: port is required`);
        if (!Number.isInteger(app.port) || app.port < 1 || app.port > 65535) {
          errors.push(`App ${index}: port must be between 1 and 65535`);
        }
      });
    }

    if (!config.tunnelConfigPath) {
      errors.push('tunnelConfigPath is required');
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  /**
   * Get config file path
   */
  getConfigPath() {
    return this.configPath;
  }
}

module.exports = ConfigLoader;
