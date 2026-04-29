// Example Express.js application for testing
// Run: node apps/example-app.js

const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 8000;

// Middleware
app.use(express.static('public'));
app.use(express.json());

// Routes
app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Example App - Running on FluxHost</title>
      <style>
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          max-width: 800px;
          margin: 0 auto;
          padding: 40px 20px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          min-height: 100vh;
          color: white;
        }
        .container {
          background: rgba(0, 0, 0, 0.1);
          padding: 30px;
          border-radius: 10px;
          backdrop-filter: blur(10px);
        }
        h1 {
          margin: 0 0 10px 0;
        }
        .status {
          background: rgba(255, 255, 255, 0.2);
          padding: 15px;
          border-radius: 5px;
          margin: 20px 0;
        }
        .api-test {
          background: rgba(255, 255, 255, 0.1);
          padding: 20px;
          border-radius: 5px;
          margin-top: 20px;
        }
        button {
          background: #667eea;
          color: white;
          border: none;
          padding: 10px 20px;
          border-radius: 5px;
          cursor: pointer;
          margin-top: 10px;
        }
        button:hover {
          background: #764ba2;
        }
        .response {
          background: rgba(0, 0, 0, 0.3);
          padding: 10px;
          border-radius: 5px;
          margin-top: 10px;
          font-family: monospace;
          white-space: pre-wrap;
          word-break: break-all;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <h1>🚀 Example App on FluxHost</h1>
        <p>This is a simple Express.js application running via FluxHost</p>
        
        <div class="status">
          <strong>Status:</strong> ✅ Running
          <br><strong>Port:</strong> ${PORT}
          <br><strong>Time:</strong> ${new Date().toLocaleString()}
        </div>

        <div class="api-test">
          <h3>Test API Endpoint</h3>
          <button onclick="testApi()">Call /api/status</button>
          <div id="response"></div>
        </div>
      </div>

      <script>
        function testApi() {
          fetch('/api/status')
            .then(r => r.json())
            .then(data => {
              document.getElementById('response').innerHTML = 
                'Response: ' + JSON.stringify(data, null, 2);
            })
            .catch(e => {
              document.getElementById('response').innerHTML = 'Error: ' + e.message;
            });
        }
      </script>
    </body>
    </html>
  `);
});

app.get('/api/status', (req, res) => {
  res.json({
    status: 'running',
    app: 'Example App',
    port: PORT,
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

app.get('/health', (req, res) => {
  res.json({ status: 'healthy' });
});

// Error handling
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong' });
});

// Start server
app.listen(PORT, () => {
  console.log(`Example app listening on port ${PORT}`);
  console.log(`Visit http://localhost:${PORT}`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully');
  process.exit(0);
});
