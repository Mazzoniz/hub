# Cidade da Lua (o RPG inteiro)

## O que é
RPG de colecionar monstros com as funções do Teeny Titans e um pouco do Curio Quest. Ele quer "100 por cento Teeny Titans, com minhas ideias": funcionar igual, com os nossos monstros. Arte, nomes e textos são originais e nenhum arquivo de lá é usado. O Mazoni liberou copiar todas as funções: "depois vamos alterando". Quem anda é um slime, por enquanto. Nada de gente até ele pedir.

## Arquivos
- `dados.js`: monstros, golpes, fraquezas, preços, copas e missões. É aqui que se balanceia.
- `conta.js`: o que fica guardado no aparelho (moedas, equipes, itens, troféus)
- `luta.js`: a luta em 3D, com tela cortada, energia, câmera que segue o golpe e pausa
- `telas.js`: conversa, escolha da equipe, lojas, ficha, copas, missões, laboratório, bueiros
- `palco.js`: tudo que é 3D fora da rua: salas das lojas, pedestal, maleta e as 6 arenas
- `modelos.js` e `m3d/`: os 45 monstros em 3D, feitos por `../mecha/exporta3d.mjs`
- `jogo.js`: slime, câmera, clique, lupa, bairros fechados, dia e noite
- `apk/`: o aplicativo de Android em Rust. O pronto para baixar é `CidadeDaLua.apk`; troque a cada versão. `apk/monta.sh saida.apk` monta, testa e assina; o que instalar está no começo do arquivo
- `bairros.js`: onde fica cada coisa; `pecas.js`: casas, postes, árvores; `motor.js`: o desenho
- `img/`: `rec-` são os retratos dos 45 monstros aprovados; `cen-` são fundos da luta antiga, sem uso

## Como funciona
- Andar: tocar vai até o lugar pelas ruas; deslizar, setas ou W A S D corre pela rua. Pisar na marca redonda da porta entra. A lupa sobe a câmera e tocar num lugar vai até lá. Brilho só se pega com clique.
- Luta: a energia enche sozinha, cada golpe fica num ponto dela e o tempo para enquanto ele acontece. Segurar um golpe explica. Troca livre entre três, vantagem 1,5 e desvantagem 0,7. Moedas e cápsulas pulam para tocar. Adversário vencido descansa 60 segundos e volta mais forte.
- Crescer: até o nível 20; a cada nível, uma melhoria entre três. Fundir repetidos melhora golpe até grau 5. Um chip por monstro, sem volta.
- Bairros: cada copa vencida abre o próximo (Centro, Mata, Porto, Brejo, Mina); depois vem a Copa da Lua.
- Lojas mudam a cada dia do jogo (5 minutos), às vezes com oferta relâmpago. Caixas surpresa no Porto.
- Laboratório: 3 amostras viram uma cópia (falha 15%); evoluir pede nível 7 ou 14, soro, moedas e espera.

## Escolhas do Claude, que o Mazoni pode mudar
Números, prêmios, preços, tempos, textos das missões, quem vende o quê, e a vida que volta em parte (40%) entre as lutas da copa.

## Ainda não tem
Som, luta contra outra pessoa, gente na cidade, teste do .apk num celular de verdade.

## Testar
Copiar `three.module.js` e `three.core.js` de `../mecha/node_modules/three/build/` para esta pasta (não vão para o hub) e abrir por um servidor local. Com `?teste` no endereço, `window.J` dá acesso a tudo. Jogo simulado do começo ao fim: de 80 a 150 minutos de luta; a última copa pede chips e golpes fundidos.
