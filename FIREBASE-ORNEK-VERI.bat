@echo off
cd /d "%~dp0"
title VANS Klon - Firebase ornek veri
echo Firebase anahtarlarini .env dosyasina yazdiktan sonra calistirin. Ayrinti: FIREBASE-KURULUM.md
call npm run seed:firebase
pause
