Write-Host "=== Dezactivare Hibernare (elibereaza spatiu) ==="
Write-Host "Elibereaza ~cate GB are fisierul hiberfil.sys"
Write-Host ""

$out = powercfg /hibernate off 2>&1
Write-Host $out
Write-Host ""
Write-Host "Hibernare dezactivata. Pentru reactivare: powercfg /hibernate on"
