Write-Host "=== Audit Programe Startup ==="
Write-Host ""

$startup = Get-CimInstance Win32_StartupCommand -ErrorAction SilentlyContinue |
    Select-Object Name, Command, Location |
    Sort-Object Name

if ($startup) {
    $startup | Format-Table -Wrap -AutoSize | Out-String | Write-Host
    Write-Host "Total: $(($startup | Measure-Object).Count) intrari startup"
} else {
    Write-Host "Nu s-au gasit intrari via WMI. Verificare Task Scheduler..."
    $tasks = Get-ScheduledTask -ErrorAction SilentlyContinue |
        Where-Object { $_.State -ne 'Disabled' -and $_.Triggers.Boot -or $_.Triggers.Logon } |
        Select-Object -First 15 TaskName, State
    $tasks | Format-Table -AutoSize | Out-String | Write-Host
}

Write-Host ""
Write-Host "Tip: Dezactiveaza programe inutile din Task Manager > Startup"
