# Hub de projetos

Central de todos os meus projetos. Cada projeto tem a sua pasta e um `PROJETO.md` explicando o que é. As regras para o Claude estão em [CLAUDE.md](CLAUDE.md).

## Projetos

| Projeto | Pasta | Skill | No Git |
|---|---|---|---|
| Controle de Gastos | [Softwares](Softwares/PROJETO.md) | `controle-de-gastos` | código (sem dados) |
| One Block Supremo (Minecraft) | [One Block Supremo](One%20Block%20Supremo/PROJETO.md) | `one-block-supremo` | código |
| Cronograma de Atividades | [Cronograma de Atividades](Cronograma%20de%20Atividades/PROJETO.md) | — | contexto |
| ClipVerse Media | [ClipVerse Media](ClipVerse%20Media/PROJETO.md) | `clipverse-media` | contexto |
| Faculdade (Mecatrônica) | [Faculdade Mecatronica](Faculdade%20Mecatronica/PROJETO.md) | `trabalhos-mecatronica` | contexto |
| Minecraft ATM10 | [ATM10](ATM10/PROJETO.md) | `atm10-minecraft` | contexto |
| Reforma do Quarto | [Reforma do Quarto](Reforma%20do%20Quarto/PROJETO.md) | — | contexto |
| Ganhar din din (prospecção) | [Ganhar din din](Ganhar%20din%20din/PROJETO.md) | — | textos de oferta |
| Curio Quest | [Curio Quest](Curio%20Quest/PROJETO.md) | — | contexto |
| Teen Titans Go | [Teen Titans Go](Teen%20Titans%20Go/PROJETO.md) | — | contexto |
| Chrome Wars Arena | [Chrome Wars Arena](Chrome%20Wars%20Arena/PROJETO.md) | — | contexto |

## Skills
Todas ficam em [`skills/`](skills). Para instalar no Claude Code deste PC:
```powershell
.\ferramentas\instalar-skills.ps1
```
Para gerar os arquivos `.skill` e subir no claude.ai:
```powershell
.\ferramentas\empacotar-skills.ps1
```

## Ferramentas
| Arquivo | Para quê |
|---|---|
| `ferramentas/novo-projeto.ps1` | Cria a pasta de um projeto novo com o `PROJETO.md` |
| `ferramentas/instalar-skills.ps1` | Copia as skills do hub para o Claude Code |
| `ferramentas/empacotar-skills.ps1` | Gera um `.skill` de cada skill (em `ferramentas/pacotes`, fora do Git) |
| `ferramentas/mensagem-padrao-claude.md` | Texto para colar nas instruções do claude.ai e dos Projetos |
