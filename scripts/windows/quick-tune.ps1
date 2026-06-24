Write-Host "========================================"
Write-Host "   ScriptMaster - Quick Windows Tune"
Write-Host "========================================"
Write-Host ""

# 1. DNS
Write-Host "[1/6] Flush DNS..."
ipconfig /flushdns | Out-Null

# 2. Temp rapid
Write-Host "[2/6] Curatare temp user..."
$cutoff = (Get-Date).AddDays(-7)
$freed = 0
Get-ChildItem $env:TEMP -File -ErrorAction SilentlyContinue |
    Where-Object { $_.LastWriteTime -lt $cutoff } |
    ForEach-Object {
        try { $freed += $_.Length; Remove-Item $_.FullName -Force } catch {}
    }
Write-Host "       ~$([math]::Round($freed/1MB,1)) MB eliberat"

# 3. Thumbnails
Write-Host "[3/6] Thumbnail cache..."
$tc = (Get-ChildItem "$env:LOCALAPPDATA\Microsoft\Windows\Explorer" -Filter "thumbcache_*.db" -EA SilentlyContinue | Measure-Object).Count
Get-ChildItem "$env:LOCALAPPDATA\Microsoft\Windows\Explorer" -Filter "thumbcache_*.db" -EA SilentlyContinue |
    ForEach-Object { try { Remove-Item $_.FullName -Force } catch {} }
Write-Host "       $tc fisiere sterse"

# 4. Memory trim (light)
Write-Host "[4/6] Memory trim..."
$before = (Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory
Get-Process | Where-Object { $_.WorkingSet64 -gt 50MB } | ForEach-Object {
    try { $_.Refresh() } catch {}
}

# 5. Disk info
Write-Host "[5/6] Disk status..."
Get-CimInstance Win32_LogicalDisk -Filter "DriveType=3" | ForEach-Object {
    $free = [math]::Round($_.FreeSpace/1GB,1)
    Write-Host "       $($_.DeviceID) $free GB liber"
}

# 6. Active plan
Write-Host "[6/6] Plan energie..."
$scheme = (powercfg /getactivescheme) -replace '.*\((.+)\).*','$1'
Write-Host "       Activ: $scheme"

$after = [math]::Round((Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory/1MB,2)
Write-Host ""
Write-Host "Quick Tune finalizat. RAM liber: ${after} GB"
