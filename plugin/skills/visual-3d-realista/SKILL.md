---
name: visual-3d-realista
description: Transforma cena, vídeo ou jogo 3D feito por código (three.js ou Blender) de "cara de papel" em visual de cinema, aplicando 12 técnicas pelo nome, uma por vez. Use quando Mazoni pedir prévia de jogo, vídeo 3D, corrida, batalha ou criatura, ou disser que ficou cru, feio, liso, sem qualidade ou infantil.
---
# Visual 3D realista: as doze palavras

> **Pasta desta skill:** `${CLAUDE_SKILL_DIR}` (se o nome aparecer sem trocar, e a pasta onde esta este arquivo). Os comandos `ferramentas/...` e as pastas de modelo citadas abaixo ficam dentro dela. Rode pelo caminho completo, a partir da pasta de trabalho, e salve o resultado na pasta de trabalho, nunca aqui dentro. No Linux e no Mac, troque `python` por `python3`.


## Comando pronto (use primeiro, não refaça)
**Corrida** (`ferramentas/corrida`, precisa de `pip install bpy numpy scipy scikit-image opencv-python-headless pillow`):
1. `python fazer.py nova minha.json` cria a receita. Nela se troca: carros (1 a 4, com cor, faixa e número), `hora` (por do sol, noite, amanhecer, dia nublado), `chuva` (0 a 1), `formato` (vertical, horizontal, quadrado), `qualidade` (rascunho, boa, cinema, maxima), `cenas` (atras, roda, dupla, lado, final, com segundos).
2. `python fazer.py amostra minha.json` mostra uma foto de cada cena. **Mostre ao Mazoni antes do vídeo.**
3. `python fazer.py video minha.json` grava. Mudar só a ordem ou o tempo das cenas reaproveita os quadros.
Tempo medido na nuvem, sem placa de vídeo: amostra em 1 min 23 s; vídeo de 12 s na qualidade "boa", uns 40 min; "cinema", cerca de 1 h. Com placa de vídeo o programa a usa sozinho e deve ser bem mais rápido, mas isso não foi medido.
Só precisa de código novo para outro modelo de carro (`carro.py`), outro lugar (`cena.py`) ou outra câmera.

**Batalha** (`ferramentas/batalha`): `node fazer.js jogo jogo.html`, `node fazer.js foto jogo.html pasta 60,150`, `node fazer.js video jogo.html luta.mp4`. Para outro personagem, mexa em `modela.py` (corpo), `luta.js` (golpes) e `roteiro.js` (cena gravada) e rode os mesmos comandos.

Pedir "deixa realista" não resolve. O que resolve é pedir cada coisa pelo nome, uma de cada vez, olhando o resultado antes da próxima.

Estudado em 28/12/2026 em dois reels, vistos quadro a quadro e sem ouvir o áudio:
- marcos.kalango, rali na neve: instagram.com/reel/Dhc1xVjyRaA (as 12 palavras estão na legenda; diz que é tudo código em three.js).
- noru_game, surfista fugindo de um verme na areia: instagram.com/reel/DhdAiH9Pvm7 (10 das 12 e, no fim, "+ upgrade": trocar o modelo principal por um melhor).
Os dois pedem comentário para mandar os prompts. Não temos esses prompts: a coluna "como fazer" é nossa.

## As palavras, nesta ordem

| # | Palavra | O que muda | three.js | Blender (Cycles) |
|---|---|---|---|---|
| 1 | Ruído procedural | superfície lisa ganha forma e sujeira | fbm no shader ou deslocando vértices | Noise/Voronoi na cor e no deslocamento |
| 2 | Mapa de normais | marca, risco, ranhura, poro | normalMap ou normal perturbada no shader | Bump/Normal Map |
| 3 | Mapa de rugosidade | molhado brilha, borracha não | roughnessMap por ruído | Roughness ligado ao ruído |
| 4 | Oclusão de ambiente | sombra nos cantos e embaixo | sombra própria em `mundo.js` (o GTAOPass não existe na versão usada) | já vem no traçado de luz |
| 5 | Céu HDRI | luz e reflexo combinando com a hora | PMREM de um céu gerado por código | céu do World com luzes grandes |
| 6 | Sombras suaves | o objeto pesa no chão | PCFSoft ou PCSS | luz de área com tamanho real |
| 7 | Reflexo planar | poça, lago, asfalto molhado | Reflector misturado pela rugosidade | já vem no traçado de luz |
| 8 | Dispersão de luz | pelo, pele, neve e folha acendem na contraluz | luz de borda e transmissão no shader | Subsurface |
| 9 | Partículas | poeira, água, faísca, neve | Points ou InstancedMesh | instâncias com desfoque |
| 10 | Luz volumétrica | farol e sol com facho | cones aditivos ou raios na tela | cone com emissão suave ou volume |
| 11 | Desfoque de movimento | parece rápido | juntar vários subquadros ao gravar | motion blur do Cycles |
| 12 | Correção de cor | vira filme | ACES/AgX, contraste, vinheta, grão | AgX e ajuste no ffmpeg |
| + | Upgrade | trocar o modelo principal, que é o que mais aparece | | |

## Passo a passo
1. Escreva a cena em uma frase: quem, onde, que hora, que clima, que perigo.
2. Monte o cru rápido: câmera, movimento e tamanhos. Só passe daqui quando a ação estiver clara.
3. Aplique as palavras na ordem. A luz (5 e 6) muda tudo: refaça os ajustes de 1 a 3 depois dela.
4. A cada passo, tire um quadro e olhe. Não some a próxima palavra sobre uma que ficou ruim.
5. Faça o "+ upgrade" no personagem principal.
6. Vídeo: grave na qualidade máxima, quadro a quadro. Jogo ao vivo: versão mais leve do mesmo visual. Diga qual é qual.

## Regras do Mazoni
- Nunca entregue nem mostre a versão crua. Nada infantil, nada de diabo, nada de metal velho, olho único ou cor apagada sem ele pedir.
- Personagens, carros e marcas originais. Do reel se copia a técnica, nunca o carro, a criatura ou o texto.

## O que funcionou
- **Escultura por fórmula** (formas simples fundidas) dá corpo liso e com volume. Montar com caixas e bolas dá "cara de papel".
- **Pose por alvo**: dizer onde a mão e o pé devem estar, e o braço se dobra sozinho. Cada golpe é preparar, bater rápido, parar um instante, voltar.
- **Peso do golpe**: congelar 0,05 a 0,1 s no impacto, tremer a câmera, faísca, estilhaço e poeira.
- **Sol atrás do inimigo** separa a silhueta, acende o pelo e corta a poeira. Uma luz fria fraca pela frente evita que o herói vire mancha preta.
- **Pelo**: 18 a 26 camadas do corpo com furos. Tire quase todo o brilho dele, senão parece neve.
- **Chuva e brilho de lente**: por cima, na pós-produção. No Blender ficam lentos e brancos demais.
- **Respingo dos pneus**: calcule a luz de cada tufo antes. Fica mais rápido e sem mancha preta.
- **Noite azul e pôr do sol laranja** na mesma pista: a cor muda com o lado para onde a câmera olha.

## Erros que já aconteceram
- Boca que abre precisa de um corte de verdade na malha, senão a pele estica como barba.
- Câmera de vitória não pode girar para dentro do inimigo caído: confira todas as cenas numa folha de quadros pequenos antes de gravar.
- Não pause a gravação do vídeo no meio: ela morre. Dá para recomeçar, porque os quadros prontos ficam.
- Só uma coisa pesada por vez. Gravar no Blender leva uns 13 s por quadro; 12 s de vídeo dão cerca de 1 hora. Avise antes.

## Antes de entregar
Teste do jogo: abrir em tela de computador e de celular, sem erro, e deixar um jogador automático lutar algumas partidas (ganhar sempre ou perder sempre está errado). Som: siga `anime-por-codigo/som.md`; sem gravação aprovada, entregue mudo e avise.
