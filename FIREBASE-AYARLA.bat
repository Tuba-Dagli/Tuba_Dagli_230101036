@echo off
chcp 65001 >nul
cd /d "%~dp0"
title VANS Klon - Firebase ayarla
echo Firebase ayarlari .env dosyasina yaziliyor...
node scripts\firebase-env.mjs
if errorlevel 1 goto son
echo.
echo Ornek veri (test kullanicisi ve siparis) Firebase e ekleniyor...
call npm run seed:firebase
:son
echo.
pause
