@echo off
setlocal enabledelayedexpansion

REM MemberHub Development Environment Startup
REM Starts both frontend and backend servers simultaneously

echo.
echo ========================================
echo   MemberHub Development Environment
echo ========================================
echo.

REM Get the script directory (project root)
set "PROJECT_ROOT=%~dp0"
set "FRONTEND_DIR=%PROJECT_ROOT%frontend"
set "BACKEND_DIR=%PROJECT_ROOT%backend"
set "VENV_PATH=%PROJECT_ROOT%.venv"

echo Project Root: %PROJECT_ROOT%
echo.

REM Check prerequisites
echo Checking prerequisites...

REM Check if Python virtual environment exists
if not exist "%VENV_PATH%" (
    echo ERROR: Python virtual environment not found at: %VENV_PATH%
    echo Solution: Run 'python -m venv .venv' to create it
    pause
    exit /b 1
)

REM Check if frontend node_modules exists
if not exist "%FRONTEND_DIR%\node_modules" (
    echo ERROR: Frontend dependencies not found
    echo Solution: Run 'cd frontend && npm install' to install them
    pause
    exit /b 1
)

echo Prerequisites OK!
echo.

REM Create .env.local file for frontend if it doesn't exist
if not exist "%FRONTEND_DIR%\.env.local" (
    echo Creating frontend .env.local file...
    (
        echo # Development environment configuration
        echo VITE_API_BASE_URL=http://localhost:8000
        echo VITE_API_TIMEOUT=30000
        echo VITE_APP_ENV=development
        echo VITE_ENABLE_DEBUG=true
        echo VITE_ENABLE_ANALYTICS=false
        echo VITE_JWT_STORAGE_KEY=access_token
        echo VITE_REFRESH_TOKEN_KEY=refresh_token
        echo VITE_TOKEN_EXPIRY_BUFFER=300000
    ) > "%FRONTEND_DIR%\.env.local"
    echo Created .env.local file
    echo.
)

REM Clean up any existing processes on our ports
echo Cleaning up existing processes...
for /f "tokens=5" %%i in ('netstat -ano ^| findstr ":3000 "') do (
    if "%%i" neq "0" (
        echo Stopping process %%i on port 3000
        taskkill /PID %%i /F >nul 2>&1
    )
)

for /f "tokens=5" %%i in ('netstat -ano ^| findstr ":8000 "') do (
    if "%%i" neq "0" (
        echo Stopping process %%i on port 8000
        taskkill /PID %%i /F >nul 2>&1
    )
)

echo Cleanup complete!
echo.

REM Start backend server in new command window
echo Starting Backend Server (Port 8000)...
start "MemberHub Backend" cmd /k "cd /d "%BACKEND_DIR%" && "%VENV_PATH%\Scripts\activate.bat" && python start_backend.py"

REM Wait a moment for backend to start
timeout /t 3 /nobreak >nul

REM Start frontend server in new command window  
echo Starting Frontend Server (Port 3000)...
start "MemberHub Frontend" cmd /k "cd /d "%FRONTEND_DIR%" && npm run dev"

REM Wait for servers to start
echo.
echo Waiting for servers to start...
timeout /t 5 /nobreak >nul

REM Check if servers are running
echo.
echo Checking server status...

REM Check backend
powershell -Command "if (Test-NetConnection -ComputerName localhost -Port 8000 -InformationLevel Quiet -WarningAction SilentlyContinue) { Write-Host 'Backend (8000): Running' -ForegroundColor Green } else { Write-Host 'Backend (8000): Not Running' -ForegroundColor Red }"

REM Check frontend  
powershell -Command "if (Test-NetConnection -ComputerName localhost -Port 3000 -InformationLevel Quiet -WarningAction SilentlyContinue) { Write-Host 'Frontend (3000): Running' -ForegroundColor Green } else { Write-Host 'Frontend (3000): Not Running' -ForegroundColor Red }"

echo.
echo ========================================
echo   Development Environment Started!
echo ========================================
echo.
echo Frontend: http://localhost:3000
echo Backend:  http://localhost:8000  
echo API Docs: http://localhost:8000/docs
echo.
echo Close the command windows to stop the servers
echo.
pause
