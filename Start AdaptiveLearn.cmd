@echo off
cd /d "%~dp0"
py -B web\server.py
if errorlevel 1 pause
