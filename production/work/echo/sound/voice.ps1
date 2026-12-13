param([string]$Sheet='auditions.json',[Parameter(ValueFromRemainingArguments=$true)][string[]]$Takes)
$ErrorActionPreference='Stop'
$nodeDir=Split-Path -Parent (Get-Command node).Source
$depDir=Split-Path -Parent (Split-Path -Parent $nodeDir)
$python=Join-Path -Path $depDir -ChildPath 'python\python.exe'
if (-not (Test-Path -LiteralPath $python)) { $python=(Get-Command python).Source }
& $python -B -I (Join-Path -Path $PSScriptRoot -ChildPath 'speak.py') $Sheet @Takes
if($LASTEXITCODE -ne 0){throw "Voice synthesis failed"}
