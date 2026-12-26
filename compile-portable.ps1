param(
    [switch]$UnpackedOnly,
    [switch]$PortableOnly,
    [switch]$InstallerOnly
)

$ErrorActionPreference = "Stop"

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "   COMPILADOR - YOUTUBE MUSIC DESKTOP (PORTABLE & INSTALLER)" -ForegroundColor Cyan
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host ""

$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Definition
$ProjectDir = Join-Path $ScriptDir "youtube-music"
if (-not (Test-Path $ProjectDir)) {
    $ProjectDir = $ScriptDir
}

if (-not (Get-Command pnpm -ErrorAction SilentlyContinue)) {
    Write-Host "[ERRO] 'pnpm' nao encontrado no PATH. Instale Node.js >= 22 e pnpm >= 12." -ForegroundColor Red
    exit 1
}

$PkgVersion = (Get-Content (Join-Path $ProjectDir "package.json") -Raw | ConvertFrom-Json).version

Push-Location $ProjectDir

try {
    Write-Host "[1/3] Limpando processos e diretorios de build..." -ForegroundColor Yellow
    Get-Process -Name "*YouTube Music*" -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
    Start-Sleep -Milliseconds 500
    if (Test-Path "$ProjectDir\pack") {
        Remove-Item -Recurse -Force "$ProjectDir\pack" -ErrorAction SilentlyContinue
    }
    pnpm clean

    Write-Host "[2/3] Compilando aplicacao com electron-vite..." -ForegroundColor Yellow
    pnpm electron-vite build

    if ($UnpackedOnly) {
        Write-Host "[3/3] Gerando versao descompactada para testes rapidos..." -ForegroundColor Yellow
        pnpm electron-builder --win dir -p never
    } elseif ($PortableOnly) {
        Write-Host "[3/3] Empacotando executavel Portable e versao descompactada..." -ForegroundColor Yellow
        pnpm electron-builder --win portable dir -p never
    } elseif ($InstallerOnly) {
        Write-Host "[3/3] Empacotando instalador Setup e versao descompactada..." -ForegroundColor Yellow
        pnpm electron-builder --win nsis dir -p never
    } else {
        Write-Host "[3/3] Empacotando versao Instalador (Setup), Portable e pasta descompactada..." -ForegroundColor Yellow
        pnpm electron-builder --win nsis portable dir -p never
    }

    Write-Host ""
    Write-Host "==========================================================" -ForegroundColor Green
    Write-Host "   COMPILACAO CONCLUIDA COM SUCESSO!" -ForegroundColor Green
    Write-Host "==========================================================" -ForegroundColor Green
    Write-Host "Instalador Setup Oficial: $ProjectDir\pack\YouTube Music Setup $PkgVersion.exe" -ForegroundColor Cyan
    Write-Host "Executavel Portable:     $ProjectDir\pack\YouTube Music $PkgVersion.exe" -ForegroundColor White
    Write-Host "Executavel Descompactado: $ProjectDir\pack\win-unpacked\YouTube Music.exe" -ForegroundColor Green
}
catch {
    Write-Host "[ERRO] Falha durante o processo de compilacao: $_" -ForegroundColor Red
    exit 1
}
finally {
    Pop-Location
}
