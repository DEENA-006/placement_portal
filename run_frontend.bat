@echo off
echo Starting Campus360 Vite React Frontend...
cd /d "%~dp0frontend"
call npm run dev -- --host 127.0.0.1 --port 5173

