#!/usr/bin/env bash
# ========================================================
#   Campus360 - Git Bash Launcher
# ========================================================

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo "========================================================"
echo "  Starting Campus360 (FastAPI Backend + React Frontend)"
echo "========================================================"
echo ""
echo "  - Backend API:    http://127.0.0.1:8000"
echo "  - Swagger Docs:   http://127.0.0.1:8000/docs"
echo "  - Frontend Portal: http://127.0.0.1:5173"
echo ""

# Launch both servers in separate terminal windows
cmd.exe /c start "Campus360 Backend (FastAPI)" cmd /k "cd /d \"$SCRIPT_DIR\backend\" && venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload"
cmd.exe /c start "Campus360 Frontend (Vite)" cmd /k "cd /d \"$SCRIPT_DIR\frontend\" && npm run dev -- --host 127.0.0.1 --port 5173"

echo "Both Backend and Frontend servers launched successfully!"
