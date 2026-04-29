# Quick Start Guide

Get FluxHost running in 10 minutes!

## Prerequisites

- ✅ Node.js 14+ installed
- ✅ Cloudflare account (free)
- ✅ Domain (or use free subdomain)

## Installation (3 steps)

### 1. Install and Setup

```bash
# Install dependencies
npm install

# Install cloudflared
npm run install-cloudflared
```

### 2. Configure Tunnel

```bash
# Authenticate with Cloudflare
cloudflared tunnel login

# Create tunnel
cloudflared tunnel create my-tunnel
```

Take note of the tunnel ID.

Edit `tunnel.yml`:
```yaml
tunnel: YOUR_TUNNEL_ID
credentials-file: C:\Users\YourName\.cloudflared\TUNNEL_ID.json

ingress:
  - hostname: myapp.example.com
    service: http://localhost:8000
  - service: http_status:404
```

### 3. Create DNS Record

In Cloudflare dashboard:
1. DNS → Add Record
2. Type: CNAME
3. Name: `myapp`
4. Content: `YOUR_TUNNEL_ID.cfargotunnel.com`
5. Save

## Running

```bash
npm start
```

1. Click **START SERVER**
2. Wait for status to show **LIVE**
3. Copy public URL from UI
4. Share it! 🎉

## Common Commands

```bash
# Start FluxHost
npm start

# List tunnels
cloudflared tunnel list

# Test tunnel locally
cloudflared tunnel run my-tunnel

# Delete tunnel
cloudflared tunnel delete my-tunnel
```

## Next Steps

- Read [SETUP_WINDOWS.md](SETUP_WINDOWS.md) for detailed setup
- Read [CLOUDFLARE_SETUP.md](CLOUDFLARE_SETUP.md) for tunnel details
- Check [README.md](README.md) for full documentation

---

**Stuck?** Check troubleshooting sections in full guides! 🚀
