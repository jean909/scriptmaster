Write-Host "=== Curatare Windows Update Cache ==="
Write-Host "Necesita drepturi Administrator pentru rezultat complet."
Write-Host ""

$stopResult = $false
foreach ($svc in @("wuauserv", "bits", "cryptsvc")) {
    try {
        Stop-Service $svc -Force -ErrorAction SilentlyContinue
        $stopResult = $true
    } catch {}
}

$cachePath = "$env:WINDIR\SoftwareDistribution\Download"
$count = 0
$freed = 0

if (Test-Path $cachePath) {
    Get-ChildItem $cachePath -Recurse -File -ErrorAction SilentlyContinue | ForEach-Object {
        try {
            $freed += $_.Length
            Remove-Item $_.FullName -Force -ErrorAction Stop
            $count++
        } catch {}
    }
}

foreach ($svc in @("cryptsvc", "bits", "wuauserv")) {
    try { Start-Service $svc -ErrorAction SilentlyContinue } catch {}
}

$freedMB = [math]::Round($freed / 1MB, 1)
Write-Host "Fisiere sterse: $count"
Write-Host "Spatiu eliberat: $freedMB MB"
if (-not $stopResult) {
    Write-Host "Ruleaza ca Administrator pentru curatare completa."
}
