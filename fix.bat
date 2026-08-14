@echo off
c:
cd \xiazai\daimashiyan\xiangmu1
echo === Installing mysql2 ===
set ELECTRON_MIRROR=https://cdn.npmmirror.com/binaries/electron/
call npm install mysql2
echo === Building ===
call node node_modules\webpack\bin\webpack.js --config webpack.renderer.config.js --mode production
call npx tsc -p tsconfig.main.json
call npx tsc -p tsconfig.preload.json
echo === Done ===
