# Cidade da Lua (mapa do RPG)

## O que é
Mapa para andar livre, no espírito do Teeny Titans (só o mapa, tudo original). Quem anda é um slime, "por enquanto". Cinco bairros: Centro da Lua, Mata Velha, Porto Fundo, Usina do Brejo e Mina Jazida.

## Arquivos
- `index.html`, `jogo.css`: página
- `jogo.js`: slime, câmera, moedas, encontros, mapa grande
- `bairros.js`: onde fica cada coisa; `pecas.js`: casas, postes, árvores
- `motor.js`: desenho com sombra dura e contorno de tinta
- `img/`: monstros aprovados que ficam na rua

## Decidido pelo Mazoni
Mapa só no estilo do Teeny Titans; slime no lugar do humano; fazer o mapa antes do resto.

Pediu a visão e o jeito de andar do Teeny Titans, sem encurtar o mapa. A primeira tentativa (praças abertas, câmera a 45 graus) não estava do jeito; esta segue o que se vê num vídeo do jogo.

## Como funciona
- Câmera virada 30 graus, inclinada, sem perspectiva. O que fica na frente do slime vira transparente (`predio()` em `motor.js`; `tampado()` em `jogo.js`).
- Cidade em quarteirões iguais (`Q` metros em `bairros.js`), com rua em volta de todos. Para criar um quarteirão: `quarteirao(coluna, linha, desenho)`.
- Deslizar corre pelo meio da rua; na esquina ele vira para onde o dedo pediu (`manda()` e `corre()` em `jogo.js`). Tocar no chão ou no mapa grande vai até o lugar.
- Bolinhas na beira da tela apontam o adversário, a loja e a arena.

## Ainda sem decidir (não inventar)
Criação dos monstros, golpes, animação, perfil, subir de nível, evolução, o que tem dentro das lojas, como abrir bairros. Por isso lutar e entrar só mostram um aviso, e os bairros estão todos abertos.

## Testar
Copiar `three.module.js` e `three.core.js` de `../mecha/node_modules/three/build/` para esta pasta (não vão para o hub) e abrir por um servidor local. Link: https://claude.ai/artifact/P3x7JwZGwxya1TuY9xTUVZ
