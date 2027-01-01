# Logs CPU, RAM, the GTX 1650 (nvidia-smi) and the integrated GPU's 3D load every $Every seconds to review/sysmon.csv.
#   powershell -File tools/sysmon.ps1 -Minutes 120 -Every 30
param([int]$Minutes = 120, [int]$Every = 30)
$out = Join-Path $PSScriptRoot '..\review\sysmon.csv'
if (-not (Test-Path $out)) { 'time,cpu_pct,ram_used_gb,ram_total_gb,gtx_util_pct,gtx_mem_mb,gtx_temp_c,gtx_power_w,igpu_3d_pct,chrome_procs' | Out-File $out -Encoding utf8 }
$end = (Get-Date).AddMinutes($Minutes)
while ((Get-Date) -lt $end) {
  $cpu = [math]::Round((Get-Counter '\Processor(_Total)\% Processor Time' -SampleInterval 2 -MaxSamples 1).CounterSamples[0].CookedValue, 0)
  $os = Get-CimInstance Win32_OperatingSystem
  $used = [math]::Round(($os.TotalVisibleMemorySize - $os.FreePhysicalMemory) / 1MB, 1); $tot = [math]::Round($os.TotalVisibleMemorySize / 1MB, 1)
  $n = (& nvidia-smi --query-gpu=utilization.gpu,memory.used,temperature.gpu,power.draw --format=csv,noheader,nounits) -replace ' ', ''
  $ig = 0
  try { $ig = [math]::Round(((Get-Counter '\GPU Engine(*engtype_3D)\Utilization Percentage' -ErrorAction Stop).CounterSamples | Measure-Object CookedValue -Sum).Sum, 0) } catch {}
  $ch = @(Get-Process chrome -ErrorAction SilentlyContinue).Count
  "$(Get-Date -Format 'HH:mm:ss'),$cpu,$used,$tot,$n,$ig,$ch" | Out-File $out -Append -Encoding utf8
  Start-Sleep -Seconds ([math]::Max(1, $Every - 4))
}
