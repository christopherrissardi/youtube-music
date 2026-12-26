@echo off
setlocal
title Compilador Portable - YouTube Music Desktop

echo ==========================================================
echo   COMPILADOR PORTABLE - YOUTUBE MUSIC DESKTOP
echo ==========================================================
echo.

set "SCRIPT_DIR=%~dp0"
set "PEAR_DIR=%SCRIPT_DIR%pear"
if not exist "%PEAR_DIR%" (
    set "PEAR_DIR=%SCRIPT_DIR%"
)

where pnpm >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo [ERRO] 'pnpm' nao encontrado no PATH. Instale Node.js ^>= 22 e pnpm ^>= 12.
    pause
    exit /b 1
)

cd /d "%PEAR_DIR%"

echo [1/3] Limpando builds anteriores...
call pnpm clean

echo.
echo [2/3] Compilando assets e codigo fonte com electron-vite...
call pnpm electron-vite build
if %ERRORLEVEL% neq 0 (
    echo [ERRO] Falha na compilacao electron-vite!
    pause
    exit /b %ERRORLEVEL%
)

echo.
echo [3/3] Empacotando executavel Portable e versao descompactada...
call pnpm electron-builder --win portable dir -p never
if %ERRORLEVEL% neq 0 (
    echo [ERRO] Falha no empacotamento com electron-builder!
    pause
    exit /b %ERRORLEVEL%
)

echo.
echo ==========================================================
echo   COMPILACAO CONCLUIDA COM SUCESSO!
echo ==========================================================
echo.
echo Executavel Portable disponivel em:
echo   %PEAR_DIR%\pack\YouTube Music 3.12.2.exe
echo.
echo Versao descompactada para testes imediatos em:
echo   %PEAR_DIR%\pack\win-unpacked\YouTube Music.exe
echo.
pause
