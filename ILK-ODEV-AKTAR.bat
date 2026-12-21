@echo off
chcp 65001 >nul
cd /d "%~dp0"
title VANS Klon - ilk odevin verisini aktar
echo Ilk odevin urunleri, liste sayfalari, gorselleri ve videolari aktariliyor...
echo.
node scripts\import-first-project.mjs ..\src
echo.
if errorlevel 1 (
  echo HATA: aktarim tamamlanamadi. Yukaridaki mesaji Claude'a gonder.
) else (
  echo Tamamlandi.
)
pause
