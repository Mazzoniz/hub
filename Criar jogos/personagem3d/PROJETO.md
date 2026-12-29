# Personagem 3D animado: Invernal
Invernal (família Gume, forma 3, gelo) refeito em 3D com ossos: pernas que pisam de verdade, braços que se dobram até o alvo, manto e leque soltos. Mesmas medidas e cores do desenho aprovado. Pedido em 29/12/2026. É peça separada: ainda NÃO está no jogo `cidade/`, onde os Zits mexem o corpo inteiro de uma vez.

- Abrir: `invernal.html` (dois cliques) ou https://claude.ai/artifact/SMT424cwZzx2QyJcihqqTE
- `corpo.mjs`: constrói o corpo e prende nos ossos (`node corpo.mjs` gera `corpo.bin` e `corpo.json`)
- `movimento.js`: andar, correr, defesa e golpes. Golpe novo = uma lista de poses em `GOLPES`
- `cena.js`: visual, cenário e efeitos de gelo; `principal.js`: câmera, botões e demonstração (`ROTEIRO`); `pagina.html`: tela

## Comandos
Antes: `npm i three@0.188 esbuild playwright-core` e `node_modules` na pasta `Criar jogos`.
- `node monta.mjs invernal.html`: junta tudo num arquivo
- `node foto.mjs <html, caminho completo> <pasta> 1280x720 corte@.4@-.7`: foto de um instante (golpe@segundos@giro)
- `node video.mjs <html, caminho completo> saida.mp4`: grava a demonstração (7 min na nuvem)

## Para outro Zit
Trocar as medidas e peças em `corpo.mjs` e as poses em `movimento.js`; cenário, câmera e gravação servem iguais. `movimento.js` espera quatro pernas e dois braços; outro tipo de corpo pede ajuste nos pés.

## Falta
Som (só gravação, nunca sintetizado), teste em celular de verdade.

Desde 29/12/2026 os 45 Zits têm ossos dentro do jogo: ver `../cidade/ossos.js`. Esta página continua sendo só do Invernal.
