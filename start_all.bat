@echo off
echo ========================================================
echo   Starting Campus360 - Full-Stack Web Application
echo   Theme: Emerald Green UI (#10B981)
echo ========================================================
echo.
start "Campus360 Backend (FastAPI)" cmd /k "%~dp0run_backend.bat"
start "Campus360 Frontend (React)" cmd /k "%~dp0run_frontend.bat"
echo.
echo Both servers have been launched in separate windows:
echo - Frontend: http://localhost:5173
echo - Backend API: http://127.0.0.1:8000
echo - Swagger Docs: http://127.0.0.1:8000/docs
echo.

