@echo off
chcp 65001 >nul
title Django Helpdesk Server

cd /d "%~dp0"

echo ============================================
echo  Senior Care Helpdesk - Django Server
echo ============================================
echo.

:: Check for venv
if not exist "venv" (
    echo [1/3] Creating virtual environment...
    python -m venv venv
)

echo [1/3] Installing dependencies...
call venv\Scripts\activate.bat
pip install -r requirements.txt -q --timeout 60

echo [2/3] Running migrations...
python manage.py migrate

echo [3/3] Seeding categories...
python manage.py seed_categories

echo.
echo ============================================
echo  Starting Helpdesk on port 8001
echo  API: http://localhost:8001/api/helpdesk/
echo  Admin: http://localhost:8001/admin/
echo ============================================
echo.

python manage.py runserver 0.0.0.0:8001
