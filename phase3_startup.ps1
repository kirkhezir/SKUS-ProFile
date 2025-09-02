#!/usr/bin/env pwsh
<#
.SYNOPSIS
    Phase 3.1 Integration Testing - Full Stack Startup Script
    
.DESCRIPTION
    This script sets up and runs the complete MemberHub application stack for integration testing:
    - Sets up staging environment
    - Starts backend server
    - Starts frontend development server  
    - Runs integration tests
    - Provides health monitoring
    
.PARAMETER Mode
    Operation mode: 'start', 'test', 'stop', or 'full'
    
.PARAMETER Environment  
    Environment to use: 'staging' or 'development'
    
.EXAMPLE
    .\phase3_startup.ps1 -Mode full
    .\phase3_startup.ps1 -Mode start -Environment staging
#>

param(
    [Parameter(Mandatory = $false)]
    [ValidateSet("start", "test", "stop", "full")]
    [string]$Mode = "full",
    
    [Parameter(Mandatory = $false)]
    [ValidateSet("staging", "development")]
    [string]$Environment = "staging"
)

# Configuration
$script:BackendPort = 8000
$script:FrontendPort = 3000
$script:BackendProcess = $null
$script:FrontendProcess = $null
$script:LogFile = "phase3_integration.log"

# Colors for output
$script:Colors = @{
    Success = "Green"
    Warning = "Yellow" 
    Error   = "Red"
    Info    = "Cyan"
    Header  = "Magenta"
}

function Write-ColorOutput {
    param(
        [string]$Message,
        [string]$Color = "White"
    )
    
    $timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    $logMessage = "[$timestamp] $Message"
    
    Write-Host $logMessage -ForegroundColor $script:Colors[$Color]
    Add-Content -Path $script:LogFile -Value $logMessage
}

function Test-Port {
    param([int]$Port)
    
    try {
        $connection = Test-NetConnection -ComputerName "localhost" -Port $Port -WarningAction SilentlyContinue
        return $connection.TcpTestSucceeded
    }
    catch {
        return $false
    }
}

function Wait-ForService {
    param(
        [string]$ServiceName,
        [int]$Port,
        [int]$TimeoutSeconds = 60
    )
    
    Write-ColorOutput "⏳ Waiting for $ServiceName to start on port $Port..." "Info"
    
    $elapsed = 0
    while ($elapsed -lt $TimeoutSeconds) {
        if (Test-Port -Port $Port) {
            Write-ColorOutput "✅ $ServiceName is ready on port $Port" "Success"
            return $true
        }
        
        Start-Sleep -Seconds 2
        $elapsed += 2
        Write-Host "." -NoNewline
    }
    
    Write-ColorOutput "❌ $ServiceName failed to start within $TimeoutSeconds seconds" "Error"
    return $false
}

function Start-Backend {
    Write-ColorOutput "🚀 Starting Backend Server..." "Header"
    
    # Check if already running
    if (Test-Port -Port $script:BackendPort) {
        Write-ColorOutput "⚠️ Backend already running on port $script:BackendPort" "Warning"
        return $true
    }
    
    # Set up Python environment
    Push-Location "backend"
    
    try {
        # Configure Python environment
        Write-ColorOutput "🐍 Configuring Python environment..." "Info"
        
        # Install dependencies if needed
        if (!(Test-Path "venv")) {
            Write-ColorOutput "Creating virtual environment..." "Info"
            python -m venv venv
        }
        
        # Activate virtual environment
        .\venv\Scripts\Activate.ps1
        
        # Install requirements
        pip install -r requirements.txt -q
        
        # Set environment variables
        if ($Environment -eq "staging") {
            $env:DATABASE_URL = "sqlite:///./staging.db"
            $env:ENVIRONMENT = "staging"
        }
        
        # Start the server
        Write-ColorOutput "Starting FastAPI server..." "Info"
        $script:BackendProcess = Start-Process -FilePath "python" -ArgumentList "-m", "uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", $script:BackendPort, "--reload" -NoNewWindow -PassThru
        
        # Wait for server to be ready
        $backendReady = Wait-ForService -ServiceName "Backend" -Port $script:BackendPort
        
        if ($backendReady) {
            Write-ColorOutput "✅ Backend server started successfully" "Success"
            return $true
        }
        else {
            Write-ColorOutput "❌ Failed to start backend server" "Error"
            return $false
        }
        
    }
    catch {
        Write-ColorOutput "❌ Error starting backend: $($_.Exception.Message)" "Error"
        return $false
    }
    finally {
        Pop-Location
    }
}

function Start-Frontend {
    Write-ColorOutput "🚀 Starting Frontend Server..." "Header"
    
    # Check if already running
    if (Test-Port -Port $script:FrontendPort) {
        Write-ColorOutput "⚠️ Frontend already running on port $script:FrontendPort" "Warning"
        return $true
    }
    
    Push-Location "frontend"
    
    try {
        # Install dependencies if needed
        if (!(Test-Path "node_modules")) {
            Write-ColorOutput "📦 Installing npm dependencies..." "Info"
            npm install
        }
        
        # Set environment variables
        if ($Environment -eq "staging") {
            $env:VITE_API_URL = "http://localhost:$script:BackendPort/api/v1"
            $env:VITE_ENVIRONMENT = "staging"
        }
        
        # Start the development server
        Write-ColorOutput "Starting Vite development server..." "Info"
        $script:FrontendProcess = Start-Process -FilePath "npm" -ArgumentList "run", "dev" -NoNewWindow -PassThru
        
        # Wait for server to be ready
        $frontendReady = Wait-ForService -ServiceName "Frontend" -Port $script:FrontendPort
        
        if ($frontendReady) {
            Write-ColorOutput "✅ Frontend server started successfully" "Success"
            return $true
        }
        else {
            Write-ColorOutput "❌ Failed to start frontend server" "Error"
            return $false
        }
        
    }
    catch {
        Write-ColorOutput "❌ Error starting frontend: $($_.Exception.Message)" "Error"
        return $false
    }
    finally {
        Pop-Location
    }
}

function Stop-Services {
    Write-ColorOutput "🛑 Stopping Services..." "Header"
    
    # Stop backend
    if ($script:BackendProcess -and !$script:BackendProcess.HasExited) {
        Write-ColorOutput "Stopping backend server..." "Info"
        Stop-Process -Id $script:BackendProcess.Id -Force -ErrorAction SilentlyContinue
    }
    
    # Stop frontend  
    if ($script:FrontendProcess -and !$script:FrontendProcess.HasExited) {
        Write-ColorOutput "Stopping frontend server..." "Info"
        Stop-Process -Id $script:FrontendProcess.Id -Force -ErrorAction SilentlyContinue
    }
    
    # Kill any remaining processes on ports
    $processes = Get-NetTCPConnection -LocalPort @($script:BackendPort, $script:FrontendPort) -ErrorAction SilentlyContinue
    foreach ($process in $processes) {
        try {
            Stop-Process -Id $process.OwningProcess -Force -ErrorAction SilentlyContinue
        }
        catch {
            # Ignore errors
        }
    }
    
    Write-ColorOutput "✅ Services stopped" "Success"
}

function Run-IntegrationTests {
    Write-ColorOutput "🧪 Running Integration Tests..." "Header"
    
    $testsPassed = $true
    
    # Run backend tests
    Write-ColorOutput "Running backend integration tests..." "Info"
    Push-Location "backend"
    try {
        .\venv\Scripts\Activate.ps1
        $backendResult = python integration_test.py
        if ($LASTEXITCODE -ne 0) {
            Write-ColorOutput "❌ Backend tests failed" "Error"
            $testsPassed = $false
        }
        else {
            Write-ColorOutput "✅ Backend tests passed" "Success"
        }
    }
    catch {
        Write-ColorOutput "❌ Error running backend tests: $($_.Exception.Message)" "Error"
        $testsPassed = $false
    }
    finally {
        Pop-Location
    }
    
    # Run frontend tests
    Write-ColorOutput "Running frontend integration tests..." "Info"
    Push-Location "frontend"
    try {
        $frontendResult = node integration_test.js
        if ($LASTEXITCODE -ne 0) {
            Write-ColorOutput "❌ Frontend tests failed" "Error"
            $testsPassed = $false
        }
        else {
            Write-ColorOutput "✅ Frontend tests passed" "Success"
        }
    }
    catch {
        Write-ColorOutput "❌ Error running frontend tests: $($_.Exception.Message)" "Error"
        $testsPassed = $false
    }
    finally {
        Pop-Location
    }
    
    return $testsPassed
}

function Show-Status {
    Write-ColorOutput "📊 Service Status..." "Header"
    
    $backendStatus = if (Test-Port -Port $script:BackendPort) { "🟢 Running" } else { "🔴 Stopped" }
    $frontendStatus = if (Test-Port -Port $script:FrontendPort) { "🟢 Running" } else { "🔴 Stopped" }
    
    Write-ColorOutput "Backend (port $script:BackendPort): $backendStatus" "Info"
    Write-ColorOutput "Frontend (port $script:FrontendPort): $frontendStatus" "Info"
    
    if ($backendStatus -eq "🟢 Running" -and $frontendStatus -eq "🟢 Running") {
        Write-ColorOutput "🌐 Application available at: http://localhost:$script:FrontendPort" "Success"
        Write-ColorOutput "📚 API Documentation: http://localhost:$script:BackendPort/docs" "Success"
    }
}

function Main {
    Write-ColorOutput "=== Phase 3.1 Integration Testing Startup ===" "Header"
    Write-ColorOutput "Mode: $Mode | Environment: $Environment" "Info"
    Write-ColorOutput "Log file: $script:LogFile" "Info"
    Write-ColorOutput "" "Info"
    
    # Handle Ctrl+C gracefully
    $script:CleanupHandler = {
        Write-ColorOutput "`n🛑 Interrupt received, cleaning up..." "Warning"
        Stop-Services
        exit 0
    }
    
    Register-EngineEvent -SourceIdentifier "PowerShell.Exiting" -Action $script:CleanupHandler
    
    try {
        switch ($Mode) {
            "start" {
                $backendStarted = Start-Backend
                if ($backendStarted) {
                    $frontendStarted = Start-Frontend
                    if ($frontendStarted) {
                        Show-Status
                        Write-ColorOutput "✅ All services started successfully!" "Success"
                        Write-ColorOutput "Press Ctrl+C to stop services" "Info"
                        
                        # Keep script running
                        while ($true) {
                            Start-Sleep -Seconds 5
                            # Check if processes are still running
                            if ($script:BackendProcess -and $script:BackendProcess.HasExited) {
                                Write-ColorOutput "⚠️ Backend process has exited" "Warning"
                                break
                            }
                            if ($script:FrontendProcess -and $script:FrontendProcess.HasExited) {
                                Write-ColorOutput "⚠️ Frontend process has exited" "Warning"
                                break
                            }
                        }
                    }
                }
            }
            
            "test" {
                Show-Status
                $testResult = Run-IntegrationTests
                if ($testResult) {
                    Write-ColorOutput "🎉 All integration tests passed!" "Success"
                    exit 0
                }
                else {
                    Write-ColorOutput "❌ Some integration tests failed" "Error"
                    exit 1
                }
            }
            
            "stop" {
                Stop-Services
            }
            
            "full" {
                # Full cycle: start services, run tests, show status
                $backendStarted = Start-Backend
                if ($backendStarted) {
                    $frontendStarted = Start-Frontend
                    if ($frontendStarted) {
                        Show-Status
                        Start-Sleep -Seconds 5  # Give services time to fully initialize
                        
                        $testResult = Run-IntegrationTests
                        
                        if ($testResult) {
                            Write-ColorOutput "🎉 Phase 3.1 Integration Setup Complete!" "Success"
                            Write-ColorOutput "All services are running and tests passed" "Success"
                            Show-Status
                            Write-ColorOutput "Press Ctrl+C to stop services" "Info"
                            
                            # Keep running
                            while ($true) {
                                Start-Sleep -Seconds 5
                            }
                        }
                        else {
                            Write-ColorOutput "❌ Integration tests failed" "Error"
                            Stop-Services
                            exit 1
                        }
                    }
                    else {
                        Stop-Services
                        exit 1
                    }
                }
                else {
                    exit 1
                }
            }
        }
        
    }
    catch {
        Write-ColorOutput "❌ Unexpected error: $($_.Exception.Message)" "Error"
        Stop-Services
        exit 1
    }
    finally {
        if ($Mode -eq "test" -or $Mode -eq "stop") {
            # Don't keep services running for test-only or stop modes
        }
    }
}

# Run main function
Main
