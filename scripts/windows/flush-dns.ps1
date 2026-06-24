Write-Host "=== Flush DNS Cache ==="
ipconfig /flushdns | Out-String | Write-Host
Clear-DnsClientCache -ErrorAction SilentlyContinue
Write-Host "DNS cache golit cu succes."
