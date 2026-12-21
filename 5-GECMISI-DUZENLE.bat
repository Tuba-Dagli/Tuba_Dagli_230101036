@echo off
chcp 65001 >nul
cd /d "%~dp0"
title VANS Klon - git gecmisini duzenle
echo Git gecmisi mimari sirayla anlamli commit'lere bolunuyor. Dosyalarin icerigi degismez.
echo Eski gecmis bu bilgisayarda "yedek-eski-gecmis" dalinda yedeklenir.
echo.
node scripts\gecmisi-duzenle.mjs
echo.
pause
