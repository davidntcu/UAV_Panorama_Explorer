@echo off
setlocal

echo ==========================================
echo UAV Panorama Explorer - Launcher
echo ==========================================

:: Check Environment
node -v >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is not installed.
    echo Please run 'setup.bat' first.
    pause
    exit /b 1
)

if not exist "node_modules" (
    echo [WARNING] Dependencies not found.
    echo Running setup...
    call setup.bat
)

:: Start Application
echo.
echo Starting Application...
echo The browser should open automatically.
echo Press Ctrl+C to stop the server.
echo.

:: Start Vite server and try to open browser
:: 'npm run dev' usually doesn't open browser by default in Vite unless --open is passed
:: We will modify the command to include -- --open
call npm run dev -- --open

pause
