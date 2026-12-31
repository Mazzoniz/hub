# Cidade da Lua (o RPG inteiro)

## O que é
RPG de colecionar monstros com as funções do Teeny Titans e um pouco do Curio Quest. Ele quer "100 por cento Teeny Titans, com minhas ideias": funcionar igual, com os nossos monstros. Arte, nomes e textos são originais e nenhum arquivo de lá é usado. O Mazoni liberou copiar todas as funções: "depois vamos alterando". Quem anda é um slime, por enquanto. Nada de gente até ele pedir.

## Nomes
Os monstros se chamam **Zits** e as moedas **Zit Cents** (28/12). No código, `monstro` e `moeda` continuam iguais, porque o progresso guardado usa esses nomes.

## Arquivos
- `zitcents.js`: modelos da moeda. Ele escolheu a Lua crescente (`ESCOLHIDA`); na rua vai uma versão mais simples. O ícone `img/zitcent.webp` sai de `ferramentas/icone-moeda.js`
- `moeda.html`: página só com a moeda, para girar e jogar para o alto
- `dados.js`: monstros, golpes, fraquezas, preços, copas e missões. É aqui que se balanceia.
- `conta.js`: o que fica guardado no aparelho (moedas, equipes, itens, troféus)
- `luta.js`: a luta em 3D, com tela cortada, energia, câmera que segue o golpe e pausa
- `telas.js`: conversa, escolha da equipe, lojas, ficha, copas, missões, laboratório, bueiros
- `abertura.js`: tela de título, menu e escolha do primeiro Zit, num terraço em 3D (`INICIAIS`)
- `torre.js`: a Torre da Lua, menu em forma de prédio aberto (`SALAS`: Equipe, Álbum, Pote, Missões, Troféus, Opções, Treino no telhado e a porta). O botão da casinha na rua abre
- `ceu.js`: hora do dia (`hora`, 4 fases em `DIA` = 300 s), céu com lua, estrelas e nuvens (`pano`) e névoa; usado na rua, na conversa e nas arenas
- `ferramentas/musica.py`: monta a música da luta e o som de fundo de cada bairro em `sons/musica/` (fora do hub; cópia em `/mnt/project-files/rpg/sons/musica/`); fontes em `sons/ORIGEM.md`
- `palco.js`: tudo que é 3D fora da rua: salas das lojas, pedestal, maleta e as 6 arenas
- `modelos.js` e `m3d/`: os 45 monstros em 3D, feitos por `../mecha/exporta3d.mjs` (`CHROME=/usr/bin/google-chrome node exporta3d.mjs ../cidade/m3d [família]`, com three, playwright-core e meshoptimizer na pasta `mecha`; 16 s para todos)
- `ossos.js`: corpo articulado dos 45. O esqueleto de cada um está em `../mecha/esqueletos.js`; o gesto de cada golpe em `GESTO`, as posições da mão em `MAO`, do tronco em `TRONCO` e a mania de cada família em `MANIA`. Pé fica onde pisou, peça solta atrasa e assenta. Golpe novo: escolher um gesto na tabela
- `zits.html`: mostra os 45 juntos em qualquer movimento (`?n=0` a `3`, `guarda`, `esquiva`, `dor`, `queda`, `festa`, `anda`)
- `jogo.js`: slime, câmera, clique, lupa, bairros fechados, dia e noite
- `apk/`: o aplicativo de Android em Rust. O pronto para baixar é `CidadeDaLua.apk`; troque a cada versão. `apk/monta.sh saida.apk` monta, testa e assina; o que instalar está no começo do arquivo
- `bairros.js`: onde fica cada coisa; `pecas.js`: casas, postes, árvores; `motor.js`: o desenho
- `som.js`: toca os sons (tabela `SONS`; `TOQUE` diz o som de cada botão; `voz` é a fala de cada família). `ferramentas/sons.py` monta os 77 sons a partir do pacote livre game-sound-effects; o jogo lê `sons/todos.bin`; .mp3 e .bin não vão para o hub (cópia em `/mnt/project-files/rpg/sons/`)
- `ferramentas/vista.mjs`: acha de que lado olhar cada rival sem nada tampando (tabela `VISTA` em `palco.js`); rodar quando a cidade mudar
- `GUIA-VISUAL.md`: regras de forma, cor, botão, movimento e som, com a avaliação do jogo. Ler antes de criar algo novo
- `ferramentas/confere-blocos.js`: acha faces coladas que piscam e casas que se atravessam
- `img/`: `rec-` são os retratos dos 45 monstros aprovados; `cen-` são fundos da luta antiga, sem uso

## Como funciona
- Andar: tocar vai até o lugar pelas ruas; deslizar, setas ou W A S D corre pela rua. Pisar na marca redonda da porta entra. A lupa sobe a câmera e tocar num lugar vai até lá. Brilho só se pega com clique.
- Luta: a energia enche sozinha, cada golpe fica num ponto dela e o tempo para enquanto ele acontece. Segurar um golpe explica. Troca livre entre três, vantagem 1,5 e desvantagem 0,7. Moedas e cápsulas pulam para tocar. Adversário vencido descansa 60 segundos e volta mais forte.
- Tempo certo: no golpe, um anel fecha; tocar (ou espaço) na hora aumenta o seu dano (1,15 ou 1,35) e corta o do rival (0,65 ou 0,35). Números em `FECHA`, `OTIMO`, `BOM`, `GANHO` de `luta.js`. A primeira vez pausa e ensina (`S.ensinouBater`, `S.ensinouDefender`). Medido em 60 lutas parelhas: 47 vitórias sem acertar o tempo nenhuma vez, 58 acertando mais ou menos, 60 perfeito.
- Ritmo da luta: `RITMO` e `CAMERA` em `luta.js` (menor é mais lento). Quem cai perde a energia; o próximo entra com a barra vazia, dos dois lados.
- Crescer: até o nível 20. Atributos em números inteiros e fixos, como no Teeny Titans: a cada nível uma carta entre três (+4 vida, +1 força, +3 esquiva ou +3 sorte). Nada sobe sozinho; mudar de forma soma um valor fixo.
- Experiência, como no Curio Quest: a da equipe cai numa bolsa e o jogador escolhe quem recebe (divide ou dá tudo para um). Cada nível dá também 1 ponto de golpe; o máximo é grau 8.
- Evoluir: barra de evolução, como a Silkie do Teeny Titans. O Pote (`pote` em `telas.js`, `pote3d` em `palco.js`) engole Zits, amostras e soro. Barra cheia e nível 7 ou 14: muda de forma na hora. Na última forma, cada barra cheia vale 1 ponto de golpe. Quanto rende cada coisa: `META` e `rende` em `dados.js`. Substitui o antigo Fundir. Um chip por monstro, sem volta.
- Bairros: cada copa vencida abre o próximo (Centro, Mata, Porto, Brejo, Mina); depois vem a Copa da Lua.
- Lojas: parede com 21 caixas (`CHEIA` em `conta.js`), muitas repetidas, até 3 famílias de fora e 2 a 4 já na segunda forma (borda dourada). Mudam a cada dia do jogo (5 minutos), às vezes com oferta relâmpago. Caixas surpresa no Porto.
- Laboratório: 3 amostras viram uma cópia (falha 15%).

## Escolhas do Claude, que o Mazoni pode mudar
Os valores +4, +1 e +3 (as páginas que consultei não dão os números exatos do Teeny Titans), prêmios, preços, tempos, textos das missões, quem vende o quê, e a vida que volta em parte (50%) entre as lutas da copa.

## Versão nova sem perder o progresso
O progresso fica no navegador de quem joga, preso ao link. Atualize sempre o mesmo link (`claude.ai/artifact/HFLmEqD8RCNmmi33SVVy7k`), nunca crie outro, e não mude a `CHAVE` de `conta.js`. Se o formato do que é guardado mudar, converta ao abrir, como faz `completa`.

## Ainda não tem
HISTÓRIA: será a campanha principal (pedido de 31/12), com gente na cidade. Música no menu, na torre e na rua. Luta contra outra pessoa, teste do .apk num celular de verdade.

## Testar
`ferramentas/testa-lutas.mjs` faz os 45 lutarem com todos os golpes; `ferramentas/foto-zits.mjs` fotografa um movimento.
Copiar `three.module.js` e `three.core.js` de `../mecha/node_modules/three/build/` para esta pasta (não vão para o hub) e abrir por um servidor local. Com `?teste` no endereço, `window.J` dá acesso a tudo. Jogo simulado do começo ao fim: de 115 a 175 minutos de luta, perdendo cada copa perto de uma vez.

Versão 13 (29/12/2026): casa que tampa o slime some inteira aos poucos, como até a versão 9 (ele não gostou do buraco redondo); cartão de batalha refeito (`conversa3d` em `palco.js`, `rival` em `telas.js`, `.duelo` em `jogo.css`). O mesmo jogo está nos dois links que ele usava, o principal e o antigo "Cidade da Lua 4", porque o progresso fica preso ao link; atualizar sempre os dois.

Versão 12 (29/12/2026): o .apk da 11 saiu sem `three.*.js` e parava em "Abrindo a cidade..."; `monta.sh` agora exige a peça (variável `THREE`) e só monta se o jogo abrir de verdade num navegador. Se algo falhar ao abrir, a tela diz o motivo.

Versão 11 (29/12/2026): todos os Zits com ossos, golpes, defesa, esquiva, queda e vitória próprios; rastro, poeira, onda e espinhos na luta; Vigia de volta às cores aprovadas (estava cinza no jogo). O .apk usa chave de teste guardada em `/mnt/project-files/rpg/chave-teste/` (copiar para `~/.cidade-teste.jks` antes de montar); os anteriores tinham outra chave, então quem já instalou precisa tirar o velho antes.

Versão 14 (29/12/2026): o fundo do cartão de batalha é o lugar da cidade onde o rival fica (escolha dele); sem caixa escura, com balão de fala e botões redondos (4 estilos enviados para ele escolher, em `/mnt/project-files/rpg/botoes/`); um som gravado próprio para cada ação, elemento, efeito e família (antes quase tudo era porta).

Versão 15 (29/12/2026): ele escolheu a placa de madeira, e pediu que o estilo acompanhe o lugar. Botões do cartão pelo bairro (classes `.b1` a `.b5` em `jogo.css`): placa de rua no Centro, madeira na Mata Velha, casco de barco com corda no Porto, chapa com faixa de aviso na Usina, pedra e cristal na Mina. "Vencendo, ganha" virou "Recompensa".

Versão 16 (29/12/2026): ele não gostou dos botões por bairro e pediu "da primeira forma"; voltaram os redondos, sem caixa, com "Recompensa". O estilo por bairro ficou guardado em `/mnt/project-files/rpg/botoes/por-lugar-jogo.css`.

Versão 17 (29/12/2026): figurinhas com o lugar do elemento atrás (aprovado, "top"). Desenho em `ferramentas/fundos.js`, imagens `img/fun-*.webp` feitas por `ferramentas/foto-fundos.mjs`; no código, `pele(k)` dá a cor e o fundo. Nos círculos do time, o símbolo do elemento fica no alto, no meio (`simbolo(k)` em `dados.js`).

Versão 18 (29/12/2026): antes da luta (`escolheTime` em `telas.js`, `escolha3d` em `palco.js`) os dois times ficam frente a frente. Cada rival mostra símbolo, nível, para quem perde e quem da equipe é forte contra ele; cada Zit seu mostra setas verde/vermelha contra os três; "Ver tabela" abre o quadro inteiro. Base: no Teeny Titans dá para ver o time rival e o quadro de forças antes da luta (levelwinner.com).

Mãos e braços (29/12/2026): ele reclamou de braço de massinha e dedo solto do corpo. `mao()` em `../mecha/inventados.js` faz palma, nós e dedos em duas partes; `userData.preso = 'B0'` diz em que osso a peça vai. O `exporta3d.mjs` encosta sozinho a peça pequena que ficou flutuando. Depois de mexer em qualquer corpo, rode `ferramentas/confere-soltos.mjs` (mostra o que está desgrudado, parado e em cada golpe; pedras do Núcleo, bolhas do Pote e folhas flutuam de propósito) e refaça as figuras com `node ../mecha/gerar.js retratos img lodo-1,facho-2`.

Refazer os modelos (29/12/2026): ele achou as mãos novas ruins ("eu não pedi isso") e pediu pesquisa. Jeito novo: `../mecha/blender/kit.py` (blocos talhados, sem massa fundida, cada peça presa inteira num osso) e um arquivo por bicho, como `cerne.py` (as 3 evoluções). Passos, em `mecha`: `pip install bpy`; `python blender/cerne.py /tmp/c2.json 2`; `NOVO=cerne-2=/tmp/c2.json node exporta3d.mjs <pasta> cerne`; o esqueleto do bicho novo fica em `ESQ_NOVO` (`esqueletos.js`). Depois, `ferramentas/confere-soltos.mjs cerne:2`. SÓ colocar no jogo depois que ele aprovar o bicho. Antes de mostrar, olhar de frente, de lado, de costas, de perto e nos golpes: braço cai no plano do ombro, espinho e lasca saem da própria peça, pé inteiro com a raiz, nada atravessa o corpo. Se ele apontar um defeito, corrigir o MESMO modelo, não trocar por outro. Perna com 3 ossos mantém o pé plano no chão (`ossos.js`).

Zits refeitos no Blender (29/12/2026): ele aprovou o Cerne com as 3 evoluções ligadas e depois talha, lodo, facho, brasa, gume e caldo (todos já no jogo); as outras 8 (sonda, nucleo, vigia, morro, agulha, fundo, goela, vitral) estão feitas e conferidas, mas SÓ entram no jogo depois do ok dele (falta: retratos, `m3d`, 45 lutas, dois links e aplicativo; a Mecha é comprida, retrato com giro perto de -.9). Cada família é um arquivo em `../mecha/blender/` (`cerne.py`, `talha.py`, `lodo.py`, `facho.py`, `brasa.py`, `gume.py`, `caldo.py`; peças comuns em `pecas.py`): as 3 formas usam as MESMAS peças, que crescem e ganham coisas. Só entra no jogo depois do ok dele. Passos:
1. `python3 blender/talha.py /tmp/talha_1.json 1` (e 2, 3); olhar com `blender/ver.mjs`; `blender/folha.py` monta a imagem para mostrar a ele.
2. Ossos em `ESQ_NOVO` (`esqueletos.js`), com as mesmas coordenadas do desenho; conferir com a skill `modelar-personagem-3d`.
3. `NOVO=talha-1=/tmp/talha_1.json,... node exporta3d.mjs <pasta> talha`, depois `ferramentas/confere-soltos.mjs` e olhar os golpes.
4. Aprovado: o `.bin` vai para `m3d/` e `NOVO=... node gerar.js retratos ../cidade/img talha-1,talha-2,talha-3` faz as figurinhas; depois os dois links e o .apk.


Versão 21 (31/12/2026): ele comparou com o jogo do irmão e pediu tudo menos a história: abertura, menu, luta com apresentação e tempo certo, céu, hora do dia, som por bairro e música na luta. Também pediu o menu do Teeny Titans na torre: virou a Torre da Lua (só havia descrição em texto do original; a divisão das salas é do Claude). Falta a opinião dele.
