@echo off
cd /d c:\xiazai\daimashiyan\xiangmu1

echo [1/4] Killing any electron processes...
taskkill /f /im electron.exe 2>nul

echo [2/4] Removing node_modules...
rmdir /s /q node_modules 2>nul
timeout /t 3 /nobreak >nul

echo [3/4] Clearing npm cache...
npm cache clean --force

echo [4/4] Installing fresh with mirror...
set ELECTRON_MIRROR=https://cdn.npmmirror.com/binaries/electron/
npm install

echo All done!
