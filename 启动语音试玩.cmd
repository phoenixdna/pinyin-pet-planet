@echo off
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
  echo 未找到 Node.js，请安装后再启动语音试玩。
  pause
  exit /b 1
)
node scripts\voice-preview.mjs
if errorlevel 1 pause
