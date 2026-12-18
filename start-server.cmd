@echo off
cd /d "%~dp0"
where node >nul 2>&1 || (
    echo Node.js is not available in PATH.
    pause
    exit /b 1
)
where npm.cmd >nul 2>&1 || (
    echo npm.cmd was not found.
    pause
    exit /b 1
)
npm.cmd start
if errorlevel 1 pause
