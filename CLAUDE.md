# Regras do hub (complemento do CLAUDE.md geral)
- Cada projeto: uma pasta com `PROJETO.md`. Skills em `skills/` (índice em `skills/INDICE.md`), scripts em `ferramentas/`.
- Skill é ferramenta, não só texto: o que foi feito uma vez vira comando em `skills/<nome>/ferramentas/`, com o que muda em opções ou receita. O `SKILL.md` começa com "Comando pronto". Antes de criar do zero, rode o comando que já existe; ao terminar um trabalho, guarde nele o que serve de novo.
- Skill nova: linha no `INDICE.md` e no `README.md`, depois `python ferramentas/montar.py` e commit de `plugin/` junto. É dela que o Claude instala; nunca edite `plugin/` à mão. Modelo que a skill usa e mora fora de `skills/` entra na lista `MODELOS` do `montar.py`.
- Mudou qualquer coisa em `skills/` ou num modelo? Rode `montar.py` antes do commit (`montar.py confere` diz se está atrasado).
- O `.gitignore` bloqueia tudo por padrão: libere o código novo com `!/<Projeto>/...`. Ficam fora: APK/OBB, jogos de terceiros, planilhas, `.csv`, "com meus dados", backups, senhas e tokens.
- Rode `git status` antes do commit. Se o push pedir login, o usuário autoriza na janela; nunca digite senha.
- Remotos: `origin` = hub (privado). `controle-publico` = só o Controle de Gastos sem dados (ver a skill).
