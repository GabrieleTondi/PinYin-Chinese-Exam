@echo off
title Pinyin Studio (Offline)
set "SCRIPT=%~dp0bin\server-win.ps1"
if not exist "%SCRIPT%" (
    echo [ERRORE] File mancante: %SCRIPT%
    pause
    exit /b 1
)
powershell -NoProfile -ExecutionPolicy Bypass -File "%SCRIPT%"
if errorlevel 1 (
    echo.
    echo Premere un tasto per chiudere...
    pause >nul
)
