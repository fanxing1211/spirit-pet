@echo off
cd /d c:\xiazai\daimashiyan\xiangmu1
echo Cleaning node_modules...
rmdir /s /q node_modules 2>nul
echo Installing all dependencies with Electron mirror...
set ELECTRON_MIRROR=https://cdn.npmmirror.com/binaries/electron/
npm install
echo Done!
