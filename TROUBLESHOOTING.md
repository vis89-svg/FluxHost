# Troubleshooting Guide

## Quick Fix Checklist

- [ ] Cloudflared installed? `cloudflared --version`
- [ ] Tunnel created? `cloudflared tunnel list`
- [ ] DNS records created in Cloudflare?
- [ ] App running locally? `http://localhost:8000`
- [ ] Tunnel config path correct in config.json?
- [ ] Port not in use? `netstat -ano | findstr :8000`

---

## Common Issues

## 1. "cloudflared: command not found"

### Symptoms
```
Error: cloudflared: command not found
FluxHost cannot start tunnel
```

### Solutions

**Option A: Reinstall**
```bash
npm run install-cloudflared
```

**Option B: Add to PATH**
1. Download cloudflared.exe manually
2. Right-click `This PC` → Properties
3. Advanced system settings → Environment Variables
4. Add cloudflared.exe location to PATH

**Option C: Manual PATH Add (Windows)**
1. Copy cloudflared.exe to `C:\Windows\System32`
2. Restart FluxHost
3. Should work now

### Verification
```bash
# Should output version number
cloudflared --version
```

---

## 2. "Port 8000 is already in use"

### Symptoms
```
Error: listen EADDRINUSE: address already in use :::8000
App fails to start
```

### Solutions

**Find what's using the port:**
```bash
# Windows
netstat -ano | findstr :8000
# Shows: TCP    0.0.0.0:8000    0.0.0.0:0    LISTENING    1234

# Kill process by PID
taskkill /PID 1234 /F
```

**Option B: Use different port**
Edit `config.json`:
```json
{
  "apps": [{
    "port": 9000  // Change from 8000
  }]
}
```

Update `tunnel.yml`:
```yaml
ingress:
  - hostname: myapp.example.com
    service: http://localhost:9000  # Update here too
```

**Option C: Restart your laptop**
All port locks are released after reboot.

---

## 3. "Tunnel credentials file not found"

### Symptoms
```
Error: Tunnel credentials-file not found
Tunnel fails to start
Status shows: ERROR
```

### Solutions

**Check credentials file exists:**
```bash
# Windows
dir C:\Users\YourUsername\.cloudflared\

# Should show files like: tunnel-id.json
```

**Recreate credentials:**
```bash
# Re-authenticate with Cloudflare
cloudflared tunnel login

# List tunnels to verify
cloudflared tunnel list
```

**Update tunnel.yml:**
```yaml
tunnel: YOUR_TUNNEL_ID
credentials-file: C:\Users\YourUsername\.cloudflared\YOUR_TUNNEL_ID.json
# ↑ Make sure this path is correct and file exists
```

**Check file path:**
- Windows example: `C:\Users\John\.cloudflared\abc123.json`
- Mac example: `/Users/john/.cloudflared/abc123.json`
- Linux example: `/home/john/.cloudflared/abc123.json`

---

## 4. "Domain not resolving / Cannot reach myapp.example.com"

### Symptoms
```
Error in browser: "ERR_NAME_NOT_RESOLVED" or "Connection refused"
DNS lookup fails
Tunnel is running but URL doesn't work
```

### Solutions

**Step 1: Verify DNS record exists**
1. Login to Cloudflare dashboard
2. Go to DNS settings
3. Look for CNAME record with your subdomain
4. Should point to: `YOUR_TUNNEL_ID.cfargotunnel.com`

**If missing, create it:**
1. Click "Add record"
2. Type: CNAME
3. Name: `myapp` (or your subdomain)
4. Content: `YOUR_TUNNEL_ID.cfargotunnel.com`
5. Proxy status: Proxied (orange cloud icon)
6. Save

**Step 2: Wait for DNS propagation**
- DNS changes can take 5-10 minutes
- Use online checker: [DNSChecker.org](https://dnschecker.org)
- Check your specific domain there

**Step 3: Verify tunnel is running**
```bash
# Check FluxHost UI - status should show "LIVE"
# Or test manually:
cloudflared tunnel run my-tunnel
```

**Step 4: Test local access first**
```bash
# Test your app locally
curl http://localhost:8000

# If this works but remote doesn't,  DNS or tunnel issue
# If this fails, app not running
```

**Step 5: Check tunnel.yml**
```yaml
ingress:
  - hostname: myapp.example.com  # Must exactly match DNS record
    service: http://localhost:8000
```

---

## 5. "App won't start / stays in STARTING state"

### Symptoms
```
FluxHost shows STARTING status indefinitely
App never reaches RUNNING state
Command fails silently
```

### Solutions

**Step 1: Verify app works locally**
```bash
# Try running the app manually
node app.js
# or
python app.py
# or
npm start

# Should start without errors
```

**Step 2: Check command syntax in config.json**
```json
{
  "apps": [{
    "command": "node app.js",  // ← Command must be correct
    "cwd": "./apps/myapp"       // ← Working directory must exist
  }]
}
```

**Common mistakes:**
```json
// ❌ Wrong
"command": "node app"  // No .js extension

// ✅ Correct
"command": "node app.js"

// ❌ Wrong
"cwd": "apps/myapp"  // Path doesn't exist

// ✅ Correct
"cwd": "./apps/myapp"  // Verified path
```

**Step 3: Check for startup errors**
Look at FluxHost logs (Activity Logs section):
- Missing dependencies? → Run `npm install` or `pip install`
- Port already in use? → Change port in config
- Permissions error? → Run as administrator
- File not found? → Check file path

**Step 4: Increase startup timeout**
Some apps take time to start. Add logging to your app:

```javascript
// app.js
console.log('Starting...');
app.listen(8000, () => {
  console.log('✅ Ready on port 8000');
});
```

Then watch FluxHost logs for the "Ready" message.

**Step 5: Run with more debug info**
```bash
# Run in terminal to see full errors
node app.js

# Or check FluxHost log file
# fluxhost.log in project root
```

---

## 6. "App crashes immediately after start"

### Symptoms
```
Status shows LIVE briefly, then ERROR
Process exits with exit code
App keeps trying to restart
```

### Solutions

**Check app for runtime errors:**
```bash
# Run app locally in terminal
node app.js

# Watch for error messages
# Fix the error in your code
# Test again
```

**Disable auto-restart temporarily:**
```json
{
  "autoRestart": false
}
```

This prevents infinite crash loop while you debug.

**Common causes:**
- Missing environment variables
- Database not running
- Missing node_modules
- Invalid configuration
- Port binding error

**Solutions:**
```bash
# Reinstall dependencies
npm install

# Or for Python
pip install -r requirements.txt

# Check for environment variables
echo %DATABASE_URL%  # Windows
# If empty, set it:
set DATABASE_URL=postgresql://localhost/db
```

---

## 7. "UI Won't Load / Shows Blank Screen"

### Symptoms
```
FluxHost window opens but is blank
No buttons or text visible
White or black screen
```

### Solutions

**Option A: Check HTML file**
- Verify `electron/index.html` exists
- Check file isn't corrupted
- Open in text editor to verify content

**Option B: Clear cache**
```bash
# Windows
rmdir /s %APPDATA%\fluxhost

# Mac/Linux
rm -rf ~/Library/Application\ Support/fluxhost
```

**Option C: Reinstall Electron**
```bash
npm install electron --save
```

**Option D: Check console for errors**
```bash
npm start

# Then press F12 to open DevTools
# Check Console tab for error messages
```

---

## 8. "Tunnel connected but no traffic reaching app"

### Symptoms
```
Status shows LIVE
Tunnel is running
But website returns 404 or times out
```

### Solutions

**Check tunnel.yml mapping:**
```yaml
ingress:
  - hostname: myapp.example.com
    service: http://localhost:8000
    # ↑ Port must match config.json
```

**Verify app is listening on localhost:**
```javascript
// ✅ Correct - listens on localhost
app.listen(8000, 'localhost');
app.listen(8000);  // Default is localhost

// ❌ May cause tunnel issues
app.listen(8000, '127.0.0.1', () => {
  // May not be accessible to tunnel
});

// ✅ Better - bind to all interfaces
app.listen(8000, '0.0.0.0');
```

**Check service format in tunnel.yml:**
```yaml
# ✅ Correct formats
service: http://localhost:8000
service: http://127.0.0.1:8000
service: http://0.0.0.0:8000

# ❌ Wrong - missing protocol
service: localhost:8000
```

**Test tunnel manually:**
```bash
# Start tunnel in terminal
cloudflared tunnel run my-tunnel

# In another terminal, test locally
curl http://localhost:8000

# Then test through tunnel
curl https://myapp.example.com
```

---

## 9. "CORS Errors in Browser Console"

### Symptoms
```
Error: Access to XMLHttpRequest blocked by CORS policy
Frontend can reach backend but API calls fail
```

### Solutions

**Add CORS headers to your app:**

**Express.js:**
```javascript
const cors = require('cors');
app.use(cors());

// Or specific origin:
app.use(cors({
  origin: 'https://myapp.example.com'
}));
```

**Python Flask:**
```python
from flask_cors import CORS
CORS(app)

# Or specific origin:
CORS(app, resources={
  r"/api/*": {"origins": "https://myapp.example.com"}
})
```

**Node.js (manual):**
```javascript
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET,PUT,POST,DELETE');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  
  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
  } else {
    next();
  }
});
```

---

## 10. "Tunnel keeps disconnecting"

### Symptoms
```
Tunnel status alternates between LIVE and ERROR
Public URL becomes unavailable
Cloudflared process exits and restarts
```

### Solutions

**Check network connection:**
```bash
# Test internet connectivity
ping google.com
# Should respond with packets

# If no response, network issue
```

**Check laptop performance:**
- CPU usage too high?
- RAM full?
- Disk space low?
- These can cause tunnel to disconnect

**Increase tunnel resilience:**

In `tunnel.yml`:
```yaml
tunnel: my-tunnel
credentials-file: /path/to/creds.json

# Add these settings:
management:
  enabled: true
  
warp-routing:
  enabled: true

ingress:
  - service: http_status:404
```

**Test tunnel manually:**
```bash
cloudflared tunnel run my-tunnel
# Watch for error messages
# Note the errors and troubleshoot
```

---

## 11. "FluxHost crashes on startup"

### Symptoms
```
Window opens for 1 second then closes
No error message
Log file shows errors
```

### Solutions

**Check log file:**
```bash
# Find log file
fluxhost.log  (in project root)

# Open in text editor
# Look for ERROR or Exception messages
```

**Check configuration:**
```bash
# Verify config.json is valid JSON
# Try online JSON validator: jsonlint.com
```

**Check dependencies:**
```bash
npm install
# Reinstall all dependencies

npm start
# Try again
```

**Run with verbose output:**
```bash
npm start -- --dev
# Opens DevTools automatically
# Shows all console messages
```

---

## 12. "Cannot copy URL to clipboard"

### Symptoms
```
Copy button doesn't work
URL not in clipboard
Button shows error
```

### Solutions

**This is usually a security issue:**
1. Try again (sometimes it's temporary)
2. Refresh UI: Close and reopen FluxHost
3. Check if text is actually selectable

**Manual workaround:**
1. Click in URL field
2. Press Ctrl+A to select all
3. Press Ctrl+C to copy
4. Paste anywhere

---

## 13. "Multiple apps won't start together"

### Symptoms
```
First app starts fine
Second app fails to start
Status shows partial LIVE
```

### Solutions

**Verify each app works individually:**
```bash
# Terminal 1
node app1.js

# Terminal 2
node app2.js

# Both should start without errors
```

**Check port conflicts:**
```json
{
  "apps": [
    { "name": "App1", "port": 8000 },
    { "name": "App2", "port": 8001 }  // Different ports!
  ]
}
```

**Increase startup delay:**

In `ProcessManager.js`, increase delay:
```javascript
// Give apps time to start
await new Promise(resolve => setTimeout(resolve, 5000));
// ↑ Increased from 2000 to 5000ms
```

**Check tunnel.yml has all apps:**
```yaml
ingress:
  - hostname: app1.example.com
    service: http://localhost:8000
  
  - hostname: app2.example.com
    service: http://localhost:8001
  
  - service: http_status:404
```

---

## 14. "Logs not showing in UI"

### Symptoms
```
Activity Logs panel is empty
No output from processes
Can't see what's happening
```

### Solutions

**Check if app produces output:**
```bash
# Run app manually
node app.js

# Should print something to console
# If not, add console.log() calls to your app
```

**Verify Logger is capturing:**
In `ProcessManager.js`:
```javascript
process.stdout.on('data', (data) => {
  this.logger.info(`[${name}] ${data.toString().trim()}`);
  // ↑ Should log all stdout
});
```

**Check permissions:**
- App might not have permission to write logs
- Run FluxHost as administrator: Right-click → Run as administrator

**Check log file:**
```bash
# Open fluxhost.log in project root
# Should contain all logs
# If empty, Logger module has issue
```

---

## 15. "Settings not saving"

### Symptoms
```
Check "Auto-start" box
Settings don't persist after restart
Always reverts to unchecked
```

### Solutions

**Check file permissions:**
- Ensure `config.json` is writable
- Right-click file → Properties → Check read-only is unchecked

**Check config path:**
```javascript
// In ConfigLoader.js
console.log('Config path:', this.configPath);
// Verify it's the right path
```

**Manual fix:**
```json
// Edit config.json directly
{
  "autoStart": true,  // Change here
  ...
}
```

---

## Getting Help

### Information to Provide

When reporting issues, include:

1. **System Info:**
   ```
   Windows version: Win 10/11?
   Node version: node --version
   Electron version: npm list electron
   ```

2. **Error Message:**
   - Exact error text
   - Screenshot if helpful

3. **Logs:**
   - Share content of `fluxhost.log`
   - Share FluxHost UI logs (Activity Logs section)

4. **Steps to Reproduce:**
   - What did you do?
   - What happened?
   - What did you expect?

5. **Configuration:**
   - Share `config.json` (remove sensitive data)
   - Share `tunnel.yml` (remove credentials path)

### Resources

- **Cloudflare Docs:** https://developers.cloudflare.com/cloudflare-one/
- **Electron Docs:** https://www.electronjs.org/docs
- **Node.js Docs:** https://nodejs.org/docs/
- **Check DNS:** https://dnschecker.org

---

## Debug Commands

### General

```bash
# Check Node version
node --version

# Check Cloudflared
cloudflared --version

# List tunnels
cloudflared tunnel list

# Test DNS
nslookup myapp.example.com

# Check port in use
netstat -ano | findstr :8000

# View log file
type fluxhost.log  # Windows
cat fluxhost.log   # Mac/Linux
```

### Advanced

```bash
# Run FluxHost in dev mode
npm start -- --dev

# Run with debugging
DEBUG=* npm start

# Check running processes
tasklist | findstr node
tasklist | findstr cloudflare

# Kill process by name
taskkill /IM node.exe /F
taskkill /IM cloudflared.exe /F
```

---

## Still Stuck?

1. Check this guide thoroughly
2. Review the relevant documentation (README, SETUP_WINDOWS, CLOUDFLARE_SETUP)
3. Check FluxHost logs and browser console
4. Try the general debugging commands above
5. Restart everything (app, tunnel, laptop)
6. Open an issue with detailed information

Good luck! 🚀
