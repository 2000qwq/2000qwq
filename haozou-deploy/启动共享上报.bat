@echo off
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 goto missing
node -e "if(Number(process.versions.node.split('.')[0])<24)process.exit(1)"
if errorlevel 1 goto missing
node shared-server.cjs --open
pause
exit /b
:missing
echo 共享上报需要 Node.js 24 或更新版本。
echo 请从 https://nodejs.org/ 安装长期支持版本后重新打开此文件。
pause
exit /b 1

