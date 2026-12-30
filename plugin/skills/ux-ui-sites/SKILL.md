---
name: "ux-ui-sites"
description: "Use para criar, refazer ou gerar em lote sites de negócios locais (demos e clientes), com o padrão de UX/UI aprovado por Mazoni: cores, fontes, modelos por setor, botões, movimento e conferência."
---

# Sites de negócio local: padrão aprovado (v6 para serviços, v7 para comida, 09/12/2026)

> **Pasta desta skill:** `${CLAUDE_SKILL_DIR}` (se o nome aparecer sem trocar, e a pasta onde esta este arquivo). Os comandos `ferramentas/...` e as pastas de modelo citadas abaixo ficam dentro dela. Rode pelo caminho completo, a partir da pasta de trabalho, e salve o resultado na pasta de trabalho, nunca aqui dentro. No Linux e no Mac, troque `python` por `python3`.


## Comando pronto (use primeiro, não refaça)
`python ferramentas/site.py novo "barbearia" "Nome" pasta --whatsapp 41999999999 --bairro Centro --cidade Curitiba` entrega o site aprovado em um arquivo só, com cores, textos, fotos e itens do ramo. `setores` lista os 41 ramos. `lote leads.csv pasta` faz um site por linha da lista. `confere pasta` abre no Chrome, acusa erro e tira foto do PC e do celular: olhe as duas.
- Cliente que fechou: junte `--itens itens.csv --fotos pasta --final "Razão Social, CNPJ ..."`. Sai sem aviso de demonstração e só com fotos reais.
- Mudar texto, cor ou item: edite `pasta/dados.json` e rode `python ferramentas/site.py monta pasta`. Não escreva HTML à mão.
- O motor (`modelo/motor`) é a versão já montada. Para mudar a estrutura da página é preciso o código-fonte, que está no projeto "Vendas Zap" (seção 7). Só leia as seções abaixo se for mudar o visual ou criar um ramo novo (`modelo/setores.json`).

Mazoni aprovou este padrão depois de rejeitar versões com "cara de IA". Siga-o em todo site novo, mesmo quando a cor base não for azul. Referências de qualidade que ele citou: jpvintage.com.br, barbearianeiva.com.br, barbeariatiradentes.com.br e o rodapé de barbeariaoverall.com.br. Use como nível de acabamento, sem copiar marca, textos ou imagens.

Os caminhos `demos/...` ficam nos arquivos do projeto "Vendas Zap" (`/mnt/project-files/demos/`). Se não estiverem acessíveis, siga as regras abaixo e avise.

## 1. Cores: três cores, sóbrias e adultas

Cada site usa uma paleta de três cores na regra 70/20/10:

| Papel | Uso | Regra |
|---|---|---|
| Base (`--dom`) | topo, seções fortes (avaliações, agendamento) | quase preta, puxada para o tom do segmento. Nunca um azul ou roxo vivo: Mazoni achou o azul royal "infantil" |
| Neutro (`--neu`) | fundo das seções claras, cartão de agendamento | off-white quente |
| Destaque (`--acc`) | botões principais, faixa de chamada final, ícones | cor profunda e saturada (bordô, laranja queimado, tomate) |

A cor do texto sobre a base e sobre o destaque é calculada pela luminância (texto escuro se luminância > 0,33). O rodapé é `#121212`.

Paletas em uso (`gerador/app/paletas.py`):

- Barbearia: `#0E1A2B` / `#F2EDE4` / `#B3122B` (cores do poste de barbeiro em versão adulta)
- Hamburgueria e lanchonete: `#1C1512` / `#F3EDE3` / `#C2410C`
- Pizzaria, marmitaria e pastelaria: `#13201A` / `#F4EFE6` / `#B3261E`
- Padaria: `#1F1913` / `#F5EEE3` / `#B45309`
- Espetinho e churrasco: `#1A1410` / `#F2ECE2` / `#C2410C`
- Açaí: `#1B1024` / `#F3EEF5` / `#7C3AED`
- Estética: `#1E1A1C` / `#F5EFEA` / `#A8556A`
- Salão e esmalteria: `#1F1418` / `#F6EFEA` / `#B4235A`
- Confeitaria: `#24151A` / `#F7EFE8` / `#C2185B`
- Oficina, lava car e auto: `#111827` / `#EEF0F2` / `#E0A100`
- Pet shop: `#10201F` / `#F2EEE6` / `#0E7C6B`

Para um segmento novo, mantenha a mesma lógica: base quase preta no tom do ramo, off-white, e um destaque profundo que lembre o ramo.

## 2. Tipografia

- Títulos e nome do negócio: **Anton**, em caixa alta, grande e condensado (no estilo das barbearias profissionais).
- Texto: **Archivo** (400/500/600/800).
- O nome no topo ocupa até cerca de 40% da altura da tela. É quebrado em linhas de até 16 letras no PC e 11 no celular, com no mínimo 2 linhas, e cada linha é ajustada à largura. Deixe espaço para acentos (É, Ã), porque eles podem ser cortados.
- Não use: palavra destacada no meio do título, etiquetas em caixa alta acima dos títulos, numeração 01/02/03, traço longo e seta "→" em texto de botão.

## 3. Modelos por setor (cada ramo tem a sua estrutura)

Mazoni não quer todos os sites na mesma fórmula. As cores, a tipografia, os botões e o rodapé (seções 1, 2, 4, 5 e 6) valem para todos os ramos. A estrutura da página muda conforme o ramo.

- **Barbearia, estética, beleza, pet e oficina**: modelo v6 (`src/App.jsx`), com a estrutura descrita logo abaixo e agendamento.
- **Comida e fast food** (hamburgueria, lanchonete, espetinho, pizzaria, pastelaria, açaí, padaria, confeitaria, marmitaria): modelo v7 "vitrine" (`src/Food.jsx`), aprovado em 09/12/2026. O `main.jsx` escolhe esse modelo quando `svcTitle == 'Cardápio'`.
  - **Não é um sistema de pedido**, nas palavras dele: "não é SaaS, é site de entrada". Não use carrinho, contador, total nem barra "Ver pedido".
  - **Menu**: sempre sólido na cor base, com o botão "WhatsApp".
  - **Topo dividido**: à esquerda, o segmento e o bairro, o nome gigante, uma frase e os botões "Pedir pelo WhatsApp" e "Ver o cardápio". À direita, a foto do prato numa moldura com sombra sólida na cor de destaque, e um selo girando com "o mais pedido" e o preço. O selo abre o WhatsApp perguntando sobre esse item.
  - **Cardápio visual**: grade com foto grande, preço em etiqueta e o botão "Quero esse". No celular vira lista com a foto à esquerda, no estilo iFood. A mensagem é: "Oi! Vi o site da X. Poderia saber mais sobre o X-Bacon?".
  - **Carro-chefe**: faixa escura com foto e o nome gigante, mais o botão "Quero experimentar".
  - **Avaliações**: "N avaliações no Google" e 3 cartões (bem falada no bairro, retirada ou entrega, atendimento direto sem aplicativo).
  - **"Fale com a gente"**: mensagens prontas que abrem o WhatsApp, por exemplo "Poderia saber mais sobre os hambúrgueres?" (o plural muda com o ramo: as pizzas, os espetinhos...), "Quero fazer um pedido.", "Vocês entregam no meu bairro?" e "Qual o horário de hoje?".
  - Depois vêm "Onde estamos" (lista mais mapa), a faixa "Bateu a fome?", o rodapé Overall e o botão flutuante "Pedir".
- **Moda, roupa e beleza (loja)**: modelo "vitrine de moda" (`src/Moda.jsx`, 10/12/2026, primeira demo aguardando aprovação). O `main.jsx` escolhe esse modelo quando `svcTitle == 'Vitrine'`. Topo dividido com foto 4:5 e selo do Instagram, faixa rosa correndo com as categorias, vitrine por categoria sem preço com "Quero ver" (WhatsApp: "Poderia ver as opções de vestidos?"), faixa de destaque, "Como comprar" (Instagram, WhatsApp, retirar ou receber), nota real do Google com trechos reais de avaliações, mensagens prontas, local com horário real.
- **Próximos ramos**, ainda sem modelo próprio (veja a pesquisa em demos/referencias-reels.md):
  - **Dentista e estética**: topo calmo com agendar consulta e as avaliações logo abaixo.
  - **Academia**: planos com preço e um plano em destaque, mais aula experimental e grade de horários.
  - **Advocacia e contabilidade**: base escura com dourado, "Consulta gratuita" acima da dobra, selos e avaliações.

- **Barbearia "letreiro"** (`modelo/barbearia-letreiro/index.html`, 29/12/2026): Mazoni gostou, mas pediu para **guardar e não usar por enquanto**. Só use quando ele liberar. Página única em HTML puro, com a cor forte da marca no fundo (dourado `#D9A93A`, preto `#0E0D0B`), fonte Rokkitt, foto grande no topo, placa redonda com o preço igual ao letreiro da fachada, tabela de preços, plano mensal e "aberto agora". Os dados e as fotos do exemplo são da Ezau Barbershop, com as fotos só por link: troque tudo antes de usar em outro cliente.

## 3.1 Estrutura do modelo v6 (barbearia e serviços, nesta ordem)

1. **Aviso de demonstração** (barra fina preta no topo, com botão de fechar). Só nas demos.
2. **Menu fixo**: transparente sobre a foto e off-white translúcido ao rolar. Tem o nome, os links (Serviços ou Cardápio, Fotos, Como chegar) e o botão "Agendar" ou "Pedir" com ícone.
3. **Topo com foto real em tela cheia** e parallax leve. Por cima vai um degradê da cor base, da esquerda (opaca) para a direita (transparente). Depois vêm "Segmento em Bairro, Cidade", o nome gigante que entra linha por linha, uma frase curta, dois botões (WhatsApp e ver serviços) e o link "N avaliações no Google".
4. **Faixa listrada animada** (base, neutro e destaque) para barbearia e comida. Nos outros ramos, uma linha fina na cor de destaque.
5. **Serviços ou cardápio** em lista: nome, descrição pequena e preço em Anton, com a foto fixa ao lado no PC. **Sem efeito de hover** (Mazoni não gostou). Clicar num item marca ele no agendamento e rola até lá.
6. **Avaliações** (fundo base): título "N avaliações no Google" e 3 motivos com ícone em bolinha (estrela, relógio, pin), mais o botão "Ler as avaliações no Google".
7. **O ambiente**: mosaico de 4 fotos com alturas diferentes e cantos arredondados. **Não use galeria horizontal presa à rolagem**, porque trava e causa estranheza.
8. **Agendamento ou pedido** (fundo base): à esquerda, título, texto e lista com ícone (endereço, telefone, horário). À direita, um cartão em formato de ficha (recortes laterais e linha tracejada), com nome e escolhas em pílula, em que a seleção desliza (layoutId). O botão monta a mensagem e abre `wa.me`.
9. **Como chegar**: mapa do Google em iframe (com grayscale) e o botão "Abrir rota no Google Maps".
10. **Faixa de chamada final** na cor de destaque ("Bora marcar o próximo?" ou "Bateu a fome?") com botão de WhatsApp.
11. **Rodapé no estilo da Overall**: foto escura bem apagada ao fundo e 4 colunas (nome e descrição; Navegue com chevrons; Horário; Contato com ícones de pin, telefone e WhatsApp). Embaixo, uma barra com ©, o aviso de demonstração e fotos, e o botão "Voltar ao topo".
12. **Botão flutuante** de WhatsApp, que aparece depois do topo.

## 4. Botões e ícones

- Todo botão importante tem **ícone numa bolinha** (lucide-react, mais um SVG próprio para o WhatsApp), borda de 2 px, cantos totalmente arredondados e **sombra sólida deslocada** (4 px 4 px). Ao passar o mouse, o botão sobe e a sombra cresce. Ao clicar, ele afunda (scale 0,96). O ícone gira levemente no hover.
- Variações: `acc` (destaque), `light` (branco, para fundos escuros) e `ink` (preto com sombra de destaque).
- Ícones usados: CalendarCheck (agendar), Scissors ou UtensilsCrossed (serviços ou cardápio), Star (avaliações), MapPin, Phone, Clock, Navigation (rota), ChevronRight e ArrowUp.

## 5. Movimento

- **Rolagem suave com Lenis** (duração de cerca de 1,15) em dispositivos com mouse. Ela liga **mesmo com "efeitos de animação" desligados no Windows**, porque o PC do Mazoni tem esse ajuste e ele quer a rolagem suave.
- O nome entra linha por linha, a foto do topo tem parallax e o texto do topo some ao rolar. As seções aparecem com um fade curto ao entrar na tela.
- O botão principal do topo é magnético e segue o mouse de leve.
- Não use: hover com foto seguindo o cursor, galeria presa na rolagem, nem animação em tudo.
- **Microinterações** (reels de 10/12; a lista completa está em demos/referencias-reels.md):
  - O toque responde na hora (whileTap scale de cerca de .96).
  - Use mola ou ease, nunca movimento linear, e nada de parar seco.
  - Itens de lista entram em sequência curta, de 60 a 80ms entre um e outro.
  - O que abre cresce a partir de onde a pessoa tocou.
  - Botão de mudar algo (toggle ou pílula) passa um pouco do ponto e volta.
  - Alvos de toque com pelo menos 44px.
  - O que se usa toda hora não leva firula.
  - Em lista de planos ou preços, destaque o plano que se quer vender.
- **Componentes certos:**
  - **Skeleton loader**: fundo com brilho no lugar das fotos enquanto carregam.
  - **Toast**: aviso curto, por exemplo "Abrindo o WhatsApp...", ao tocar num botão de mensagem.
  - **Tooltip**: só para ícone sem texto.
  - **Modal**: evitar nas demos.

## 6. Fotos

- Fotos do **Unsplash** (licença livre para uso comercial), com hotlink `images.unsplash.com/photo-<id>?w=..&q=72&auto=format&fit=crop`. São 6 por segmento: topo, lateral dos serviços e 4 do mosaico. Use só imagens de `images.unsplash.com`, porque as de `plus.unsplash.com` são pagas.
- Sempre marque como ilustrativas ("No site final entram as fotos de vocês").
- Para achar IDs, use o navegador do PC do Mazoni em unsplash.com/s/photos/<termo> e leia os `img src` da página. O servidor não acessa o Unsplash.

## 7. Stack e geração

- **Vite + React 19 + Tailwind 4 + Motion (Framer Motion) + Lenis + lucide-react**, com build em **arquivo único** (`vite-plugin-singlefile`). Assim cada página abre direto pelo `file://` e funciona no GitHub Pages. Cada página tem cerca de 125 KB com gzip.
- O código fica em `demos/gerador/app` (src/App.jsx para o modelo v6 de serviços, src/Food.jsx para o modelo v7 de comida, main.jsx, index.css, paletas.py, gen.py). Use `demos/site-v1-backup` como fonte de dados do gen.py.
- Para gerar: `npm install && npx vite build && python3 gen.py dist/index.html <pasta_com_demos> <saida> [slug...]`. O `gen.py` lê os dados de cada lead (`window.__D` ou `const D` da v1), aplica paleta e fotos do segmento e grava `<saida>/<slug>/index.html`.
- As páginas publicadas ficam em `demos/site/<slug>/` (repositório `Mazzoniz/demos` no GitHub Pages). Antes de trocar, faça backup da pasta.
- Os dados por lead são: nome, bairro, cidade, uf, tel, wa, aval, maps, end, items (nome, descrição, preço), textos do segmento, seg, pal e photos.
- Ao escolher versões de pacotes, use as que têm pelo menos duas semanas.

## 8. Conteúdo e regras jurídicas mínimas

- **Nunca invente depoimentos, nota em estrelas ou prêmios.** Use só o número real de avaliações, com link para o Google.
- Nas demos: deixe claro que é um site de demonstração com dados públicos do Google, e que fotos e preços são ilustrativos.
- Num site de cliente fechado, inclua: CNPJ e razão social no rodapé, política de privacidade e termos simples, aviso de cookies se houver analytics, fotos com direito de uso, nenhuma coleta de CPF nem pagamento no site (o WhatsApp resolve) e contraste e textos alternativos acessíveis. A lista completa de 19 itens está em `demos/referencias-reels.md`.
- Textos curtos, do ponto de vista do cliente final, em português do Brasil, com verbos claros nos botões ("Agendar pelo WhatsApp", "Abrir rota no Google Maps").

## Os 10 pedidos para tirar a cara de IA (@hally_silvaa, visto em 29/12/2026)

Confira um por um antes de entregar uma demo nova:

1. **Sem etiqueta em cima do título.**
2. **Fonte com a cara da marca**, nunca a mesma em todos os sites.
3. **O título diz o que o negócio vende** ("Torta de limão feita hoje"), não frase vaga ("Feito para os momentos que importam"). Se o nome gigante for o título, a frase logo abaixo cumpre esse papel.
4. **Título grande**, e depois aumente mais um pouco sem cortar no celular.
5. **Cor forte da marca no lugar do bege.** Vale o veto do Mazoni a cor viva "infantil" (azul royal).
6. **Uma foto grande do produto no topo**, saindo da moldura quando der.
7. **Um botão só por tela**, com texto do cliente ("Quero a minha"), sem "Saiba mais".
8. **Sem os três cartões iguais** (Qualidade, Tradição, Carinho). Troque por informação útil ou apague.
9. **Nenhum número que o cliente não deu** ("+10 mil clientes"). Avaliações do Google só com o número real.
10. **Preço à vista**, em selo perto da foto. Só preço real: sem ele, use "Consulte" (o item 9 vence o 10).

## 9. Conferência antes de entregar

- Tire prints no PC (1440x900) e no celular (390x844) com Playwright. No servidor, as fotos e o mapa não carregam: troque as imagens por um placeholder com `page.route`.
- Confira: acentos do nome inteiros, botões do topo visíveis na primeira tela, rodapé sem corte e sem o botão flutuante por cima, nenhum erro de JavaScript.
- Mostre uma demo para o Mazoni aprovar antes de gerar em lote.