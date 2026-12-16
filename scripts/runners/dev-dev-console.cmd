@echo off
title MW-DEV-CONSOLE [Port 3002]
cd /d "%~dp0..\..\apps\dev-console"
echo =================================================================
echo   MOONWITNESS OS - DEVELOPMENT CONSOLE [http://localhost:3002]
echo =================================================================
call bun run dev
if errorlevel 1 pause
