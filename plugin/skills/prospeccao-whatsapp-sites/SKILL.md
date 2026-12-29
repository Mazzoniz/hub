---
name: "prospeccao-whatsapp-sites"
description: "Use para escrever ou enviar mensagem a lead de site, responder cliente, negociar preço, montar a fila do dia ou registrar respostas e recusas."
---

# Prospecção de sites pelo WhatsApp

> **Pasta desta skill:** `${CLAUDE_SKILL_DIR}` (se o nome aparecer sem trocar, e a pasta onde esta este arquivo). Os comandos `ferramentas/...` e as pastas de modelo citadas abaixo ficam dentro dela. Rode pelo caminho completo, a partir da pasta de trabalho, e salve o resultado na pasta de trabalho, nunca aqui dentro. No Linux e no Mac, troque `python` por `python3`.


## Comando pronto (use primeiro, não refaça)
`python ferramentas/leads.py fila lista1.csv lista2.csv --html fila.html` monta a fila do dia (no máximo 15) com botão que abre o WhatsApp; `lead lista.csv "nome ou final do telefone"` dá a próxima mensagem pronta; `marca lista.csv "nome" respondeu` registra; `preco` dá o texto com o preço válido hoje. Não envia nada. Conferir na lista real se as colunas foram reconhecidas.

Roteiro do Mazoni para vender site de entrada a negócio local, com a demo pronta antes do contato.

## 1. Regra principal

**Primeiro só "Oi, tudo bem?". O link só vai depois que a pessoa responder.** Nunca mande os dois juntos. Resposta automática conta como resposta.

Se Mazoni passar só um nome ou os últimos dígitos de um telefone, ele quer a mensagem daquele lead pronta para copiar. Ache o lead nas planilhas, diga em uma linha em que passo ele está e entregue a mensagem num bloco de código. Se houver dois parecidos, pergunte qual é.

## 2. Mensagem com o link (modelo aprovado)

```
Meu nome é Mazoni, trabalho com criação de sites aqui na região de Curitiba.
Vi que a <NEGÓCIO> tem <N> avaliações no Google, mas ainda não tem um site próprio. Então montei um modelo pra vocês verem como poderia ficar:
<LINK DA DEMO>
Ele já tem um botão pro cliente <AÇÃO> direto no WhatsApp de vocês. Se fizer sentido, ajusto com as fotos, os serviços e os preços reais. O que acha?
```

| Ramo | AÇÃO |
|---|---|
| Comida | escolher o que quer e pedir (troque "os serviços" por "o cardápio") |
| Oficina, guincho, reforma, serviços | escolher o serviço e pedir orçamento |
| Barbearia, salão, estética, pet | escolher o serviço e pedir o horário |

Antes de entregar, confira: artigo certo (a/o), nome como o cliente usa, número real de avaliações e link abrindo. Se o negócio já tem site, este texto não serve. O preço só entra quando perguntarem.

Tom: humano, simples e curto. Use "Meu nome é Mazoni", nunca "Aqui é o Mazoni".

## 3. Ritmo e envio

- O número já foi restringido em 09/12 e bloqueado para novas conversas em 12/12/2026, depois de uns 18 envios em 15 minutos. Use no máximo 10 a 15 conversas novas por dia, com vários minutos entre elas.
- Por padrão, quem envia é o Mazoni. Envie por ele só quando ele pedir aquele envio, no WhatsApp Web do Chrome dele, e para os leads que ele aprovou.
- Se o WhatsApp deslogar, avisar limite ou bloquear, pare, avise e salve os pendentes. Não tente contornar.
- Horário: 15h às 17h foi melhor (7 de 10 responderam). 12h às 14h foi o pior.
- Prioridade: 500 ou mais avaliações responderam mais (11 de 14). Automotivo, pet e serviços responderam bem. Comida responde, mas recusa mais. Estética não respondeu (0 de 5). A amostra é pequena, então trate como pista.
- Dois negócios do mesmo dono: mande só para um.

## 4. Preço

Confira a data de hoje antes de falar o preço.

- **Até 31/12/2026:** oferta de fim de ano, de R$ 469 por **R$ 297**.
- **A partir de 01/01/2027:** **R$ 469**. Não ofereça R$ 297 de novo sem o Mazoni pedir.
- Inclui domínio .com.br e hospedagem por 1 ano e ajustes com as fotos e os preços reais. Metade agora e metade na entrega (na oferta, R$ 148,50 cada).
- Renovação: **R$ 147 por ano**. Avise sempre, antes de fechar.
- Referência que ele usa: por fora, um site assim sai entre R$ 800 e R$ 1.500.
- Barbearia que quer agenda online: site + agendamento por R$ 600 a R$ 800 de entrada e R$ 89 a R$ 119 por mês, sem cobrar por barbeiro. É faixa sugerida: confirme com ele. Não prometa app nas lojas, maquininha ou nota fiscal.

## 5. Respostas prontas

Adapte ao que a pessoa escreveu. Não cole tudo de uma vez.

**"Quanto fica?" (até 31/12/2026)**
> Que bom que curtiu! Por fora um site assim sai entre R$ 800 e R$ 1.500. Comigo, como oferta de fim de ano, sai de R$ 469 por R$ 297 fechando até 31/12, já com o endereço próprio (tipo nomedoseunegocio.com.br) e a hospedagem do primeiro ano. Depois a renovação é R$ 147 por ano. Eu coloco as fotos e os preços de vocês e fica no ar em até 24h depois que eu receber o material.

**"Quanto fica?" (a partir de 01/01/2027)**
> Que bom que curtiu! Por fora um site assim sai entre R$ 800 e R$ 1.500. Comigo fica R$ 469, já com o endereço próprio (tipo nomedoseunegocio.com.br) e a hospedagem do primeiro ano. Depois a renovação é R$ 147 por ano. Eu coloco as fotos e os preços de vocês e fica no ar em até 24h depois que eu receber o material.

**"De onde tirou os dados?"**
> Pesquisei vocês no Google e montei com o que tá público lá: endereço, telefone, avaliações e mapa. As fotos e os preços ainda são de exemplo. Se gostarem, troco pelos de vocês.

**"Fez de graça?"**
> Essa demonstração fiz por minha conta, sim. Prefiro mostrar pronto do que ficar só falando. E quem usa o site é o cliente de vocês: ele procura no Google, vê os serviços e já chama no WhatsApp.

**"Já tenho iFood/Instagram"**
> Perfeito, eu coloco botão pra eles dentro do site. A diferença é que quem procura vocês no Google cai numa página com a cara de vocês e chama direto no WhatsApp.

**"E se eu quiser mudar algo?"**
> A manutenção fica comigo. Preço, foto ou horário, é só me mandar um WhatsApp que eu resolvo.

**"Faz mais barato?"**
> Te entendo, mas por menos eu não consigo. Já deixei abaixo do que cobram por fora, com domínio, hospedagem e alterações incluídos. O que dá pra fazer é metade agora e metade quando estiver no ar e vocês aprovarem.

**"Vou pensar"**
> Sem problema! Se quiser, ajusto alguma coisa na demo pra você mostrar pro sócio.

Até 31/12/2026, pode lembrar que o valor de R$ 297 vai até essa data. Volte a falar uma vez, 2 dias depois.

**"Não tenho interesse"**
> Tranquilo, obrigado pelo retorno! Vou tirar o modelo do ar. Se mudar de ideia, é só me chamar. Sucesso aí!

Não insista. Tire a demo do ar e marque a recusa.

**Fechou**
> Fechado! Me manda: 1) fotos do lugar e do trabalho de vocês, 2) serviços ou cardápio com preços, 3) horário, 4) links do Instagram e do iFood, se tiver, 5) CPF ou CNPJ e e-mail pra registrar o domínio no nome de vocês.

A chave Pix quem passa é o Mazoni. Nunca escreva uma.

## 6. Conduzir a negociação

1. Explique de onde veio a demo.
2. Mostre que quem ganha é o cliente do negócio.
3. Só então fale o preço, o que inclui e a renovação.
4. Não baixe o valor: explique o que está incluso e ofereça metade e metade.
5. Não crie urgência falsa, número sem fonte ou cliente que não existe.

Se quiser um dado: 96% leem avaliações do Google antes de comprar ou contratar (Decisão Local 2025, Reclame Aqui, 1.591 entrevistados).

## 7. Montar a fila do dia

1. Leia `leads/leads_setores.csv`, `leads_sites.csv` e `leads_barbearias.csv` em `/mnt/project-files/`.
2. Tire quem já recebeu, recusou, não tem WhatsApp ou já tem site. Confira também as marcações do painel, que podem estar mais novas que as planilhas.
3. Comece pelos pendentes de filas anteriores (`leads/fila_pendente_*.json`).
4. Ordene pela seção 3, corte em 10 a 15 e confirme que cada demo abre.
5. Entregue: ordem, negócio, ramo, avaliações, WhatsApp, link da demo e segunda mensagem.

## 8. Registrar

- Painel de prospecção: artifact privado "Painel de prospecção" (o link está na memória do projeto). Banco: coleções `enviados`, `respostas` (`resp`, `nresp`, `decl`) e `semwhats`.
- Mantenha as chaves dos leads ao atualizar os dados, senão as marcações se perdem.
- Em cada resultado, atualize o painel e a coluna `whatsapp_enviado`.
- Ao analisar um lote, compare ramo, horário e número de avaliações, e diga o tamanho da amostra.