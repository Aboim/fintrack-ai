@echo off
title FinTrack AI
echo ================================
echo   FinTrack AI - A iniciar...
echo ================================
echo.
cd /d "%~dp0"

echo A iniciar o servidor...
start "" /B npm run dev

echo A aguardar que o servidor fique pronto...
:wait
timeout /t 2 /nobreak >nul
powershell -Command "try { (Invoke-WebRequest -Uri http://localhost:3000 -UseBasicParsing -TimeoutSec 2).StatusCode } catch { exit 1 }" >nul 2>&1
if errorlevel 1 goto wait

echo A abrir o browser...
start http://localhost:3000
echo.
echo App iniciada. Fecha esta janela para parar o servidor.
pause >nul
