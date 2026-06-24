$tempPath = $env:TEMP
$cutoff = (Get-Date).AddDays(-7)
$removed = 0

Get-ChildItem -Path $tempPath -File -ErrorAction SilentlyContinue |
    Where-Object { $_.LastWriteTime -lt $cutoff } |
    ForEach-Object {
        try {
            Remove-Item $_.FullName -Force -ErrorAction Stop
            $removed++
        } catch {
            # skip locked files
        }
    }

Write-Host "Curatare finalizata. Fisiere sterse: $removed"
Write-Host "Folder scanat: $tempPath"
