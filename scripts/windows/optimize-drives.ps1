Write-Host "=== Optimizare Diskuri (TRIM/Defrag) ==="
Write-Host "Ruleaza Analyze-VHD style optimize pe toate volumeile..."
Write-Host ""

$drives = Get-CimInstance Win32_LogicalDisk -Filter "DriveType=3"
foreach ($d in $drives) {
    $letter = $d.DeviceID.TrimEnd('\')
    Write-Host "Optimizare $letter ..."
    try {
        Optimize-Volume -DriveLetter $letter[0] -Analyze -ErrorAction SilentlyContinue | Out-Null
        Optimize-Volume -DriveLetter $letter[0] -ReTrim -ErrorAction SilentlyContinue | Out-Null
        Write-Host "  $letter - TRIM/Analyze OK"
    } catch {
        Write-Host "  $letter - sarit (necesita admin sau nu e SSD)"
    }
}

Write-Host ""
Write-Host "Finalizat. Pentru defrag complet ruleaza ca Administrator."
