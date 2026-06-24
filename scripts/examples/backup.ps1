$timestamp = Get-Date -Format "yyyy-MM-dd_HH-mm-ss"
$backupDir = Join-Path $env:USERPROFILE "Documents\ScriptMaster-Backups\$timestamp"

New-Item -ItemType Directory -Path $backupDir -Force | Out-Null

$demoFile = Join-Path $backupDir "backup-info.txt"
@"
Backup creat: $(Get-Date)
Utilizator: $env:USERNAME
Computer: $env:COMPUTERNAME
"@ | Set-Content -Path $demoFile

Write-Host "Backup creat cu succes in: $backupDir"
Write-Host "Fisier demo: $demoFile"
