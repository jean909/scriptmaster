Write-Host "=== Curatare Thumbnail Cache ==="
$thumbPath = "$env:LOCALAPPDATA\Microsoft\Windows\Explorer"
$count = 0

if (Test-Path $thumbPath) {
    Get-ChildItem $thumbPath -Filter "thumbcache_*.db" -ErrorAction SilentlyContinue | ForEach-Object {
        try {
            Remove-Item $_.FullName -Force -ErrorAction Stop
            $count++
        } catch {}
    }
}

Write-Host "Thumbnails sterse: $count fisiere"
Write-Host "Windows le va regenera la nevoie."
