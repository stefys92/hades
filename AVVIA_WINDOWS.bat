@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo Installa Node.js 22 o superiore da https://nodejs.org & pause & exit /b 1)
start "HADES server" cmd /k node server.mjs
 timeout /t 2 /nobreak >nul
start "" http://127.0.0.1:8080
