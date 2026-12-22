# Gera um arquivo .skill de cada skill, para subir no claude.ai (Configurações > Skills)
$hub = Split-Path -Parent $PSScriptRoot
$origem = Join-Path $hub "skills"
$saida = Join-Path $PSScriptRoot "pacotes"
New-Item -ItemType Directory -Force $saida | Out-Null
Get-ChildItem $origem -Directory | ForEach-Object {
    $zip = Join-Path $saida "$($_.Name).zip"
    $skill = Join-Path $saida "$($_.Name).skill"
    Remove-Item -Force $zip, $skill -ErrorAction SilentlyContinue
    Compress-Archive -Path $_.FullName -DestinationPath $zip
    Rename-Item $zip $skill
    Write-Host "Pacote: $skill"
}
Write-Host "Pronto. Os arquivos estão em $saida"
