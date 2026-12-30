# Criar jogos (RPG de colecionar)

## O que é
RPG original no estilo de Curio Quest e Teeny Titans: andar pela cidade, colecionar personagens e batalhar em times de 3. Personagens, nomes e mundo são nossos.

## Prévias com a técnica dos reels (28/12/2026)
- `skills/visual-3d-realista/ferramentas/batalha/`: jogo jogável, homem-urso contra aranha robô gigante (three.js). Skill `visual-3d-realista`.
- `skills/visual-3d-realista/ferramentas/corrida/`: vídeo de 12 s, corrida de carros na chuva (Blender por código).
- Mazoni achou "top" as amostras: este visual 3D é a melhor pista para o RPG, falta ele confirmar.

## Regra
Nada de diabo: sem demônio, chifre, inferno, caveira ou parecido. Nada infantil: sem olhão, sorriso, luva, forma arredondada ou traço de desenho antigo.

## Arquivos
- `personagem3d/`: Invernal em 3D com ossos, andando, correndo e usando os 4 golpes; comandos prontos para foto e vídeo (ver `personagem3d/PROJETO.md`)
- `rpg-mescla-8-familias.pdf`: mescla de rpg-bichos com rpg-robos-evolucoes-2, 8 famílias, cada uma com regra própria de olhar, corpo e evolução; traço de tinta, sem pixel. Código: `mecha/desiguais.js`, traço `tinta` em `mecha/evolucoes.js`, páginas em `mecha/folha8.html`
- `mecha/esboco/`: 6 esboços a lápis no espírito dos curios do Curio Quest (Marretão, Velume, Raizeiro, Lajedo, Papo Roxo, Nevasco), pedidos em 29/12/2026, RECUSADOS ("não está muito Curio Quest", feitos sem ver o jogo; não quer a lápis). Segunda leva em `zits2.py`, colorida, depois de olhar o jogo no PC dele só como referência de estilo: Cavoucão, Fervento, Espinhaço, Gambiarra, Morsaco, Fedegás; esperando opinião. Receita: animal comum + ofício ou objeto que vira piada, olho bravo com íris colorida, cabeça grande, contorno preto, cor chapada com sombra recortada. Bichos originais; fora do jogo.
- `mecha/blender/facetado.py`: passa um bicho de `esboco/zits2.py` para o traço facetado do jogo (`python facetado.py saida.json morsa`, depois `FOLGA=1.25 node ver.mjs` e `folha.py`). Os 6 da segunda leva foram refeitos assim em 29/12/2026, a pedido; RECUSADOS às 22h03 ("não tá nada parecido com os curios").
- `mecha/blender/pele.py` e `curios3d.py`: os mesmos 6 refeitos com pele lisa contínua, olho em amêndoa desenhado na pele e o elemento fazendo parte do corpo (`python curios3d.py saida.json gamba`, depois `FOLGA=1.35 node ver.mjs` com giros .6,0,1.57,3.14 e `folha.py`). Mostrados em 29/12/2026 à noite; ele mandou um curio e perguntou "está parecido com isso?" (não estava: sombra preta, pose dura, pouco detalhe, sem evoluções). Piloto no nível certo: `mecha/blender/morsaco.py` (3 evoluções, `FOLGA` NEGATIVA no `ver.mjs` liga a sombra clara e o traço fino), resposta às 22h37: "top, mas a mão está esquisita e muito criança comparado aos nossos". Refeito com pata de garras numa peça só, pele talhada em faces grandes (`faces=` em `pele.py`), olho estreito e cores fechadas; esperando ok antes de refazer os outros 5. Todos fora do jogo, sem ossos e ainda pesados (130 a 290 mil triângulos): aliviar antes de ir para o jogo.
- `mecha/blender/curios3.py`: os outros 5 no ACABAMENTO do Morsaco (aprovado em 29/12/2026, 22h49), 3 evoluções cada: `python3 curios3.py saida.json toupeira|chaleira|cacto|guaxinim|gamba 1|2|3`. 1ª tentativa recusada às 23h11 (quadrúpedes parados que só cresciam); 2ª, em cima do corpo do Morsaco, "ficou legal", mas "tudo genérico, copiando a mesma fórmula" (23h43). 3ª: cada um com corpo, pose e evolução próprios: toupeira baixa sobre mãos gigantes com a mina nas costas; elefante que é a própria chaleira; porco-espinho de quatro patas com um cacto crescendo no lombo; guaxinim magro com um braço de sucata; gambá alto e fino com cauda maior que ele. REGRA: o acabamento é igual para todos, o corpo nunca. 30/12, 00h21: gostou, com 4 mudanças, já feitas: porco-espinho coberto inteiro de espinho verde (`espinhos()` planta na malha), gambá com nuvem de gás em volta (`nuvem()`, nada de cristal), elefante com luva de ferro e orelha em leque de miolo rosado, toupeira marrom com cara de gente boa. Próximo pedido dele: Zits LENDÁRIOS, cósmicos e míticos (raridades, como em Curio Quest e Pokémon; os de hoje parecem comuns), depois de fechar estes. Fora do jogo: faltam ossos e deixar leves (100 a 210 mil triângulos).
- `mecha/blender/lendarios.py` e `cena.py`: esboços dos Zits LENDÁRIOS (pedido de 30/12/2026, 00h21: "algo mais cósmico, mítico"). Forma única, sem evolução (escolha do Claude): Solião (leão, Sol), Corujaster (coruja, Lua), Sideraleia (baleia com cidade nas costas, Estrelas). `python3 lendarios.py saida.json soliao|corujaster|sideraleia`; `VAZIO=1 ESCALA=2 node ver.mjs` tira a imagem sem fundo e `cena.py` monta a folha na noite cósmica. O que marca lendário: olho aceso sem pupila, corpo de céu, astro flutuando em volta, ouro e luz. Esperando opinião; fora do jogo. 30/12, 00h47: os três aprovados ("ficaram incríveis"), com pedido de alongar o leão: `estica()` alonga pernas e lombo do modelo pronto sem deformar o resto.
- `mecha/gas.js`: gás meio transparente (referências de fumaça estilizada: borda macia, camadas somadas, 3 tons, corpo aparecendo por trás). A peça `{gas: [[x, y, z, raio, força], ...]}` no corpo já sai no desenho pelo `anime.js`; usado no Fedegás. Ainda NÃO existe no jogo: ao levar, o `exporta3d.mjs` e o `modelos.js` precisam aprender a peça.
- `mecha/monstros-aprovados.json`: vida, força, golpes e nível de evolução das 7 famílias aprovadas, para entrar na batalha jogável
- `cidade/`: o jogo inteiro, com as funções do Teeny Titans e um pouco do Curio Quest: andar, lutar, comprar, equipes, copas, missões e laboratório (ver `cidade/PROJETO.md`). Versão 6 (aumento fixo de vida e força, escolha de quem recebe a experiência), esperando opinião
- `rpg-monstros-evolucoes.pdf`: APROVADO ("top ficou legal"), versão atual das 7 famílias (27/12/2026, 23h30). Mesmo traço e rostos, só as evoluções refeitas: cada família muda num grau diferente. Opinião do Mazoni: Luz fica como na versão anterior; Terra mantém o braço de máquina nas três formas; Água final sem pernas; os nomes não mudam; as primeiras formas não podem ser só um caroço com rosto. Código: `mecha/inventados.js` e `mecha/folha10.html`
- `rpg-monstros-anime.pdf`: versão anterior, evoluções iguais demais (27/12/2026, 23h). As 7 famílias inventadas, evoluções 1, 2 e 3, no traço de anime que o Mazoni aprovou para os monstros. Cada família com olhos e boca próprios. Código: `mecha/anime.js`, `mecha/inventados.js` e `mecha/folha9.html`
- `exemplo-batalha-lua-cheia.png`: exemplo que aprovou o estilo dos MONSTROS; o humano foi recusado ("rosto horrível"). Não fazer humano até ele pedir; rascunhos em `mecha/humanos.js` (27/12/2026, 23h). Tela de batalha no clima do Persona 3 (noite, lua, azul), traço de anime, com personagem (Ravi) e criaturas originais. Código: `mecha/anime.js` (desenhos) e `mecha/persona.html` (tela; gerar com `node gerar.js tela saida.png persona.html`)
- `rpg-criaturas-inventadas.pdf`: criaturas atuais (27/12/2026, 23h). Seres que não existem, sem parecer animal, com algumas peças de robô (escolha do Mazoni). 7 famílias com evoluções 1, 2 e 3. Código: `mecha/inventados.js` e `mecha/folha7.html`
- `rpg-meio-termo-bichos-robos.pdf`: recusado, tinha animal e ele não pediu. Meio-termo entre `rpg-bichos.pdf` e `rpg-robos-evolucoes-2.pdf`: corpo e rosto de animal vivo, com patas, blindagem e ferramentas de robô. 7 famílias com evoluções 1, 2 e 3, pontos do desenho duas vezes mais finos. Código: `mecha/mistura.js` e `mecha/folha6.html` (imagens `vivo-m-...`)
- `bichos3d/`: em espera, Mazoni pediu para esquecer o reel por enquanto (não gostou da versão 6). Era 6 bichos em 3D facetado no estilo do reel instagram.com/reel/DhSzA5zOhO1 (lucasmill.dev), de que Mazoni gostou muito. Animal misturado com um objeto, 2 ou 3 cores fortes, olhar bravo, palco quadriculado. Tema escolhido pelo Claude: castelo medieval. Ele aprovou ("topp", "quase perfeito") e pediu um pouco de tom de robô e mais liso: versão 2 com juntas, discos e luzes de robô e pintura lisa. `bichos-3d-v1.png` é a versão 1, toda facetada. Depois achou as cores vivas demais e pediu cor envelhecida no clima do Zelda BotW: versão 3 (`bichos-3d-v3.png`), com bronze, pedra, tinta desbotada, emendas de chapa e luz azulada, âmbar ou verde (`tintaVelha` em `pecas.js`). `bichos-3d-v2.png` é a de cores vivas. Disse "muito quadrado ainda": versão 4 (`bichos-3d-v4.png`) com formas redondas de verdade; só lâmina, garra e espinho têm ponta. Achou infantil e só com animal; gostou só do SAPO e pediu mistura com os robôs antigos: versão 5 (`bichos-3d-v5.png`) em `maquinas.js`: sapo, Britador, Maquinista, Vigia, Muralha e Pistoleiro. Receita do sapo: corpo pesado, bocão com dentes, olho espremido sob pálpebra grossa, luz própria, cor gasta. Os outros 5 bichos seguem em `bichos.js`, fora da galeria. Da versão 5 só ficaram o sapo e, em parte, o pistoleiro. Ele mandou `rpg-bichos.pdf` e `rpg-robos-evolucoes-2.pdf` como referência: versão 6 (ATUAL) em `criaturas.js` (sapo, pistoleiro refeito, Abismo, Bocarra, Colosso, Geossauro, Luariposa, Vigia da Mata) com `cenarios.js` (um lugar por criatura). Regra: cada criatura com corpo e rosto próprios, nunca a mesma cara repetida.
  - `pecas.js` (ferramenta de montar: tubo, bloco, placa, ponta, pedra, aro), `bichos.js` (os 6), `palco.js` (cenário, luz e movimento), `index.html` (galeria para girar; abrir por um servidor local), `bichos-3d.png` (folha com os 6)
- `rpg-feras.pdf`: recusada, 7 famílias no clima do Vigia: metal gasto, um olho só, mato crescendo
- `mecha/vivos.js` (corpos; modo `fera` = nomes `f-...`), `mecha/folha5.html` (páginas; `node gerar.js pdf saida.pdf folha5.html`)
- `rpg-bichos.pdf`: versão anterior, ficou parecida demais com Pokémon: 7 famílias de bichos em pixel, uma por página, com evoluções 1, 2 e 3
- `mecha/vivos.js` (os bichos), `mecha/folha4.html` (páginas; gerar com `node gerar.js pdf saida.pdf folha4.html`)
- `rpg-robos-evolucoes-3.pdf`: versão anterior, com veículos (ideia abandonada): 7 famílias em pixel, uma por página: evoluções 1, 2, 3 e o veículo em que se transformam
- `mecha/linhas.js` (famílias e veículos atuais, usa peças de `bichos.js` e `racas.js`)
- `rpg-robos-evolucoes-2.pdf`: versão anterior, as evoluções estavam diferentes demais
- `rpg-robos-evolucoes.pdf`: versão anterior, as evoluções estavam muito iguais
- `mecha/racas.js` (modelos da versão 2, alguns ainda usados), `mecha/bichos.js` (peças comuns e modelos anteriores, alguns ainda usados), `mecha/evolucoes.js` (cenários e pixel), `mecha/folha3.html` (páginas; gerar com `node gerar.js pdf saida.pdf folha3.html`)
- `rpg-robos-meio-termo.pdf`: versão anterior, de onde saiu o estilo do Vigia: 6 robôs diferentes, cada um com seu cenário e seu desenho
- `mecha/turma.js` (os 6 robôs), `mecha/versoes.js` (cenário e desenho de cada um), `mecha/folha2.html` (páginas; gerar com `node gerar.js pdf saida.pdf folha2.html`)
- `rpg-robos-6-estilos.pdf`: versão anterior, o mesmo robô sério em 6 estilos ("foi tudo igual")
- `mecha/`: código das duas. `robo.js` (robô, caminhão e chefão em 3D, prontos para usar no jogo), `estilos.js` (os 6 acabamentos), `gerar.js` (imagens e PDF)
- `rpg-robos.pdf`: recusada por ser infantil, robôs que se transformam (código em `anos30/robos.html`, `robos.js`, `cenarios2.js`; gerar com `node gerar.js saida.pdf robos.html`)
- `rpg-6-versoes.pdf`: versão anterior, 6 visuais (código em `anos30/versoes.html` e `anos30/turma.js`; gerar com `node gerar.js saida.pdf versoes.html`)
- `rpg-estilo-anos-30.pdf`: versão anterior, tem personagens que saíram. Elenco, evolução e telas em estilo de desenho dos anos 30, clima adulto
- `anos30/`: código dessa versão. `tinta.js` (traço), `elenco.js` (personagens), `cenarios.js` (fundos), `gerar.js` (monta o PDF)
- `estilos-e-ideias-rpg.pdf` (primeira versão, recusada por ser infantil): 6 estilos, 4 temas e telas de exemplo
- `estilos/`: código dos desenhos. `desenhos.js` (2D), `cena3d.js` (bonecos e cenários 3D, dá para aproveitar no jogo), `folha.html` e `gerar.js` (montam o PDF: `npm install`, depois `CHROME=<navegador> node gerar.js saida.pdf`)

## Skill
`visual-3d-realista`

## Estado atual
VISUAL APROVADO (2026-12-27): `rpg-mescla-8-familias.pdf` ("top", "resultado agradável"). Ele só pediu olhos na tartaruga (família Terra), já feito. Regra dele: não repetir um padrão (por exemplo, o mesmo tipo de olho) em todas as famílias. Ele gostou do traço dos monstros de `exemplo-batalha-lua-cheia.png`, mas não do personagem humano.

Direção atual: criaturas inventadas, sem animal (`mecha/inventados.js`), testando o traço de anime no clima do Persona 3 (`mecha/anime.js`), esperando a opinião do Mazoni. Depois, a batalha jogável.

Direção anterior, abandonada: criaturas de metal antigo em pixel, no clima do Vigia (o que Mazoni aprovou): um olho só, ferrugem, placas, natureza crescendo por cima. De Pokémon fica só a lógica de evolução, nunca o visual. Nada de veículo, chifre, corpo liso e colorido ou nome de trocadilho. Mesma linha: Broto, Encosta, Serra (terra); Rastro, Geada, Nevasca (gelo); Espia, Vigia, Atalaia (metal). Ciclo de vida: Fagulha, Vigília, Clarão (luz); Gota, Charco, Brejo (veneno). Muda do nada: Isca, Refugo, Abismo (água); Cascalho, Fenda, Pedreira (cristal). Esperando a opinião de Mazoni.

## Evolução dos personagens
- Do Curio Quest: tirar amostra (DNA) na vitória, pagar moedas para copiar (pode falhar), pontos de golpe a cada nível, 4 golpes, vantagem entre elementos.
- Do Laboratz: gastar soro (lá eram pílulas: 60 e 5 min para melhorar, 300 e 1 hora para evoluir) e continuar lutando enquanto espera.
- Ideia nossa: escolher entre dois caminhos na forma 3; níveis 10 e 25 para mudar de forma.
- Fontes: gamezebo.com/reviews/laboratz-review e touchtapplay.com (guia do Curio Quest)

## Próximos passos
- Fazer a primeira versão jogável com 6 personagens

## De onde veio
Projeto "Criar jogos" no Claude

## Batalha jogável (2026-12-27)
Pasta `batalha/`: 15 famílias (8 da mescla e 7 de `monstros-aprovados.json`), 45 monstros, cinco lutas. A versão só com as 8 é o commit 72c8aed. A cabeça verde da tartaruga foi recusada ("ficou horrível"); três opções em `tartaruga-3-opcoes.png`, ele escolheu a B (2026-12-27).
