#!/usr/bin/env node

/**
 * CloudFlare Tunnel Installation Script
 * Automatically downloads and installs cloudflared for your platform
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const https = require('https');
const os = require('os');

console.log('🚀 Installing Cloudflared...\n');

const platform = os.platform();
const arch = os.arch();

let downloadUrl = '';
let filename = '';

if (platform === 'win32') {
  downloadUrl = 'https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-windows-amd64.exe';
  filename = 'cloudflared.exe';
} else if (platform === 'darwin') {
  downloadUrl = arch === 'arm64'
    ? 'https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-darwin-amd64.tgz'
    : 'https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-darwin-amd64.tgz';
  filename = 'cloudflared';
} else if (platform === 'linux') {
  downloadUrl = 'https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-amd64';
  filename = 'cloudflared';
} else {
  console.error('❌ Unsupported platform:', platform);
  process.exit(1);
}

console.log(`📦 Platform: ${platform} (${arch})`);
console.log(`📥 Downloading from: ${downloadUrl}\n`);

try {
  // Download cloudflared
  const file = fs.createWriteStream(filename);
  
  https.get(downloadUrl, { maxRedirects: 5 }, (response) => {
    if (response.statusCode === 301 || response.statusCode === 302) {
      // Handle redirect
      const redirectUrl = response.headers.location;
      https.get(redirectUrl, (redirectResponse) => {
        redirectResponse.pipe(file);
      });
    } else {
      response.pipe(file);
    }
  }).on('error', (err) => {
    console.error('❌ Download error:', err.message);
    process.exit(1);
  });

  file.on('finish', () => {
    file.close();
    
    // Make executable on Unix
    if (platform !== 'win32') {
      fs.chmodSync(filename, 0o755);
    }

    console.log('✅ Cloudflared installed successfully!');
    console.log(`📍 Location: ${path.resolve(filename)}\n`);
    console.log('Next steps:');
    console.log('1. Add cloudflared to PATH (if not automatic)');
    console.log('2. Run: cloudflared tunnel login');
    console.log('3. Follow prompts to authenticate with Cloudflare');
    console.log('4. Update tunnel.yml with your tunnel ID\n');
  });
} catch (error) {
  console.error('❌ Installation failed:', error.message);
  process.exit(1);
}
