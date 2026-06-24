Write-Host "=== Optimizare Vizuale Windows ==="
Write-Host "Seteaza efecte vizuale pentru performanta..."

$path = "HKCU:\Software\Microsoft\Windows\CurrentVersion\Explorer\VisualEffects"
if (-not (Test-Path $path)) {
    New-Item -Path $path -Force | Out-Null
}
Set-ItemProperty -Path $path -Name "VisualFXSetting" -Value 2 -Type DWord

$userPref = "HKCU:\Control Panel\Desktop"
Set-ItemProperty -Path $userPref -Name "UserPreferencesMask" -Value ([byte[]](0x90,0x12,0x03,0x80,0x10,0x00,0x00,0x00)) -Type Binary -ErrorAction SilentlyContinue
Set-ItemProperty -Path $userPref -Name "DragFullWindows" -Value "0" -ErrorAction SilentlyContinue
Set-ItemProperty -Path $userPref -Name "MenuShowDelay" -Value "0" -ErrorAction SilentlyContinue

Write-Host "Efecte vizuale setate pe Performanta."
Write-Host "Delogare/restart recomandat pentru toate schimbarile."
