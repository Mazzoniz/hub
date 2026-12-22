# Regras do hub (complemento do CLAUDE.md geral)
- Cada projeto: uma pasta com `PROJETO.md`. Skills em `skills/` (índice em `skills/INDICE.md`), scripts em `ferramentas/`.
- Skill nova: linha no `INDICE.md` e no `README.md`, depois `ferramentas/instalar-skills.ps1` (`empacotar-skills.ps1` para o claude.ai).
- O `.gitignore` bloqueia tudo por padrão: libere o código novo com `!/<Projeto>/...`. Ficam fora: APK/OBB, jogos de terceiros, planilhas, `.csv`, "com meus dados", backups, senhas e tokens.
- Rode `git status` antes do commit. Se o push pedir login, o usuário autoriza na janela; nunca digite senha.
- Remotos: `origin` = hub (privado). `controle-publico` = só o Controle de Gastos sem dados (ver a skill).
