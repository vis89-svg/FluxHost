# Setup Guide - Windows

## Complete Step-by-Step Setup for Windows

### Step 1: Install Prerequisites

#### Node.js
1. Download from [nodejs.org](https://nodejs.org/)
2. Choose LTS version (14+)
3. Run installer and follow defaults
4. Verify installation:
   ```cmd
   node --version
   npm --version
   ```

### Step 2: Clone/Download FluxHost

```cmd
cd Desktop
git clone <repository-url> FluxHost
cd FluxHost
```

Or manually download and extract the ZIP file.

### Step 3: Install Dependencies

```cmd
npm install
```

This installs:
- Electron (desktop app framework)
- All necessary Node.js modules

### Step 4: Install Cloudflared

#### Option A: Automatic (Recommended)
```cmd
npm run install-cloudflared
```

#### Option B: Manual Download
1. Download from [Cloudflare](https://developers.cloudflare.com/cloudflare-one/connections/connect-apps/install-and-setup/)
2. Download `cloudflared-windows-amd64.exe`
3. Place in System PATH or project root

#### Option C: Using Chocolatey
```cmd
choco install cloudflared
```

### Step 5: Set Up Cloudflare Tunnel

#### 5.1 Create Cloudflare Account
- Go to [Cloudflare](https://dash.cloudflare.com/sign-up)
- Sign up (free plan is fine)
- Verify email

#### 5.2 Add Domain to Cloudflare
- Login to Cloudflare dashboard
- Add domain (or use existing domain)
- Update domain's nameservers to Cloudflare's
- Wait for domain activation (usually 24 hours)

#### 5.3 Authenticate Cloudflared
```cmd
cloudflared tunnel login
```

This opens browser and asks to authorize. Choose your domain.

#### 5.4 Create Tunnel
```cmd
cloudflared tunnel create my-tunnel
```

Note the tunnel ID displayed. You'll need this.

#### 5.5 List Tunnels
```cmd
cloudflared tunnel list
```

Find your tunnel ID and credentials path.

#### 5.6 Update tunnel.yml
Edit `tunnel.yml` in FluxHost root:

```yaml
tunnel: YOUR_TUNNEL_ID_HERE
credentials-file: C:\Users\YourUsername\.cloudflared\YOUR_TUNNEL_ID.json

ingress:
  - hostname: myapp.yourdomain.com
    service: http://localhost:8000
  - service: http_status:404
```

Replace:
- `YOUR_TUNNEL_ID_HERE` - your actual tunnel ID
- `C:\Users\YourUsername` - your Windows username
- `myapp.yourdomain.com` - your domain

#### 5.7 Create DNS Records
1. Login to Cloudflare dashboard
2. Go to DNS settings for your domain
3. Add CNAME record:
   - Name: `myapp`
   - Content: `YOUR_TUNNEL_ID.cfargotunnel.com`
   - TTL: Auto
   - Proxy status: Proxied

Wait 5-10 minutes for DNS propagation.

### Step 6: Configure Applications

Edit `config.json`:

```json
{
  "autoStart": false,
  "autoRestart": true,
  "tunnelConfigPath": "./tunnel.yml",
  "apps": [
    {
      "name": "My App",
      "command": "node apps/example-app.js",
      "port": 8000,
      "cwd": "./"
    }
  ]
}
```

Replace `command` with your actual app startup command.

### Step 7: Test Locally

Start the example app:
```cmd
node apps/example-app.js
```

Visit: `http://localhost:8000`

Stop with `Ctrl+C`.

### Step 8: Start FluxHost

```cmd
npm start
```

This launches the desktop app.

### Step 9: Use FluxHost

1. Click **START SERVER** button
2. Wait for status to show **LIVE**
3. Copy the public URL from the UI
4. Share with anyone!

When done, click **STOP SERVER**.

---

## Setup Auto-Start on Windows Boot

### Method 1: Task Scheduler (Recommended)

1. Press `Win + R`, type: `taskschd.msc`
2. Click **Create Basic Task**
3. Fill in:
   - **Name:** FluxHost
   - **Description:** Auto-start personal web hosting
4. **Trigger:**
   - Choose: "At startup"
5. **Action:**
   - Choose: "Start a program"
   - Program: `C:\Users\YourName\AppData\Local\Programs\fluxhost\FluxHost.exe`
   - (If not there, find `fluxhost.exe` location first)
6. **Finish**
7. Check box: "Run whether user is logged in or not"

### Method 2: Startup Folder (Simple)

1. Press `Win + R`, type: `shell:startup`
2. Right-click → **New** → **Shortcut**
3. Location: Browse to FluxHost.exe
4. Name: FluxHost
5. Click **Finish**

Now FluxHost starts when Windows boots!

---

## Troubleshooting

### CloudFlared Not Found
```
Error: cloudflared: command not found
```

**Solution:**
1. Ensure installation completed
2. Add to PATH manually:
   - Copy `cloudflared.exe` to `C:\Windows\System32`
   - Or add folder to PATH environment variable

### Port Already in Use

```
Error: Port 8000 is already in use
```

**Solution:**

Find and kill the process:
```cmd
netstat -ano | findstr :8000
taskkill /PID <PID_NUMBER> /F
```

Or use different port in `config.json`.

### Tunnel Credentials Error

```
Error: Tunnel credentials file not found
```

**Solution:**
1. Check credentials file path in `tunnel.yml`
2. Verify file exists in `C:\Users\YourUsername\.cloudflared\`
3. Re-run: `cloudflared tunnel login`

### Domain Not Resolving

```
Error: Cannot reach myapp.yourdomain.com
```

**Checklist:**
1. ✅ Domain added to Cloudflare dashboard
2. ✅ Nameservers changed to Cloudflare
3. ✅ CNAME record created in DNS
4. ✅ DNS propagation (wait 5-10 min)
5. ✅ Test tunnel locally: `http://localhost:8000`

### App Not Starting

**Check:**
1. Correct command in `config.json`
2. Correct working directory (cwd)
3. All dependencies installed for your app
4. Test command manually: `node app.js`

---

## Advanced: Multiple Apps

### Example Config

```json
{
  "apps": [
    {
      "name": "Portfolio",
      "command": "npm start",
      "port": 3000,
      "cwd": "C:\\projects\\portfolio"
    },
    {
      "name": "API",
      "command": "python -m flask run",
      "port": 5000,
      "cwd": "C:\\projects\\flask-api"
    }
  ]
}
```

### tunnel.yml

```yaml
ingress:
  - hostname: portfolio.example.com
    service: http://localhost:3000
  - hostname: api.example.com
    service: http://localhost:5000
  - service: http_status:404
```

### DNS Records

Add both CNAME records:
- `portfolio.example.com` → tunnel
- `api.example.com` → tunnel

---

## Support

For issues, check:
1. FluxHost logs in UI (Scroll down to Activity Logs)
2. Log file: `fluxhost.log` in project root
3. Browser console: F12 → Console tab
4. Cloudflare dashboard for DNS/tunnel status

---

## Next Steps

✅ Setup complete! Now:

1. **Build your app:**
   - Node.js/Express
   - React
   - Vue
   - Python Flask
   - Any HTTP server

2. **Update config.json** with your app details

3. **Start FluxHost** and share your link!

4. (Optional) **Enable auto-start** so servers start on boot

---

Happy hosting! 🚀
