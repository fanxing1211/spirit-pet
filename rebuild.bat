@echo off
c:
cd \xiazai\daimashiyan\xiangmu1
echo Building renderer...
call node node_modules\webpack\bin\webpack.js --config webpack.renderer.config.js --mode production
echo Building main...
call npx tsc -p tsconfig.main.json
echo Building preload...
call npx tsc -p tsconfig.preload.json
echo Done!
