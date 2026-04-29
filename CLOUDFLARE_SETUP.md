# Cloudflare Tunnel Setup Guide

## Overview

Cloudflare Tunnel creates a secure connection between your laptop and Cloudflare's edge network, exposing your local apps to the internet without port forwarding.

**Why Cloudflare Tunnel:**
- ✅ No port forwarding needed
- ✅ No public IP required
- ✅ Free with unlimited bandwidth
- ✅ Automatic HTTPS
- ✅ DDoS protection included
- ✅ Works behind any network

---

## Step 1: Create Cloudflare Account

1. Go to [Cloudflare.com](https://dash.cloudflare.com/sign-up)
2. Sign up with email
3. Verify email address
4. Choose free plan (perfectly fine for personal projects)

---

## Step 2: Add Domain to Cloudflare

### Option A: Using Existing Domain

1. Login to Cloudflare dashboard
2. Click "Add a site"
3. Enter your domain name
4. Click "Add site"
5. Select **Free plan**
6. Cloudflare shows two nameservers:
   ```
   jill.ns.cloudflare.com
   jack.ns.cloudflare.com
   ```

7. Update nameservers at your domain registrar:
   - Go to your domain registrar (GoDaddy, Namecheap, etc.)
   - Find DNS/Nameservers settings
   - Replace with Cloudflare's nameservers
   - Save changes

8. Wait for propagation (usually 24 hours, sometimes minutes)

### Option B: Using Free Subdomain

1. Create account if you haven't
2. Create tunnel (next step)
3. Cloudflare gives free subdomain: `yourid.cfargotunnel.com`
4. Share this URL instead

---

## Step 3: Install Cloudflared

### On Windows

**Option 1: Automatic**
```cmd
npm run install-cloudflared
```

**Option 2: Manual**
1. Download [Windows x64 exe](https://github.com/cloudflare/cloudflared/releases)
2. Save to project or system PATH
3. Verify:
   ```cmd
   cloudflared --version
   ```

**Option 3: Chocolatey**
```cmd
choco install cloudflared
```

### On macOS
```bash
brew install cloudflare/cloudflare/cloudflared
```

### On Linux
```bash
sudo apt-get install cloudflared
```

---

## Step 4: Authenticate with Cloudflare

This links your tunnel to your Cloudflare account:

```cmd
cloudflared tunnel login
```

This:
1. Opens browser automatically
2. Takes you to Cloudflare login
3. Asks which domain to use
4. Generates credentials file locally

**Credentials saved to:**
- Windows: `C:\Users\YourName\.cloudflared\`
- Mac/Linux: `~/.cloudflared/`

---

## Step 5: Create Tunnel

```cmd
cloudflared tunnel create my-tunnel
```

Replace `my-tunnel` with your desired name.

**Output shows:**
```
Created tunnel my-tunnel with ID: abc123def456ghi
Credentials file: C:\Users\YourName\.cloudflared\abc123def456ghi.json
```

**Save this tunnel ID** - you'll need it for configuration.

---

## Step 6: Configure tunnel.yml

In your FluxHost root directory, create/update `tunnel.yml`:

```yaml
tunnel: abc123def456ghi
credentials-file: C:\Users\YourName\.cloudflared\abc123def456ghi.json

ingress:
  - hostname: myapp.example.com
    service: http://localhost:8000
  - service: http_status:404
```

Replace:
- `abc123def456ghi` - Your actual tunnel ID
- `C:\Users\YourName\.cloudflared\...` - Path to credentials file
- `myapp.example.com` - Your domain
- `8000` - Your app's local port

---

## Step 7: Set Up DNS Records

### For Custom Domain

1. Login to Cloudflare dashboard
2. Select your domain
3. Go to **DNS** section
4. Click **"Add record"**
5. Fill in:
   - **Type:** CNAME
   - **Name:** `myapp` (or your subdomain)
   - **Content:** `abc123def456ghi.cfargotunnel.com` (your tunnel ID + cfargotunnel.com)
   - **TTL:** Auto
   - **Proxy status:** Proxied (orange cloud)
6. Click **Save**

**Result:** `myapp.example.com` now routes through your tunnel!

### Multiple Apps

For multiple apps, create multiple CNAME records:

| Name | Content | Purpose |
|------|---------|---------|
| portfolio | tunnel-id.cfargotunnel.com | Portfolio site |
| api | tunnel-id.cfargotunnel.com | API server |
| blog | tunnel-id.cfargotunnel.com | Blog |

All point to same tunnel (configured via `tunnel.yml` ingress rules).

---

## Step 8: Test Tunnel

### Test Locally First

1. Start your app:
   ```cmd
   node your-app.js
   ```

2. Verify it works:
   ```cmd
   curl http://localhost:8000
   ```

3. Start tunnel (in new terminal):
   ```cmd
   cloudflared tunnel run my-tunnel
   ```

4. Visit your domain:
   ```
   https://myapp.example.com
   ```

Should work! (DNS may take a few minutes to propagate)

---

## Step 9: Verify DNS

Check DNS propagation:

```bash
# Windows
nslookup myapp.example.com

# Mac/Linux
dig myapp.example.com
```

Should resolve to `CNAME` pointing to your tunnel.

---

## Troubleshooting

### "Tunnel not found" error

**Solution:**
1. Verify tunnel ID is correct
2. Run: `cloudflared tunnel list`
3. Check credentials file exists

### "Connection refused"

**Solution:**
1. Make sure your app is running on localhost:8000
2. Check port number in tunnel.yml matches your app
3. Test: `curl http://localhost:8000`

### DNS not resolving

**Solution:**
1. Wait 5-10 minutes for DNS propagation
2. Check CNAME record in Cloudflare DNS settings
3. Verify tunnel is running: `cloudflared tunnel run my-tunnel`
4. Test alternate domain/subdomain

### Tunnel keeps disconnecting

**Solution:**
1. Increase timeout in tunnel.yml:
   ```yaml
   tunnel: my-tunnel
   credentials-file: /path/to/creds.json
   management:
     enabled: true
   warp-routing:
     enabled: true
   ```

2. Restart cloudflared
3. Check laptop network connection

---

## Configuration Examples

### Single App (Most Common)

```yaml
tunnel: my-tunnel
credentials-file: ~/.cloudflared/creds.json

ingress:
  - hostname: myproject.example.com
    service: http://localhost:8000
  - service: http_status:404
```

### Multiple Apps

```yaml
tunnel: my-tunnel
credentials-file: ~/.cloudflared/creds.json

ingress:
  - hostname: portfolio.example.com
    service: http://localhost:3000
  
  - hostname: api.example.com
    service: http://localhost:5000
  
  - hostname: blog.example.com
    service: http://localhost:8001
  
  - service: http_status:404
```

### App + SSH Access

```yaml
tunnel: my-tunnel
credentials-file: ~/.cloudflared/creds.json

ingress:
  - hostname: myapp.example.com
    service: http://localhost:8000
  
  - hostname: ssh.example.com
    service: ssh://localhost:22
  
  - service: http_status:404
```

### Wildcard Domain

```yaml
tunnel: my-tunnel
credentials-file: ~/.cloudflared/creds.json

ingress:
  - hostname: "*.example.com"
    service: http://localhost:8000
  
  - service: http_status:404
```

Then create CNAME: `*.example.com` → tunnel

---

## Advanced Features

### Load Balancing

Route between multiple services based on path:

```yaml
ingress:
  - hostname: api.example.com
    path: /v1/*
    service: http://localhost:8000
  
  - hostname: api.example.com
    path: /v2/*
    service: http://localhost:8001
  
  - service: http_status:404
```

### Health Checks

Add health check endpoint to your app:

```javascript
app.get('/health', (req, res) => {
  res.json({ status: 'healthy' });
});
```

### CORS Headers

If needed, add to your app:

```javascript
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  next();
});
```

---

## Tunnels Management

### List All Tunnels

```cmd
cloudflared tunnel list
```

### Delete Tunnel

```cmd
cloudflared tunnel delete my-tunnel
```

### Get Tunnel Info

```cmd
cloudflared tunnel info my-tunnel
```

---

## Security Notes

### ⚠️ Important

1. **Never commit credentials file** to version control
2. **Use environment variables** for secrets
3. **Add authentication** to your app if exposing publicly
4. **Rate limit** if needed
5. **Use HTTPS only** (Cloudflare provides this)

### Example: Basic Auth

```javascript
const basicAuth = require('basic-auth');

app.use((req, res, next) => {
  const auth = basicAuth(req);
  if (!auth || auth.pass !== 'your-password') {
    res.statusCode = 401;
    res.end();
  } else {
    next();
  }
});
```

---

## Performance Tips

### 1. Optimize App Response Times
- Reduce database queries
- Add caching
- Minify assets

### 2. Monitor Bandwidth
- Cloudflare free tier has unlimited bandwidth
- But keep in mind laptop bandwidth limits

### 3. Use CDN for Static Assets
- Serve images/CSS from Cloudflare CDN
- Add to your Cloudflare dashboard

### 4. Enable Compression
```javascript
const compression = require('compression');
app.use(compression());
```

---

## What's Included with Cloudflare

### Free Plan Includes:
- ✅ Unlimited tunnels
- ✅ Unlimited bandwidth
- ✅ HTTPS/TLS
- ✅ DNS hosting
- ✅ Basic DDoS protection
- ✅ Caching
- ✅ Email forwarding

### NOT Included:
- ❌ Premium support
- ❌ Advanced analytics
- ❌ Advanced security rules

---

## Cost Breakdown

| Component | Cost |
|-----------|------|
| Cloudflare Account | Free |
| Tunnel | Free |
| Domain (optional) | $8-15/year (registrar) |
| Data Transfer | Free |
| Total | Free (or domain cost) |

---

## Next Steps

1. ✅ Create Cloudflare account
2. ✅ Add domain
3. ✅ Install cloudflared
4. ✅ Create tunnel
5. ✅ Configure tunnel.yml
6. ✅ Create DNS records
7. ✅ Test tunnel
8. ✅ Use in FluxHost!

---

## Need Help?

- [Cloudflare Docs](https://developers.cloudflare.com/cloudflare-one/connections/connect-apps/)
- [Cloudflare Community](https://community.cloudflare.com/)
- Check FluxHost logs in UI

Good luck! 🚀
