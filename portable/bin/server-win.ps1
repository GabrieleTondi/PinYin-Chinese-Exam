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
$githubRepo = 'GabrieleTondi/PinYin-Chinese-Exam'
$githubLatestApi = "https://api.github.com/repos/$githubRepo/releases/latest"
$githubLatestRedirectUrl = "https://github.com/$githubRepo/releases/latest"
$portableAssetName = 'PinyinStudio-Portable-Offline.zip'
$allowedDownloadPrefix = "https://github.com/$githubRepo/releases/download/"
$updaterUserAgent = 'PinyinStudio-Portable-Updater'
$rootDirFull = [System.IO.Path]::GetFullPath($rootDir).TrimEnd([System.IO.Path]::DirectorySeparatorChar)
$versionJsonPath = Join-Path $distDir 'version.json'
$stateBakPath = Join-Path $rootDir 'progressi.json.bak'
$updateTmpDir = Join-Path $rootDir '_update_tmp'
$distNewDir = Join-Path $rootDir 'dist_new'
$distOldDir = Join-Path $rootDir 'dist_old'
$shouldStop = $false

try {
    [System.Net.ServicePointManager]::SecurityProtocol = [System.Net.ServicePointManager]::SecurityProtocol -bor [System.Net.SecurityProtocolType]::Tls12
} catch {}

function Get-LocalAppVersion {
    if (Test-Path -LiteralPath $versionJsonPath) {
        try {
            $raw = [System.IO.File]::ReadAllText($versionJsonPath, $utf8NoBom)
            $obj = ConvertFrom-Json -InputObject $raw -ErrorAction Stop
            if ($null -ne $obj -and $obj.version) {
                return ([string]$obj.version).Trim()
            }
        } catch {}
    }
    return $null
}

function Escape-JsonString([string]$s) {
    if ($null -eq $s) { return '' }
    return $s.Replace('\', '\\').Replace('"', '\"').Replace("`r", '\r').Replace("`n", '\n').Replace("`t", '\t')
}

function Test-RemoteAssetExists {
    param([string]$Url)
    try {
        $req = [System.Net.HttpWebRequest]::Create($Url)
        $req.Method = 'HEAD'
        $req.UserAgent = $updaterUserAgent
        $req.AllowAutoRedirect = $true
        $req.Timeout = 5000
        $req.ReadWriteTimeout = 5000
        $resp = $req.GetResponse()
        try {
            return ([int]$resp.StatusCode -eq 200)
        } finally {
            $resp.Close()
        }
    } catch {
        return $false
    }
}

function Get-LatestReleaseInfo {
    # Primary path: rate-limit-free redirect on github.com/.../releases/latest
    try {
        $req = [System.Net.HttpWebRequest]::Create($githubLatestRedirectUrl)
        $req.Method = 'HEAD'
        $req.UserAgent = $updaterUserAgent
        $req.AllowAutoRedirect = $true
        $req.Timeout = 5000
        $req.ReadWriteTimeout = 5000
        $resp = $req.GetResponse()
        try {
            $finalUrl = [string]$resp.ResponseUri.AbsoluteUri
        } finally {
            $resp.Close()
        }
        $tagPrefix = [regex]::Escape("https://github.com/$githubRepo/releases/tag/")
        if ($finalUrl -match "^${tagPrefix}([^/?#]+)") {
            $tag = [System.Uri]::UnescapeDataString($Matches[1]).Trim()
            if ($tag) {
                $candidateAsset = "${allowedDownloadPrefix}${tag}/${portableAssetName}"
                $assetUrl = if (Test-RemoteAssetExists -Url $candidateAsset) { $candidateAsset } else { $null }
                return @{
                    tag = $tag
                    htmlUrl = "https://github.com/$githubRepo/releases/tag/$tag"
                    name = "Pinyin Studio Portable Offline ($tag)"
                    publishedAt = ''
                    assetUrl = $assetUrl
                }
            }
        }
    } catch {
        # Fall through to GitHub REST API fallback
    }

    # Fallback path: GitHub REST API
    $req = [System.Net.HttpWebRequest]::Create($githubLatestApi)
    $req.Method = 'GET'
    $req.UserAgent = $updaterUserAgent
    $req.Accept = 'application/vnd.github+json'
    $req.Timeout = 5000
    $req.ReadWriteTimeout = 5000
    $resp = $req.GetResponse()
    try {
        $sr = New-Object System.IO.StreamReader($resp.GetResponseStream(), $utf8NoBom)
        try {
            $json = $sr.ReadToEnd()
        } finally {
            $sr.Dispose()
        }
    } finally {
        $resp.Close()
    }
    $rel = ConvertFrom-Json -InputObject $json -ErrorAction Stop
    $tag = if ($rel.tag_name) { ([string]$rel.tag_name).Trim() } else { '' }
    $htmlUrl = if ($rel.html_url -and ([string]$rel.html_url).StartsWith("https://github.com/$githubRepo/")) { [string]$rel.html_url } else { $githubLatestRedirectUrl }
    $relName = if ($rel.name) { [string]$rel.name } else { $tag }
    $publishedAt = if ($rel.published_at) { [string]$rel.published_at } else { '' }
    $assetUrl = $null
    if ($null -ne $rel.assets) {
        foreach ($a in $rel.assets) {
            if ($a.name -eq $portableAssetName -and $a.browser_download_url -and ([string]$a.browser_download_url).StartsWith($allowedDownloadPrefix)) {
                $assetUrl = [string]$a.browser_download_url
                break
            }
        }
    }
    return @{
        tag = $tag
        htmlUrl = $htmlUrl
        name = $relName
        publishedAt = $publishedAt
        assetUrl = $assetUrl
    }
}

function Test-AllowedOrigin {
    param([System.Net.HttpListenerRequest]$Request)
    $origin = $Request.Headers['Origin']
    if ([string]::IsNullOrWhiteSpace($origin)) { return $true }
    $ok1 = "http://localhost:$Port"
    $ok2 = "http://127.0.0.1:$Port"
    return ($origin -eq $ok1) -or ($origin -eq $ok2)
}

function Download-FileStreaming {
    param(
        [string]$Url,
        [string]$DestPath,
        [int]$TimeoutMs = 120000
    )
    $req = [System.Net.HttpWebRequest]::Create($Url)
    $req.Method = 'GET'
    $req.UserAgent = $updaterUserAgent
    $req.AllowAutoRedirect = $true
    $req.Timeout = $TimeoutMs
    $req.ReadWriteTimeout = $TimeoutMs
    $resp = $req.GetResponse()
    try {
        $inStream = $resp.GetResponseStream()
        $outStream = [System.IO.File]::Create($DestPath)
        try {
            $buf = New-Object byte[] 65536
            while (($n = $inStream.Read($buf, 0, $buf.Length)) -gt 0) {
                $outStream.Write($buf, 0, $n)
            }
        } finally {
            $outStream.Dispose()
            $inStream.Dispose()
        }
    } finally {
        $resp.Close()
    }
}

function Remove-DirSafe([string]$PathToRemove) {
    if (Test-Path -LiteralPath $PathToRemove) {
        try {
            Remove-Item -LiteralPath $PathToRemove -Recurse -Force -ErrorAction SilentlyContinue
        } catch {}
    }
}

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

function Get-ExistingPingInfo {
    param([string]$UrlBase)
    try {
        $req = [System.Net.HttpWebRequest]::Create("${UrlBase}api/ping")
        $req.Method = 'GET'
        $req.Proxy = $null
        $req.Timeout = 800
        $req.ReadWriteTimeout = 800
        $resp = $req.GetResponse()
        try {
            $sr = New-Object System.IO.StreamReader($resp.GetResponseStream(), $utf8NoBom)
            try {
                $txt = $sr.ReadToEnd()
            } finally {
                $sr.Dispose()
            }
        } finally {
            $resp.Close()
        }
        return (ConvertFrom-Json -InputObject $txt -ErrorAction Stop)
    } catch {
        return $null
    }
}

function Request-GracefulShutdown {
    param([string]$UrlBase)
    try {
        $req = [System.Net.HttpWebRequest]::Create("${UrlBase}api/shutdown")
        $req.Method = 'POST'
        $req.Proxy = $null
        $req.ContentLength = 0
        $req.Timeout = 1000
        $req.ReadWriteTimeout = 1000
        $resp = $req.GetResponse()
        $resp.Close()
        return $true
    } catch {
        return $false
    }
}

function Start-ListenerOnPort {
    param([int]$TargetPort)
    $l = New-Object System.Net.HttpListener
    $l.Prefixes.Add("http://localhost:$TargetPort/")
    try {
        $l.Start()
        return $l
    } catch {
        try { $l.Close() } catch {}
        return $null
    }
}

$localStartVer = Get-LocalAppVersion
$listener = Start-ListenerOnPort -TargetPort $Port

if ($null -eq $listener) {
    $ping = Get-ExistingPingInfo -UrlBase $baseUrl
    $sameRoot = $false
    $sameVer = $false
    if ($null -ne $ping -and $ping.ok) {
        if ($ping.rootDir) {
            $remoteRoot = [string]$ping.rootDir
            $sameRoot = [string]::Equals($remoteRoot.TrimEnd('\','/'), $rootDirFull, [System.StringComparison]::OrdinalIgnoreCase)
        }
        if ($null -ne $ping.version -and $null -ne $localStartVer) {
            $sameVer = ([string]$ping.version).Trim() -eq $localStartVer
        }
    }

    if ($sameRoot -and $sameVer) {
        Write-Host "[INFO] Pinyin Studio ($localStartVer) e gia in esecuzione su $baseUrl" -ForegroundColor Yellow
        if (-not $NoOpen) {
            Start-Process $baseUrl
        }
        exit 0
    }

    if ($null -ne $ping -and $ping.ok) {
        Write-Host "[INFO] Trovata un'altra istanza su $baseUrl. Tentativo di chiusura ordinata..." -ForegroundColor Yellow
        $null = Request-GracefulShutdown -UrlBase $baseUrl
        for ($attempt = 0; $attempt -lt 6; $attempt++) {
            Start-Sleep -Milliseconds 250
            $listener = Start-ListenerOnPort -TargetPort $Port
            if ($null -ne $listener) { break }
        }
    }

    if ($null -eq $listener) {
        $origPort = $Port
        for ($p = $origPort + 1; $p -le $origPort + 20; $p++) {
            $candidateListener = Start-ListenerOnPort -TargetPort $p
            if ($null -ne $candidateListener) {
                $Port = $p
                $baseUrl = "http://localhost:$Port/"
                $listener = $candidateListener
                Write-Host "[INFO] Porta $origPort occupata: avvio questa versione ($localStartVer) su $baseUrl" -ForegroundColor Yellow
                break
            }
        }
    }

    if ($null -eq $listener) {
        Write-Host "[ERRORE] Impossibile avviare il server su nessuna porta da $Port a $($Port + 20)." -ForegroundColor Red
        exit 1
    }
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
    while ($listener.IsListening -and -not $shouldStop) {
        $context = $listener.GetContext()
        $request = $context.Request
        $response = $context.Response

        try {
            $method = $request.HttpMethod.ToUpperInvariant()
            $rawPath = $request.Url.AbsolutePath

            if ($rawPath -eq '/api/ping') {
                $curVer = Get-LocalAppVersion
                $curVerJson = if ($curVer) { '"' + (Escape-JsonString $curVer) + '"' } else { 'null' }
                $rootEsc = Escape-JsonString $rootDirFull
                Send-Json -Response $response -StatusCode 200 -JsonText ('{"ok":true,"portable":true,"canSelfUpdate":true,"version":' + $curVerJson + ',"rootDir":"' + $rootEsc + '"}')
                continue
            }

            if ($rawPath -eq '/api/shutdown') {
                if ($method -ne 'POST') {
                    Send-Json -Response $response -StatusCode 405 -JsonText '{"ok":false,"error":"Metodo non consentito"}'
                    continue
                }
                if (-not (Test-AllowedOrigin -Request $request)) {
                    Send-Json -Response $response -StatusCode 403 -JsonText '{"ok":false,"error":"Origin non consentita"}'
                    continue
                }
                Send-Json -Response $response -StatusCode 200 -JsonText '{"ok":true,"stopping":true}'
                $shouldStop = $true
                continue
            }

            if ($rawPath -eq '/api/update/check') {
                if ($method -ne 'GET' -and $method -ne 'HEAD') {
                    Send-Json -Response $response -StatusCode 405 -JsonText '{"ok":false,"error":"Metodo non consentito"}'
                    continue
                }
                $curVer = Get-LocalAppVersion
                $curVerJson = if ($curVer) { '"' + (Escape-JsonString $curVer) + '"' } else { 'null' }
                try {
                    $info = Get-LatestReleaseInfo
                    $hasAssetJson = if ($info.assetUrl) { 'true' } else { 'false' }
                    $payload = '{"ok":true,"currentVersion":' + $curVerJson +
                        ',"latestVersion":"' + (Escape-JsonString $info.tag) +
                        '","hasAsset":' + $hasAssetJson +
                        ',"releaseUrl":"' + (Escape-JsonString $info.htmlUrl) +
                        '","releaseName":"' + (Escape-JsonString $info.name) +
                        '","publishedAt":"' + (Escape-JsonString $info.publishedAt) + '"}'
                    Send-Json -Response $response -StatusCode 200 -JsonText $payload
                } catch {
                    $errMsg = Escape-JsonString $_.Exception.Message
                    $payload = '{"ok":false,"offline":true,"currentVersion":' + $curVerJson + ',"error":"' + $errMsg + '"}'
                    Send-Json -Response $response -StatusCode 200 -JsonText $payload
                }
                continue
            }

            if ($rawPath -eq '/api/update/apply') {
                if ($method -ne 'POST') {
                    Send-Json -Response $response -StatusCode 405 -JsonText '{"ok":false,"error":"Metodo non consentito"}'
                    continue
                }
                if (-not (Test-AllowedOrigin -Request $request)) {
                    Send-Json -Response $response -StatusCode 403 -JsonText '{"ok":false,"error":"Origin non consentita"}'
                    continue
                }
                try {
                    $info = Get-LatestReleaseInfo
                    if (-not $info.assetUrl -or -not $info.assetUrl.StartsWith($allowedDownloadPrefix)) {
                        Send-Json -Response $response -StatusCode 404 -JsonText '{"ok":false,"error":"Asset portatile non trovato nella release"}'
                        continue
                    }

                    Remove-DirSafe $updateTmpDir
                    $null = New-Item -ItemType Directory -Path $updateTmpDir -Force
                    $zipPath = Join-Path $updateTmpDir 'release.zip'
                    $extractDir = Join-Path $updateTmpDir 'extracted'

                    Download-FileStreaming -Url $info.assetUrl -DestPath $zipPath -TimeoutMs 120000

                    Add-Type -AssemblyName System.IO.Compression.FileSystem
                    [System.IO.Compression.ZipFile]::ExtractToDirectory($zipPath, $extractDir)

                    $subRoot = Join-Path $extractDir 'PinyinStudio-Portable'
                    $payloadRoot = if (Test-Path -LiteralPath (Join-Path $subRoot 'dist\index.html')) { $subRoot } else { $extractDir }
                    $newDistSrc = Join-Path $payloadRoot 'dist'
                    if (-not (Test-Path -LiteralPath (Join-Path $newDistSrc 'index.html'))) {
                        Remove-DirSafe $updateTmpDir
                        Send-Json -Response $response -StatusCode 500 -JsonText '{"ok":false,"error":"Pacchetto estratto non valido (dist/index.html mancante)"}'
                        continue
                    }

                    # Safety backup of progressi.json (never overwrite progressi.json)
                    if (Test-Path -LiteralPath $statePath) {
                        Copy-Item -LiteralPath $statePath -Destination $stateBakPath -Force
                    }

                    # Atomic swap of dist/
                    Remove-DirSafe $distNewDir
                    Remove-DirSafe $distOldDir
                    Move-Item -LiteralPath $newDistSrc -Destination $distNewDir -Force
                    if (Test-Path -LiteralPath $distDir) {
                        Move-Item -LiteralPath $distDir -Destination $distOldDir -Force
                    }
                    try {
                        Move-Item -LiteralPath $distNewDir -Destination $distDir -Force
                    } catch {
                        if (Test-Path -LiteralPath $distOldDir) {
                            Move-Item -LiteralPath $distOldDir -Destination $distDir -Force
                        }
                        Remove-DirSafe $distNewDir
                        Remove-DirSafe $updateTmpDir
                        $errMsg = Escape-JsonString $_.Exception.Message
                        Send-Json -Response $response -StatusCode 500 -JsonText ('{"ok":false,"error":"Errore sostituzione dist: ' + $errMsg + '"}')
                        continue
                    }
                    Remove-DirSafe $distOldDir

                    # Best-effort update of launcher scripts & helper files
                    $helperFiles = @('LEGGIMI.txt', 'Avvia.bat', 'Avvia.command', 'bin\server-win.ps1', 'bin\server-unix.py')
                    foreach ($relFile in $helperFiles) {
                        $srcFile = Join-Path $payloadRoot $relFile
                        $dstFile = Join-Path $rootDir $relFile
                        if (Test-Path -LiteralPath $srcFile -PathType Leaf) {
                            try {
                                $dstParent = Split-Path -Parent $dstFile
                                if (-not (Test-Path -LiteralPath $dstParent)) {
                                    $null = New-Item -ItemType Directory -Path $dstParent -Force
                                }
                                Copy-Item -LiteralPath $srcFile -Destination $dstFile -Force
                            } catch {}
                        }
                    }

                    Remove-DirSafe $updateTmpDir
                    $verEsc = Escape-JsonString $info.tag
                    Send-Json -Response $response -StatusCode 200 -JsonText ('{"ok":true,"version":"' + $verEsc + '"}')
                } catch {
                    Remove-DirSafe $updateTmpDir
                    $errMsg = Escape-JsonString $_.Exception.Message
                    Send-Json -Response $response -StatusCode 500 -JsonText ('{"ok":false,"error":"' + $errMsg + '"}')
                }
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
            $response.Headers['Cache-Control'] = if ($candidate.EndsWith('version.json', [System.StringComparison]::OrdinalIgnoreCase)) { 'no-store' } elseif ($ext -eq '.js' -or $ext -eq '.css') { 'public, max-age=3600' } else { 'no-cache' }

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
