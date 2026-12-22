# Cardápio Digital

## O que é
Site de cardápio que rola como o TikTok: um produto por tela, em 3D, com visual inspirado na Apple. O cliente gira o produto, abre para ver por dentro, tira e põe ingredientes (o 3D muda junto), monta a sacola e manda o pedido pelo WhatsApp. Não usa vídeo (decisão do Mazoni).

## Arquivos
- `site/index.html`: abra com dois cliques para ver, funciona sem internet
- `site/dados.js`: loja, produtos, preços, horários e bairros. É o único arquivo que muda de uma loja para outra
- `site/modelos.js`: os 10 desenhos 3D, feitos por código
- `site/cena.js`: luz e câmera
- `site/app.js`: rolagem, montar, sacola, Pix e WhatsApp
- `site/painel.js`: painel do dono (endereço do site com `#painel` no final)
- `site/estilo.css`, `site/fontes/`, `site/lib/`: visual, letras e bibliotecas livres (three.js e qrcode-generator, licença MIT; letras com licença OFL)

- `site/modelos-cafe.js`: mais 17 desenhos (sorvetes, xícaras, bolos, waffle, salgados)
- `cereja-cafe/`: versão só para ver e escolher, 28 produtos, inspirada no Cherry's Sorvete & Café (@cherryssjp, São José dos Pinhais). Não é o cardápio oficial: nome, produtos e preços são de exemplo
- `impresso/`: cardápio de papel "Cereja", 8 páginas A4 em PDF. Produtos e preços de exemplo; fotos livres listadas em `CREDITOS.md` (as fotos ficam fora do Git)
- `sincroniza.sh`: copia melhorias de `site/` para as lojas, sem mexer no `dados.js` delas

## Dois modos (`modo` no `dados.js` ou no painel)
- `ver`: a pessoa toca em "Quero este" e mostra a lista no balcão. Nada é enviado
- `pedir`: sacola e pedido pelo WhatsApp

## Skill
`skills/cardapio-digital-3d` (site) e `skills/cardapio-impresso` (papel)

## Estado atual
Pronto nos dois modos, com loja de demonstração ("Boca Cheia"). Testado em telas simuladas de celular e computador; falta testar em celular de verdade.

## Limites
- O painel salva só no aparelho do dono. Para valer para todos: Baixar dados.js e trocar o arquivo no site.
- O pedido chega como mensagem de WhatsApp. O site não confirma pagamento Pix sozinho.

## Próximos passos
- Pôr nome, WhatsApp, Pix e produtos reais no painel
- Publicar em um endereço próprio e gerar os QR codes das mesas

## O que a pesquisa mostrou
- Uber Eats e DoorDash também criaram telas de descoberta no estilo TikTok.
- Apple: vidro só nos botões que flutuam, nunca no conteúdo; painéis com texto são sólidos.
- Baymard: apps de comida falham em mostrar alergênicos, opções e filtros. Aqui eles ficam na tela do produto e na busca.
- Rolar é bom para descobrir e ruim para achar: por isso há também a lista completa com busca.

## De onde veio
Projeto "cardapio digital" no claude.ai, dezembro de 2026
