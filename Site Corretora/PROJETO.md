# Site Corretora

## O que é
Site simples para corretora de imóveis, feito a partir da pesquisa em `pesquisa.md`. Ideia central: a planta de cada imóvel, desenhada na mesma escala, com as anotações sinceras de quem visitou.

## Arquivos
- `site/index.html`: início, lista com filtros, quero vender, como trabalho
- `site/imovel.html`: página de cada imóvel (`imovel.html?codigo=101`)
- `site/dados.js`: **tudo o que muda** (corretora, WhatsApp, imóveis, plantas e anotações)
- `site/site.js` e `site/estilo.css`: funcionamento e visual
- `pesquisa.md`: dossiê com as fontes

## Skill
`pesquisa-profunda` (dossiê). Visual: ideias de `ux-ui-por-ramo` e `frontend-design`.

## Estado atual
Demonstração pronta (29/12/2026), testada no celular e no computador. Corretora, imóveis, bairros e preços são inventados. Ainda não publicado.

## Próximos passos
- Dados reais em `dados.js`: nome registrado, CRECI, CPF ou CNPJ, endereço, WhatsApp
- Imóveis reais, com autorização escrita, medidas e fotos (`fotos: ['fotos/101-1.jpg']` em cada imóvel)
- Retrato da corretora e página de bairros
- Mapa com a área aproximada de cada imóvel
- Só depois dos dados reais: `demo: false` e apagar a linha `robots` dos três HTML
- Conferir com o CRECI do estado o nome e o tamanho do número

## De onde veio
Pedido do Mazoni: site de corretora sem cara de IA.
