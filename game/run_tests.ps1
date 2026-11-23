# Runs the engine tests headless. Fails on assertion failures and on any
# GDScript runtime error (which would otherwise abort a test silently).
# Usage: powershell -File game/run_tests.ps1 [-Godot <path to *_console.exe>]
param(
    [string]$Godot = "C:/Users/Sakuya/Downloads/Godot_v4.7.2-stable_win64.exe/Godot_v4.7.2-stable_win64_console.exe"
)
$proj = $PSScriptRoot
$out = & $Godot --headless --path $proj --script res://tests/run_tests.gd 2>&1 | ForEach-Object { "$_" }
$code = $LASTEXITCODE
$errors = @($out | Where-Object { $_ -match "SCRIPT ERROR|Parse Error" })
$out | Where-Object { $_ -match "^(FAIL|SCRIPT ERROR|\s+at: |\d+ tests)" } | ForEach-Object { Write-Output $_ }
if ($errors.Count -gt 0) {
    Write-Output "$($errors.Count) script error(s): see the RUN line before each error."
    exit 1
}
exit $code
