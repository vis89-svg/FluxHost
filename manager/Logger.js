const fs = require('fs');
const path = require('path');

class Logger {
  constructor(logFile = null) {
    this.logs = [];
    this.maxLogs = 1000; // Keep last 1000 logs in memory
    this.logFile = logFile || path.join(process.cwd(), 'fluxhost.log');
    this.logLevel = {
      ERROR: 0,
      WARN: 1,
      INFO: 2,
      DEBUG: 3,
    };
    this.currentLevel = this.logLevel.INFO;
  }

  /**
   * Log error message
   */
  error(message) {
    this.log('ERROR', message);
    console.error(`[ERROR] ${message}`);
  }

  /**
   * Log warning message
   */
  warn(message) {
    this.log('WARN', message);
    console.warn(`[WARN] ${message}`);
  }

  /**
   * Log info message
   */
  info(message) {
    this.log('INFO', message);
    console.log(`[INFO] ${message}`);
  }

  /**
   * Log debug message
   */
  debug(message) {
    this.log('DEBUG', message);
    console.debug(`[DEBUG] ${message}`);
  }

  /**
   * Internal log method
   */
  log(level, message) {
    const timestamp = new Date().toISOString();
    const logEntry = {
      timestamp,
      level,
      message,
    };

    // Add to memory logs
    this.logs.push(logEntry);

    // Trim to max size
    if (this.logs.length > this.maxLogs) {
      this.logs.shift();
    }

    // Write to file
    this.writeToFile(timestamp, level, message);
  }

  /**
   * Write log to file
   */
  writeToFile(timestamp, level, message) {
    try {
      const logLine = `[${timestamp}] [${level}] ${message}\n`;
      fs.appendFileSync(this.logFile, logLine, 'utf8');
    } catch (error) {
      console.error('Error writing to log file:', error);
    }
  }

  /**
   * Get all logs
   */
  getLogs() {
    return this.logs;
  }

  /**
   * Clear logs from memory (not file)
   */
  clearLogs() {
    this.logs = [];
  }

  /**
   * Get logs since a specific timestamp
   */
  getLogsSince(timestamp) {
    return this.logs.filter(log => new Date(log.timestamp) >= new Date(timestamp));
  }

  /**
   * Get logs by level
   */
  getLogsByLevel(level) {
    return this.logs.filter(log => log.level === level.toUpperCase());
  }

  /**
   * Set log level
   */
  setLogLevel(level) {
    if (this.logLevel[level.toUpperCase()]) {
      this.currentLevel = this.logLevel[level.toUpperCase()];
    }
  }

  /**
   * Get log file path
   */
  getLogFilePath() {
    return this.logFile;
  }

  /**
   * Clear log file
   */
  clearLogFile() {
    try {
      fs.writeFileSync(this.logFile, '', 'utf8');
    } catch (error) {
      console.error('Error clearing log file:', error);
    }
  }
}

module.exports = Logger;
