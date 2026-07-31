@echo off
chcp 65001 >nul
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo [曦客 SEEK] 未检测到 Node.js，请先安装 Node.js 20 或更高版本。
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo [曦客 SEEK] 首次运行，正在安装依赖，请稍候...
  call npm install
  if errorlevel 1 (
    echo [曦客 SEEK] 依赖安装失败，请检查网络后重试。
    pause
    exit /b 1
  )
)

echo [曦客 SEEK] 正在启动，本地地址：http://127.0.0.1:5173
start "" powershell -NoProfile -WindowStyle Hidden -Command "Start-Sleep -Seconds 2; Start-Process 'http://127.0.0.1:5173'"
call npm run dev
