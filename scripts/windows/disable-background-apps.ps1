Write-Host "=== Limitare App-uri Background ==="
$path = "HKCU:\Software\Microsoft\Windows\CurrentVersion\BackgroundAccessApplications"
if (Test-Path $path) {
    Get-ChildItem $path -ErrorAction SilentlyContinue | ForEach-Object {
        Set-ItemProperty -Path $_.PSPath -Name "Disabled" -Value 1 -Type DWord -ErrorAction SilentlyContinue
    }
    Write-Host "App-uri background dezactivate in registry."
} else {
    Write-Host "Cheie registry negasita - Windows 10/11 Home poate diferi."
}
Write-Host "Verifica si: Settings > Privacy > Background apps"
