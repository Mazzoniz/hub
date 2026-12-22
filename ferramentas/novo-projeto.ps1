# Cria um projeto novo no hub: .\ferramentas\novo-projeto.ps1 "Nome do Projeto"
param([Parameter(Mandatory=$true)][string]$Nome)
$hub = Split-Path -Parent $PSScriptRoot
$pasta = Join-Path $hub $Nome
if (Test-Path (Join-Path $pasta "PROJETO.md")) { Write-Host "O projeto '$Nome' já existe."; exit 0 }
New-Item -ItemType Directory -Force $pasta | Out-Null
@"
# $Nome

## O que é


## Arquivos
- 

## Skill
nenhuma ainda

## Estado atual


## Próximos passos
- 

## De onde veio

"@ | Out-File -Encoding utf8 (Join-Path $pasta "PROJETO.md")
Write-Host "Criado: $pasta\PROJETO.md"
Write-Host "Lembre de pôr a linha do projeto na tabela do README.md e, se for subir código, liberar a pasta no .gitignore."
