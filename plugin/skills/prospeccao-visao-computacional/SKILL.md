---
name: "prospeccao-visao-computacional"
description: "Use para achar leads, escrever e-mail ou WhatsApp e montar oferta de visão computacional (leitura de contêiner, câmeras) para terminais, depots e transportadoras."
---

# Prospecção de visão computacional

> **Pasta desta skill:** `${CLAUDE_SKILL_DIR}` (se o nome aparecer sem trocar, e a pasta onde esta este arquivo). Os comandos `ferramentas/...` e as pastas de modelo citadas abaixo ficam dentro dela. Rode pelo caminho completo, a partir da pasta de trabalho, e salve o resultado na pasta de trabalho, nunca aqui dentro. No Linux e no Mac, troque `python` por `python3`.


## Comando pronto (use primeiro, não refaça)
`python ferramentas/leads.py proximos leads.csv -n 5` dá quem chamar, na ordem certa, com mensagem e link; `confere` acha empresa repetida com outro nome e lead sem motivo; `marca` registra; `resumo` conta por segmento. Não envia nada.

Mazoni vende, como freelancer, sistemas que leem código de contêiner por câmera e entregam o dado para o sistema do cliente.

## 1. Sigilo, antes de tudo

- Nunca cite o cliente atual dele, nem mostre prints, vídeos, telas ou números do projeto. O contrato exige autorização para portfólio, e a propriedade intelectual é do cliente.
- O que pode dizer: "sistema rodando em produção em um terminal da região".
- Se o lead pedir demonstração, proponha um teste com imagens do próprio lead.
- Não reaproveite código ou modelo do cliente atual numa oferta sem Mazoni confirmar que pode.

## 2. Para quem

Nesta ordem:

1. Depots de contêineres vazios.
2. Transportadoras de contêiner de Paranaguá e Itajaí.
3. Portos secos e CLIAs.
4. Operadores logísticos do PR, SC e SP.
5. Integradores de CFTV, como parceiros de revenda, com mensagem própria.

A lista está em `/mnt/project-files/leads/leads_visao_computacional.csv`. Confira nela `email_enviado` e `whatsapp_pendente` antes de qualquer contato, e não aborde a mesma empresa duas vezes por nomes diferentes.

Colunas: `empresa, segmento, cidade, UF, porte_estimado, site, telefone, email_publico, linkedin, por_que_e_lead, fonte, prioridade, email_enviado, whatsapp_pendente, fonte_contato, mensagem_whatsapp, link_whatsapp`.

## 3. Pesquisar um lead

1. Veja no site oficial o que a empresa faz com contêiner e onde há entrada e saída de veículos.
2. Escreva em `por_que_e_lead` um motivo específico, não genérico.
3. Use só contato público e anote a fonte. Não adivinhe e-mail. Sem contato, deixe vazio.
4. Verifique se a empresa mudou de nome ou foi comprada.

## 4. Mensagem

Curta, sobre o problema deles, com uma pergunta no fim. Base para adaptar:

> Oi, tudo bem? Meu nome é Mazoni, trabalho com visão computacional aqui na região de Curitiba.
> Hoje, na entrada de contêiner, muita empresa ainda digita o código na mão, e um dígito errado vira retrabalho. Eu desenvolvo um sistema que lê o código pela câmera, confere o dígito verificador e manda pro sistema de vocês.
> Já tenho um rodando em produção em um terminal da região. Como vocês fazem esse registro hoje?

Para integrador de CFTV, troque o foco: ele já instala as câmeras, e a leitura do contêiner vira um serviço a mais para oferecer ao cliente dele.

Mostre o texto antes de enviar. E-mail ou WhatsApp só sai com o ok do Mazoni para aquele envio. Se a pessoa recusar, agradeça e marque para não contatar de novo.

## 5. Oferta

- Faixa sugerida: implantação de R$ 5 mil a R$ 15 mil, mais mensalidade. Confirme com Mazoni antes de passar valor.
- Antes de propor, pergunte: quantos pontos de leitura, câmeras que já existem e se têm RTSP, luz à noite, volume por dia, tempo aceitável de resposta, sistema que recebe o dado e quem cuida do servidor.
- Sem GPU, o processamento pode levar minutos por passagem. Dimensione a máquina antes de prometer tempo real.
- Não prometa taxa de acerto. Proponha medir num teste com as imagens do cliente e combine o critério de aceite.
- Proposta: problema, escopo, o que fica fora, etapas, critério de aceite, prazo, valor, suporte e de quem é o código.

Concorrente a considerar: Pumatronix, de Curitiba, com câmeras de leitura de placas e códigos. O argumento do Mazoni é a adaptação ao processo do cliente e o atendimento direto.

## 6. Registrar

Atualize a planilha com data, canal e resultado. No resumo, diga quantos contatos, respostas, e-mails que voltaram e o próximo passo de cada lead ativo.