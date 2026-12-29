# Copia todas as skills do hub para o Claude Code deste PC (~\.claude\skills)
$hub = Split-Path -Parent $PSScriptRoot
$origem = Join-Path $hub "plugin\skills"
$destino = Join-Path $env:USERPROFILE ".claude\skills"
New-Item -ItemType Directory -Force $destino | Out-Null
Get-ChildItem $origem -Directory | ForEach-Object {
    $alvo = Join-Path $destino $_.Name
    if (Test-Path $alvo) { Remove-Item -Recurse -Force $alvo }
    Copy-Item -Recurse $_.FullName $alvo
    Write-Host "Instalada: $($_.Name)"
}
