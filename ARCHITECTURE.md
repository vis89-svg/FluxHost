# Architecture & Technical Design

## System Architecture

### High-Level Overview

```
┌────────────────────────────────────────────────────────────────┐
│                    User's Personal Laptop                      │
├────────────────────────────────────────────────────────────────┤
│                                                                │
│  ┌──────────────────────────────────────────────────────────┐ │
│  │              FluxHost Desktop Application                │ │
│  │              (Electron + Node.js)                        │ │
│  │                                                          │ │
│  │  ┌────────────────────────────────────────────────────┐ │ │
│  │  │           UI Layer (Renderer Process)             │ │ │
│  │  │                                                    │ │ │
│  │  │  ┌──────────────┐  ┌──────────────┐              │ │ │
│  │  │  │  Dashboard   │  │  Real-time   │              │ │ │
│  │  │  │              │  │  Status UI   │              │ │ │
│  │  │  │ - Start/Stop │  │              │              │ │ │
│  │  │  │ - Status     │  │ - Logs       │              │ │ │
│  │  │  │ - URL Copy   │  │ - Metrics    │              │ │ │
│  │  │  └──────────────┘  └──────────────┘              │ │ │
│  │  └────────────────────────────────────────────────────┘ │ │
│  │                        ↑ ↓                              │ │
│  │                   IPC Bridge (preload.js)              │ │
│  │                        ↑ ↓                              │ │
│  │  ┌────────────────────────────────────────────────────┐ │ │
│  │  │        Main Process (main.js)                      │ │ │
│  │  │                                                    │ │ │
│  │  │  ┌─────────────────────────────────────────────┐  │ │ │
│  │  │  │     ProcessManager Module                   │  │ │ │
│  │  │  │                                             │  │ │ │
│  │  │  │  • Starts/stops processes                  │  │ │ │
│  │  │  │  • Manages lifecycle                       │  │ │ │
│  │  │  │  • Tracks status                           │  │ │ │
│  │  │  │  • Handles errors                          │  │ │ │
│  │  │  └─────────────────────────────────────────────┘  │ │ │
│  │  │                                                    │ │ │
│  │  │  ┌─────────────────────────────────────────────┐  │ │ │
│  │  │  │     ConfigLoader Module                    │  │ │ │
│  │  │  │                                             │  │ │ │
│  │  │  │  • Reads config.json                       │  │ │ │
│  │  │  │  • Validates configuration                 │  │ │ │
│  │  │  │  • Saves settings                          │  │ │ │
│  │  │  └─────────────────────────────────────────────┘  │ │ │
│  │  │                                                    │ │ │
│  │  │  ┌─────────────────────────────────────────────┐  │ │ │
│  │  │  │     Logger Module                          │  │ │ │
│  │  │  │                                             │  │ │ │
│  │  │  │  • Logs all events                         │  │ │ │
│  │  │  │  • Writes to file                          │  │ │ │
│  │  │  │  • Buffers for UI                          │  │ │ │
│  │  │  └─────────────────────────────────────────────┘  │ │ │
│  │  └────────────────────────────────────────────────────┘ │ │
│  │                                                          │ │
│  └──────────────────────────────────────────────────────────┘ │
│           ↓                                              ↓     │
│    ┌──────────────┐                          ┌──────────────────┐
│    │  Node.js     │                          │  cloudflared     │
│    │  Processes   │                          │  tunnel process  │
│    │              │                          │                  │
│    │  - App 1:8000│                          │  Connects to:    │
│    │  - App 2:8001│                          │  Cloudflare Edge │
│    │  - App 3:8002│                          │                  │
│    └──────────────┘                          └──────────────────┘
│           ↓                                              ↓     │
└───────────────────────────────────────────────────────────────┘
           ↓                                              ↓
     Local Localhost                          Cloudflare Edge Network
   (localhost:8000)                                  (Global)
                                                        ↓
                                              Public Internet Users
                                              https://myapp.example.com
```

---

## Module Architecture

### 1. **Electron Main Process (main.js)**

**Responsibilities:**
- Window management
- IPC handler setup
- Application lifecycle
- Graceful shutdown

**Key Methods:**
```javascript
createWindow()           // Create Electron window
setupIpcHandlers()       // Setup all IPC routes
app.on('ready')          // App initialization
app.on('before-quit')    // Cleanup on exit
```

**IPC Routes Exposed:**
- `start-server` → Start all processes
- `stop-server` → Stop all processes
- `get-status` → Get current status
- `get-logs` → Get log entries
- `get-config` → Get configuration
- `update-config` → Save configuration

### 2. **Process Manager (ProcessManager.js)**

**Responsibilities:**
- Start/stop individual apps
- Manage tunnel process
- Track process lifecycle
- Handle auto-restart
- Monitor health

**Key Methods:**
```javascript
startAll()               // Start all configured apps
stopAll()                // Stop all apps
startApp(config)         // Start single app
startTunnel()            // Start cloudflared
getStatus()              // Return current status
getTunnelUrl()           // Return tunnel URL
```

**Process Tracking:**
```
this.processes = Map {
  'App1' → ChildProcess,
  'App2' → ChildProcess,
  'App3' → ChildProcess
}

this.tunnelProcess = ChildProcess
```

### 3. **Config Loader (ConfigLoader.js)**

**Responsibilities:**
- Load config.json
- Validate configuration
- Save configuration
- Provide defaults

**Config Structure:**
```javascript
{
  autoStart: boolean,
  autoRestart: boolean,
  tunnelConfigPath: string,
  apps: [
    {
      name: string,
      command: string,
      port: number,
      cwd: string
    }
  ]
}
```

### 4. **Logger (Logger.js)**

**Responsibilities:**
- Log all events
- Maintain in-memory buffer (1000 logs)
- Write to file
- Provide filtering methods

**Log Entry Structure:**
```javascript
{
  timestamp: ISO-8601,
  level: 'ERROR' | 'WARN' | 'INFO' | 'DEBUG',
  message: string
}
```

### 5. **Renderer (renderer.js)**

**Responsibilities:**
- UI state management
- Real-time status polling
- Event handling
- User interactions

**Polling Intervals:**
- Status: 2 seconds
- Logs: 3 seconds
- Uptime: 1 second

---

## Data Flow

### Starting Server

```
User clicks START button
           ↓
    renderer.js handleStart()
           ↓
    window.electronAPI.startServer() [IPC]
           ↓
    main.js 'start-server' handler
           ↓
    ProcessManager.startAll()
           ↓
    ├─ startApp(app1) → spawn('node', ...)
    ├─ startApp(app2) → spawn('node', ...)
    └─ startTunnel() → spawn('cloudflared', ...)
           ↓
    Logger captures stdout/stderr
           ↓
    ProcessManager.getStatus() updates
           ↓
    UI polls status (2 sec interval)
           ↓
    renderer.js updateStatus()
           ↓
    Dashboard shows LIVE status
```

### Stopping Server

```
User clicks STOP button
           ↓
    renderer.js handleStop()
           ↓
    window.electronAPI.stopServer() [IPC]
           ↓
    main.js 'stop-server' handler
           ↓
    ProcessManager.stopAll()
           ↓
    ├─ stopProcess(tunnel) → graceful kill
    ├─ stopProcess(app1) → graceful kill
    └─ stopProcess(app2) → graceful kill
           ↓
    Logger captures exit events
           ↓
    ProcessManager.getStatus() updates
           ↓
    UI polls status (2 sec interval)
           ↓
    renderer.js updateStatus()
           ↓
    Dashboard shows OFFLINE status
```

### Process Auto-Restart

```
App crashes or exits
           ↓
    Process.on('exit') fired
           ↓
    Logger.error() called
           ↓
    Check config.autoRestart = true
           ↓
    Wait 3 seconds
           ↓
    ProcessManager.startApp() called
           ↓
    New process spawned
           ↓
    Cycle repeats if crash again
```

---

## Error Handling Strategy

### 1. **Port Already in Use**

```javascript
ProcessManager.isPortInUse(port)
  ├─ Try to listen on port
  ├─ Port available → return false
  └─ Port in use → return true
       ↓
  Logger.warn() triggered
       ↓
  UI shows warning
```

### 2. **Process Crash**

```javascript
Process.on('exit')
  ├─ Check exit code
  ├─ Log error with code
  ├─ Remove from processes Map
  ├─ Check autoRestart config
  └─ Schedule restart if enabled
```

### 3. **Tunnel Failure**

```javascript
Tunnel.on('error') or Tunnel.on('exit')
  ├─ Logger.error() called
  ├─ tunnelProcess = null
  ├─ tunnelUrl = null
  └─ UI status updates to ERROR
```

### 4. **Configuration Error**

```javascript
ConfigLoader.loadConfig()
  ├─ File missing → use defaults
  ├─ Invalid JSON → show error, use defaults
  └─ Missing fields → apply defaults
```

---

## File Structure

```
FluxHost/
│
├── electron/                          # Electron app code
│   ├── main.js                        # Main process (IPC setup)
│   ├── preload.js                     # IPC bridge (context isolation)
│   ├── renderer.js                    # UI logic & polling
│   ├── index.html                     # UI template
│   ├── styles.css                     # UI styling
│   └── assets/                        # Icons, images
│
├── manager/                           # Core business logic
│   ├── ProcessManager.js              # Process lifecycle management
│   ├── ConfigLoader.js                # Configuration handling
│   └── Logger.js                      # Logging system
│
├── apps/                              # Example applications
│   └── example-app.js                 # Express example
│
├── config/                            # Configuration files
│   └── (autogenerated at runtime)
│
├── scripts/                           # Utility scripts
│   └── install-cloudflared.js         # Cloudflared installer
│
├── config.json                        # App configuration
├── tunnel.yml                         # Tunnel configuration
├── package.json                       # Dependencies
│
├── README.md                          # Full documentation
├── QUICKSTART.md                      # Quick start guide
├── SETUP_WINDOWS.md                   # Windows setup
├── CLOUDFLARE_SETUP.md                # Cloudflare guide
├── EXAMPLES.md                        # Usage examples
└── ARCHITECTURE.md                    # This file
```

---

## Configuration File Formats

### config.json

```json
{
  "autoStart": false,
  "autoRestart": true,
  "tunnelConfigPath": "./tunnel.yml",
  "apps": [
    {
      "name": "App Name",
      "command": "node app.js",
      "port": 8000,
      "cwd": "./"
    }
  ]
}
```

**Validation Rules:**
- `apps` must be array
- Each app must have: `name`, `command`, `port`, `cwd`
- `port` must be 1-65535
- `command` must be non-empty string

### tunnel.yml

```yaml
tunnel: tunnel-id
credentials-file: /path/to/credentials.json

ingress:
  - hostname: domain1.example.com
    service: http://localhost:8000
  - hostname: domain2.example.com
    service: http://localhost:8001
  - service: http_status:404
```

---

## Process Lifecycle

### App Process

```
Idle → Spawning → Running → (optional: Auto-restart on crash) → Stopped
       ↓                                                              ↓
    Wait 2s for                                                  Cleanup
    startup                                                     Resources


States:
  - SPAWNING: Process created, waiting to start
  - RUNNING: Process running, stdout/stderr captured
  - STOPPED: Process exited or killed
  - ERROR: Process error (non-zero exit code)
```

### Tunnel Process

```
Idle → Spawning → Connected → Running → Disconnected → Stopped
       ↓            ↓          ↓         ↓              ↓
    Create       Authenticate Get URL  Connection   Cleanup
    Process      with CF              Lost         Resources

URL detected in stdout:
https://tunnel-id.cfargotunnel.com
        ↓
Stored in tunnelUrl variable
        ↓
Displayed in UI
```

---

## Performance Considerations

### Memory Usage

- **Base:** ~100-150 MB (Electron + Node.js)
- **Per App:** ~50-200 MB (depends on app)
- **Tunnel:** ~20-30 MB
- **Logs Buffer:** ~10 MB (1000 entries)

### CPU Usage

- **Idle:** ~1-2% (polling every 2 seconds)
- **Starting:** ~10-20% (spawning processes)
- **Running:** 0-5% (depends on app activity)

### Disk I/O

- **Log File:** ~100 KB/hour (typical activity)
- **Config:** 1-5 KB
- **Total:** Minimal disk impact

---

## Security Architecture

### Isolation Layers

```
User Input → HTML/CSS (no execution)
              ↓
         Renderer Process (sandboxed)
              ↓
         IPC Bridge (context isolation)
              ↓
         Main Process (trusted)
              ↓
         Subprocess (isolated)
```

### IPC Security

- **Context Isolation:** Enabled
- **Node Integration:** Disabled
- **Preload Bridge:** Explicit method exposure
- **No eval():** Anywhere in codebase

### Process Isolation

- Apps run as child processes (separate PID)
- Standard input/output captured
- Standard error captured
- File system access limited to project

---

## Development Notes

### Adding New Feature

Example: Add "health check" feature

1. **Create Logger entry:**
   ```javascript
   logger.info('[HealthCheck] Server is healthy');
   ```

2. **Update ProcessManager:**
   ```javascript
   healthCheck() {
     // Ping localhost:PORT
     // Update status
   }
   ```

3. **Add IPC handler:**
   ```javascript
   ipcMain.handle('health-check', () => {
     return processManager.healthCheck();
   });
   ```

4. **Update renderer:**
   ```javascript
   const health = await window.electronAPI.healthCheck();
   displayHealth(health);
   ```

5. **Update UI:**
   ```html
   <div id="healthStatus"><!-- Will be populated --></div>
   ```

### Common Tasks

**Debug subprocess:**
```javascript
const proc = spawn('node', ['app.js'], {
  stdio: 'inherit'  // Shows output in FluxHost console
});
```

**Kill all children on exit:**
```javascript
process.on('exit', () => {
  for (const proc of processManager.processes.values()) {
    proc.kill('SIGTERM');
  }
});
```

**Listen to subprocess events:**
```javascript
process.on('data', (chunk) => {
  logger.info(chunk.toString());
});
```

---

## Testing Architecture

### Unit Tests

```
/test
├── ProcessManager.test.js
├── ConfigLoader.test.js
└── Logger.test.js
```

### Integration Tests

```javascript
// Start real processes
// Check status updates
// Verify logs captured
// Test error handling
```

### E2E Tests

```
// Run FluxHost
// Click buttons
// Verify UI updates
// Check processes running
```

---

## Deployment Architecture

### Building

```bash
npm run build
  ├─ Package Electron app
  ├─ Bundle Node.js
  ├─ Create installer
  └─ Sign (optional)
```

### Distribution

```
Windows: .exe installer + portable .exe
macOS: .dmg installer
Linux: .AppImage or .deb
```

---

## Future Improvements

### Proposed Enhancements

1. **System Service Mode**
   - Run as Windows service
   - Start on boot without user login

2. **Advanced Monitoring**
   - CPU/Memory per app
   - Network bandwidth
   - Uptime statistics

3. **Webhooks**
   - Alert on crash
   - Stats to external service

4. **Teams Integration**
   - Share URL to Slack
   - Microsoft Teams integration

5. **Load Balancing**
   - Multiple tunnel instances
   - Failover support

---

## Glossary

| Term | Definition |
|------|-----------|
| **IPC** | Inter-Process Communication (Electron bridge) |
| **Child Process** | Subprocess spawned by Node.js |
| **Tunnel** | Cloudflare connection exposing local port |
| **Ingress** | Traffic routing rules in tunnel.yml |
| **CNAME** | DNS record type used for tunnel routing |
| **Cloudflared** | Cloudflare tunnel client application |
| **Preload** | Script that runs in renderer context |
| **Context Isolation** | Electron security feature |
| **stdout/stderr** | Standard output/error streams |

---

**Document Version:** 1.0
**Last Updated:** 2024
