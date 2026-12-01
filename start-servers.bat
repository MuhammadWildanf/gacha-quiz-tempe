@echo off
setlocal EnableDelayedExpansion

REM ============================================================
REM  RUN GACHA SERVERS (DEVELOPMENT / PRODUCTION RUNNER)
REM  1. quiz-management-tempe (Port 3011)
REM  2. server-quiz-tempe     (Port 3012)
REM ============================================================

set "BASE_DIR=%~dp0"
set "BASE_DIR=%BASE_DIR:~0,-1%"

echo ============================================================
echo   MENJALANKAN SERVICE SERVER GACHA & QUIZ MANAGEMENT
echo ============================================================
echo Base Directory: %BASE_DIR%

REM 1. Cek Node.js
where node >nul 2>nul
if errorlevel 1 (
    echo [ERROR] node.exe tidak ditemukan di PATH sistem!
    echo Pastikan Node.js LTS v20 sudah terinstall.
    pause
    exit /b 1
)

REM 2. Jalankan quiz-management-tempe (Port 3011) di window terpisah
echo [1/2] Menjalankan quiz-management-tempe (Port 3011)...
start "Quiz Management [Port 3011]" cmd /k "cd /d "%BASE_DIR%\quiz-management-tempe" && node server.js"

REM Tunggu sejenak
timeout /t 3 /nobreak >nul

REM 3. Jalankan server-quiz-tempe (Port 3012) di window terpisah
echo [2/2] Menjalankan server-quiz-tempe (Port 3012)...
start "Server Quiz Tempe [Port 3012]" cmd /k "cd /d "%BASE_DIR%\server-quiz-tempe" && node server.js"

echo.
echo ============================================================
echo   KEDUA SERVER TELAH DIJALANKAN!
echo   - Quiz Management Dashboard : http://localhost:3011
echo   - Gacha Engine & Ledger     : http://localhost:3012
echo ============================================================
echo.
