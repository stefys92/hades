@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>nul || (echo Installa Node.js 22 da https://nodejs.org & pause & exit /b 1)
where ollama >nul 2>nul || (echo Installa Ollama da https://ollama.com/download/windows & start "" https://ollama.com/download/windows & pause & exit /b 1)
curl.exe -fsS http://127.0.0.1:11434/api/tags >nul 2>nul
if errorlevel 1 (
 start "Ollama locale" /min ollama serve
 timeout /t 5 /nobreak >nul
)
set AI_PROVIDER=ollama
set AI_MODEL=qwen2.5:0.5b
ollama pull %AI_MODEL%
if errorlevel 1 (echo Download modello non riuscito & pause & exit /b 1)
start "HADES locale" cmd /k node server.mjs
timeout /t 3 /nobreak >nul
start "" http://127.0.0.1:8080
