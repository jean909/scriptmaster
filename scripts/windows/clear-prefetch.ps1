Write-Host "=== Curatare Prefetch ==="
$prefetch = "$env:WINDIR\Prefetch"
$count = 0

if (Test-Path $prefetch) {
    Get-ChildItem $prefetch -Filter "*.pf" -ErrorAction SilentlyContinue | ForEach-Object {
        try {
            Remove-Item $_.FullName -Force -ErrorAction Stop
            $count++
        } catch {}
    }
    Write-Host "Prefetch curatat: $count fisiere"
} else {
    Write-Host "Folder Prefetch inaccesibil (ruleaza ca Admin)"
}
Write-Host "Windows va reconstrui prefetch-ul automat."
