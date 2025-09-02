#!/usr/bin/env pwsh
<#
.SYNOPSIS
    Robust startup script for both frontend and backend servers

.DESCRIPTION
    This script handles the Python 3.13 compatibility issues and ensures
    both servers can run simultaneously with proper error handling.
#>

param(
    [switch]$Help,
    [switch]$FrontendOnly = $false,
    [switch]$BackendOnly = $false,
    [switch]$Safe = $false
)

if ($Help) {
    Write-Host @"
MemberHub Development Environment Startup

Options:
  -FrontendOnly    Start only the frontend server
  -BackendOnly     Start only the backend server  
  -Safe           Use safe backend startup (compatibility mode)
  -Help           Show this help message

Examples:
  .\start-dev-robust.ps1                    # Start both servers
  .\start-dev-robust.ps1 -FrontendOnly      # Frontend only
  .\start-dev-robust.ps1 -BackendOnly       # Backend only
  .\start-dev-robust.ps1 -Safe              # Use safe backend mode
"@
    exit 0
}

# Get the script directory (project root)
$ProjectRoot = Split-Path -Parent $MyInvocation.MyCommand.Definition
$FrontendDir = Join-Path $ProjectRoot "frontend"
$BackendDir = Join-Path $ProjectRoot "backend"
$VenvPath = Join-Path $ProjectRoot ".venv"

Write-Host "🚀 Starting MemberHub Development Environment" -ForegroundColor Green
Write-Host "📁 Project Root: $ProjectRoot" -ForegroundColor Cyan

# Function to check if a port is in use
function Test-Port {
    param([int]$Port)
    try {
        $connection = Test-NetConnection -ComputerName "localhost" -Port $Port -InformationLevel Quiet -WarningAction SilentlyContinue
        return $connection
    }
    catch {
        return $false
    }
}

# Function to kill processes on specific ports
function Stop-ProcessOnPort {
    param([int]$Port)
    try {
        $processes = netstat -ano | Select-String ":$Port "
        foreach ($process in $processes) {
            $processInfo = $process.ToString().Trim() -split '\s+'
            $processId = $processInfo[-1]
            if ($processId -and $processId -ne "0") {
                Write-Host "🛑 Stopping process $processId on port $Port" -ForegroundColor Yellow
                Stop-Process -Id $processId -Force -ErrorAction SilentlyContinue
                Start-Sleep -Seconds 1
            }
        }
    }
    catch {
        Write-Host "⚠️ Could not stop processes on port $Port" -ForegroundColor Yellow
    }
}

# Clean up any existing processes on our ports
Write-Host "🧹 Cleaning up existing processes..." -ForegroundColor Yellow
if (-not $BackendOnly) { Stop-ProcessOnPort -Port 3000 }
if (-not $FrontendOnly) { Stop-ProcessOnPort -Port 8000 }

Start-Sleep -Seconds 2

# Check prerequisites
Write-Host "🔍 Checking prerequisites..." -ForegroundColor Cyan

if (-not $BackendOnly) {
    # Check frontend prerequisites
    $NodeModulesPath = Join-Path $FrontendDir "node_modules"
    if (-not (Test-Path $NodeModulesPath)) {
        Write-Host "❌ Frontend dependencies not found" -ForegroundColor Red
        Write-Host "💡 Installing frontend dependencies..." -ForegroundColor Yellow
        Set-Location $FrontendDir
        npm install
        Set-Location $ProjectRoot
    }
    
    # Create .env.local file for frontend if it doesn't exist
    $EnvLocalPath = Join-Path $FrontendDir ".env.local"
    if (-not (Test-Path $EnvLocalPath)) {
        Write-Host "📝 Creating frontend .env.local file..." -ForegroundColor Cyan
        $envContent = @"
# Development environment configuration
VITE_API_BASE_URL=http://localhost:8000
VITE_API_TIMEOUT=30000
VITE_APP_ENV=development
VITE_ENABLE_DEBUG=true
VITE_ENABLE_ANALYTICS=false
VITE_JWT_STORAGE_KEY=access_token
VITE_REFRESH_TOKEN_KEY=refresh_token
VITE_TOKEN_EXPIRY_BUFFER=300000
"@
        Set-Content -Path $EnvLocalPath -Value $envContent
        Write-Host "✅ Created $EnvLocalPath" -ForegroundColor Green
    }
}

if (-not $FrontendOnly) {
    # Check backend prerequisites
    if (-not (Test-Path $VenvPath)) {
        Write-Host "❌ Python virtual environment not found at: $VenvPath" -ForegroundColor Red
        Write-Host "💡 Creating Python virtual environment..." -ForegroundColor Yellow
        python -m venv $VenvPath
    }
}

# Function to start frontend server
function Start-FrontendServer {
    Write-Host "🌐 Starting Frontend Server (Port 3000)..." -ForegroundColor Blue
    
    $frontendCmd = @"
Set-Location '$FrontendDir'
Write-Host '🌐 Frontend Server Starting...' -ForegroundColor Blue
npm run dev
Write-Host '🛑 Frontend Server Stopped' -ForegroundColor Yellow
Read-Host 'Press Enter to close frontend server window'
"@
    Start-Process pwsh -ArgumentList "-NoExit", "-Command", $frontendCmd -WindowStyle Normal
}

# Function to start backend server
function Start-BackendServer {
    param([bool]$UseSafeMode = $false)
    
    Write-Host "🖥️ Starting Backend Server (Port 8000)..." -ForegroundColor Blue
    
    $backendScript = if ($UseSafeMode) { "start_backend_safe.py" } else { "start_backend.py" }
    
    $backendCmd = @"
Set-Location '$BackendDir'
& '$VenvPath\Scripts\Activate.ps1'
Write-Host '🖥️ Backend Server Starting...' -ForegroundColor Blue
python $backendScript
Write-Host '🛑 Backend Server Stopped' -ForegroundColor Yellow
Read-Host 'Press Enter to close backend server window'
"@
    Start-Process pwsh -ArgumentList "-NoExit", "-Command", $backendCmd -WindowStyle Normal
}

# Start servers based on parameters
Write-Host "🚀 Starting servers..." -ForegroundColor Green

if ($FrontendOnly) {
    Write-Host "🌐 Starting frontend only..." -ForegroundColor Cyan
    Start-FrontendServer
}
elseif ($BackendOnly) {
    Write-Host "🖥️ Starting backend only..." -ForegroundColor Cyan
    Start-BackendServer -UseSafeMode:$Safe
}
else {
    Write-Host "🪟 Starting both servers..." -ForegroundColor Cyan
    
    # Start backend first
    Start-BackendServer -UseSafeMode:$Safe
    Start-Sleep -Seconds 3
    
    # Start frontend
    Start-FrontendServer
}

# Give servers time to start
Start-Sleep -Seconds 5

# Check server status
Write-Host ""
Write-Host "🔍 Server Status:" -ForegroundColor Cyan

if (-not $BackendOnly) {
    $frontendRunning = Test-Port -Port 3000
    Write-Host "   Frontend (3000): $(if ($frontendRunning) { '✅ Running' } else { '❌ Not Running' })" -ForegroundColor $(if ($frontendRunning) { 'Green' } else { 'Red' })
}

if (-not $FrontendOnly) {
    $backendRunning = Test-Port -Port 8000
    Write-Host "   Backend (8000): $(if ($backendRunning) { '✅ Running' } else { '❌ Not Running' })" -ForegroundColor $(if ($backendRunning) { 'Green' } else { 'Red' })
}

Write-Host ""
Write-Host "🎉 Development Environment Ready!" -ForegroundColor Green

if (-not $BackendOnly) {
    Write-Host "🌐 Frontend: http://localhost:3000" -ForegroundColor Cyan
}

if (-not $FrontendOnly) {
    Write-Host "🖥️ Backend:  http://localhost:8000" -ForegroundColor Cyan
    Write-Host "📚 API Docs: http://localhost:8000/docs" -ForegroundColor Cyan
}

Write-Host ""
Write-Host "💡 Tips:" -ForegroundColor Yellow
Write-Host "   - Close PowerShell windows to stop servers" -ForegroundColor White
Write-Host "   - Use Ctrl+C in server windows for graceful shutdown" -ForegroundColor White
Write-Host "   - Check server windows for error messages" -ForegroundColor White

if ($Safe) {
    Write-Host ""
    Write-Host "⚠️ Running in Safe Mode:" -ForegroundColor Yellow
    Write-Host "   - Backend uses compatibility mode for Python 3.13" -ForegroundColor White
    Write-Host "   - Some features may be limited" -ForegroundColor White
}

Write-Host ""
Write-Host "✅ Startup complete!" -ForegroundColor Green
