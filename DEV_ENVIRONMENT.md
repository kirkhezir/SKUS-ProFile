# MemberHub Development Environment

This guide explains how to run both the frontend and backend servers simultaneously for development.

## 🚀 Quick Start (Recommended)

### Option 1: PowerShell Script (Windows)

```powershell
# Run both servers in separate windows
.\start-dev.ps1

# Or run in background mode
.\start-dev.ps1 -BackgroundMode
```

### Option 2: Batch Script (Windows CMD)

```cmd
start-dev.bat
```

### Option 3: NPM Scripts

```bash
# Install concurrently first
npm install

# Start both servers simultaneously
npm run start
```

## 📋 Prerequisites

1. **Python Virtual Environment**

   ```bash
   python -m venv .venv
   .venv\Scripts\activate  # Windows
   pip install -r backend/requirements.txt
   ```

2. **Frontend Dependencies**
   ```bash
   cd frontend
   npm install
   ```

## 🔧 Server Configuration

### Frontend (React + Vite)

- **Port**: 3000
- **URL**: http://localhost:3000
- **Config**: `frontend/vite.config.ts`
- **Environment**: `frontend/.env.local`

### Backend (FastAPI)

- **Port**: 8000
- **URL**: http://localhost:8000
- **API Docs**: http://localhost:8000/docs
- **Config**: `backend/app/config.py`
- **Startup**: `backend/start_backend.py`

## 🔗 API Communication

The frontend is configured to communicate with the backend through:

1. **Direct API Calls**: `http://localhost:8000/api/v1/`
2. **Vite Proxy** (fallback): Proxies `/api/*` requests to backend
3. **CORS Configuration**: Backend allows `localhost:3000` origin

## 🛠️ Manual Server Startup

If you prefer to start servers manually:

### Start Backend

```bash
cd backend
.venv\Scripts\activate  # Windows
python start_backend.py
```

### Start Frontend

```bash
cd frontend
npm run dev
```

## 🔍 Troubleshooting

### Port Conflicts

If you get "Address already in use" errors:

```powershell
# Check what's using the ports
netstat -ano | findstr ":3000\|:8000"

# Kill processes on specific ports
# For PowerShell:
Get-Process -Id (Get-NetTCPConnection -LocalPort 3000).OwningProcess | Stop-Process -Force
Get-Process -Id (Get-NetTCPConnection -LocalPort 8000).OwningProcess | Stop-Process -Force
```

### Python Environment Issues

```bash
# Recreate virtual environment
rmdir .venv /s  # Windows
python -m venv .venv
.venv\Scripts\activate
pip install -r backend/requirements.txt
```

### Frontend Dependencies Issues

```bash
# Clean and reinstall
cd frontend
rmdir node_modules /s  # Windows
npm install
```

## 🏗️ Architecture

```
MemberHub Development Environment
├── Frontend (React + Vite) - Port 3000
│   ├── API calls to http://localhost:8000
│   ├── Hot module replacement
│   └── Development server with proxy
│
├── Backend (FastAPI + Uvicorn) - Port 8000
│   ├── CORS enabled for localhost:3000
│   ├── Auto-reload on file changes
│   └── SQLite database (staging.db)
│
└── Communication
    ├── REST API endpoints
    ├── JSON data exchange
    └── JWT authentication
```

## 📊 Development Features

### Frontend

- ✅ Hot Module Replacement (HMR)
- ✅ TypeScript compilation
- ✅ ESLint + Prettier
- ✅ Vitest testing
- ✅ Vite dev server proxy

### Backend

- ✅ FastAPI auto-reload
- ✅ Interactive API docs
- ✅ SQLite database
- ✅ CORS configuration
- ✅ Request logging

## 🔄 Development Workflow

1. **Start Environment**: Use `start-dev.ps1` or `start-dev.bat`
2. **Frontend Development**:
   - Edit files in `frontend/src/`
   - Browser auto-refreshes on changes
   - TypeScript errors shown in terminal
3. **Backend Development**:
   - Edit files in `backend/app/`
   - Server auto-restarts on changes
   - API docs update automatically
4. **Database Changes**:
   - Modify models in `backend/app/infrastructure/models/`
   - Database recreated on server restart
5. **Testing**: Use browser dev tools and API docs for testing

## 🚫 Known Issues

1. **Python 3.13 Compatibility**: Some FastAPI dependencies may have issues
2. **Windows Firewall**: May block localhost connections
3. **Port 3000/8000 Conflicts**: Other applications might use these ports

## 💡 Tips

- **Use separate terminals** for frontend and backend logs
- **Check API docs** at http://localhost:8000/docs for endpoint testing
- **Enable debug mode** in `.env.local` for detailed frontend logging
- **Use browser dev tools** Network tab to monitor API requests
- **Check backend logs** for database and API operation details

## 📖 Additional Commands

```bash
# Install all dependencies
npm run install-all

# Run tests
npm run test          # Frontend tests
npm run test:backend  # Backend tests

# Code quality
npm run lint          # Check frontend code
npm run lint:fix      # Fix frontend issues

# Clean environment
npm run clean         # Remove build artifacts
npm run reset         # Clean + reinstall everything
```
