# Cidade da Lua (o RPG inteiro)

## O que é
RPG de colecionar monstros com as funções do Teeny Titans e um pouco do Curio Quest. Arte, nomes e textos são originais. O Mazoni liberou copiar todas as funções: "depois vamos alterando". Quem anda é um slime, por enquanto. Nada de gente até ele pedir.

## Arquivos
- `dados.js`: monstros, golpes, fraquezas, preços, copas e missões. É aqui que se balanceia.
- `conta.js`: o que fica guardado no aparelho (moedas, equipes, itens, troféus)
- `luta.js`: a luta em tempo real
- `telas.js`: monstros, lojas, copas, missões, laboratório, bueiros
- `jogo.js`: slime, câmera, clique, mapa grande, bairros fechados, dia e noite
- `bairros.js`: onde fica cada coisa; `pecas.js`: casas, postes, árvores; `motor.js`: o desenho
- `img/`: `rec-` são os 45 monstros aprovados, `cen-` são os fundos de luta

## Como funciona
- Andar: deslizar, setas ou W A S D corre pela rua; tocar vai até o lugar. Brilho só se pega com clique.
- Luta: a barra enche sozinha, cada golpe fica num ponto dela, troca livre entre três, vantagem 1,5 e desvantagem 0,7. Moedas e cápsulas pulam para tocar. Adversário vencido descansa 60 segundos e volta mais forte.
- Crescer: até o nível 20; a cada nível, uma melhoria entre três. Fundir repetidos melhora golpe até grau 5. Um chip por monstro, sem volta.
- Bairros: cada copa vencida abre o próximo (Centro, Mata, Porto, Brejo, Mina); depois vem a Copa da Lua.
- Lojas mudam a cada dia do jogo (4 minutos), às vezes com oferta relâmpago. Caixas surpresa no Porto.
- Laboratório: 3 amostras viram uma cópia (falha 15%); evoluir pede nível 7 ou 14, soro, moedas e espera.

## Escolhas do Claude, que o Mazoni pode mudar
Números, prêmios, preços, tempos, textos das missões, quem vende o quê, e a vida que volta em parte (40%) entre as lutas da copa.

## Ainda não tem
Som, luta contra outra pessoa, animação própria de cada golpe, gente na cidade.

## Testar
Copiar `three.module.js` e `three.core.js` de `../mecha/node_modules/three/build/` para esta pasta (não vão para o hub) e abrir por um servidor local. Com `?teste` no endereço, `window.J` dá acesso a tudo. Jogo simulado do começo ao fim: perto de 50 a 60 minutos só de luta; a última copa pede chips e golpes fundidos.
