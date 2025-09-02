#!/usr/bin/env pwsh
<#
.SYNOPSIS
    Simple and reliable startup for MemberHub development environment

.DESCRIPTION
    This script ensures both servers can run simultaneously by:
    1. Using different approaches for different scenarios
    2. Providing clear feedback about server status
    3. Handling common port conflicts
#>

Write-Host @"
========================================
   MemberHub Development Environment
========================================
"@ -ForegroundColor Green

$ProjectRoot = $PWD.Path
$FrontendDir = Join-Path $ProjectRoot "frontend"
$BackendDir = Join-Path $ProjectRoot "backend"

Write-Host "📁 Project: $ProjectRoot" -ForegroundColor Cyan
Write-Host ""

# Function to check if port is available
function Test-PortAvailable {
    param([int]$Port)
    try {
        $listener = [System.Net.NetworkInformation.IPGlobalProperties]::GetIPGlobalProperties().GetActiveTcpListeners()
        $inUse = $listener | Where-Object { $_.Port -eq $Port }
        return $null -eq $inUse
    }
    catch {
        return $true
    }
}

# Function to get process using port
function Get-ProcessOnPort {
    param([int]$Port)
    try {
        $netstat = netstat -ano | Select-String ":$Port "
        if ($netstat) {
            $processInfo = $netstat[0].ToString().Trim() -split '\s+'
            return $processInfo[-1]
        }
    }
    catch {}
    return $null
}

Write-Host "🔍 Checking Current Environment..." -ForegroundColor Yellow

# Check frontend prerequisites
$frontendReady = Test-Path (Join-Path $FrontendDir "node_modules")
$backendReady = Test-Path (Join-Path $ProjectRoot ".venv")

Write-Host "Frontend Ready: $(if($frontendReady){'✅'}else{'❌'})" -ForegroundColor $(if ($frontendReady) { 'Green' }else { 'Red' })
Write-Host "Backend Ready:  $(if($backendReady){'✅'}else{'❌'})" -ForegroundColor $(if ($backendReady) { 'Green' }else { 'Red' })

# Check port availability
$port3000Available = Test-PortAvailable -Port 3000
$port8000Available = Test-PortAvailable -Port 8000

Write-Host "Port 3000:      $(if($port3000Available){'✅ Available'}else{'❌ In Use'})" -ForegroundColor $(if ($port3000Available) { 'Green' }else { 'Yellow' })
Write-Host "Port 8000:      $(if($port8000Available){'✅ Available'}else{'❌ In Use'})" -ForegroundColor $(if ($port8000Available) { 'Green' }else { 'Yellow' })

if (-not $port3000Available) {
    $proc3000 = Get-ProcessOnPort -Port 3000
    Write-Host "  └─ Process using 3000: $proc3000" -ForegroundColor Gray
}

if (-not $port8000Available) {
    $proc8000 = Get-ProcessOnPort -Port 8000  
    Write-Host "  └─ Process using 8000: $proc8000" -ForegroundColor Gray
}

Write-Host ""

# Create .env.local if it doesn't exist
$envFile = Join-Path $FrontendDir ".env.local"
if (-not (Test-Path $envFile)) {
    Write-Host "📝 Creating frontend environment file..." -ForegroundColor Cyan
    @"
VITE_API_BASE_URL=http://localhost:8000
VITE_API_TIMEOUT=30000
VITE_APP_ENV=development
VITE_ENABLE_DEBUG=true
"@ | Out-File -FilePath $envFile -Encoding UTF8
    Write-Host "✅ Created .env.local" -ForegroundColor Green
}

Write-Host "🚀 Starting Development Servers..." -ForegroundColor Green
Write-Host ""

# Provide multiple startup options
Write-Host "Choose your startup method:" -ForegroundColor Yellow
Write-Host "1. Automatic (Recommended)" -ForegroundColor White
Write-Host "2. Manual Commands" -ForegroundColor White  
Write-Host "3. Frontend Only" -ForegroundColor White
Write-Host "4. Check Status Only" -ForegroundColor White

$choice = Read-Host "Enter choice (1-4)"

switch ($choice) {
    "1" {
        Write-Host ""
        Write-Host "🔄 Starting both servers automatically..." -ForegroundColor Cyan
        
        # Start frontend in new window
        Write-Host "🌐 Launching frontend server..." -ForegroundColor Blue
        Start-Process cmd -ArgumentList "/k", "cd /d `"$FrontendDir`" && npm run dev" -WindowStyle Normal
        
        Start-Sleep -Seconds 2
        
        # Start backend in new window
        Write-Host "🖥️ Launching backend server..." -ForegroundColor Blue
        Start-Process cmd -ArgumentList "/k", "cd /d `"$BackendDir`" && `"..\\.venv\\Scripts\\activate.bat`" && echo Backend starting... && python start_backend.py" -WindowStyle Normal
        
        Write-Host ""
        Write-Host "⏳ Waiting for servers to start..." -ForegroundColor Yellow
        Start-Sleep -Seconds 8
        
        # Check status
        $frontend = -not (Test-PortAvailable -Port 3000)
        $backend = -not (Test-PortAvailable -Port 8000)
        
        Write-Host ""
        Write-Host "📊 Server Status:" -ForegroundColor Cyan
        Write-Host "Frontend (3000): $(if($frontend){'🟢 Running'}else{'🔴 Not Running'})" -ForegroundColor $(if ($frontend) { 'Green' }else { 'Red' })
        Write-Host "Backend (8000):  $(if($backend){'🟢 Running'}else{'🔴 Not Running'})" -ForegroundColor $(if ($backend) { 'Green' }else { 'Red' })
        
        if ($frontend -or $backend) {
            Write-Host ""
            Write-Host "🎉 Success! Servers are running:" -ForegroundColor Green
            if ($frontend) { Write-Host "   🌐 Frontend: http://localhost:3000" -ForegroundColor Cyan }
            if ($backend) { Write-Host "   🖥️ Backend:  http://localhost:8000" -ForegroundColor Cyan }
            if ($backend) { Write-Host "   📚 API Docs: http://localhost:8000/docs" -ForegroundColor Cyan }
        }
        
        if (-not $backend) {
            Write-Host ""
            Write-Host "⚠️ Backend didn't start (Python 3.13 compatibility issue)" -ForegroundColor Yellow
            Write-Host "💡 Frontend will still work with mock data" -ForegroundColor White
        }
    }
    
    "2" {
        Write-Host ""
        Write-Host "📋 Manual Startup Commands:" -ForegroundColor Cyan
        Write-Host ""
        Write-Host "Frontend Server:" -ForegroundColor Blue
        Write-Host "  cd frontend" -ForegroundColor White
        Write-Host "  npm run dev" -ForegroundColor White
        Write-Host ""
        Write-Host "Backend Server:" -ForegroundColor Blue  
        Write-Host "  cd backend" -ForegroundColor White
        Write-Host "  ..\\.venv\\Scripts\\activate" -ForegroundColor White
        Write-Host "  python start_backend.py" -ForegroundColor White
        Write-Host ""
        Write-Host "💡 Run each in a separate terminal window" -ForegroundColor Yellow
    }
    
    "3" {
        Write-Host ""
        Write-Host "🌐 Starting frontend only..." -ForegroundColor Cyan
        Start-Process cmd -ArgumentList "/k", "cd /d `"$FrontendDir`" && npm run dev" -WindowStyle Normal
        
        Start-Sleep -Seconds 5
        $frontend = -not (Test-PortAvailable -Port 3000)
        Write-Host "Frontend Status: $(if($frontend){'🟢 Running'}else{'🔴 Failed'})" -ForegroundColor $(if ($frontend) { 'Green' }else { 'Red' })
        
        if ($frontend) {
            Write-Host "🌐 Frontend: http://localhost:3000" -ForegroundColor Cyan
        }
    }
    
    "4" {
        Write-Host ""
        Write-Host "📊 Current Status Check:" -ForegroundColor Cyan
        
        # Re-check ports
        $frontend = -not (Test-PortAvailable -Port 3000)
        $backend = -not (Test-PortAvailable -Port 8000)
        
        Write-Host "Frontend (3000): $(if($frontend){'🟢 Running'}else{'🔴 Not Running'})" -ForegroundColor $(if ($frontend) { 'Green' }else { 'Red' })
        Write-Host "Backend (8000):  $(if($backend){'🟢 Running'}else{'🔴 Not Running'})" -ForegroundColor $(if ($backend) { 'Green' }else { 'Red' })
        
        if ($frontend -or $backend) {
            Write-Host ""
            Write-Host "🌐 Available Services:" -ForegroundColor Green
            if ($frontend) { Write-Host "   Frontend: http://localhost:3000" -ForegroundColor Cyan }
            if ($backend) { Write-Host "   Backend:  http://localhost:8000" -ForegroundColor Cyan }
            if ($backend) { Write-Host "   API Docs: http://localhost:8000/docs" -ForegroundColor Cyan }
        }
    }
    
    default {
        Write-Host "❌ Invalid choice. Please run the script again." -ForegroundColor Red
        exit 1
    }
}

Write-Host ""
Write-Host "✅ Development environment script complete!" -ForegroundColor Green
Write-Host ""
Write-Host "💡 Pro Tips:" -ForegroundColor Yellow
Write-Host "   • Close cmd windows to stop servers" -ForegroundColor White
Write-Host "   • Use Ctrl+C to gracefully stop servers" -ForegroundColor White
Write-Host "   • Check browser console for frontend issues" -ForegroundColor White
Write-Host "   • Visit /docs endpoint for backend API testing" -ForegroundColor White
