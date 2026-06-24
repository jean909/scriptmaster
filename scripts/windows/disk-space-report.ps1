Write-Host "=== Raport Spatiu Disk ==="
Write-Host ""

Get-CimInstance Win32_LogicalDisk -Filter "DriveType=3" | ForEach-Object {
    $free = [math]::Round($_.FreeSpace / 1GB, 1)
    $total = [math]::Round($_.Size / 1GB, 1)
    $used = [math]::Round(($_.Size - $_.FreeSpace) / 1GB, 1)
    $pct = [math]::Round((1 - $_.FreeSpace / $_.Size) * 100, 0)
    Write-Host "$($_.DeviceID) [$($_.VolumeName)] - $used/$total GB folosit (${pct}%) | $free GB liber"
}

Write-Host ""
Write-Host "--- Top foldere mari pe C:\ (user) ---"
$scanRoots = @(
    "$env:USERPROFILE\Downloads",
    "$env:USERPROFILE\Desktop",
    "$env:USERPROFILE\Documents",
    "$env:LOCALAPPDATA"
)

foreach ($root in $scanRoots) {
    if (-not (Test-Path $root)) { continue }
    $size = (Get-ChildItem $root -Recurse -File -ErrorAction SilentlyContinue |
        Measure-Object -Property Length -Sum).Sum
    $sizeGB = [math]::Round($size / 1GB, 2)
  $label = Split-Path $root -Leaf
    Write-Host "  $label : $sizeGB GB"
}
