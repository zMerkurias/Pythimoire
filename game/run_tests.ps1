# Runs the engine tests headless. Fails on assertion failures, on any
# GDScript runtime error (which would otherwise abort a test silently), and
# when Godot cannot start or the runner never prints its summary line.
# Usage: powershell -File game/run_tests.ps1 [-Godot <path to *_console.exe>]
param(
    [string]$Godot = "C:/Users/Sakuya/Downloads/Godot_v4.7.2-stable_win64.exe/Godot_v4.7.2-stable_win64_console.exe"
)
if (-not (Test-Path -LiteralPath $Godot -PathType Leaf)) {
    Write-Output "Godot not found: $Godot"
    exit 2
}
$proj = $PSScriptRoot
$out = & $Godot --headless --path $proj --script res://tests/run_tests.gd 2>&1 | ForEach-Object { "$_" }
$code = $LASTEXITCODE
$errors = @($out | Where-Object { $_ -match "SCRIPT ERROR|Parse Error" })
$summary = @($out | Where-Object { $_ -match "^\d+ tests, \d+ failures$" })
$out | Where-Object { $_ -match "^(FAIL|SCRIPT ERROR|\s+at: |\d+ tests)" } | ForEach-Object { Write-Output $_ }
if ($errors.Count -gt 0) {
    Write-Output "$($errors.Count) script error(s): see the RUN line before each error."
    exit 1
}
if ($summary.Count -ne 1) {
    Write-Output "No test summary from Godot (exit $code): the runner did not finish."
    exit 3
}
if ($null -eq $code) { exit 3 }
exit $code
