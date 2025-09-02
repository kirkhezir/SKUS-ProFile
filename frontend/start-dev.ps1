# Frontend Development Server Startup Script
# Handles Node.js compatibility and provides better error reporting

Write-Host "🎨 MemberHub Frontend Development Server" -ForegroundColor Cyan
Write-Host "=======================================" -ForegroundColor Gray

# Check Node.js version compatibility
$nodeVersion = node --version
Write-Host "Node.js Version: $nodeVersion" -ForegroundColor Yellow

# Environment setup
$env:NODE_OPTIONS = "--no-deprecation --max-old-space-size=4096"

Write-Host "`n🔧 Starting Vite Development Server..." -ForegroundColor Blue

try {
    # Start Vite with explicit error handling
    npm run dev 2>&1 | Tee-Object -FilePath "vite-debug.log"
}
catch {
    Write-Host "❌ Error starting Vite server:" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
    Write-Host "`n💡 Troubleshooting tips:" -ForegroundColor Yellow
    Write-Host "1. Check if port 3000 is available" -ForegroundColor White
    Write-Host "2. Try: npm install" -ForegroundColor White
    Write-Host "3. Try: npm run dev -- --port 3001" -ForegroundColor White
    exit 1
}
