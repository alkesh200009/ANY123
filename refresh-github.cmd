@echo off
cd /d "%~dp0"
echo protocol=https> "%TEMP%\github-credential.txt"
echo host=github.com>> "%TEMP%\github-credential.txt"
echo.>> "%TEMP%\github-credential.txt"
git credential-manager erase < "%TEMP%\github-credential.txt"
del "%TEMP%\github-credential.txt" >nul 2>&1
if errorlevel 1 (
    echo Could not clear GitHub credentials.
    pause
    exit /b 1
)
git push -u origin main
if errorlevel 1 pause
