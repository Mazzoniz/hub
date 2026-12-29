---
name: cardapio-digital-3d
description: Use para criar, adaptar para outra loja, publicar ou melhorar o cardápio digital que rola como o TikTok, com produtos em 3D e pedido pelo WhatsApp.
---

# Cardápio digital em 3D

> **Pasta desta skill:** `${CLAUDE_SKILL_DIR}` (se o nome aparecer sem trocar, e a pasta onde esta este arquivo). Os comandos `ferramentas/...` e as pastas de modelo citadas abaixo ficam dentro dela. Rode pelo caminho completo, a partir da pasta de trabalho, e salve o resultado na pasta de trabalho, nunca aqui dentro. No Linux e no Mac, troque `python` por `python3`.


## Comando pronto (use primeiro, não refaça)
`node ferramentas/loja.js nova pasta "Nome" --whatsapp 55...` cria a loja; `importa pasta produtos.csv` põe os produtos de uma planilha; `confere pasta` acha preço, cor, foto e ingrediente errados; `modelos` lista os 27 desenhos e o que dá para tirar ou pôr em cada um.

O site pronto está no hub, em `Cardapio Digital/site`. Não refaça: copie a pasta e troque o `dados.js`.

## Adaptar para uma loja
1. Copie `Cardapio Digital/site` para uma pasta nova.
2. Preencha `dados.js`: nome, WhatsApp (55 + DDD), Pix, horário, bairros, produtos. Ou use o painel (`#painel` no fim do endereço) e baixe o arquivo.
3. Cada produto precisa de `cor` (fundo da tela inteira) e `modelo` (`burger`, `frango`, `dog`, `pizza`, `fritas`, `shake`, `acai`, `donut`, `limonada`, `lata`) ou `foto`. Varie as cores entre produtos vizinhos.
4. Para o 3D reagir, o `id` em `tirar` e `extras` tem que ser igual ao `id` da parte no `modelos.js` (ex.: `cebola`, `bacon`). Com outro id o pedido funciona, só o desenho não muda.
5. Nunca invente avaliações, número de curtidas ou preços de uma loja real.

6. `loja.modo`: `"ver"` (só escolher, sem pedido) ou `"pedir"`. Dê a cada loja uma `chave` própria (ex.: `"cereja."`) para não misturar dados no aparelho.
7. Melhorou o motor? Mexa em `site/` e rode `sincroniza.sh`.
8. Desenhos de café e sorveteria ficam em `modelos-cafe.js`; `visual` no produto muda cor e tipo (xícara, fatia de bolo por `camadas`, copo gelado).
9. Loja real que não autorizou: use nome próprio e diga que é exemplo.

## Criar um desenho 3D novo
Em `modelos.js`, some uma função em `MODELOS` que devolve `{ inclina, altura, meio, larg, exAlt, partes }` e o nome em `NOMES_MODELOS`.
- `P(id, nome, objeto, { h })` empilha; sem `h`, a peça fica em `pos` e se afasta por `ex` ao abrir. `off: true` só aparece como extra.
- Forma: `torno` (perfil girado) + `molda` com `fbm` para irregularidade e cor por ponto. É isso que tira a cara de plástico.
- Muitas peças iguais: `copias`.

## Regras do visual
- Um produto por tela, cor chapada, nome gigante atrás do produto.
- Vidro só nos botões flutuantes; folhas com texto são sólidas.
- Rolagem nativa com encaixe. Nunca travar a rolagem do cliente.
- Sem vídeo.

## Testar antes de entregar
Celular 390x844 e 360x640, computador 1440x860, modo escuro. Fluxo: montar, sacola, dados, revisar, WhatsApp. Painel: criar produto com foto, baixar `dados.js`, abrir de novo. Os scripts precisam continuar abrindo com dois cliques (sem `import`; o three.js fica na versão 0.159).
