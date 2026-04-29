# FluxHost - Complete Documentation Index

Welcome to FluxHost! This index helps you find what you need.

---

## 🚀 Start Here

**New to FluxHost?** Start in this order:

1. **[START_HERE.md](START_HERE.md)** ← Read this first!
   - What is FluxHost?
   - Quick overview
   - Feature list
   - File structure

2. **[QUICKSTART.md](QUICKSTART.md)** ← 5-minute setup
   - Fast installation
   - Quick configuration
   - Running your first app

3. **[SETUP_WINDOWS.md](SETUP_WINDOWS.md)** ← Windows users
   - Step-by-step setup
   - Troubleshooting Windows issues
   - Auto-start configuration

4. **[CLOUDFLARE_SETUP.md](CLOUDFLARE_SETUP.md)** ← Tunnel configuration
   - Cloudflare account setup
   - Creating tunnels
   - DNS configuration
   - Advanced routing

5. **[Your first app running]**
   - Use [EXAMPLES.md](EXAMPLES.md) for code
   - Or your own application

---

## 📚 Complete Documentation

### Getting Started Guides

| Document | Purpose | Time |
|----------|---------|------|
| [START_HERE.md](START_HERE.md) | Overview and quick intro | 5 min |
| [QUICKSTART.md](QUICKSTART.md) | Fastest possible setup | 10 min |
| [SETUP_WINDOWS.md](SETUP_WINDOWS.md) | Detailed Windows setup | 20 min |
| [VERIFICATION.md](VERIFICATION.md) | Setup verification checklist | 10 min |

### Configuration & Setup

| Document | Purpose | When to Read |
|----------|---------|--------------|
| [CLOUDFLARE_SETUP.md](CLOUDFLARE_SETUP.md) | Tunnel configuration | Before using tunnel |
| [EXAMPLES.md](EXAMPLES.md) | Code examples | Need app examples |
| [config.json guide](#configjson-reference) | Configuration reference | Setting up apps |
| [tunnel.yml guide](#tunnelyml-reference) | Tunnel reference | Route configuration |

### Advanced Topics

| Document | Purpose | For Whom |
|----------|---------|----------|
| [ARCHITECTURE.md](ARCHITECTURE.md) | Technical deep dive | Developers |
| [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md) | Complete summary | Project overview |
| [TROUBLESHOOTING.md](TROUBLESHOOTING.md) | Debug guide | Problem solving |

### Main Documentation

| Document | Purpose | Coverage |
|----------|---------|----------|
| [README.md](README.md) | Complete feature guide | Full feature set |
| [TROUBLESHOOTING.md](TROUBLESHOOTING.md) | Common issues | 15+ problems solved |
| [ARCHITECTURE.md](ARCHITECTURE.md) | System design | Technical details |

---

## 🔍 Finding What You Need

### By Topic

**Installation & Setup**
- → [QUICKSTART.md](QUICKSTART.md)
- → [SETUP_WINDOWS.md](SETUP_WINDOWS.md)

**Using Cloudflare Tunnel**
- → [CLOUDFLARE_SETUP.md](CLOUDFLARE_SETUP.md)
- → [tunnel.yml reference](#tunnelyml-reference)

**Running Applications**
- → [EXAMPLES.md](EXAMPLES.md)
- → [config.json reference](#configjson-reference)

**Troubleshooting**
- → [TROUBLESHOOTING.md](TROUBLESHOOTING.md)
- → [VERIFICATION.md](VERIFICATION.md)

**Technical Information**
- → [ARCHITECTURE.md](ARCHITECTURE.md)
- → [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md)

**Feature Reference**
- → [README.md](README.md)

---

## 🎯 By Use Case

### "I want to share my portfolio"
1. Read [QUICKSTART.md](QUICKSTART.md)
2. See [EXAMPLES.md](EXAMPLES.md) for React/Vue setup
3. Go live with one click!

### "I want to showcase multiple projects"
1. Setup initial app (follow [QUICKSTART.md](QUICKSTART.md))
2. Add multiple apps in [EXAMPLES.md](EXAMPLES.md#multiple-apps)
3. Configure [tunnel.yml](tunnel.yml) for routing
4. Start all with one button

### "I need to share an API with clients"
1. Setup Python/Node app (see [EXAMPLES.md](EXAMPLES.md))
2. Add CORS headers (see [EXAMPLES.md](EXAMPLES.md#cors-headers))
3. Share public URL with client
4. Turn off when done

### "I want auto-start on laptop boot"
1. Complete setup first
2. See [SETUP_WINDOWS.md](SETUP_WINDOWS.md#auto-start-on-windows-boot)
3. Create Task Scheduler task
4. Test restart

### "Something is broken"
1. Check [TROUBLESHOOTING.md](TROUBLESHOOTING.md)
2. Search for your error
3. Follow solutions
4. If still broken, check [VERIFICATION.md](VERIFICATION.md)

---

## 📋 Configuration Reference

### config.json Reference

**Location:** `config.json` (in project root)

**Full Example:**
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

**Field Reference:**
- `autoStart` - Auto-start on app launch
- `autoRestart` - Restart app if it crashes
- `tunnelConfigPath` - Path to tunnel.yml
- `apps` - Array of app definitions
  - `name` - Display name
  - `command` - Start command
  - `port` - Local port (1-65535)
  - `cwd` - Working directory

**See:** [README.md - Configuration](README.md#configuration)

### tunnel.yml Reference

**Location:** `tunnel.yml` (in project root)

**Full Example:**
```yaml
tunnel: your-tunnel-id
credentials-file: ~/.cloudflared/tunnel-id.json

ingress:
  - hostname: app.example.com
    service: http://localhost:8000
  - service: http_status:404
```

**Field Reference:**
- `tunnel` - Your tunnel ID
- `credentials-file` - Path to credentials JSON
- `ingress` - Routing rules
  - `hostname` - Domain name
  - `service` - Local service URL

**See:** [CLOUDFLARE_SETUP.md](CLOUDFLARE_SETUP.md#configuration-examples)

---

## 🔧 Common Tasks

### Setup Process
```
1. npm install
2. npm run install-cloudflared
3. cloudflared tunnel login
4. cloudflared tunnel create my-tunnel
5. Edit config.json
6. Edit tunnel.yml
7. Create DNS records
8. npm start
9. Click START SERVER
```

### Adding a New App
```
1. Edit config.json - add app definition
2. Edit tunnel.yml - add ingress rule
3. Create DNS record (if new domain)
4. Restart FluxHost
5. Click START SERVER
```

### Debugging an Issue
```
1. Check Activity Logs in FluxHost
2. Check fluxhost.log file
3. Test app manually: node app.js
4. Check [TROUBLESHOOTING.md](TROUBLESHOOTING.md)
5. Run verification: [VERIFICATION.md](VERIFICATION.md)
```

### Auto-Start Setup
1. See [SETUP_WINDOWS.md](SETUP_WINDOWS.md#auto-start-on-windows-boot)
2. Create Windows Task Scheduler task
3. Or use startup folder method
4. Enable in FluxHost settings

---

## 📖 Command Reference

### Installation
```bash
npm install                      # Install dependencies
npm run install-cloudflared      # Install cloudflared
```

### Cloudflare Setup
```bash
cloudflared tunnel login         # Authenticate
cloudflared tunnel create name   # Create tunnel
cloudflared tunnel list          # List tunnels
cloudflared tunnel run name      # Run tunnel
```

### Running FluxHost
```bash
npm start                        # Start app
npm start -- --dev              # Start with DevTools
npm run build-win               # Build Windows installer
```

### Debugging
```bash
npm start -- --dev              # Open DevTools
nslookup domain.com             # Check DNS
netstat -ano | findstr :8000   # Check port (Windows)
```

---

## ❓ FAQ Quick Links

**Q: Where do I start?**
→ [START_HERE.md](START_HERE.md)

**Q: How do I set up on Windows?**
→ [SETUP_WINDOWS.md](SETUP_WINDOWS.md)

**Q: How do I use Cloudflare Tunnel?**
→ [CLOUDFLARE_SETUP.md](CLOUDFLARE_SETUP.md)

**Q: Do you have code examples?**
→ [EXAMPLES.md](EXAMPLES.md)

**Q: Something is broken!**
→ [TROUBLESHOOTING.md](TROUBLESHOOTING.md)

**Q: How do I verify my setup?**
→ [VERIFICATION.md](VERIFICATION.md)

**Q: How does it work technically?**
→ [ARCHITECTURE.md](ARCHITECTURE.md)

---

## 📁 File Structure Quick Reference

```
FluxHost/
├── electron/               # UI code
│   ├── main.js
│   ├── renderer.js
│   ├── index.html
│   └── styles.css
├── manager/                # Core logic
│   ├── ProcessManager.js
│   ├── ConfigLoader.js
│   └── Logger.js
├── apps/                   # Example apps
│   └── example-app.js
├── config.json             # EDIT: App config
├── tunnel.yml              # EDIT: Tunnel config
├── package.json            # Dependencies
└── [DOCUMENTATION FILES]
```

**To configure:**
- Edit `config.json` - your apps
- Edit `tunnel.yml` - tunnel routing

**To run:**
- `npm start` - Launch app

---

## 🚨 Emergency Checklist

**Something is broken!**

1. Check `fluxhost.log` - read error messages
2. Check Activity Logs in UI - see process output
3. Test components individually:
   ```bash
   node app.js              # Test app
   cloudflared --version    # Test tunnel
   nslookup domain.com      # Test DNS
   ```
4. Search [TROUBLESHOOTING.md](TROUBLESHOOTING.md) for your error
5. Check [VERIFICATION.md](VERIFICATION.md) - verify setup

---

## 📞 Getting Help

**Documentation Hierarchy:**
1. Check relevant guide for your use case
2. Search [TROUBLESHOOTING.md](TROUBLESHOOTING.md)
3. Review [VERIFICATION.md](VERIFICATION.md) checklist
4. Check error logs (Activity Logs or fluxhost.log)
5. Review [ARCHITECTURE.md](ARCHITECTURE.md) for internals

**External Resources:**
- [Cloudflare Docs](https://developers.cloudflare.com/)
- [Electron Docs](https://www.electronjs.org/)
- [Node.js Docs](https://nodejs.org/)

---

## 📊 Documentation Statistics

- **Total Pages:** 10+
- **Code Examples:** 50+
- **Diagrams:** 5+
- **Troubleshooting Issues:** 15+
- **Commands Reference:** 20+
- **Total Word Count:** 20,000+

---

## Version & Updates

**Current Version:** 1.0.0
**Status:** Production Ready
**Last Updated:** 2024

---

## Navigation

### Quick Links
- [START_HERE.md](START_HERE.md) - Begin here!
- [QUICKSTART.md](QUICKSTART.md) - 5-minute setup
- [README.md](README.md) - Full documentation
- [TROUBLESHOOTING.md](TROUBLESHOOTING.md) - Debug guide

### By Experience Level
- **Beginner:** [QUICKSTART.md](QUICKSTART.md) → [EXAMPLES.md](EXAMPLES.md)
- **Intermediate:** [SETUP_WINDOWS.md](SETUP_WINDOWS.md) → [CLOUDFLARE_SETUP.md](CLOUDFLARE_SETUP.md)
- **Advanced:** [ARCHITECTURE.md](ARCHITECTURE.md) → Modify code

### By Platform
- **Windows:** [SETUP_WINDOWS.md](SETUP_WINDOWS.md)
- **macOS/Linux:** [README.md](README.md#installation)
- **All:** [QUICKSTART.md](QUICKSTART.md)

---

## ✅ Before You Start

- [ ] Node.js installed?
- [ ] Cloudflare account created?
- [ ] Domain added to Cloudflare?
- [ ] Downloaded/cloned FluxHost?

If yes → Go to [QUICKSTART.md](QUICKSTART.md)
If no → Read [START_HERE.md](START_HERE.md) first

---

**Ready? Start with [START_HERE.md](START_HERE.md) 🚀**
