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
| Ganhar din din (prospecção) | [Ganhar din din](Ganhar%20din%20din/PROJETO.md) | `prospeccao-whatsapp-sites`, `prospeccao-visao-computacional`, `estudar-reels`, `leitura-codigos-iso-6346`, `envio-eventos-api-rest`, `instalar-python-windows-server` | textos de oferta |
| Curio Quest | [Curio Quest](Curio%20Quest/PROJETO.md) | `rodar-jogo-antigo-no-pc`, `reviver-jogo-com-servidor-morto`, `descobrir-jogo-antigo` | contexto |
| Criar jogos (RPG) | [Criar jogos](Criar%20jogos/PROJETO.md) | `modelar-personagem-3d`, `visual-3d-realista`, `sons-e-musica-livres` | encerrado, só um resumo |
| Cortada (vôlei para celular) | [Cortada](Cortada/PROJETO.md) | nenhuma ainda | código e APK |
| Gameee (RPG de criaturas) | [Gameee](Gameee/PROJETO.md) | `sons-e-musica-livres` | código |
| Teen Titans Go | [Teen Titans Go](Teen%20Titans%20Go/PROJETO.md) | `rodar-jogo-antigo-no-pc`, `descobrir-jogo-antigo` | contexto |
| Chrome Wars Arena | [Chrome Wars Arena](Chrome%20Wars%20Arena/PROJETO.md) | `rodar-jogo-antigo-no-pc`, `descobrir-jogo-antigo` | contexto |
| Organização do Claude (hub) | [Organizacao do Claude](Organizacao%20do%20Claude/PROJETO.md) | — | contexto |
| PromTech | [PromTech](PromTech/PROJETO.md) | `instalar-python-windows-server`, `envio-eventos-api-rest`, `leitura-codigos-iso-6346` | contexto |
| Anime Curtas | [Anime Curtas](Anime%20Curtas/PROJETO.md) | `anime-por-codigo` | código |
| Cardápio Digital | [Cardapio Digital](Cardapio%20Digital/PROJETO.md) | `cardapio-digital-3d` | código |
| Tocar de Ouvido (site Near) | [Tocar de Ouvido](Tocar%20de%20Ouvido/PROJETO.md) | `site-audio-maos-livres` | código |
| Site de Matemática | [Site de Matematica](Site%20de%20Matematica/PROJETO.md) | `site-de-matematica` | código e pesquisa |
| Um Segundo por Dia (vídeo de 2027) | [Um Segundo por Dia](Um%20Segundo%20por%20Dia/PROJETO.md) | nenhuma ainda | ideia |
| Estudos 2027 (site de estudos) | [Estudos 2027](Estudos%202027/PROJETO.md) | `sistema-imersivo` | código |
| Site Corretora (imóveis) | [Site Corretora](Site%20Corretora/PROJETO.md) | `pesquisa-profunda` | código e pesquisa |

## Skills
Todas ficam em [`skills/`](skills). Cada uma (menos a do ATM10) traz em `ferramentas/` um comando pronto que refaz o trabalho mudando só as opções.

| Skill | Para quê |
|---|---|
| `controle-de-gastos` | Programa de gastos |
| `one-block-supremo` | Mapa de Minecraft |
| `atm10-minecraft` | Progresso no ATM10 |
| `clipverse-media` | Canais gamer |
| `trabalhos-mecatronica` | Trabalhos da faculdade |
| `rodar-jogo-antigo-no-pc` | Deixar jogo antigo jogável no PC |
| `reviver-jogo-com-servidor-morto` | Servidor local para jogo online desligado |
| `descobrir-jogo-antigo` | Achar o nome de um jogo antigo |
| `prospeccao-whatsapp-sites` | Vender sites pelo WhatsApp |
| `prospeccao-visao-computacional` | Vender leitura de contêiner |
| `leitura-codigos-iso-6346` | Ler código de contêiner por câmera |
| `envio-eventos-api-rest` | Enviar eventos para API |
| `instalar-python-windows-server` | Instalar programa Python em servidor Windows |
| `ux-ui-sites` | Site de negócio local pronto em segundos, 41 ramos |
| `estudar-reels` | Aprender com reels e vídeos |
| `pesquisa-profunda` | Dossiê investigativo sobre um tema, com fontes conferidas (`/pesquisaProfunda tema`) |
| `sistema-imersivo` | Sistema ou painel com ícones vivos, animações e transições |
| `visual-3d-realista` | Jogo ou vídeo 3D com cara de cinema, com as 12 técnicas dos reels |
| `modelar-personagem-3d` | Criar, corrigir e conferir personagem 3D: acusa sozinho braço torto, inchado, peça solta e pé errado |
| `sons-e-musica-livres` | Sons, ambientes e música de uso livre |
| `anime-por-codigo` | Curta animado estilo anime com som, feito por código |
| `cardapio-digital-3d` | Cardápio que rola como o TikTok, em 3D, com pedido no WhatsApp |
| `cardapio-impresso` | Cardápio de papel em PDF, com fotos, para gráfica |
| `site-de-matematica` | Site de matemática, da base ao ENEM e ITA |

## Instalar todas de uma vez
No app do Claude ou no claude.ai: **Customize > Plugins > Add marketplace**, digite `Mazzoniz/hub`, instale **mazoni** e ligue **Sync automatically**. Cada mudança enviada para cá chega sozinha.

No Claude Code:
```
/plugin install mazoni --marketplace Mazzoniz/hub
```
Cada skill instalada leva junto o programa e os modelos. O que é instalado fica em `plugin/`, montado por `python ferramentas/montar.py` (não edite à mão). Para gerar arquivos e subir à mão: `python ferramentas/montar.py pacotes`.

As versões antigas, só de texto, devem sair da conta para não competir com estas.

## Ferramentas
| Arquivo | Para quê |
|---|---|
| `ferramentas/novo-projeto.ps1` | Cria a pasta de um projeto novo com o `PROJETO.md` |
| `ferramentas/instalar-skills.ps1` | Copia as skills do hub para o Claude Code |
| `ferramentas/montar.py` | Junta skills e modelos em `plugin/`, que é o que o Claude instala |
| `ferramentas/mensagem-padrao-claude.md` | Texto para colar nas instruções do claude.ai e dos Projetos |
| `site-audio-maos-livres` | Site de treino por áudio com voz e tela apagada |
