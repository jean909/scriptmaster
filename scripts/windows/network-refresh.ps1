Write-Host "=== Refresh Retea ==="

Write-Host "[1/4] Flush DNS..."
ipconfig /flushdns | Out-Null

Write-Host "[2/4] Release IP..."
ipconfig /release 2>$null | Out-Null

Write-Host "[3/4] Renew IP..."
ipconfig /renew 2>$null | Out-Null

Write-Host "[4/4] Reset Winsock (verificare)..."
$winsock = netsh winsock show catalog 2>$null
if ($LASTEXITCODE -eq 0) {
    Write-Host "Winsock catalog OK"
}

Write-Host ""
ipconfig | Select-String "IPv4|Ethernet|Wi-Fi" | ForEach-Object { Write-Host $_.Line }
Write-Host ""
Write-Host "Retea reimprospatata."
