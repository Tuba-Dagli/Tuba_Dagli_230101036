@echo off
setlocal
cd /d "%~dp0"
title VANS Klon - kurulum ve kontrol
if not exist logs mkdir logs
echo ================================================================
echo  VANS Klon - kurulum ve kontrol
echo  Islem bitene kadar bu pencereyi kapatmayin.
echo  Sonunda site http://localhost:3000 adresinde acilir.
echo ================================================================
where node >nul 2>&1
if errorlevel 1 goto :nonode
> logs\ortam.log echo Tarih: %date% %time%
>> logs\ortam.log echo Klasor: %cd%
node -v >> logs\ortam.log 2>&1
call npm -v >> logs\ortam.log 2>&1
git --version >> logs\ortam.log 2>&1
if not exist .env copy .env.example .env >nul
> logs\ozet.txt echo Kontrol ozeti - %date% %time%

echo [1/6] Paketler kuruluyor: npm install - ilk seferde birkac dakika surebilir...
call npm install > logs\1-install.log 2>&1
if errorlevel 1 goto :installfail
>> logs\ozet.txt echo install: TAMAM

echo [2/6] Birim testleri: npm run test
call npm run test > logs\2-test.log 2>&1
if errorlevel 1 (>> logs\ozet.txt echo test: HATA) else (>> logs\ozet.txt echo test: TAMAM)

echo [3/6] Tip kontrolu: npm run typecheck
call npm run typecheck > logs\3-typecheck.log 2>&1
if errorlevel 1 (>> logs\ozet.txt echo typecheck: HATA) else (>> logs\ozet.txt echo typecheck: TAMAM)

echo [4/6] Katalog API ayri pencerede baslatiliyor: http://localhost:3001/api
start "VANS Klon API" /min cmd /c "npm run api:watch > logs\api.log 2>&1"
timeout /t 6 /nobreak >nul

echo [5/6] Uretim derlemesi: npm run build
call npm run build > logs\4-build.log 2>&1
if errorlevel 1 (>> logs\ozet.txt echo build: HATA) else (>> logs\ozet.txt echo build: TAMAM)

echo [6/6] Statik cikti: npm run generate
call npm run generate > logs\5-generate.log 2>&1
if errorlevel 1 (
  echo  OneDrive veya antivirus bir dosyayi kilitlemis olabilir. 10 saniye sonra tekrar deneniyor...
  timeout /t 10 /nobreak >nul
  call npm run generate > logs\5-generate.log 2>&1
)
if errorlevel 1 (>> logs\ozet.txt echo generate: HATA) else (>> logs\ozet.txt echo generate: TAMAM)

echo.
type logs\ozet.txt
echo.
echo Gelistirme sunucusu baslatiliyor. Tarayicida http://localhost:3000 adresini acin.
echo Durdurmak icin Ctrl+C. Katalog API kucuk pencerede calismaya devam eder.
powershell -NoProfile -ExecutionPolicy Bypass -Command "cmd /c 'npm run dev 2>&1' | Tee-Object -FilePath logs\dev.log"
goto :end

:nonode
echo [HATA] Node.js bulunamadi. https://nodejs.org adresinden LTS surumunu kurup tekrar deneyin.
goto :end

:installfail
>> logs\ozet.txt echo install: HATA
echo [HATA] npm install basarisiz oldu. Ayrintilar: logs\1-install.log
goto :end

:end
pause
