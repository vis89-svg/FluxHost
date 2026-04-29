# Examples - Running Different Apps with FluxHost

## Table of Contents
1. [Node.js/Express](#nodejs-express)
2. [React App](#react-app)
3. [Python Flask](#python-flask)
4. [Multiple Apps](#multiple-apps)
5. [Static Site](#static-site)

---

## Node.js/Express

### Setup

```bash
# Create express app
npm init -y
npm install express cors
```

**app.js:**
```javascript
const express = require('express');
const app = express();

app.get('/', (req, res) => {
  res.send('Hello from FluxHost!');
});

app.get('/api/status', (req, res) => {
  res.json({ status: 'running' });
});

app.listen(8000, () => {
  console.log('Express app running on port 8000');
});
```

### config.json

```json
{
  "apps": [{
    "name": "Express App",
    "command": "node app.js",
    "port": 8000,
    "cwd": "./apps/express"
  }]
}
```

### Run

```bash
npm start  # In FluxHost
# Click START SERVER
```

Visit: `https://myapp.example.com`

---

## React App

### Setup

```bash
# Create React app
npx create-react-app my-react-app
cd my-react-app

# Install serve for production
npm install -g serve
```

### config.json

```json
{
  "apps": [{
    "name": "React App",
    "command": "npm start",
    "port": 3000,
    "cwd": "./apps/react-app"
  }]
}
```

Or for production:

```json
{
  "apps": [{
    "name": "React App",
    "command": "serve -s build -l 3000",
    "port": 3000,
    "cwd": "./apps/react-app"
  }]
}
```

### tunnel.yml

```yaml
ingress:
  - hostname: myreact.example.com
    service: http://localhost:3000
  - service: http_status:404
```

### Run

```bash
# Build first (if using serve)
cd apps/react-app
npm run build

# Back in FluxHost
npm start
# Click START SERVER
```

---

## Python Flask

### Setup

```bash
# Create virtual environment
python -m venv venv
venv\Scripts\activate

# Install Flask
pip install flask cors

# Save dependencies
pip freeze > requirements.txt
```

**app.py:**
```python
from flask import Flask, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

@app.route('/')
def hello():
    return jsonify({'message': 'Hello from FluxHost!'})

@app.route('/api/status')
def status():
    return jsonify({'status': 'running'})

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=False)
```

### config.json

```json
{
  "apps": [{
    "name": "Python Flask",
    "command": "python app.py",
    "port": 5000,
    "cwd": "./apps/flask-api"
  }]
}
```

### tunnel.yml

```yaml
ingress:
  - hostname: myapi.example.com
    service: http://localhost:5000
  - service: http_status:404
```

### Run

```bash
# Install dependencies (one time)
cd apps/flask-api
venv\Scripts\activate
pip install -r requirements.txt

# Back in FluxHost
npm start
# Click START SERVER
```

---

## Multiple Apps

### Setup

Create project structure:
```
FluxHost/
├── apps/
│   ├── frontend/
│   │   └── app.js (React/Vue/Express)
│   └── backend/
│       └── server.py (Flask/Django)
```

### config.json

```json
{
  "autoStart": false,
  "autoRestart": true,
  "tunnelConfigPath": "./tunnel.yml",
  "apps": [
    {
      "name": "React Frontend",
      "command": "npm start",
      "port": 3000,
      "cwd": "./apps/frontend"
    },
    {
      "name": "Python API",
      "command": "python app.py",
      "port": 5000,
      "cwd": "./apps/backend"
    },
    {
      "name": "Node.js Service",
      "command": "node server.js",
      "port": 8000,
      "cwd": "./apps/service"
    }
  ]
}
```

### tunnel.yml

```yaml
tunnel: my-tunnel-id
credentials-file: /path/to/credentials.json

ingress:
  # Frontend
  - hostname: portfolio.example.com
    service: http://localhost:3000
  
  # Backend API
  - hostname: api.example.com
    service: http://localhost:5000
  
  # Service
  - hostname: service.example.com
    service: http://localhost:8000
  
  # Catch all
  - service: http_status:404
```

### DNS Records (Cloudflare)

Create three CNAME records:
- `portfolio` → tunnel
- `api` → tunnel
- `service` → tunnel

### Run

```bash
npm start
# All apps start with one button click!
```

---

## Static Site

### Setup

Create simple HTTP server:

**server.js:**
```javascript
const express = require('express');
const app = express();

app.use(express.static('public'));

app.listen(8000, () => {
  console.log('Static site running on port 8000');
});
```

**public/index.html:**
```html
<!DOCTYPE html>
<html>
<head>
  <title>My Portfolio</title>
</head>
<body>
  <h1>Welcome to my portfolio!</h1>
  <p>Powered by FluxHost</p>
</body>
</html>
```

### config.json

```json
{
  "apps": [{
    "name": "Portfolio",
    "command": "node server.js",
    "port": 8000,
    "cwd": "./apps/static"
  }]
}
```

### Run

```bash
npm start
```

---

## Advanced Example: Full Stack

Complete example with React frontend + Express API:

### Directory Structure
```
FluxHost/
├── apps/
│   ├── frontend/
│   │   ├── src/
│   │   └── package.json
│   └── backend/
│       ├── index.js
│       └── package.json
├── config.json
├── tunnel.yml
└── package.json
```

### Backend (Node.js/Express)

**apps/backend/index.js:**
```javascript
const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// Mock database
const projects = [
  { id: 1, title: 'Project 1', description: 'First project' },
  { id: 2, title: 'Project 2', description: 'Second project' }
];

app.get('/api/projects', (req, res) => {
  res.json(projects);
});

app.post('/api/projects', (req, res) => {
  const project = { id: projects.length + 1, ...req.body };
  projects.push(project);
  res.json(project);
});

app.listen(5000, () => {
  console.log('API running on port 5000');
});
```

### Frontend (React)

**apps/frontend/src/App.js:**
```jsx
import { useEffect, useState } from 'react';
import './App.css';

function App() {
  const [projects, setProjects] = useState([]);

  useEffect(() => {
    fetch('https://api.example.com/api/projects')
      .then(res => res.json())
      .then(data => setProjects(data));
  }, []);

  return (
    <div>
      <h1>My Projects</h1>
      {projects.map(p => (
        <div key={p.id}>
          <h2>{p.title}</h2>
          <p>{p.description}</p>
        </div>
      ))}
    </div>
  );
}

export default App;
```

### Configuration

**config.json:**
```json
{
  "apps": [
    {
      "name": "Frontend",
      "command": "npm start",
      "port": 3000,
      "cwd": "./apps/frontend"
    },
    {
      "name": "Backend API",
      "command": "node index.js",
      "port": 5000,
      "cwd": "./apps/backend"
    }
  ]
}
```

**tunnel.yml:**
```yaml
tunnel: my-tunnel
credentials-file: /path/to/credentials.json

ingress:
  - hostname: portfolio.example.com
    service: http://localhost:3000
  
  - hostname: api.example.com
    service: http://localhost:5000
  
  - service: http_status:404
```

---

## Tips & Tricks

### Environment Variables

**apps/backend/.env:**
```
DB_URL=mongodb://localhost:27017
API_KEY=secret123
PORT=5000
```

**Load in code:**
```javascript
require('dotenv').config();
const dbUrl = process.env.DB_URL;
```

### Hot Reload Development

Use nodemon for auto-restart on file changes:

```json
{
  "apps": [{
    "command": "npx nodemon --watch . app.js",
    "port": 8000
  }]
}
```

### Debug Mode

Add environment variables in commands:

```json
{
  "apps": [{
    "command": "DEBUG=* node app.js",
    "port": 8000
  }]
}
```

### Database Access

Create tunnel for database too:

```yaml
ingress:
  - hostname: api.example.com
    service: http://localhost:5000
  
  - hostname: db.example.com
    service: http://localhost:27017
```

---

## Troubleshooting Examples

### App Won't Start

1. Test command manually:
   ```bash
   cd apps/myapp
   node app.js
   ```

2. Check port available:
   ```bash
   netstat -ano | findstr :8000
   ```

3. Check dependencies:
   ```bash
   npm install  # (in app directory)
   ```

### Port Conflicts

Use different port in config:

```json
{
  "apps": [
    { "name": "App1", "port": 3000 },
    { "name": "App2", "port": 3001 }  // Different port
  ]
}
```

### CORS Issues

Add headers in your app:

```javascript
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET,PUT,POST,DELETE');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  next();
});
```

---

## Next Steps

1. Copy one of these examples
2. Update `config.json`
3. Start FluxHost
4. Click START SERVER
5. Share your URL!

Happy hosting! 🚀
