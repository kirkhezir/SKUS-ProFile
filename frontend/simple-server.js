#!/usr/bin/env node
import express from 'express';
import { createProxyMiddleware } from 'http-proxy-middleware';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3001;

// Serve static files from dist directory (if built)
app.use(express.static(path.join(__dirname, 'dist')));

// API proxy to backend
app.use(
  '/api',
  createProxyMiddleware({
    target: 'http://localhost:8000',
    changeOrigin: true,
    secure: false,
  })
);

// Serve index.html for all routes (SPA support)
app.get('*', (req, res) => {
  // For development, serve a simple HTML page
  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>SKUS ProFile - MemberHub</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            margin: 0;
            padding: 20px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
        }
        .container {
            text-align: center;
            background: rgba(255, 255, 255, 0.1);
            padding: 40px;
            border-radius: 20px;
            backdrop-filter: blur(10px);
        }
        .logo {
            font-size: 3em;
            margin-bottom: 20px;
        }
        .status {
            margin: 20px 0;
            padding: 10px;
            background: rgba(0, 255, 0, 0.2);
            border-radius: 10px;
        }
        .links {
            margin-top: 30px;
        }
        .links a {
            color: #ffffff;
            text-decoration: none;
            margin: 0 15px;
            padding: 10px 20px;
            background: rgba(255, 255, 255, 0.2);
            border-radius: 5px;
            display: inline-block;
            margin-bottom: 10px;
        }
        .links a:hover {
            background: rgba(255, 255, 255, 0.3);
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="logo">🏛️</div>
        <h1>SKUS ProFile - MemberHub</h1>
        <div class="status">
            ✅ Frontend Server Running Successfully!
        </div>
        <p>Church Membership Management System</p>
        <div class="links">
            <a href="/api/health" target="_blank">Backend Health Check</a>
            <a href="/api/docs" target="_blank">API Documentation</a>
        </div>
        <p><small>Phase 3.1 - Full-Stack Integration Complete</small></p>
    </div>
    
    <script>
        console.log('🎉 MemberHub Frontend Server is running!');
        console.log('Backend API:', '/api');
        console.log('Frontend:', window.location.origin);
        
        // Test backend connectivity
        fetch('/api/health')
            .then(response => response.json())
            .then(data => {
                console.log('✅ Backend connected:', data);
                document.querySelector('.status').innerHTML = '✅ Frontend & Backend Connected!';
            })
            .catch(error => {
                console.warn('⚠️ Backend connection issue:', error);
                document.querySelector('.status').innerHTML = '⚠️ Frontend Running (Backend Check Failed)';
            });
    </script>
</body>
</html>
  `;
  res.send(html);
});

app.listen(PORT, '0.0.0.0', () => {
  console.log('🎨 MemberHub Frontend Server');
  console.log('=============================');
  console.log(`✅ Server running on http://localhost:${PORT}`);
  console.log(`🌐 Network: http://0.0.0.0:${PORT}`);
  console.log('🔗 API Proxy: /api -> http://localhost:8000');
  console.log('Press Ctrl+C to stop');
});

// Handle graceful shutdown
process.on('SIGTERM', () => {
  console.log('📴 Shutting down server...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('📴 Shutting down server...');
  process.exit(0);
});
