# Guia visual da Cidade da Lua
Nasceu do estudo do texto de direção de arte que o Mazoni mandou em 28/12/2026. Vale para tudo que for novo. As ideias são regras gerais de desenho; nenhum outro jogo foi copiado e nenhum site de referência foi aberto para este guia.

## Clima
Cidade de colecionador ao entardecer: oficinas, lojas de rua, ferro e latão. Esperta e um pouco rabugenta, nunca fofa, nunca sombria. Nada de diabo.

## Forma
- Blocos grossos com chanfro, poucos lados visíveis, traço de tinta em volta. Cada bairro tem uma forma dona: caixa (Centro), tronco (Mata), casco e contêiner (Porto), tanque (Brejo), ponta (Mina).
- O detalhe fica na porta, na placa e no telhado; parede é descanso. Nada de detalhe espalhado para "encher".
- Cada família de Zit tem corpo, olhar e jeito de se mexer próprios.

## Cor
- Tinta `#0d0b1c` (contorno e fundo de tela), papel `#fff6e0` (texto e etiqueta), lua `#ffd76a` (só o que se pode apertar ou ganhar), roxo `#5a3f9a` (navegação).
- Marcas de porta: verde loja, laranja peças, amarelo copa, azul missão, lilás laboratório. Não usar essas cores para outra coisa no chão.
- Sombra no chão é tom do chão mais escuro, nunca preto puro.

## Telas
- Anton para nomes e números, Barlow Condensed para ler. Mínimo 16 px (etiqueta de preço no celular deitado é a exceção).
- Botão é peça física: fundo em cor lisa, borda e base de tinta; ao apertar, afunda. Cantos de 6 a 9 px. Sem brilho, sem vidro, sem cartão dentro de cartão. Cor lisa em vez de degradê.
- O que está à venda aparece em 3D no lugar dele, com etiqueta de preço pequena; o texto só vem ao tocar.

## Movimento
- Todo golpe tem quatro tempos: prepara (0,3 s), vai, bate (tudo para de 0,05 a 0,17 s, mais longo quanto mais forte), volta e assenta.
- Peso manda: `JEITO` em `modelos.js` dá peso, ritmo, balanço e elasticidade por família. Pesado pula baixo, recua pouco e assenta fundo; leve faz o contrário; líquido estica.
- O corpo inteiro age: arma o golpe com o tronco e o braço, bate, e as peças soltas chegam atrasadas. Nada escorrega: o pé fica preso no chão até dar o passo.
- Parado, cada um tem seu ritmo e ajeita o corpo de vez em quando. Nunca dois iguais no mesmo compasso.
- Movimento de tela existe para contar algo (chegou, bateu, ganhou). Se não conta nada, sai.

## Cartão de batalha (29/12/2026)
O rival aparece no lugar da cidade onde vive, de dia. Ele não gostou da lua à noite, da caixa escura nem dos botões chapados dela. Agora: balão de fala em cima, nome, time e prêmio embaixo à esquerda, botões embaixo à direita, nada de caixa. O material das placas e dos botões é o do bairro (ele escolheu a madeira na floresta e pediu para acompanhar o lugar): esmalte no Centro, madeira na Mata, casco e corda no Porto, chapa na Usina, pedra e cristal na Mina. Nada de estilo Persona.

## Som
Pesquisa de 29/12/2026 (soundi.si, sfxengine.com, asoundeffect.com): som em camadas (ataque, corpo, resto); começo sem silêncio; 2 a 5 tomadas nos sons repetidos, com tom variando pouco; tela mais baixa que golpe; criatura com voz feita do material do corpo. Porta só toca ao entrar num prédio. Cada família tem voz própria, mais fina na 1ª forma e mais grossa na 3ª. Som novo: receita em `ferramentas/sons.py`, que avisa se dois ficaram parecidos.
Só gravações, nunca som sintetizado. Um som por ação, no instante do contato, com tomadas sorteadas. Golpe tem dois sons: a pancada (mais grave quanto mais pesado) e o material do elemento.

## Avaliação de 28/12/2026 (do mais grave ao menos)
| Problema | Por que atrapalha | O que foi feito | Como conferir |
|---|---|---|---|
| Casa transparente misturada com as de trás | parecia bloco em cima de bloco | em 29/12 ele recusou o buraco redondo: a casa inteira some aos poucos e volta | andar atrás das casas |
| Beirais e muretas entrando na casa vizinha, casa por cima de casa | peça atravessada | telhado mais curto, casas separadas | medir as caixas das casas |
| Faces no mesmo plano piscando | tremido | alturas diferentes | medidor de faces coladas |
| Cano furando o telhado, caixas de ar encostadas, tampa e moeda juntas | sujeira visual | caminho do cano, distância mínima | olhar os telhados |
| Loja com 3 bonecos | parecia vazia | parede com 21 caixas | abrir as 5 lojas |
| Todos os Zits parados do mesmo jeito | sem peso nem personalidade | tabela `JEITO` | ver dois lado a lado |
| Golpe sem impacto | não se sentia a pancada | pausa no impacto e recuo por peso | lutar |
| Nome do golpe cobrindo o dano | não se lia o número | nome sai antes da pancada | lutar |
| Botão sem resposta ao toque | não parecia apertado | afunda | tocar |
| Mancha preta embaixo dos Zits | parecia buraco | sombra no tom do chão | rua e pedestal |

## Ainda dá para melhorar
Olhos do slime piscarem; entrada própria para cada família na luta; vitrine da loja vista da rua mostrando os Zits do dia.
