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

Pediu a visão do Teeny Titans e o jeito de se mover dele, sem encurtar o mapa.

## Como funciona
- Câmera na diagonal, de perto, sem perspectiva. O prédio, árvore ou morro na frente do slime fica transparente (`predio()` em `motor.js`; `tampado()` em `jogo.js`).
- Andar igual ao Teeny Titans (guia do App Unwrapper): deslizar o dedo corre pela rua até bater; se a rua ainda não chegou, a curva fica guardada; tocar vai até o lugar; tocar no mapa grande corre até lá. Setas seguem as ruas.

## Ainda sem decidir (não inventar)
Criação dos monstros, golpes, animação, perfil, subir de nível, evolução, o que tem dentro das lojas, como abrir bairros. Por isso lutar e entrar só mostram um aviso, e os bairros estão todos abertos.

## Testar
Copiar `three.module.js` e `three.core.js` de `../mecha/node_modules/three/build/` para esta pasta (não vão para o hub) e abrir por um servidor local. Link: https://claude.ai/artifact/TkUQfesiSLySVXddUZy2kH
