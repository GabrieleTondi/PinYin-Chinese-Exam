param(
    [int]$Port = 5173,
    [switch]$NoOpen
)

$ErrorActionPreference = 'Stop'

$binDir = $PSScriptRoot
$rootDir = Split-Path -Parent $binDir
$distDir = Join-Path $rootDir 'dist'
$distRootFull = [System.IO.Path]::GetFullPath($distDir)
if (-not $distRootFull.EndsWith([System.IO.Path]::DirectorySeparatorChar)) {
    $distRootFull = $distRootFull + [System.IO.Path]::DirectorySeparatorChar
}
$statePath = Join-Path $rootDir 'progressi.json'
$stateTmpPath = Join-Path $rootDir 'progressi.json.tmp'
$baseUrl = "http://localhost:$Port/"
$utf8NoBom = New-Object System.Text.UTF8Encoding($false)
$maxPostBytes = 5 * 1024 * 1024

if (-not (Test-Path (Join-Path $distDir 'index.html'))) {
    Write-Host "[ERRORE] Cartella dist mancante o incompleta in: $distDir" -ForegroundColor Red
    exit 1
}

$mimeTypes = @{
    '.html'        = 'text/html; charset=utf-8'
    '.htm'         = 'text/html; charset=utf-8'
    '.js'          = 'application/javascript; charset=utf-8'
    '.mjs'         = 'application/javascript; charset=utf-8'
    '.css'         = 'text/css; charset=utf-8'
    '.json'        = 'application/json; charset=utf-8'
    '.webmanifest' = 'application/manifest+json; charset=utf-8'
    '.svg'         = 'image/svg+xml'
    '.jpg'         = 'image/jpeg'
    '.jpeg'        = 'image/jpeg'
    '.png'         = 'image/png'
    '.webp'        = 'image/webp'
    '.gif'         = 'image/gif'
    '.ico'         = 'image/x-icon'
    '.mp3'         = 'audio/mpeg'
    '.wav'         = 'audio/wav'
    '.woff2'       = 'font/woff2'
    '.txt'         = 'text/plain; charset=utf-8'
}

function Send-Bytes {
    param(
        [System.Net.HttpListenerResponse]$Response,
        [int]$StatusCode,
        [byte[]]$Bytes,
        [string]$ContentType,
        [string]$CacheControl = 'no-cache'
    )
    $Response.StatusCode = $StatusCode
    $Response.ContentType = $ContentType
    $Response.Headers['Cache-Control'] = $CacheControl
    $Response.ContentLength64 = $Bytes.LongLength
    if ($Bytes.LongLength -gt 0) {
        $Response.OutputStream.Write($Bytes, 0, $Bytes.Length)
    }
}

function Send-Json {
    param(
        [System.Net.HttpListenerResponse]$Response,
        [int]$StatusCode,
        [string]$JsonText
    )
    $bytes = $utf8NoBom.GetBytes($JsonText)
    Send-Bytes -Response $Response -StatusCode $StatusCode -Bytes $bytes -ContentType 'application/json; charset=utf-8' -CacheControl 'no-store'
}

function Test-AlreadyRunning {
    try {
        $req = [System.Net.WebRequest]::Create("${baseUrl}api/ping")
        $req.Timeout = 800
        $resp = $req.GetResponse()
        $resp.Close()
        return $true
    } catch {
        return $false
    }
}

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add($baseUrl)

try {
    $listener.Start()
} catch {
    if (Test-AlreadyRunning) {
        Write-Host "[INFO] Pinyin Studio e gia in esecuzione su $baseUrl" -ForegroundColor Yellow
        if (-not $NoOpen) {
            Start-Process $baseUrl
        }
        exit 0
    }
    Write-Host "[ERRORE] Impossibile avviare il server su $baseUrl" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
    exit 1
}

Write-Host ''
Write-Host '=== Pinyin Studio - Versione Portatile Offline ===' -ForegroundColor Cyan
Write-Host "URL:       $baseUrl" -ForegroundColor Green
Write-Host "Progressi: $statePath"
Write-Host 'Premi Ctrl+C oppure chiudi questa finestra per uscire.'
Write-Host ''

if (-not $NoOpen) {
    Start-Process $baseUrl
}

try {
    while ($listener.IsListening) {
        $context = $listener.GetContext()
        $request = $context.Request
        $response = $context.Response

        try {
            $method = $request.HttpMethod.ToUpperInvariant()
            $rawPath = $request.Url.AbsolutePath

            if ($rawPath -eq '/api/ping') {
                Send-Json -Response $response -StatusCode 200 -JsonText '{"ok":true,"portable":true}'
                continue
            }

            if ($rawPath -eq '/api/state') {
                if ($method -eq 'GET') {
                    if (Test-Path -LiteralPath $statePath) {
                        try {
                            $rawState = [System.IO.File]::ReadAllText($statePath, $utf8NoBom)
                            # Validate existing file before returning
                            $null = ConvertFrom-Json -InputObject $rawState -ErrorAction Stop
                            Send-Json -Response $response -StatusCode 200 -JsonText ("{""exists"":true,""data"":$rawState}")
                        } catch {
                            Send-Json -Response $response -StatusCode 200 -JsonText '{"exists":false}'
                        }
                    } else {
                        Send-Json -Response $response -StatusCode 200 -JsonText '{"exists":false}'
                    }
                    continue
                }

                if ($method -eq 'POST') {
                    if ($request.ContentLength64 -gt $maxPostBytes) {
                        Send-Json -Response $response -StatusCode 413 -JsonText '{"ok":false,"error":"Payload troppo grande"}'
                        continue
                    }
                    $ms = New-Object System.IO.MemoryStream
                    $buffer = New-Object byte[] 8192
                    $totalRead = 0
                    while (($read = $request.InputStream.Read($buffer, 0, $buffer.Length)) -gt 0) {
                        $totalRead += $read
                        if ($totalRead -gt $maxPostBytes) {
                            $ms.Dispose()
                            Send-Json -Response $response -StatusCode 413 -JsonText '{"ok":false,"error":"Payload troppo grande"}'
                            $ms = $null
                            break
                        }
                        $ms.Write($buffer, 0, $read)
                    }
                    if ($null -eq $ms) {
                        continue
                    }
                    $body = $utf8NoBom.GetString($ms.ToArray())
                    $ms.Dispose()

                    if ([string]::IsNullOrWhiteSpace($body)) {
                        Send-Json -Response $response -StatusCode 400 -JsonText '{"ok":false,"error":"Body vuoto"}'
                        continue
                    }

                    $parsed = $null
                    try {
                        $parsed = ConvertFrom-Json -InputObject $body -ErrorAction Stop
                    } catch {
                        Send-Json -Response $response -StatusCode 400 -JsonText '{"ok":false,"error":"JSON non valido"}'
                        continue
                    }

                    if ($null -eq $parsed -or ($parsed -isnot [PSCustomObject])) {
                        Send-Json -Response $response -StatusCode 400 -JsonText '{"ok":false,"error":"Oggetto JSON richiesto"}'
                        continue
                    }

                    # Atomic write UTF-8 without BOM
                    [System.IO.File]::WriteAllText($stateTmpPath, $body, $utf8NoBom)
                    if (Test-Path -LiteralPath $statePath) {
                        Remove-Item -LiteralPath $statePath -Force
                    }
                    Move-Item -LiteralPath $stateTmpPath -Destination $statePath -Force
                    Send-Json -Response $response -StatusCode 200 -JsonText '{"ok":true}'
                    continue
                }

                Send-Json -Response $response -StatusCode 405 -JsonText '{"ok":false,"error":"Metodo non consentito"}'
                continue
            }

            if ($method -ne 'GET' -and $method -ne 'HEAD') {
                Send-Bytes -Response $response -StatusCode 405 -Bytes ([byte[]]@()) -ContentType 'text/plain; charset=utf-8'
                continue
            }

            $relPath = [System.Uri]::UnescapeDataString($rawPath).TrimStart('/')
            if ([string]::IsNullOrEmpty($relPath)) {
                $relPath = 'index.html'
            }
            $relPath = $relPath -replace '/', [System.IO.Path]::DirectorySeparatorChar
            $candidate = [System.IO.Path]::GetFullPath((Join-Path $distDir $relPath))

            # Protect against path traversal outside dist/
            if (-not $candidate.StartsWith($distRootFull, [System.StringComparison]::OrdinalIgnoreCase)) {
                Send-Bytes -Response $response -StatusCode 403 -Bytes ($utf8NoBom.GetBytes('Forbidden')) -ContentType 'text/plain; charset=utf-8'
                continue
            }

            if (-not (Test-Path -LiteralPath $candidate -PathType Leaf)) {
                if (-not [System.IO.Path]::HasExtension($candidate)) {
                    $candidate = Join-Path $distDir 'index.html'
                } else {
                    Send-Bytes -Response $response -StatusCode 404 -Bytes ($utf8NoBom.GetBytes('Not Found')) -ContentType 'text/plain; charset=utf-8'
                    continue
                }
            }

            $ext = [System.IO.Path]::GetExtension($candidate).ToLowerInvariant()
            $contentType = if ($mimeTypes.ContainsKey($ext)) { $mimeTypes[$ext] } else { 'application/octet-stream' }

            # Inject portable marker meta tag into index.html so frontend activates progressi.json sync
            if ($ext -eq '.html' -and [System.IO.Path]::GetFileName($candidate).ToLowerInvariant() -eq 'index.html') {
                $html = [System.IO.File]::ReadAllText($candidate, $utf8NoBom)
                if (-not $html.Contains('name="pinyin-portable"')) {
                    $html = $html.Replace('</head>', "    <meta name=""pinyin-portable"" content=""1"" />`n  </head>")
                }
                $htmlBytes = $utf8NoBom.GetBytes($html)
                if ($method -eq 'HEAD') {
                    $response.StatusCode = 200
                    $response.ContentType = $contentType
                    $response.Headers['Cache-Control'] = 'no-store'
                    $response.ContentLength64 = $htmlBytes.LongLength
                } else {
                    Send-Bytes -Response $response -StatusCode 200 -Bytes $htmlBytes -ContentType $contentType -CacheControl 'no-store'
                }
                continue
            }

            $fileInfo = New-Object System.IO.FileInfo($candidate)
            $totalLen = $fileInfo.Length
            $response.Headers['Accept-Ranges'] = 'bytes'
            $response.ContentType = $contentType
            $response.Headers['Cache-Control'] = if ($ext -eq '.js' -or $ext -eq '.css') { 'public, max-age=3600' } else { 'no-cache' }

            $rangeHeader = $request.Headers['Range']
            if ($rangeHeader -and $rangeHeader -match '^bytes=(\d*)-(\d*)$' -and $totalLen -gt 0) {
                $startStr = $Matches[1]
                $endStr = $Matches[2]
                $start = if ($startStr -ne '') { [long]$startStr } else { 0 }
                $end = if ($endStr -ne '') { [long]$endStr } else { $totalLen - 1 }
                if ($startStr -eq '' -and $endStr -ne '') {
                    $suffix = [long]$endStr
                    $start = [Math]::Max(0, $totalLen - $suffix)
                    $end = $totalLen - 1
                }
                if ($start -gt $end -or $start -ge $totalLen) {
                    $response.StatusCode = 416
                    $response.Headers['Content-Range'] = "bytes */$totalLen"
                    $response.ContentLength64 = 0
                    continue
                }
                if ($end -ge $totalLen) { $end = $totalLen - 1 }
                $sliceLen = $end - $start + 1
                $response.StatusCode = 206
                $response.Headers['Content-Range'] = "bytes $start-$end/$totalLen"
                $response.ContentLength64 = $sliceLen
                if ($method -ne 'HEAD') {
                    $fs = [System.IO.File]::OpenRead($candidate)
                    try {
                        $null = $fs.Seek($start, [System.IO.SeekOrigin]::Begin)
                        $remaining = $sliceLen
                        $buf = New-Object byte[] 16384
                        while ($remaining -gt 0) {
                            $toRead = [int][Math]::Min($buf.Length, $remaining)
                            $n = $fs.Read($buf, 0, $toRead)
                            if ($n -le 0) { break }
                            $response.OutputStream.Write($buf, 0, $n)
                            $remaining -= $n
                        }
                    } finally {
                        $fs.Dispose()
                    }
                }
                continue
            }

            $response.StatusCode = 200
            $response.ContentLength64 = $totalLen
            if ($method -ne 'HEAD') {
                $fs = [System.IO.File]::OpenRead($candidate)
                try {
                    $fs.CopyTo($response.OutputStream)
                } finally {
                    $fs.Dispose()
                }
            }
        } catch {
            try {
                Send-Bytes -Response $response -StatusCode 500 -Bytes ($utf8NoBom.GetBytes('Internal Server Error')) -ContentType 'text/plain; charset=utf-8'
            } catch {}
        } finally {
            try {
                $response.OutputStream.Close()
            } catch {}
            try {
                $response.Close()
            } catch {}
        }
    }
} finally {
    try { $listener.Stop() } catch {}
    try { $listener.Close() } catch {}
}
