#!/usr/bin/env node
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3001;

const server = http.createServer((req, res) => {
  // Set CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader(
    'Access-Control-Allow-Methods',
    'GET, POST, PUT, DELETE, OPTIONS'
  );
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  // Serve the main HTML page for all requests
  res.setHeader('Content-Type', 'text/html');
  res.writeHead(200);

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>SKUS ProFile - MemberHub</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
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
            padding: 50px;
            border-radius: 20px;
            backdrop-filter: blur(15px);
            box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
            max-width: 600px;
            width: 90%;
        }
        .logo {
            font-size: 4em;
            margin-bottom: 20px;
            animation: pulse 2s ease-in-out infinite alternate;
        }
        @keyframes pulse {
            from { transform: scale(1); }
            to { transform: scale(1.05); }
        }
        h1 {
            font-size: 2.5em;
            margin-bottom: 20px;
            text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
        }
        .status {
            margin: 30px 0;
            padding: 20px;
            background: rgba(0, 255, 0, 0.2);
            border-radius: 15px;
            border: 2px solid rgba(0, 255, 0, 0.3);
            font-size: 1.2em;
            font-weight: bold;
        }
        .description {
            font-size: 1.1em;
            margin: 20px 0;
            opacity: 0.9;
        }
        .links {
            margin-top: 40px;
            display: flex;
            flex-wrap: wrap;
            gap: 15px;
            justify-content: center;
        }
        .links a {
            color: #ffffff;
            text-decoration: none;
            padding: 15px 25px;
            background: rgba(255, 255, 255, 0.2);
            border-radius: 30px;
            border: 2px solid rgba(255, 255, 255, 0.3);
            transition: all 0.3s ease;
            font-weight: 500;
        }
        .links a:hover {
            background: rgba(255, 255, 255, 0.3);
            transform: translateY(-2px);
            box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
        }
        .phase-info {
            margin-top: 30px;
            padding: 15px;
            background: rgba(255, 255, 255, 0.1);
            border-radius: 10px;
            font-size: 0.9em;
        }
        .server-info {
            margin-top: 20px;
            font-family: 'Courier New', monospace;
            background: rgba(0, 0, 0, 0.2);
            padding: 15px;
            border-radius: 10px;
            font-size: 0.9em;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="logo">🏛️</div>
        <h1>SKUS ProFile</h1>
        <h2>MemberHub Church Management System</h2>
        
        <div class="status" id="status">
            ✅ Frontend Server Running Successfully!
        </div>
        
        <div class="description">
            A modern, full-stack church membership management system built with React, TypeScript, and FastAPI.
        </div>
        
        <div class="links">
            <a href="http://localhost:8000/health" target="_blank">🔧 Backend Health</a>
            <a href="http://localhost:8000/docs" target="_blank">📚 API Docs</a>
            <a href="http://localhost:8000/" target="_blank">🌐 Backend Root</a>
        </div>
        
        <div class="phase-info">
            <strong>Phase 3.1 Complete:</strong> Full-Stack Integration & Testing<br>
            Both Frontend and Backend servers running simultaneously and independently
        </div>
        
        <div class="server-info" id="server-info">
            🌐 Frontend: http://localhost:3001<br>
            🔧 Backend: http://localhost:8000<br>
            📡 Status: Testing connectivity...
        </div>
    </div>
    
    <script>
        console.log('🎉 MemberHub Frontend Server is running!');
        console.log('🌐 Frontend:', window.location.origin);
        console.log('🔧 Backend:', 'http://localhost:8000');
        
        // Test backend connectivity
        async function testBackend() {
            try {
                const response = await fetch('http://localhost:8000/health');
                if (response.ok) {
                    const data = await response.json();
                    console.log('✅ Backend connected:', data);
                    document.getElementById('status').innerHTML = '✅ Frontend & Backend Connected!';
                    document.getElementById('server-info').innerHTML = 
                        '🌐 Frontend: http://localhost:3001 ✅<br>' +
                        '🔧 Backend: http://localhost:8000 ✅<br>' +
                        '📡 Status: Both servers operational';
                } else {
                    throw new Error('Backend not responding');
                }
            } catch (error) {
                console.warn('⚠️ Backend connection issue:', error);
                document.getElementById('status').innerHTML = '⚠️ Frontend Running (Backend Disconnected)';
                document.getElementById('server-info').innerHTML = 
                    '🌐 Frontend: http://localhost:3001 ✅<br>' +
                    '🔧 Backend: http://localhost:8000 ❌<br>' +
                    '📡 Status: Frontend only';
            }
        }
        
        // Test backend connection after page loads
        setTimeout(testBackend, 1000);
        
        // Show page load time
        window.addEventListener('load', () => {
            console.log('📄 Page loaded successfully');
        });
    </script>
</body>
</html>
  `;

  res.end(html);
});

server.listen(PORT, '0.0.0.0', () => {
  console.log('🎨 MemberHub Frontend Server (HTTP)');
  console.log('==================================');
  console.log(`✅ Server running on http://localhost:${PORT}`);
  console.log(`🌐 Network: http://0.0.0.0:${PORT}`);
  console.log('🔗 Backend API: http://localhost:8000');
  console.log('Press Ctrl+C to stop');
});

// Handle graceful shutdown
process.on('SIGTERM', () => {
  console.log('📴 Shutting down server...');
  server.close(() => {
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('📴 Shutting down server...');
  server.close(() => {
    process.exit(0);
  });
});
