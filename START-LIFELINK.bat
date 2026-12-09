@echo off
title LifeLink
cd /d "%~dp0"
REM Double-click this file to install (first time) and start LifeLink.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0start-lifelink.ps1"
echo.
pause
