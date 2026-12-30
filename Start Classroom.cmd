@echo off
cd /d "%~dp0"
where py >nul 2>nul
if errorlevel 1 (
  python -B web\server.py --classroom
) else (
  py -3 -B web\server.py --classroom
)
if errorlevel 1 pause
