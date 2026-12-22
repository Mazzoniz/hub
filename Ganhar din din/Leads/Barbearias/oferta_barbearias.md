# Barbearias: oferta, preços e mensagens de WhatsApp

Lista: `leads_barbearias.csv` (237 barbearias, 127 em São José dos Pinhais e 110 em Curitiba: Boqueirão, Alto Boqueirão, Sítio Cercado, Xaxim, Hauer, Uberaba, Cajuru). Levantado no Google Maps em 09/12/2026; cada linha tem o link do perfil na coluna `fonte`. 215 têm celular (41) 9xxxx, provável WhatsApp. As outras 22 são fixo: ligar ou procurar o WhatsApp no Instagram.

16 barbearias já estavam em `leads_sites.csv` e estão marcadas em `ja_em_leads_sites`. Mande só uma abordagem para elas.

## O que elas usam hoje (pelo link do perfil no Google)
- 143 não mostram sistema nenhum: agenda pelo WhatsApp/Instagram (14 delas têm link direto do WhatsApp no Google).
- 43 usam AppBarber, 12 CashBarber, 7 Booksy, 3 Trinks, e o resto se espalha em uns 15 apps menores (InBarber, BestBarbers, Frizzar, BarberCode, Gendo etc.).
- É uma estimativa: a barbearia pode usar um app que não colocou no Google.

## Como ler a planilha
- `alta`: sem sistema de agendamento e com 60+ avaliações. Tem movimento e ainda marca tudo na mão. Comece por aqui (64 leads).
- `media`: paga app e tem 60+ avaliações (argumento é preço fixo + marca própria), ou tem site próprio sem agendamento, ou não tem sistema e tem 20 a 59 avaliações.
- `baixa`: pouco movimento, ou já tem site e sistema (aí só cabem extras).

## Quanto os concorrentes cobram (2026)
| App | Mensalidade |
|---|---|
| Booksy | R$ 99,99 + impostos, mais R$ 20 por agenda extra ([Booksy](https://biz.booksy.com/pt-br/precos)) |
| Trinks | R$ 110/mês para 1 a 2 profissionais (R$ 76 no anual); 3+ sob consulta |
| AppBarber | R$ 79,90 (1 profissional), R$ 109,90 (2 a 5), R$ 164,50 (6 a 15) |
| Avec | R$ 88,90 (1 a 2 prof., anual); WhatsApp e pagamento são adicionais |
| BestBarbers (com app próprio) | a partir de R$ 299 |
| BarbeiroApp | R$ 29,90 a R$ 99,90 |

Fonte dos valores, exceto Booksy: [Hackceleration, 2026](https://hackceleration.com/pt/labs/melhor/sistema-para-barbearia). Confirme antes de citar um número para o cliente.

Conclusão: uma barbearia com 3 a 5 barbeiros paga entre R$ 110 e R$ 165 por mês e não tem nada com a própria marca. O link que o cliente recebe é do app.

## Pacotes sugeridos
1. **Site da barbearia** — R$ 450 de entrada + R$ 49/mês
   Uma página com fotos, serviços e preços, equipe, botão de WhatsApp, Instagram, mapa e domínio próprio (nomedabarbearia.com.br). Mesmo modelo do site de entrada.
2. **Site + agendamento** (carro-chefe) — R$ 600 a R$ 800 de entrada + R$ 89 a R$ 119/mês, **sem cobrar por barbeiro**
   Cliente escolhe barbeiro, serviço e horário no site. Painel simples para o barbeiro ver a agenda e bloquear horários. Confirmação e lembrete no WhatsApp. Lista de clientes.
   Para quem paga app: deixe a mensalidade igual ou menor que a atual. A vantagem é a marca própria e o preço que não sobe quando contratam mais um barbeiro.
3. **Extras** (R$ 30 a R$ 60/mês cada, ou entrada a combinar)
   - Clube de assinatura: plano mensal (ex.: "corte ilimitado" ou "4 cortes/mês") com cobrança recorrente por Pix ou cartão via Asaas ou Mercado Pago. Já há barbearias em Curitiba cobrando planos assim pelo Asaas.
   - Fidelidade: cartão digital (10º corte grátis) e mensagem de aniversário.
   - Comissão dos barbeiros: relatório do mês de quanto cada um fez e quanto recebe.
   - Caixa do dia: entradas por forma de pagamento, produtos vendidos, fechamento.
   - Mensagem automática para cliente sumido há 30+ dias.

Opção para fechar rápido: entrada de R$ 297 + mensalidade com fidelidade de 12 meses.

**Atenção ao lembrete por WhatsApp:** a API oficial do WhatsApp (Meta) cobra por mensagem enviada. Coloque esse custo na mensalidade ou limite o número de lembretes por mês. Disparar por número comum, de forma não oficial, pode fazer o número da barbearia ser bloqueado. Não prometa isso.

**Não prometa no começo:** app nas lojas (Play Store/App Store), maquininha integrada e nota fiscal. É o que os apps grandes têm e dá muito trabalho. Comece com site + agenda + lembrete e cresça a partir do que os primeiros clientes pedirem.

## Mensagens de WhatsApp
Mande uma mensagem só, das 13h às 16h de segunda a quinta (sábado é o dia mais cheio). Se responderem, mande um print do modelo já com o nome e as fotos deles. Marque `whatsapp_enviado` com a data.

**1) Para quem não tem agendamento (prioridade alta)**
> Oi, tudo bem? Aqui é o Mazoni, sou desenvolvedor aqui de São José dos Pinhais.
> Vi a [NOME] no Google, [X] avaliações, mandaram bem! Reparei que pra marcar horário o cliente precisa chamar no WhatsApp e esperar resposta.
> Eu faço um site com agendamento online pra barbearia: o cliente escolhe o barbeiro e o horário sozinho, e recebe lembrete no WhatsApp antes. Vocês param de responder "tem horário hoje?" no meio do corte.
> Posso te mostrar como ficaria com a cara da [NOME]? Sem compromisso.

**2) Para quem paga app (AppBarber, Trinks, Booksy, CashBarber)**
> Oi, tudo bem? Sou o Mazoni, desenvolvedor aqui da região.
> Vi que a [NOME] usa o [APP] pra agendamento. Funciona, mas o link é do app e a mensalidade sobe a cada barbeiro novo.
> Eu faço o agendamento dentro de um site com o nome de vocês (tipo [nome].com.br), com lembrete no WhatsApp e mensalidade fixa, sem cobrar por barbeiro. Eu mesmo ajudo a passar os clientes e horários.
> Quer que eu te mande uma simulação de quanto ficaria pra vocês?

**3) Para quem já tem site e sistema (extras, prioridade baixa)**
> Oi! Sou o Mazoni, dev aqui de SJP. Vi o site da [NOME], muito bom. Vocês já vendem plano mensal (tipo corte ilimitado)? Eu monto o clube de assinatura com cobrança automática no Pix/cartão e o controle de comissão dos barbeiros. Se fizer sentido, te mostro em 10 minutos.

Seja honesto se perguntarem: você trabalha sozinho, o sistema é feito por você e o suporte é direto no seu WhatsApp. Para barbearia pequena isso é vantagem, porque ela é atendida por uma pessoa e não por um call center.
