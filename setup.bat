@echo off
setlocal enabledelayedexpansion

echo ==========================================
echo UAV Panorama Explorer - Setup
echo ==========================================

:: Check for Node.js
echo [1/3] Checking Node.js installation...
node -v >nul 2>&1
if %errorlevel% neq 0 (
    echo Node.js is not found.
    echo Attempting to install Node.js via Winget...
    winget install OpenJS.NodeJS.LTS
    if %errorlevel% neq 0 (
        echo.
        echo [ERROR] Failed to install Node.js automatically.
        echo Please download and install Node.js manually from: https://nodejs.org/
        echo After installation, restart this script.
        pause
        exit /b 1
    )
    echo Node.js installed successfully. Please restart your terminal/computer if needed.
) else (
    echo Node.js is already installed.
)

:: Check for NPM
echo.
echo [2/3] Checking NPM...
npm -v >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] NPM is not found (usually comes with Node.js).
    echo Please reinstall Node.js.
    pause
    exit /b 1
)
echo NPM is ready.

:: Install Dependencies
echo.
echo [3/3] Installing Project Dependencies...
if exist "node_modules" (
    echo node_modules folder already exists. Skipping full install.
    echo Running 'npm install' just to be safe...
)
call npm install
if %errorlevel% neq 0 (
    echo.
    echo [ERROR] Failed to install dependencies.
    echo Please check your internet connection and try again.
    pause
    exit /b 1
)

echo.
echo ==========================================
echo Setup Complete!
echo You can now run the application using 'run.bat'.
echo ==========================================
pause
