Write-Host "=== Eliberare Memorie (Working Set Trim) ==="

Add-Type @"
using System;
using System.Runtime.InteropServices;
public class MemoryTrim {
    [DllImport("psapi.dll")]
    public static extern int EmptyWorkingSet(IntPtr hwProc);
}
"@

$before = [math]::Round((Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory / 1MB, 2)
$trimmed = 0

Get-Process -ErrorAction SilentlyContinue | ForEach-Object {
    try {
        $h = $_.Handle
        if ([MemoryTrim]::EmptyWorkingSet($h) -eq 0) { $script:trimmed++ }
    } catch {}
}

Start-Sleep -Seconds 1
$after = [math]::Round((Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory / 1MB, 2)
$gain = [math]::Round($after - $before, 2)

Write-Host "Procese optimizate: $trimmed"
Write-Host "RAM liber inainte: ${before} GB"
Write-Host "RAM liber dupa:    ${after} GB"
Write-Host "Castig: ${gain} GB (working set trim)"
