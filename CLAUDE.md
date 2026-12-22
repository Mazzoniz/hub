# Hub de projetos do Mazoni

Esta pasta (`C:\Outros\Claude Code`) é a central de todos os projetos. Ela é o repositório **privado** `github.com/Mazzoniz/hub`.

## Como o usuário quer que eu trabalhe
- Português do Brasil, frases curtas, sem termos técnicos. Ele não quer ter trabalho: eu faço, ele só aprova o que for decisão dele.
- Cada projeto fica separado na sua pasta, mas tudo fica ligado por este hub.

## Estrutura
```
Claude Code/                 <- hub (repo privado "hub")
├── CLAUDE.md                <- este arquivo (regras para o Claude)
├── README.md                <- índice de todos os projetos
├── skills/                  <- TODAS as skills (fonte oficial)
├── ferramentas/             <- scripts úteis para qualquer projeto
└── <Projeto>/               <- uma pasta por projeto
    └── PROJETO.md           <- contexto do projeto (obrigatório)
```

## Regras
1. **Todo projeto tem uma pasta e um `PROJETO.md`.** Para criar um projeto novo, rode `ferramentas/novo-projeto.ps1 "Nome"` e acrescente a linha dele na tabela do `README.md`.
2. **Antes de mexer num projeto, leia o `PROJETO.md` dele** e a skill dele em `skills/`, se houver.
3. **Toda skill nova vai para `skills/<nome>/SKILL.md`**, mesmo que o projeto não esteja no Git. Depois rode `ferramentas/instalar-skills.ps1` para copiá-las para `~/.claude/skills` e, se o usuário quiser no claude.ai, `ferramentas/empacotar-skills.ps1` para gerar os `.skill`.
4. **Toda ferramenta reaproveitável vai para `ferramentas/`.**
5. **Ao terminar algo importante, atualize o `PROJETO.md`** (o que mudou, estado atual, próximos passos) e faça commit + push no hub.
6. **O que vai para o Git é controlado pelo `.gitignore`** (tudo bloqueado, só sobe o que está liberado). Para liberar código de um projeto, adicione uma linha `!/<Projeto>/...` lá. Nunca suba: APK/OBB, arquivos de jogos de terceiros, planilhas, listas de leads (.csv), a cópia "com meus dados" do Controle de Gastos, backups, senhas ou tokens.
7. **Antes de cada commit, rode `git status`** e confira a lista. Use `git add` com caminhos ou `git add -A` só depois de conferir que o `.gitignore` está no lugar.
8. **Push:** `git push origin main`. Se pedir login, deixe abrir a janela do GitHub e peça para o usuário autorizar. Nunca digite senha ou token.

## Regra fixa do Mazoni (21/12/2026)
- **Tarefa extensa, que peça um projeto, vira skill:** crie a pasta do projeto (`ferramentas/novo-projeto.ps1`), a skill em `skills/<nome>/SKILL.md` e a linha no `README.md`, sem precisar pedir.
- **Tudo vai para o Git:** ao terminar, atualize o `PROJETO.md`, faça commit e `git push origin main` no hub, sem precisar pedir. Libere o código novo no `.gitignore` do hub. Senhas, tokens, dados pessoais, listas de clientes e arquivos de terceiros continuam fora.

## Remotos
- `origin` = `https://github.com/Mazzoniz/hub` (privado, tudo)
- `controle-publico` = `https://github.com/Mazzoniz/Controle-de-Gastos` (público, só o programa sem dados). Ver a skill `controle-de-gastos`.
