@echo off
chcp 65001 >nul
title સુદામા વૃધ્ધાશ્રમ, ડીસા - Senior Care Platform

echo ============================================
echo  સુદામા વૃધ્ધાશ્રમ, ડીસા
echo  Serving abandoned elders with care ^<3
echo  + Helpdesk Ticket System
echo ============================================
echo.

:: Kill only old service processes (not all python!)
echo [1/5] Cleaning up...
taskkill /f /fi "WINDOWTITLE eq FastAPI Backend" >nul 2>&1
taskkill /f /fi "WINDOWTITLE eq Django Helpdesk" >nul 2>&1
taskkill /f /fi "WINDOWTITLE eq Frontend" >nul 2>&1
echo    ^> Done

:: Detect Python
set PYTHON=python
where python >nul 2>&1
if %ERRORLEVEL% neq 0 (
    where python3 >nul 2>&1
    if %ERRORLEVEL% neq 0 (
        echo    ^> Python not found! Please install Python 3.11+
        pause
        exit /b 1
    )
    set PYTHON=python3
)

:: Start FastAPI Backend (use existing venv, no delete)
echo [2/5] Starting FastAPI backend on port 8000...
cd /d "%~dp0backend"
if not exist "venv" (
    echo    ^> Creating venv...
    %PYTHON% -m venv venv
    if exist "venv\Scripts\activate.bat" (
        call venv\Scripts\activate.bat
        pip install -r requirements.txt -q
    )
)
start "FastAPI Backend" cmd /c "title FastAPI Backend && cd /d "%~dp0backend" && call venv\Scripts\activate.bat && python -m uvicorn app.main:app --reload --port 8000 --host 0.0.0.0"
timeout /t 4 /nobreak >nul

:: Start Django Helpdesk
echo [3/5] Starting Django Helpdesk on port 8001...
cd /d "%~dp0helpdesk"
if not exist "venv" (
    echo    ^> Creating helpdesk venv...
    %PYTHON% -m venv venv
)
if exist "venv\Scripts\activate.bat" (
    call venv\Scripts\activate.bat
    if not exist "venv\Lib\site-packages\django" (
        echo    ^> Installing helpdesk dependencies...
        pip install -r requirements.txt -q
    )
    echo    ^> Running migrations...
    python manage.py migrate >nul 2>&1
    echo    ^> Seeding categories...
    python manage.py seed_categories >nul 2>&1
)
start "Django Helpdesk" cmd /c "title Django Helpdesk && cd /d "%~dp0helpdesk" && set PYTHONIOENCODING=utf-8 && call venv\Scripts\activate.bat && python manage.py runserver 0.0.0.0:8001"
timeout /t 4 /nobreak >nul

:: Start Frontend
echo [4/5] Starting frontend on port 3000...
cd /d "%~dp0frontend"
if not exist "node_modules" (
    echo    ^> Installing frontend dependencies...
    call npm install
)
start "Frontend" cmd /c "title Frontend && cd /d "%~dp0frontend" && npm run dev"

echo.
echo ============================================
echo  All servers starting...
echo  Frontend:    http://localhost:3000
echo  FastAPI:     http://localhost:8000
echo  API Docs:    http://localhost:8000/api/docs
echo  Django:      http://localhost:8001
echo  Helpdesk:    http://localhost:8001/api/helpdesk/
echo  Django Admin http://localhost:8001/admin/
echo ============================================
echo.
echo  Demo Login:
echo  Admin:    admin@seniorcare.com / admin123
echo  Staff:    staff@seniorcare.com / staff123
echo  Resident: resident@seniorcare.com / res123
echo.
echo  Press Ctrl+C to stop all servers.
echo.

:wait
timeout /t 10 /nobreak >nul
goto wait
