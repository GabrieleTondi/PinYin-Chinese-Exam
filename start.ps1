param(
    [switch]$Lan,
    [switch]$Preview,
    [switch]$Verify,
    [switch]$CheckOnly,
    [int]$Port = 5173
)

$ErrorActionPreference = 'Stop'

# Move into the project folder where start.ps1 lives
Set-Location -Path $PSScriptRoot

Write-Host ''
Write-Host '=== Pinyin Studio - Avvio locale (100% offline) ===' -ForegroundColor Cyan
Write-Host "Cartella: $PSScriptRoot"
Write-Host ''

# 1. Check Node.js and npm
$nodeCmd = Get-Command node -ErrorAction SilentlyContinue
if (-not $nodeCmd) {
    Write-Host '[ERRORE] Node.js non trovato nel PATH.' -ForegroundColor Red
    Write-Host 'Installa Node.js LTS (v20+) da https://nodejs.org e riavvia il terminale.'
    exit 1
}

$npmCmd = Get-Command npm -ErrorAction SilentlyContinue
if (-not $npmCmd) {
    Write-Host '[ERRORE] npm non trovato nel PATH.' -ForegroundColor Red
    Write-Host 'Reinstalla Node.js LTS da https://nodejs.org (include npm).'
    exit 1
}

$nodeVer = & node -v
$npmVer = & npm -v
Write-Host "[OK] Node.js $nodeVer | npm $npmVer" -ForegroundColor Green

# 2. Check and install npm dependencies if missing or outdated
$needsInstall = $false
$nodeModulesDir = Join-Path $PSScriptRoot 'node_modules'
$viteBin = Join-Path $nodeModulesDir '.bin\vite.cmd'
$installedLock = Join-Path $nodeModulesDir '.package-lock.json'
$pkgJson = Join-Path $PSScriptRoot 'package.json'
$pkgLock = Join-Path $PSScriptRoot 'package-lock.json'

if (-not (Test-Path $nodeModulesDir) -or -not (Test-Path $viteBin)) {
    Write-Host '[INFO] Dipendenze mancanti: installazione necessaria.' -ForegroundColor Yellow
    $needsInstall = $true
} elseif (Test-Path $installedLock) {
    $lockTime = (Get-Item $installedLock).LastWriteTimeUtc
    if ((Test-Path $pkgJson) -and ((Get-Item $pkgJson).LastWriteTimeUtc -gt $lockTime)) {
        Write-Host '[INFO] package.json aggiornato: aggiornamento dipendenze necessario.' -ForegroundColor Yellow
        $needsInstall = $true
    } elseif ((Test-Path $pkgLock) -and ((Get-Item $pkgLock).LastWriteTimeUtc -gt $lockTime)) {
        Write-Host '[INFO] package-lock.json aggiornato: aggiornamento dipendenze necessario.' -ForegroundColor Yellow
        $needsInstall = $true
    }
}

if ($needsInstall) {
    Write-Host '[INFO] Eseguo npm install...' -ForegroundColor Cyan
    & npm install
    if ($LASTEXITCODE -ne 0) {
        Write-Host "[ERRORE] npm install fallito (codice $LASTEXITCODE)." -ForegroundColor Red
        exit $LASTEXITCODE
    }
    Write-Host '[OK] Dipendenze installate correttamente.' -ForegroundColor Green
} else {
    Write-Host '[OK] Dipendenze npm gia pronte.' -ForegroundColor Green
}

# 3. Optional data integrity verification
if ($Verify) {
    Write-Host '[INFO] Verifica integrita dati (verify:data)...' -ForegroundColor Cyan
    & npm run verify:data
    if ($LASTEXITCODE -ne 0) {
        Write-Host "[ERRORE] verify:data fallito (codice $LASTEXITCODE)." -ForegroundColor Red
        exit $LASTEXITCODE
    }
}

# 4. Build dist if running in -Preview mode and dist is missing
if ($Preview) {
    $distIndex = Join-Path $PSScriptRoot 'dist\index.html'
    if (-not (Test-Path $distIndex)) {
        Write-Host '[INFO] Cartella dist mancante: eseguo npm run build...' -ForegroundColor Cyan
        & npm run build
        if ($LASTEXITCODE -ne 0) {
            Write-Host "[ERRORE] Build fallita (codice $LASTEXITCODE)." -ForegroundColor Red
            exit $LASTEXITCODE
        }
    }
}

# 5. CheckOnly exit
if ($CheckOnly) {
    Write-Host ''
    Write-Host '[OK] Controllo completato: pronto per l''avvio.' -ForegroundColor Green
    exit 0
}

# 6. Show local IPv4 addresses when -Lan is enabled
if ($Lan) {
    Write-Host ''
    Write-Host 'Modalita rete locale (telefono sullo stesso Wi-Fi o hotspot):' -ForegroundColor Cyan
    $ips = Get-NetIPAddress -AddressFamily IPv4 -ErrorAction SilentlyContinue |
        Where-Object { $_.IPAddress -notlike '127.*' -and $_.IPAddress -notlike '169.254.*' } |
        Select-Object -ExpandProperty IPAddress -Unique
    if ($ips) {
        foreach ($ip in $ips) {
            Write-Host "  -> http://${ip}:$Port" -ForegroundColor Yellow
        }
    } else {
        Write-Host "  -> Usa l'indirizzo Network mostrato da Vite qui sotto (porta $Port)" -ForegroundColor Yellow
    }
    Write-Host '  Nota VPN/Cina: attiva "Allow LAN / Bypass local network" oppure spegni la VPN.'
    Write-Host ''
}

# 7. Launch Vite
if ($Preview) {
    Write-Host "[INFO] Avvio anteprima produzione (PWA offline) su porta $Port..." -ForegroundColor Cyan
    if ($Lan) {
        & npx vite preview --host --port $Port --open
    } else {
        & npx vite preview --port $Port --open
    }
} else {
    Write-Host "[INFO] Avvio server di sviluppo su porta $Port..." -ForegroundColor Cyan
    if ($Lan) {
        & npx vite --host --port $Port --open
    } else {
        & npx vite --port $Port --open
    }
}
