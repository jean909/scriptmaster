Write-Host "=== Plan Energie: High Performance ==="
$guid = "8c5e7fda-e8bf-4a96-9a85-a6e23a8c635c"
$plan = powercfg /list | Select-String "High performance|Performanta ridicata"
if ($plan) {
    $activeGuid = ($plan -split "\s+")[3]
    powercfg /setactive $activeGuid
    Write-Host "Plan activ: High Performance"
} else {
    powercfg /duplicatescheme $guid 2>$null
    powercfg /setactive $guid
    Write-Host "Plan High Performance activat/duplicat."
}
powercfg /getactivescheme
