Write-Host "=== Top Procese (CPU + RAM) ==="
Write-Host ""

$topCpu = Get-Process -ErrorAction SilentlyContinue |
    Sort-Object CPU -Descending |
    Select-Object -First 8 Name, @{N='CPU_s';E={[math]::Round($_.CPU,1)}}, @{N='RAM_MB';E={[math]::Round($_.WorkingSet64/1MB,0)}}

$topRam = Get-Process -ErrorAction SilentlyContinue |
    Sort-Object WorkingSet64 -Descending |
    Select-Object -First 8 Name, @{N='RAM_MB';E={[math]::Round($_.WorkingSet64/1MB,0)}}, @{N='CPU_s';E={[math]::Round($_.CPU,1)}}

Write-Host "--- Top CPU ---"
$topCpu | Format-Table -AutoSize | Out-String | Write-Host

Write-Host "--- Top RAM ---"
$topRam | Format-Table -AutoSize | Out-String | Write-Host

$totalRam = [math]::Round((Get-CimInstance Win32_OperatingSystem).TotalVisibleMemorySize / 1MB, 1)
$freeRam = [math]::Round((Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory / 1MB, 1)
Write-Host "RAM total: ${totalRam} GB | Liber: ${freeRam} GB"
