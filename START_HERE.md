# FluxHost - Getting Started

Welcome to FluxHost! This document guides you through the complete setup.

---

## What is FluxHost?

FluxHost turns your laptop into a web hosting server that:

✅ **Runs local web apps** (Node.js, Python, React, etc.)
✅ **Exposes them to the internet** via Cloudflare Tunnel
✅ **Provides permanent public URLs** (https://myapp.example.com)
✅ **Auto-starts on laptop boot** (optional)
✅ **Works from a single desktop app** (no terminal commands needed)

**Perfect for:**
- Showcasing portfolio projects
- LinkedIn project links
- Demo/testing with clients
- Sharing work-in-progress apps

---

## Quick Start (5 minutes)

### 1. Install (1 minute)
```bash
npm install
npm run install-cloudflared
```

### 2. Setup Cloudflare (2 minutes)
```bash
cloudflared tunnel login
cloudflared tunnel create my-tunnel
# Note the tunnel ID
```

### 3. Configure (1 minute)

**Edit tunnel.yml:**
```yaml
tunnel: YOUR_TUNNEL_ID
credentials-file: C:\Users\YourName\.cloudflared\YOUR_TUNNEL_ID.json

ingress:
  - hostname: myapp.example.com
    service: http://localhost:8000
  - service: http_status:404
```

**Edit config.json:**
```json
{
  "apps": [{
    "name": "My App",
    "command": "node apps/example-app.js",
    "port": 8000,
    "cwd": "./"
  }]
}
```

### 4. Run (1 minute)
```bash
npm start
# Click START SERVER button
# Share your public URL!
```

---

## Detailed Setup

For step-by-step instructions, see:

- **Windows Users:** [SETUP_WINDOWS.md](SETUP_WINDOWS.md)
- **Cloudflare Tunnel:** [CLOUDFLARE_SETUP.md](CLOUDFLARE_SETUP.md)
- **Examples:** [EXAMPLES.md](EXAMPLES.md)
- **Troubleshooting:** [TROUBLESHOOTING.md](TROUBLESHOOTING.md)

---

## Main Features

### 1. Dashboard UI

```
┌─────────────────────────────────────┐
│ FluxHost                            │
├─────────────────────────────────────┤
│                                     │
│ Status: LIVE ✓                      │
│ ▶ START SERVER | ⏹ STOP SERVER      │
│                                     │
│ Public URL: https://myapp.com       │
│ [Copy]                              │
│                                     │
│ Applications:                       │
│ • My App (Port 8000) - RUNNING      │
│                                     │
│ Activity Logs:                      │
│ [12:30] ✓ Server started            │
│ [12:31] ✓ Tunnel connected          │
│                                     │
└─────────────────────────────────────┘
```

### 2. One-Click Control

- **START SERVER:** All processes begin
- **STOP SERVER:** Clean shutdown
- **Real-time status:** See everything at a glance

### 3. Multi-App Support

Run multiple projects simultaneously:
```
myapp1.example.com → :8000 (React app)
myapp2.example.com → :8001 (Python API)
myapp3.example.com → :8002 (Node.js service)
```

### 4. Auto-Start Option

Enable in settings to auto-start on system boot:
- Apps start automatically
- Same public URLs work immediately
- No manual intervention needed

### 5. Real-Time Logs

Monitor what's happening:
- App output in real-time
- Errors highlighted
- Copy logs if needed

---

## File Structure

```
FluxHost/
├── electron/              # UI code
│   ├── main.js           # Main process
│   ├── renderer.js       # UI logic
│   ├── index.html        # UI template
│   └── styles.css        # Styling
│
├── manager/              # Core logic
│   ├── ProcessManager.js # Start/stop processes
│   ├── ConfigLoader.js   # Load config
│   └── Logger.js         # Logging
│
├── apps/                 # Your applications
│   └── example-app.js    # Example
│
├── config.json           # App configuration
├── tunnel.yml            # Tunnel routing
└── package.json          # Dependencies
```

---

## Configuration Files

### config.json

Controls which apps run:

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
      "cwd": "./"
    }
  ]
}
```

**Options:**
- `autoStart`: Auto-start when app launches
- `autoRestart`: Restart if app crashes
- `tunnelConfigPath`: Where tunnel config is
- `apps`: List of applications to manage

### tunnel.yml

Controls how traffic is routed:

```yaml
tunnel: my-tunnel-id
credentials-file: ~/.cloudflared/creds.json

ingress:
  - hostname: myapp.example.com
    service: http://localhost:8000
  - service: http_status:404
```

**Rules:**
- Domain names route to local ports
- Processed in order (first match wins)
- Last rule catches anything else

---

## Common Use Cases

### 1. Share React Portfolio

```bash
# Build React app
npm run build

# config.json
{
  "apps": [{
    "command": "serve -s build -l 3000",
    "port": 3000
  }]
}

# tunnel.yml
ingress:
  - hostname: portfolio.yourname.com
    service: http://localhost:3000
  - service: http_status:404
```

### 2. Test Python API

```bash
# config.json
{
  "apps": [{
    "command": "python app.py",
    "port": 5000
  }]
}

# tunnel.yml  
ingress:
  - hostname: api.yourdomain.com
    service: http://localhost:5000
  - service: http_status:404
```

### 3. Multiple Project Showcase

```bash
# config.json
{
  "apps": [
    {
      "name": "Project 1",
      "command": "npm start",
      "port": 3000,
      "cwd": "./project1"
    },
    {
      "name": "Project 2",
      "command": "node server.js",
      "port": 8000,
      "cwd": "./project2"
    }
  ]
}

# tunnel.yml
ingress:
  - hostname: project1.example.com
    service: http://localhost:3000
  - hostname: project2.example.com
    service: http://localhost:8000
  - service: http_status:404
```

See [EXAMPLES.md](EXAMPLES.md) for more examples!

---

## How It Works

### Starting Server

```
1. User clicks START
2. FluxHost spawns Node.js processes
3. FluxHost starts cloudflared tunnel
4. Tunnel connects to Cloudflare
5. Public URL becomes active
6. Users can visit your domain
```

### Stopping Server

```
1. User clicks STOP
2. FluxHost gracefully shuts down processes
3. Tunnel disconnects
4. Public URL becomes unreachable
5. Laptop can go to sleep
```

### When Laptop Powers On

```
1. FluxHost starts automatically (if enabled)
2. Apps start automatically
3. Tunnel connects automatically
4. Same public URL works again
```

---

## System Requirements

### Minimum
- Windows 10+ / Mac / Linux
- 4 GB RAM
- 2-core CPU
- Internet connection

### Recommended
- Windows 11
- 8 GB RAM
- 4-core CPU
- Fiber/Cable internet

---

## Security Notes

⚠️ **Important:**

1. **Laptop is publicly accessible** - Add authentication to your apps
2. **Use HTTPS always** - Cloudflare provides this
3. **No sensitive data** - Never expose production databases
4. **Firewall protected** - Only forwarded ports are open
5. **DDoS protected** - Cloudflare provides basic protection

### Best Practices

```javascript
// ✅ Good: Add authentication
app.use(basicAuth({
  users: { 'admin': 'password123' }
}));

// ✅ Good: Use environment variables for secrets
const apiKey = process.env.API_KEY;

// ❌ Bad: Hardcoded secrets
const apiKey = 'sk_live_abc123';

// ✅ Good: Add rate limiting
app.use(rateLimit({ windowMs: 15 * 60 * 1000 }));
```

---

## Troubleshooting

**Quick fixes:**
- Port in use? → Change in config.json
- App won't start? → Run manually to see errors
- Domain not resolving? → Wait 5-10 mins for DNS
- Tunnel disconnects? → Check internet connection

For more issues, see [TROUBLESHOOTING.md](TROUBLESHOOTING.md)

---

## Commands Reference

```bash
# Setup
npm install
npm run install-cloudflared

# Cloudflare
cloudflared tunnel login
cloudflared tunnel create my-tunnel
cloudflared tunnel list
cloudflared tunnel run my-tunnel

# FluxHost
npm start                  # Start app
npm run build              # Build package
npm run build-win          # Build Windows installer

# Debugging
npm start -- --dev         # Open DevTools
```

---

## Documentation

| Document | Purpose |
|----------|---------|
| [README.md](README.md) | Complete feature guide |
| [QUICKSTART.md](QUICKSTART.md) | Ultra-fast setup |
| [SETUP_WINDOWS.md](SETUP_WINDOWS.md) | Windows-specific setup |
| [CLOUDFLARE_SETUP.md](CLOUDFLARE_SETUP.md) | Tunnel configuration |
| [EXAMPLES.md](EXAMPLES.md) | Code examples |
| [ARCHITECTURE.md](ARCHITECTURE.md) | Technical details |
| [TROUBLESHOOTING.md](TROUBLESHOOTING.md) | Fix common issues |

---

## FAQ

**Q: Is this free?**
A: Yes! FluxHost is free. Cloudflare Tunnel is also free.

**Q: Do I need my own domain?**
A: Not required! You get a free subdomain like `myid.cfargotunnel.com`

**Q: Can I run Django?**
A: Yes! Update the start command in config.json

**Q: Will my public URL change?**
A: No! Same URL works every time after restart.

**Q: Is this production-ready?**
A: Perfect for demos/portfolios. Not for high-traffic production (use Render, Railway, etc.)

**Q: What if my laptop crashes?**
A: URL becomes unreachable. Restart laptop and it works again.

**Q: Can I run multiple apps?**
A: Yes! Up to dozens of apps (limited by laptop resources).

**Q: How long can I keep running?**
A: As long as laptop is on! Battery for laptops, wall power for desktops.

---

## Next Steps

### First Time

1. ✅ Read [QUICKSTART.md](QUICKSTART.md)
2. ✅ Follow [SETUP_WINDOWS.md](SETUP_WINDOWS.md)
3. ✅ Complete [CLOUDFLARE_SETUP.md](CLOUDFLARE_SETUP.md)
4. ✅ Run [EXAMPLES.md](EXAMPLES.md) example
5. ✅ Use your own app

### Advanced

- Read [ARCHITECTURE.md](ARCHITECTURE.md) for technical deep dive
- Customize UI in `electron/styles.css`
- Add new features to ProcessManager
- Build custom installers with `npm run build`

---

## Support & Help

**Stuck?**
1. Check [TROUBLESHOOTING.md](TROUBLESHOOTING.md)
2. Review relevant documentation
3. Check FluxHost logs (Activity Logs section)
4. Open browser DevTools (F12) for errors

**Resources:**
- [Cloudflare Docs](https://developers.cloudflare.com/)
- [Electron Docs](https://www.electronjs.org/)
- [Node.js Docs](https://nodejs.org/)

---

## Version

**FluxHost v1.0.0**

Release Date: 2024
Status: Production Ready

---

**Ready to start? Go to [QUICKSTART.md](QUICKSTART.md)! 🚀**
