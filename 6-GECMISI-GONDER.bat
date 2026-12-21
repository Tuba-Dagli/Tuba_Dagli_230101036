@echo off
chcp 65001 >nul
cd /d "%~dp0"
title VANS Klon - duzenlenmis gecmisi GitHub'a gonder
echo Duzenlenmis git gecmisi GitHub'a gonderiliyor. Gorseller nedeniyle birkac dakika surebilir.
echo.
rem Buyuk gonderimlerde zaman asimini onlemek icin: tek parca gonderim tamponu 500 MB, HTTP/1.1
git config http.postBuffer 524288000
git config http.version HTTP/1.1
git config http.lowSpeedLimit 0
git push --force-with-lease origin main
if errorlevel 1 (
  echo.
  echo HATA: gonderim tamamlanamadi. Bu pencerenin goruntusunu Claude'a gonder.
) else (
  echo.
  echo Tamamlandi.
)
echo.
git log --oneline -3
git rev-list --count HEAD
pause
