@echo off
cd /d "%~dp0"
title VANS Klon
if not exist node_modules goto :noinstall
if not exist .env copy .env.example .env >nul
if not exist logs mkdir logs
echo VANS Klon baslatiliyor: katalog API + Nuxt.
echo Tarayicida http://localhost:3000 adresini acin. Durdurmak icin Ctrl+C.
powershell -NoProfile -ExecutionPolicy Bypass -Command "cmd /c 'npm run start 2>&1' | Tee-Object -FilePath logs\calisma.log"
goto :end
:noinstall
echo Once 1-KURULUM-VE-KONTROL.bat dosyasini calistirin.
:end
pause
