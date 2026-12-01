@echo off
setlocal EnableDelayedExpansion

REM ============================================================
REM  STOP GACHA SERVERS
REM ============================================================

echo ============================================================
echo   MENGHENTIKAN PROSES NODE.JS (SERVER 3011 & 3012)
echo ============================================================

taskkill /F /IM node.exe >nul 2>nul
if errorlevel 1 (
    echo [INFO] Tidak ada proses node.exe yang sedang berjalan.
) else (
    echo [OK] Semua proses server Node.js telah dihentikan.
)

echo.
pause
