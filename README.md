# FluxHost - Personal Web Hosting Dashboard

## Overview

FluxHost is a lightweight Electron desktop application that transforms your personal laptop into a temporary web hosting server. It automatically exposes your local applications to the internet via Cloudflare Tunnel, providing a stable public URL that persists across restarts.

**Key Features:**
- ✅ Start/stop your web server from a single button
- ✅ Automatic Cloudflare Tunnel integration
- ✅ Public URL that doesn't change
- ✅ Multi-app support (run multiple projects)
- ✅ Real-time status monitoring and logs
- ✅ Auto-start on system boot
- ✅ Process auto-restart on crash
- ✅ Windows-first (cross-platform ready)

---

## Quick Start

### Prerequisites

1. **Node.js 14+** - [Download](https://nodejs.org/)
2. **Cloudflare Account** - [Sign up](https://dash.cloudflare.com/sign-up) (Free plan works)
3. **Domain** - A domain you control (or use Cloudflare's free domain)

### Installation

1. **Clone or download FluxHost:**
   ```bash
   cd FluxHost
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Install Cloudflared:**
   ```bash
   npm run install-cloudflared
   ```
   Or manually: [Download Cloudflared](https://developers.cloudflare.com/cloudflare-one/connections/connect-apps/install-and-setup/)

4. **Set up Cloudflare Tunnel:**

   a. Authenticate with Cloudflare:
   ```bash
   cloudflared tunnel login
   ```

   b. Create a tunnel:
   ```bash
   cloudflared tunnel create my-tunnel
   ```
   
   c. Note the tunnel ID and update `tunnel.yml`

   d. Create DNS CNAME records:
   - Login to Cloudflare dashboard
   - Go to DNS settings
   - Create a CNAME record: `example.yourdomain.com` → `my-tunnel-id.cfargotunnel.com`

5. **Update configuration:**

   Edit `config.json`:
   ```json
   {
     "autoStart": false,
     "autoRestart": true,
     "tunnelConfigPath": "./tunnel.yml",
     "apps": [
       {
         "name": "My App",
         "command": "node app.js",
         "port": 8000,
         "cwd": "./apps"
       }
     ]
   }
   ```

6. **Update tunnel config:**

   Edit `tunnel.yml`:
   ```yaml
   tunnel: YOUR_TUNNEL_ID
   credentials-file: /path/to/credentials.json

   ingress:
     - hostname: myapp.example.com
       service: http://localhost:8000
     - service: http_status:404
   ```

7. **Start FluxHost:**
   ```bash
   npm start
   ```

---

## How It Works

### Architecture

```
┌─────────────────────────────────────────────────┐
│           User's Laptop                         │
├─────────────────────────────────────────────────┤
│                                                 │
│  ┌──────────────────────────────────────────┐  │
│  │   FluxHost Desktop App (Electron)        │  │
│  │                                          │  │
│  │  ┌────────────────────────────────────┐  │  │
│  │  │        UI Dashboard                │  │  │
│  │  │  - Start/Stop buttons              │  │  │
│  │  │  - Status display                  │  │  │
│  │  │  - Public URL                      │  │  │
│  │  │  - Real-time logs                  │  │  │
│  │  └────────────────────────────────────┘  │  │
│  │                    ↓                      │  │
│  │  ┌────────────────────────────────────┐  │  │
│  │  │   Process Manager                  │  │  │
│  │  │  - Starts Node.js backends         │  │  │
│  │  │  - Manages cloudflared tunnel      │  │  │
│  │  │  - Monitors processes              │  │  │
│  │  └────────────────────────────────────┘  │  │
│  └──────────────────────────────────────────┘  │
│          ↓                              ↓       │
│    ┌──────────────┐         ┌──────────────────┐
│    │ Node.js App  │         │ cloudflared      │
│    │ :8000        │         │ tunnel           │
│    └──────────────┘         └──────────────────┘
│          ↓                              ↓       │
└─────────────────────────────────────────────────┘
           ↓                              ↓
        Internet                    Cloudflare
                                    Edge Network
                                         ↓
                                   Your Public URL
                                   (myapp.example.com)
```

### Flow

1. **User clicks START:**
   - FluxHost spawns Node.js process (backend server)
   - FluxHost spawns cloudflared process
   - Dashboard shows "LIVE" when both are running
   - Public URL becomes accessible

2. **User shares public URL:**
   - Anyone on internet can visit: `https://myapp.example.com`
   - Traffic goes: Browser → Cloudflare → cloudflared tunnel → localhost:8000

3. **User clicks STOP:**
   - Both processes are killed gracefully
   - Public URL becomes unreachable
   - Status shows "OFFLINE"

4. **System restart:**
   - If auto-start enabled, processes start automatically on boot
   - Same public URL works again (no changes needed)

---

## Configuration

### config.json

```json
{
  "autoStart": false,                    // Auto-start servers on app launch
  "autoRestart": true,                   // Auto-restart crashed apps
  "tunnelConfigPath": "./tunnel.yml",    // Path to tunnel config
  "apps": [
    {
      "name": "My Website",              // Display name
      "command": "node server.js",       // Start command
      "port": 8000,                      // Local port
      "cwd": "./website"                 // Working directory
    },
    {
      "name": "API Server",
      "command": "python app.py",
      "port": 8001,
      "cwd": "./api"
    }
  ]
}
```

### tunnel.yml

```yaml
tunnel: abc123def456ghi789jkl  # Your tunnel ID
credentials-file: ~/.cloudflared/abc123def456ghi789jkl.json

ingress:
  # Route traffic by hostname
  - hostname: website.yourdomain.com
    service: http://localhost:8000
  
  - hostname: api.yourdomain.com
    service: http://localhost:8001
  
  # Optional: SSH access
  - hostname: ssh.yourdomain.com
    service: ssh://localhost:22
  
  # Catch-all: return 404 for anything else
  - service: http_status:404
```

---

## Multi-App Setup

### Example: Two Projects

**config.json:**
```json
{
  "apps": [
    {
      "name": "React App",
      "command": "npm start",
      "port": 3000,
      "cwd": "./react-app"
    },
    {
      "name": "Python API",
      "command": "python -m flask run",
      "port": 5000,
      "cwd": "./flask-api"
    }
  ]
}
```

**tunnel.yml:**
```yaml
ingress:
  - hostname: portfolio.example.com
    service: http://localhost:3000
  
  - hostname: api.example.com
    service: http://localhost:5000
  
  - service: http_status:404
```

**Cloudflare DNS:**
- `portfolio.example.com` → CNAME to tunnel
- `api.example.com` → CNAME to tunnel

---

## Auto-Start on Windows Boot

### Method 1: Windows Task Scheduler (Recommended)

1. Open **Task Scheduler**
2. Create Basic Task:
   - Name: "FluxHost"
   - Trigger: "At startup"
   - Action: "Start a program"
   - Program: `C:\Users\YourName\AppData\Local\Programs\fluxhost\fluxhost.exe`
   - Check: "Run whether user is logged in or not"

### Method 2: Startup Folder

1. Press `Win + R`, type: `shell:startup`
2. Create shortcut to `fluxhost.exe` in the opened folder

### Method 3: Using FluxHost Settings

Enable "Auto-start on system boot" in the FluxHost UI (if configured to run as system service).

---

## Use Cases

### 1. Showcase Portfolio Projects

Share your React/Vue/Angular app on LinkedIn with a permanent link:
```
https://portfolio.yourdomain.com
```

### 2. Personal API Testing

Expose your Python/Node API for testing:
```
https://api.yourdomain.com/v1/users
```

### 3. Client Presentations

Show work-in-progress to clients without deployment:
```
https://project-demo.yourdomain.com
```

### 4. Open Source Projects

Host multiple projects to showcase on GitHub:
```
https://project1.yourdomain.com
https://project2.yourdomain.com
https://project3.yourdomain.com
```

---

## Troubleshooting

### Port Already in Use

**Problem:** Error "Port 8000 is already in use"

**Solution:**
1. Find process using port: `netstat -ano | findstr :8000`
2. Kill process: `taskkill /PID <PID> /F`
3. Or change port in `config.json`

### Cloudflared Not Found

**Problem:** "cloudflared: command not found"

**Solution:**
1. Install cloudflared:
   ```bash
   npm run install-cloudflared
   ```
2. Or download manually from Cloudflare
3. Add to system PATH

### Tunnel Not Starting

**Problem:** "Tunnel credentials not found"

**Solution:**
1. Re-authenticate: `cloudflared tunnel login`
2. Check credentials path in `tunnel.yml`
3. Verify credentials file exists: `~/.cloudflared/`

### App Not Accessible

**Problem:** "Domain not resolving or connection refused"

**Solution:**
1. Verify tunnel is running (check FluxHost UI)
2. Test locally: `curl http://localhost:8000`
3. Check DNS CNAME record is created
4. Wait 5-10 minutes for DNS propagation

### Process Auto-Restart Loop

**Problem:** App keeps restarting

**Solution:**
1. Check app logs in FluxHost UI
2. Fix the error in your application
3. Disable auto-restart in `config.json`: `"autoRestart": false`

---

## API Reference

### IPC Commands (Electron)

All commands use `window.electronAPI`:

```javascript
// Start server
const result = await window.electronAPI.startServer();

// Stop server
await window.electronAPI.stopServer();

// Get status
const status = await window.electronAPI.getStatus();

// Get logs
const logs = await window.electronAPI.getLogs();

// Copy to clipboard
await window.electronAPI.copyToClipboard(url);

// Get config
const config = await window.electronAPI.getConfig();

// Update config
await window.electronAPI.updateConfig(newConfig);
```

### Status Object

```javascript
{
  overall: "OFFLINE" | "STARTING" | "LIVE" | "ERROR",
  backend: "Running" | "Stopped",
  tunnel: "Connected" | "Disconnected",
  tunnelUrl: "https://...",
  apps: [
    {
      name: "App Name",
      port: 8000,
      command: "node app.js",
      status: "RUNNING" | "STOPPED"
    }
  ]
}
```

---

## Advanced Features

### Health Checks

Add health check endpoint in your app:

```javascript
app.get('/health', (req, res) => {
  res.json({ status: 'healthy' });
});
```

FluxHost will monitor: `http://localhost:PORT/health`

### Custom Logging

Monitor logs in FluxHost UI for real-time debugging:

```javascript
console.log('Application started');
console.error('Something went wrong');
```

All console output is captured and displayed.

### Auto-Restart on Crash

Enabled by default. When an app crashes:
1. FluxHost logs the error
2. Waits 3 seconds
3. Automatically restarts the app

Disable in `config.json`: `"autoRestart": false`

---

## Performance Considerations

### Bandwidth

- Cloudflare Tunnel is free tier with unlimited bandwidth
- Good for portfolio/demo projects
- Not recommended for high-traffic production (see: Render, Railway, etc.)

### Latency

- ~50-100ms typical latency to Cloudflare edge
- Good for showcasing projects
- Real-world scenarios: presentations, demos, testing

### Laptop Requirements

- **Min:** 4GB RAM, 2-core CPU
- **Recommended:** 8GB RAM, 4-core CPU
- **Network:** Any internet connection (fiber/cable/5G)

---

## Security Notes

### ⚠️ Important

1. **Never expose sensitive credentials** - Keep API keys offline or use environment variables
2. **Firewall:** Your laptop will be directly accessible - use app-level authentication
3. **HTTPS:** All traffic is encrypted via Cloudflare
4. **DDoS Protection:** Cloudflare provides basic DDoS protection
5. **Rate Limiting:** Implement in your application if needed

### Best Practices

```javascript
// ✅ Good: Use environment variables
const apiKey = process.env.API_KEY;

// ❌ Bad: Hardcoded secrets
const apiKey = "sk_test_12345";

// ✅ Good: Add authentication
app.use(basicAuth({
  users: { 'user': 'password' }
}));

// ✅ Good: Use CORS appropriately
app.use(cors({
  origin: 'https://yourdomain.com'
}));
```

---

## Development

### Project Structure

```
FluxHost/
├── electron/                 # Electron app
│   ├── main.js              # Main process
│   ├── preload.js           # IPC bridge
│   ├── index.html           # UI template
│   ├── styles.css           # Styling
│   └── renderer.js          # UI logic
├── manager/                 # Core logic
│   ├── ProcessManager.js    # Process control
│   ├── ConfigLoader.js      # Config handling
│   └── Logger.js            # Logging
├── apps/                    # Example apps
│   └── example-app.js       # Express example
├── config/                  # Configuration files
│   ├── config.json          # App config
│   └── tunnel.yml           # Tunnel config
├── package.json             # Dependencies
├── README.md                # This file
└── tunnel.yml               # Tunnel config
```

### Building

```bash
# Development
npm start

# Build Windows
npm run build-win

# Build macOS
npm run build-mac

# Build Linux
npm run build-linux
```

---

## Contributing

Found a bug? Have an idea? Open an issue or submit a PR!

---

## License

MIT License - Use however you like!

---

## Changelog

### v1.0.0 (Initial Release)
- ✅ Basic start/stop functionality
- ✅ Multi-app support
- ✅ Cloudflare Tunnel integration
- ✅ Real-time status and logs
- ✅ Auto-start capability
- ✅ Windows support

---

## FAQ

**Q: Is this free?**
A: Yes! FluxHost is free. Cloudflare Tunnel is also free (unlimited bandwidth).

**Q: Can I use my own domain?**
A: Yes! Point any domain you own to your Cloudflare Tunnel.

**Q: What if my laptop goes to sleep?**
A: The server stops. When your laptop wakes, restart from FluxHost UI (or enable auto-restart).

**Q: Can I run Django apps?**
A: Yes! Change the command in `config.json`:
```json
{
  "command": "python manage.py runserver 0.0.0.0:8000",
  "port": 8000
}
```

**Q: Is this production-ready?**
A: It's perfect for demos and portfolios. For production, use Render, Railway, Vercel, etc.

**Q: How long can I keep the server running?**
A: As long as your laptop is on! Great for testing and demos.

**Q: What about HTTPS?**
A: All traffic goes through Cloudflare (HTTPS by default).

---

## Support

Need help? Check the troubleshooting section or open an issue!

Happy hosting! 🚀
