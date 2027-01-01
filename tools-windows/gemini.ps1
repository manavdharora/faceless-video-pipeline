# Ask Gemini (via the Antigravity CLI `agy`, signed in with the user's Google account) a one-shot question.
# Usage: powershell -NoProfile -ExecutionPolicy Bypass -File tools\gemini.ps1 -Prompt "..." [-File context.txt] [-Model gemini-3.8-flash-high]
# Models (agy models): gemini-3.8-flash-high | -medium | -low. No Pro model on this plan; no native YouTube/video.
# Runs in a neutral temp folder so Antigravity doesn't load this workspace. Print mode denies shell commands,
# so long context goes in as a file Gemini reads with its file viewer (Windows caps command lines at ~32k chars).
param(
  [Parameter(Mandatory = $true)][string]$Prompt,
  [string]$Model = 'gemini-3.8-flash-high',
  [string]$File,
  [int]$TimeoutSec = 300
)
$agy = Join-Path $env:LOCALAPPDATA 'agy\bin\agy.exe'
$work = Join-Path $env:TEMP 'gemini-cli-work'
New-Item -ItemType Directory -Force $work | Out-Null
Get-ChildItem $work -File | Remove-Item -Force
if ($File) {
  Copy-Item $File (Join-Path $work 'context.txt')
  $Prompt = "Read the whole of context.txt in the current folder using only your file-viewing tool (do NOT run any shell commands or searches; read it in chunks if needed). Then: $Prompt"
}
Push-Location $work
try {
  $raw = & $agy "-p=$Prompt" --model $Model --print-timeout "$($TimeoutSec)s" --output-format json 2>$null | Out-String
} finally { Pop-Location }
$r = $raw | ConvertFrom-Json
if ($r.status -ne 'SUCCESS' -or -not $r.response) {
  Write-Error "Gemini returned no answer (status=$($r.status); denied=$($r.denied_actions | ConvertTo-Json -Compress))"
  exit 1
}
[Console]::OutputEncoding = [Text.Encoding]::UTF8
$r.response
