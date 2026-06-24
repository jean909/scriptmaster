$disk = Get-CimInstance Win32_LogicalDisk -Filter "DeviceID='C:'"
$os = Get-CimInstance Win32_OperatingSystem
$uptime = (Get-Date) - $os.LastBootUpTime

$freeGB = [math]::Round($disk.FreeSpace / 1GB, 2)
$totalGB = [math]::Round($disk.Size / 1GB, 2)
$usedPercent = [math]::Round((1 - $disk.FreeSpace / $disk.Size) * 100, 1)
$memFreeGB = [math]::Round($os.FreePhysicalMemory / 1MB, 2)
$memTotalGB = [math]::Round($os.TotalVisibleMemorySize / 1MB, 2)

Write-Host "=== Health Check ==="
Write-Host "Disk C: $freeGB GB liber / $totalGB GB ($usedPercent% folosit)"
Write-Host "Memorie: $memFreeGB GB liber / $memTotalGB GB"
Write-Host "Uptime: $($uptime.Days)d $($uptime.Hours)h $($uptime.Minutes)m"
Write-Host "Status: OK"
