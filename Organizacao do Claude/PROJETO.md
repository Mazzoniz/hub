# Organização do Claude (hub, skills e padrão)

## O que é
Juntar tudo o que o Claude aprendeu com o Mazoni em skills, separar cada projeto na sua pasta e fazer todos os chats usarem este hub.

## Arquivos
- `CLAUDE.md` (raiz do hub): regras para o Claude
- `skills/`: 21 skills (onde se edita)
- `plugin/`: as mesmas skills com programa e modelos dentro, prontas para instalar (feita por `ferramentas/montar.py`)
- `ferramentas/`: criar projeto, instalar e empacotar skills, mensagem padrão do claude.ai
- `C:\Users\Mazzo\.claude\CLAUDE.md`: mensagem padrão do Claude Code neste PC (fora do Git)

## Skill
nenhuma

## Estado atual (21/12/2026)
- Hub criado e publicado em https://github.com/Mazzoniz/hub (privado).
- 5 skills criadas (gastos, mapa de Minecraft, ATM10, ClipVerse, faculdade) e 9 trazidas dos plugins.
- Código do mapa One Block Supremo copiado para o hub.
- CNC/FANUC ficou de fora, a pedido.
- Sobre engenharia reversa e construção de IA: engenharia reversa está coberta pela skill `rodar-jogo-antigo-no-pc`; construção de IA ainda sem skill própria.

## Mudança de 29/12/2026
As skills da conta eram só texto, por isso não aceleravam. Agora o hub é instalável de uma vez (`Mazzoniz/hub`, plugin `mazoni`), e a `ux-ui-sites` ganhou programa próprio.

## Próximos passos
- Instalar o plugin na conta e remover as versões antigas de texto.
- Colar a mensagem padrão nas preferências do claude.ai (`ferramentas/mensagem-padrao-claude.md`).
- Criar pasta para Laboratz, Geral e IA de caminhões (o Claude não conseguiu abrir esses chats).

## De onde veio
Chat "Tópicos aprendidos sem skill".
