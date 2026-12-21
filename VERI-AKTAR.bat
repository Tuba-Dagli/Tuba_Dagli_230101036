@echo off
chcp 65001 >nul
cd /d "%~dp0"
title VANS Klon - veri aktarimi
echo Urunler, liste sayfalari, gorseller ve videolar aktariliyor...
echo.
node scripts\veri-aktar.mjs ..\src
echo.
if errorlevel 1 (
  echo HATA: aktarim tamamlanamadi.
) else (
  echo Tamamlandi.
)
pause
