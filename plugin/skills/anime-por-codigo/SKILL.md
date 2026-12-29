---
name: anime-por-codigo
description: Cria curtas animados originais em estilo anime (10 a 60 s) só com código, com música e efeitos sintetizados, e entrega em MP4. Use quando Mazoni pedir vídeo, animação, anime, cena de luta, super-herói, terror, mistério, abertura ou clipe visual com áudio feito pelo Claude, ou quiser alterar o "Corte da Noite".
---
# Anime por código

> **Pasta desta skill:** `${CLAUDE_SKILL_DIR}` (se o nome aparecer sem trocar, e a pasta onde esta este arquivo). Os comandos `ferramentas/...` e as pastas de modelo citadas abaixo ficam dentro dela. Rode pelo caminho completo, a partir da pasta de trabalho, e salve o resultado na pasta de trabalho, nunca aqui dentro. No Linux e no Mac, troque `python` por `python3`.


## Comando pronto (use primeiro, não refaça)
`node ferramentas/anime.js lista` mostra os 10 modelos. `novo ultima-ficha meu-curta` copia um; `previa meu-curta` tira 12 quadros do curta inteiro numa folha; `video meu-curta` faz som, vídeo e confere duração e áudio. Funciona no Windows, no Mac e na nuvem.
**Leia `direcao.md` antes de animar personagem** (peso, poses, tempo, rosto e o teste quadro a quadro).

Modelos prontos em `Anime Curtas/`. Copie a pasta do mais parecido para `Anime Curtas/<nome>/` e altere; não comece do zero.
- `corte-da-noite/`: luz de cinema, água, lua, close de olho, espada.
- `ultima-guarda/`: gibi (retícula, contorno preto), cidade, heróis de corpo inteiro com pose (`pose`, `body`), tiras de quadrinho, título, trilha com metais e bateria.
- `ultima-foto/`: mistério noir (traço de gravura, chuva, mural, câmera que entra na foto), jazz.
- `nao-apague-a-luz/`: terror em 3D de verdade (tudo no sombreador: corredor, criatura com pose, lanterna, sombras, fita VHS), sons de medo.
- `ultima-ficha/`: história de 30 s com 17 cenas (lista `CE`: tempo e nome), legenda (`LEG`), placar, rosto de anime de frente, corpo articulado que anda, corre e pula, monstro em peças. Melhor base para episódio com história.
- `ultima-luz/`: **melhor base para atuação**. Personagem 3D esculpido no sombreador (rosto com pálpebra, olhar, sobrancelha, bigode e boca separados; braço que alcança objeto), uma luz só, foco de câmera. Movimento em chaves `K(a,[tempo,valor,curva],...)`, uma linha por parte do corpo. Boneco em 12 desenhos por segundo, câmera em 24.
- `casa-que-esperava/`: melhor base para interior/varanda: pessoa sentada, em pé e andando (`pessoa`), móveis, xícara, cortina que revela alguém. Chame `cam` antes de `casa`.
- **Som: leia `som.md` antes de sonorizar** (gravações reais, não sintetizar efeitos).
- `plantava-estrelas/`: 2D a lápis. Três camadas (tom, traço, cor) viram hachura no shader; `velho()` é o personagem com pernas, braços e luvas; `arvore()` cresce sozinha. Em cena noturna, personagem e galhos precisam ser claros, senão somem no céu. A textura pesa: gere também uma versão a 18 Mbps.
- `estilos/`: um quadro pronto de cada estilo, uma função por estilo (`papel`, `aqua`, `pixel`, `vitral`, `lowpoly`, `oleo`, `fofo`, `lapis`). `node render.js 3` gera só o 3. Use como ponto de partida do visual.
- Sombreador grande: chamar `map` dentro de laços (com `uZ`) e somar a suavização em passadas; senão a compilação passa de 2 minutos. O `render.js` do `ultima-luz` guarda a compilação, e as prévias seguintes levam segundos.
- Pedido de recriar anime ou personagem famoso: fazer um original do mesmo gênero e avisar logo no começo.

Em cada pasta:

- `cena.html`: cenário, luz e água (sombreador), personagem em vetor (canvas) e a linha do tempo (`T1..TB` e `frame(t)`).
- `audio.py`: trilha e efeitos só com numpy. Os tempos têm de bater com `T1..TB`.
- `render.js`: `node render.js 1,3.5,7` gera a prévia `previa/folha.png`; `node render.js` gera `video.mp4` com `audio.wav`.

## Passo a passo
1. Ideia em 4 a 5 planos: calma, close, preparação, impacto, revelação. Mundo e personagens originais: pode se inspirar em técnica (luz, câmera, partículas), nunca copiar personagem ou obra.
2. Prévia de uns 12 quadros. Olhe a folha e corrija antes do render completo.
3. `python audio.py`, depois `node render.js` em segundo plano.
4. Confira duração, som e quadros do MP4 pronto. Envie e atualize o `PROJETO.md`.

## O que dá qualidade
- Personagem a 12 quadros por segundo, câmera e efeitos a 24.
- Cenário escuro e saturado; brilho forte só em lua, sol, lâmina e bordas. Se tudo brilha, estoura e lava as cores.
- Contorno de luz no personagem vindo da lua ou do sol.
- Impacto: 5 a 7 quadros em preto e branco com um só destaque vermelho e silhueta com borda.
- Quase silêncio antes da explosão: é o que dá peso ao som.

- Uma ideia de cor que conta a história (mundo só em vermelho e preto; cada herói traz uma cor).
- Cortes e golpes na batida da música (120 bpm = 0,5 s).
- Vários personagens: desenhe cada um em camada própria, senão o brilho do de trás vaza no da frente.

- Final com virada: a última imagem muda o sentido do que veio antes.
- Terror: mostre pouco e longe, aproxime a cada luz, silêncio antes do susto e corte seco depois. Luz da lanterna cai de perto, senão a criatura estoura.
- Brilhos (`GL`) seguem a mesma câmera do cenário, senão saem do lugar.
- Poucos flashes seguidos (luz piscando faz mal a algumas pessoas). Avise quando houver susto.

## Limites
É desenho por código: ótimo em cenário, luz e efeito; mais simples em rosto, mãos e movimento de corpo. Para atuação complexa, avise que precisa de arte desenhada ou de um gerador de vídeo.
Vídeo, `audio.wav` e `previa/` ficam só no PC; o Git guarda o código.
