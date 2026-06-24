Write-Host "=== Golire Cos de Reciclare ==="
$shell = New-Object -ComObject Shell.Application
$bin = $shell.NameSpace(0xA)
$count = ($bin.Items() | Measure-Object).Count
$bin.InvokeVerb("empty")
Start-Sleep -Seconds 2
Write-Host "Cos de reciclare golit. (~$count iteme)"
