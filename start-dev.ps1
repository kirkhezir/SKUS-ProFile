#!/usr/bin/env pwsh
<#
.SYNOPSIS
    Start both frontend and backend servers simultaneously for development

.DESCRIPTION
    This script starts both the React frontend (port 3000) and FastAPI backend (port 8000)
    in separate PowerShell windows so they can run simultaneously without conflicts.

.NOTES
    - Frontend runs on http://localhost:3000
    - Backend runs on http://localhost:8000
    - Both servers will auto-reload on file changes
    - Close both windows to stop servers
#>

param(
    [switch]$Help,
    [switch]$BackgroundMode = $false
)

if ($Help) {
    Get-Help $MyInvocation.MyCommand.Definition -Detailed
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
Stop-ProcessOnPort -Port 3000
Stop-ProcessOnPort -Port 8000

# Wait a moment for cleanup
Start-Sleep -Seconds 2

# Check prerequisites
Write-Host "🔍 Checking prerequisites..." -ForegroundColor Cyan

# Check if Python virtual environment exists
if (-not (Test-Path $VenvPath)) {
    Write-Host "❌ Python virtual environment not found at: $VenvPath" -ForegroundColor Red
    Write-Host "💡 Run 'python -m venv .venv' to create it" -ForegroundColor Yellow
    exit 1
}

# Check if frontend node_modules exists
$NodeModulesPath = Join-Path $FrontendDir "node_modules"
if (-not (Test-Path $NodeModulesPath)) {
    Write-Host "❌ Frontend dependencies not found at: $NodeModulesPath" -ForegroundColor Red
    Write-Host "💡 Run 'cd frontend && npm install' to install them" -ForegroundColor Yellow
    exit 1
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

# Function to start backend server
function Start-BackendServer {
    Write-Host "🖥️ Starting Backend Server (Port 8000)..." -ForegroundColor Blue
    
    if ($BackgroundMode) {
        # Start in background job
        $backendJob = Start-Job -ScriptBlock {
            param($BackendDir, $VenvPath)
            Set-Location $BackendDir
            & "$VenvPath\Scripts\Activate.ps1"
            python start_backend.py
        } -ArgumentList $BackendDir, $VenvPath
        return $backendJob
    }
    else {
        # Start in new PowerShell window
        $backendCmd = "Set-Location '$BackendDir'; & '$VenvPath\Scripts\Activate.ps1'; python start_backend.py; Read-Host 'Press Enter to close backend server'"
        Start-Process pwsh -ArgumentList "-NoExit", "-Command", $backendCmd -WindowStyle Normal
    }
}

# Function to start frontend server
function Start-FrontendServer {
    Write-Host "🌐 Starting Frontend Server (Port 3000)..." -ForegroundColor Blue
    
    if ($BackgroundMode) {
        # Start in background job
        $frontendJob = Start-Job -ScriptBlock {
            param($FrontendDir)
            Set-Location $FrontendDir
            npm run dev
        } -ArgumentList $FrontendDir
        return $frontendJob
    }
    else {
        # Start in new PowerShell window
        $frontendCmd = "Set-Location '$FrontendDir'; npm run dev; Read-Host 'Press Enter to close frontend server'"
        Start-Process pwsh -ArgumentList "-NoExit", "-Command", $frontendCmd -WindowStyle Normal
    }
}

# Start servers
Write-Host "🚀 Starting servers..." -ForegroundColor Green

if ($BackgroundMode) {
    Write-Host "📱 Starting in background mode..." -ForegroundColor Cyan
    
    # Start both servers as background jobs
    $backendJob = Start-BackendServer
    Start-Sleep -Seconds 3  # Give backend time to start
    $frontendJob = Start-FrontendServer
    
    # Wait for servers to start
    Write-Host "⏳ Waiting for servers to start..." -ForegroundColor Yellow
    Start-Sleep -Seconds 5
    
    # Check if servers are running
    $backendRunning = Test-Port -Port 8000
    $frontendRunning = Test-Port -Port 3000
    
    Write-Host "🔍 Server Status:" -ForegroundColor Cyan
    Write-Host "   Backend (8000): $(if ($backendRunning) { '✅ Running' } else { '❌ Not Running' })" -ForegroundColor $(if ($backendRunning) { 'Green' } else { 'Red' })
    Write-Host "   Frontend (3000): $(if ($frontendRunning) { '✅ Running' } else { '❌ Not Running' })" -ForegroundColor $(if ($frontendRunning) { 'Green' } else { 'Red' })
    
    if ($backendRunning -and $frontendRunning) {
        Write-Host "🎉 Both servers are running successfully!" -ForegroundColor Green
        Write-Host "🌐 Frontend: http://localhost:3000" -ForegroundColor Cyan
        Write-Host "🖥️ Backend:  http://localhost:8000" -ForegroundColor Cyan
        Write-Host "📚 API Docs: http://localhost:8000/docs" -ForegroundColor Cyan
        Write-Host ""
        Write-Host "Press Ctrl+C to stop all servers" -ForegroundColor Yellow
        
        # Wait for user interruption
        try {
            while ($true) {
                Start-Sleep -Seconds 1
            }
        }
        catch {
            Write-Host "🛑 Stopping servers..." -ForegroundColor Yellow
            Stop-Job $backendJob, $frontendJob -ErrorAction SilentlyContinue
            Remove-Job $backendJob, $frontendJob -ErrorAction SilentlyContinue
        }
    }
    else {
        Write-Host "❌ One or more servers failed to start" -ForegroundColor Red
        Stop-Job $backendJob, $frontendJob -ErrorAction SilentlyContinue
        Remove-Job $backendJob, $frontendJob -ErrorAction SilentlyContinue
        exit 1
    }
}
else {
    Write-Host "🪟 Starting in windowed mode..." -ForegroundColor Cyan
    
    # Start backend first
    Start-BackendServer
    Start-Sleep -Seconds 3
    
    # Start frontend
    Start-FrontendServer
    
    # Give servers time to start
    Start-Sleep -Seconds 5
    
    # Check if servers are running
    $backendRunning = Test-Port -Port 8000
    $frontendRunning = Test-Port -Port 3000
    
    Write-Host ""
    Write-Host "🔍 Server Status:" -ForegroundColor Cyan
    Write-Host "   Backend (8000): $(if ($backendRunning) { '✅ Running' } else { '❌ Not Running' })" -ForegroundColor $(if ($backendRunning) { 'Green' } else { 'Red' })
    Write-Host "   Frontend (3000): $(if ($frontendRunning) { '✅ Running' } else { '❌ Not Running' })" -ForegroundColor $(if ($frontendRunning) { 'Green' } else { 'Red' })
    
    if ($backendRunning -and $frontendRunning) {
        Write-Host ""
        Write-Host "🎉 Both servers are running successfully!" -ForegroundColor Green
        Write-Host "🌐 Frontend: http://localhost:3000" -ForegroundColor Cyan
        Write-Host "🖥️ Backend:  http://localhost:8000" -ForegroundColor Cyan
        Write-Host "📚 API Docs: http://localhost:8000/docs" -ForegroundColor Cyan
        Write-Host ""
        Write-Host "Close the PowerShell windows to stop the servers" -ForegroundColor Yellow
    }
    else {
        Write-Host "⚠️ Some servers may not have started properly" -ForegroundColor Yellow
        Write-Host "Check the PowerShell windows for error messages" -ForegroundColor Yellow
    }
}

Write-Host "✅ Development environment startup complete!" -ForegroundColor Green
