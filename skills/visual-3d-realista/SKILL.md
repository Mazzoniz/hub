---
name: visual-3d-realista
description: Transforma cena, vídeo ou jogo 3D feito por código (three.js ou Blender) de "cara de papel" em visual de cinema, aplicando 12 técnicas pelo nome, uma por vez. Use quando Mazoni pedir prévia de jogo, vídeo 3D, corrida, batalha ou criatura, ou disser que ficou cru, feio, liso, sem qualidade ou infantil.
---
# Visual 3D realista: as doze palavras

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
| 4 | Oclusão de ambiente | sombra nos cantos e embaixo | GTAOPass | já vem no traçado de luz |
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

## Modelos prontos: copie e altere, não comece do zero
- `Criar jogos/previas/corrida/`: **vídeo** no Blender sem abrir o Blender (`pip install bpy`). `carro.py` esculpe o carro por fórmula, `pintura.py` faz tinta, número, vidros e faróis, `cena.py` tem pista, céu, câmeras e respingos, `pos.py` põe chuva, brilho e cor. `python cena.py pasta 0,80,160 .5 8` tira amostras; `python cena.py pasta 0-287 .75 9` grava; depois `python pos.py pasta saida`.
- `Criar jogos/previas/batalha/`: **jogo** em three.js. `modela.py` esculpe os personagens (`sdf.py` tem as formas), `corpos.js` tem pelo, pele e pernas que alcançam o chão, `mundo.js` é céu, chão, poças, sombra e acabamento, `luta.js` são golpes e regras, `roteiro.js` é a cena gravada. `node monta.js jogo.html` junta tudo num arquivo; `node gravar.js jogo.html pasta` grava os quadros.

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
