---
name: sons-e-musica-livres
description: Acha e monta sons, ambientes e música de uso livre (CC0) para jogo, site ou vídeo, só com gravações e músicas prontas. Use quando Mazoni pedir som, efeito, barulho de fundo ou trilha, ou reclamar que os sons são iguais ou artificiais.
---
# Sons e música livres

> **Pasta desta skill:** `${CLAUDE_SKILL_DIR}` (se o nome aparecer sem trocar, e a pasta onde esta este arquivo). Os comandos `ferramentas/...` e as pastas de modelo citadas abaixo ficam dentro dela. Rode pelo caminho completo, a partir da pasta de trabalho, e salve o resultado na pasta de trabalho, nunca aqui dentro. No Linux e no Mac, troque `python` por `python3`.


## Comando pronto (use primeiro, não refaça)
Precisa de `ffmpeg` e numpy. Baixe os pacotes numa pasta vazia, fora do projeto:
1. `npm pack game-sound-effects@0.2.6 --ignore-scripts` e abra o `.tgz`: gravações CC0 de Kenney, OpenGameArt e Freesound, em `public/sounds`.
2. `python ferramentas/sons.py <public/sounds> <saída>` monta uns 60 sons (botão, moeda, porta, pancada, água, vidro, vitória) e avisa quais ficaram parecidos demais. Com nomes no fim, faz só esses: `... <saída> botao golpe`.
3. `npm pack @netforge/asset-library-files@0.2.0 --ignore-scripts`: músicas em `library/audio/music`. `python ferramentas/musica.py <public/sounds> <músicas> <saída>` faz 7 ambientes que repetem sem corte (rua de dia, noite, mata, mar, usina, caverna, torcida) e a música de luta.

Cada som é uma receita curta dentro do arquivo: gravações somadas, com tom, volume e corte. Som novo é uma linha nova.

## Regras do Mazoni
- Só gravação de verdade. Ele não gosta de som gerado por computador.
- Um som próprio para cada coisa. Ele reclamou quando "tudo tinha som de porta".
- O Claude não ouve: diga isso, compare os sons pelo aviso do comando e peça para ele ouvir.

## Cuidados
- Confira a licença de cada música nova: só CC0, ou diga a ele o crédito exigido. "Battle Theme A" é de cynicmusic (The Cynic Project), CC0.
- Sites bons para baixar à mão, bloqueados na nuvem em 31/12/2026: opengameart.org e freepd.com.
- Os áudios não vão para o hub. Guarde ao lado deles uma nota de onde vieram.
- Num site, o som só toca depois do primeiro toque da pessoa, e deve ter botão de desligar.
