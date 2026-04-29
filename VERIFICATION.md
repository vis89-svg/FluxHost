# Setup Verification Checklist

Use this checklist to verify your FluxHost installation is complete and ready to use.

---

## Prerequisites ✓

- [ ] Node.js 14+ installed
  ```bash
  node --version  # Should show v14+
  ```

- [ ] npm installed
  ```bash
  npm --version  # Should show version
  ```

- [ ] Cloudflare account created
  - Visit https://dash.cloudflare.com/sign-up
  - Verify email

- [ ] Domain added to Cloudflare
  - Dashboard → Add domain
  - Update nameservers (takes 24 hours)

---

## Installation ✓

- [ ] FluxHost downloaded/cloned
  ```bash
  cd FluxHost
  ls -la  # Should show all files
  ```

- [ ] Dependencies installed
  ```bash
  npm install
  # Should complete without errors
  ```

- [ ] Cloudflared installed
  ```bash
  cloudflared --version
  # Should show version number
  ```

- [ ] Example app works
  ```bash
  node apps/example-app.js
  # Visit http://localhost:8000
  ```

---

## Cloudflare Tunnel Setup ✓

- [ ] Authenticated with Cloudflare
  ```bash
  cloudflared tunnel login
  # Browser should open for authorization
  ```

- [ ] Tunnel created
  ```bash
  cloudflared tunnel create my-tunnel
  # Note the tunnel ID
  ```

- [ ] Tunnel listed
  ```bash
  cloudflared tunnel list
  # Should show your tunnel
  ```

- [ ] Credentials file exists
  ```bash
  ls ~/.cloudflared/
  # Should show YOUR_TUNNEL_ID.json
  ```

---

## Configuration ✓

- [ ] config.json exists and is valid
  ```bash
  cat config.json
  # Should display valid JSON
  # jsonlint.com if unsure
  ```

- [ ] config.json has correct app path
  ```json
  {
    "apps": [{
      "command": "node apps/example-app.js",
      "port": 8000
    }]
  }
  ```

- [ ] tunnel.yml exists and is valid
  ```bash
  cat tunnel.yml
  ```

- [ ] tunnel.yml has correct tunnel ID
  ```yaml
  tunnel: YOUR_TUNNEL_ID  # ← Your actual tunnel ID
  ```

- [ ] tunnel.yml has correct credentials path
  ```yaml
  credentials-file: ~/.cloudflared/YOUR_TUNNEL_ID.json
  ```

- [ ] tunnel.yml has correct port mapping
  ```yaml
  ingress:
    - hostname: myapp.example.com
      service: http://localhost:8000
  ```

---

## DNS Configuration ✓

- [ ] CNAME record created in Cloudflare
  1. Dashboard → DNS
  2. Add Record
  3. Type: CNAME
  4. Name: myapp
  5. Content: YOUR_TUNNEL_ID.cfargotunnel.com
  6. Proxy: Proxied (orange cloud)

- [ ] DNS record verified
  ```bash
  nslookup myapp.example.com
  # Should resolve to your tunnel
  ```

- [ ] DNS propagation complete
  - Use https://dnschecker.org
  - Check multiple global locations
  - All should show CNAME record

---

## Testing ✓

- [ ] App works locally
  ```bash
  npm start  # Click START in FluxHost
  curl http://localhost:8000
  # Should return HTML/JSON
  ```

- [ ] Tunnel starts manually
  ```bash
  cloudflared tunnel run my-tunnel
  # Should show: "Route" messages
  # Shows: "Tunnel ID: ..." 
  # No errors
  ```

- [ ] Public URL is accessible
  ```bash
  # Visit in browser
  https://myapp.example.com
  # Should load your app
  ```

- [ ] FluxHost UI loads
  ```bash
  npm start
  # Window opens without errors
  ```

- [ ] START button works
  1. Click START SERVER in FluxHost
  2. Wait 5 seconds
  3. Status should show LIVE
  4. Public URL should appear

- [ ] STOP button works
  1. Click STOP SERVER
  2. Status should show OFFLINE
  3. Public URL should clear

- [ ] URL is copyable
  1. Click the COPY button
  2. Paste somewhere
  3. URL appears correctly

---

## Logs Verification ✓

- [ ] Logs appear in UI
  1. Click START SERVER
  2. Activity Logs section shows entries
  3. Contains startup messages

- [ ] Log file exists
  ```bash
  cat fluxhost.log
  # Should contain log entries
  ```

- [ ] Multiple apps work (if configured)
  ```bash
  # Check all apps in Activity Logs
  # All should show RUNNING status
  ```

---

## Advanced Verification ✓

- [ ] Auto-start toggle appears
  1. FluxHost Settings section
  2. "Auto-start on system boot" checkbox

- [ ] Configuration can be updated
  1. Edit config.json
  2. Add new app
  3. FluxHost should load it

- [ ] Port conflict detection works
  1. Start another process on app port
  2. Try to start app in FluxHost
  3. Should show warning in logs

- [ ] Error handling works
  1. Stop app manually
  2. FluxHost should detect and log
  3. Status should show ERROR (if auto-restart off)

---

## Production Readiness ✓

- [ ] No sensitive data in config
  - API keys removed
  - Credentials not in files
  - Environment variables used

- [ ] App has authentication (if needed)
  - Login page working
  - Unauthorized access blocked

- [ ] HTTPS works
  - Browser shows green lock
  - No certificate warnings

- [ ] Performance acceptable
  - App loads in < 3 seconds
  - No excessive lag
  - CPU/Memory reasonable

- [ ] Error handling works
  - Errors logged properly
  - UI shows error state
  - App can recover

---

## Optional Verification ✓

- [ ] Auto-start configured (Windows)
  ```bash
  # Task Scheduler
  # FluxHost task should exist
  # Scheduled for system startup
  ```

- [ ] Multiple apps configured
  ```json
  {
    "apps": [
      { "name": "App1", "port": 8000 },
      { "name": "App2", "port": 8001 }
    ]
  }
  ```

- [ ] Multiple domains configured
  ```yaml
  ingress:
    - hostname: app1.example.com
      service: http://localhost:8000
    - hostname: app2.example.com
      service: http://localhost:8001
  ```

- [ ] Environment variables working
  ```bash
  # App can access process.env.VARIABLE
  # Or process.env in code
  ```

---

## Troubleshooting

If something fails:

1. **Check logs first**
   - FluxHost Activity Logs section
   - Or `fluxhost.log` file

2. **Test components individually**
   - Test app: `node app.js`
   - Test tunnel: `cloudflared tunnel run my-tunnel`
   - Test DNS: `nslookup myapp.example.com`

3. **Verify configuration**
   - Use https://jsonlint.com for config.json
   - Check all paths in config
   - Verify credentials file exists

4. **Review documentation**
   - [TROUBLESHOOTING.md](TROUBLESHOOTING.md) - Common issues
   - [SETUP_WINDOWS.md](SETUP_WINDOWS.md) - Windows specific
   - [CLOUDFLARE_SETUP.md](CLOUDFLARE_SETUP.md) - Tunnel details

---

## Success Criteria

✅ **You're ready when:**
- [ ] All prerequisites checked
- [ ] All installation items checked
- [ ] All configuration items checked
- [ ] All testing items checked
- [ ] App accessible on public URL
- [ ] Logs showing in UI
- [ ] No errors in FluxHost
- [ ] Browser shows HTTPS (green lock)

---

## Next Steps

Once verified:

1. **Customize your app**
   - Add your code
   - Update config.json
   - Update tunnel.yml

2. **Enable auto-start** (optional)
   - Windows Task Scheduler
   - Or startup folder

3. **Share your URL**
   - LinkedIn
   - GitHub
   - Portfolio
   - Anywhere!

4. **Monitor and maintain**
   - Watch logs regularly
   - Keep laptop on when needed
   - Restart gracefully

---

## Quick Verification Command

Run this to verify setup:

```bash
# Windows batch verification
echo Checking Node...
node --version

echo Checking npm...
npm --version

echo Checking cloudflared...
cloudflared --version

echo Checking tunnels...
cloudflared tunnel list

echo Checking config...
type config.json

echo Checking FluxHost...
npm start
```

---

## Getting Help

If verification fails:

1. Check [TROUBLESHOOTING.md](TROUBLESHOOTING.md)
2. Review relevant setup guide
3. Check log files for errors
4. Verify each component individually
5. Start fresh if needed

---

**All items checked? You're ready to go! 🚀**

Share your public URL and start hosting!
