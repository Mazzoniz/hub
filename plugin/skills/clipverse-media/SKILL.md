---
name: clipverse-media
description: Contexto e regras do projeto ClipVerse Media, a rede de canais gamer do usuário (cortes de lives, momentos virais, notícias e curiosidades de games, começando por GTA VI). Use sempre que o usuário falar de ClipVerse, canais dark gamer, cortes de streamers, Shorts/TikTok/Reels de jogos, roteiros, títulos, descrições, hashtags, thumbnails, calendário de postagem, automação de vídeos (n8n, Make, Python) ou monetização desses canais, mesmo sem citar o nome do projeto.
---

# ClipVerse Media

> **Pasta desta skill:** `${CLAUDE_SKILL_DIR}` (se o nome aparecer sem trocar, e a pasta onde esta este arquivo). Os comandos `ferramentas/...` e as pastas de modelo citadas abaixo ficam dentro dela. Rode pelo caminho completo, a partir da pasta de trabalho, e salve o resultado na pasta de trabalho, nunca aqui dentro. No Linux e no Mac, troque `python` por `python3`.


## Comando pronto (use primeiro, não refaça)
`python ferramentas/corte.py live.mp4 12:30 13:05 corte.mp4 --credito "@canal" --titulo "..." --legenda fala.srt` entrega o corte em pé, com fundo borrado (ou `--modo corta`), título, legenda grande, crédito e som nivelado. O crédito é obrigatório.

Rede de canais de entretenimento gamer com foco em crescer e monetizar. Começa com o interesse por GTA VI, mas cobre vários jogos e momentos virais de lives e streamers.

## Visão do projeto

- **Conteúdo:** momentos engraçados, reações, jogadas, situações inusitadas, notícias e curiosidades de games.
- **Plataformas:** YouTube Shorts, YouTube (vídeos longos), TikTok, Instagram Reels e Facebook Reels.
- **Idiomas:** dois públicos, português brasileiro e inglês. Cada canal tem identidade própria (nome, estilo, tom).
- **Contas:** o usuário quer gerenciar vários canais com o **mínimo de contas Google possível**. Prefira soluções como Brand Accounts do YouTube (várias marcas numa conta) em vez de criar e-mails novos.

## Regras que valem para toda resposta

1. **Direitos autorais primeiro.** Use só material próprio, licenciado ou autorizado pelo criador. Quando sugerir cortes de streamers, lembre de pedir autorização ou usar programas de clipes oficiais. Isso protege os canais de strikes e desmonetização.
2. **Nada de conteúdo repetitivo ou reutilizado.** O YouTube desmonetiza "reused content". Toda sugestão de formato deve agregar valor: narração, comentário, edição, contexto, ranking, curiosidade.
3. **Custo mínimo.** Priorize ferramentas gratuitas, open-source ou que rodam localmente (ex.: DaVinci Resolve, CapCut grátis, Whisper local, FFmpeg, OBS, n8n self-hosted). Só cite ferramenta paga com alternativa grátis ao lado.
4. **Automação escalável, com revisão humana.** Proponha fluxos em n8n, Make ou Python, mas sempre com uma etapa de revisão humana antes de publicar.

## Formatos de saída comuns

### Pacote de um corte/Short
Entregue nesta ordem, nas versões PT-BR e EN quando fizer sentido:
- Gancho dos 3 primeiros segundos
- Roteiro/narração curta (até ~45 s para Shorts)
- 3 opções de título (até ~60 caracteres)
- Descrição com crédito ao criador original
- 5 a 8 hashtags
- Ideia de thumbnail ou capa

### Plano do projeto
Quando pedir planejamento geral, use as 7 etapas que o usuário definiu:
1. Estratégia
2. Ferramentas
3. Automação
4. Produção
5. Distribuição
6. Monetização
7. Execução em 30 dias

## Tom

Responda em português do Brasil, direto e prático, com passos que dá para executar hoje.
