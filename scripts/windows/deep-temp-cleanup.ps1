$cutoff = (Get-Date).AddDays(-3)
$totalFreed = 0
$totalFiles = 0

function Clear-OldFiles($folder, $label) {
    if (-not (Test-Path $folder)) { return }
    $files = Get-ChildItem -Path $folder -Recurse -File -ErrorAction SilentlyContinue |
        Where-Object { $_.LastWriteTime -lt $cutoff }
    foreach ($f in $files) {
        try {
            $size = $f.Length
            Remove-Item $f.FullName -Force -ErrorAction Stop
            $script:totalFreed += $size
            $script:totalFiles++
        } catch {}
    }
    Write-Host "$label : scanat"
}

Write-Host "=== Curatare Temp Profunda ==="
$paths = @(
    @{ Path = $env:TEMP; Label = "User Temp" },
    @{ Path = "$env:WINDIR\Temp"; Label = "Windows Temp" },
    @{ Path = "$env:LOCALAPPDATA\Microsoft\Windows\INetCache"; Label = "INet Cache" },
    @{ Path = "$env:LOCALAPPDATA\Microsoft\Windows\Explorer"; Label = "Thumbnail Cache" }
)

foreach ($p in $paths) {
    Clear-OldFiles -folder $p.Path -label $p.Label
}

$freedMB = [math]::Round($totalFreed / 1MB, 2)
Write-Host ""
Write-Host "Fisiere sterse: $totalFiles"
Write-Host "Spatiu eliberat (estimativ): $freedMB MB"
