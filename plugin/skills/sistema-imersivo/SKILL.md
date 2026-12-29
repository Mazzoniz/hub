---
name: sistema-imersivo
description: Deixa sistema, painel ou app com cara de sistema de verdade, com ícones vivos, animações e transições que imergem. Use quando Mazoni pedir sistema, painel, controle, planilha com cara de app, ou disser que ficou com cara de site.
---
# Sistema imersivo

> **Pasta desta skill:** `${CLAUDE_SKILL_DIR}` (se o nome aparecer sem trocar, e a pasta onde esta este arquivo). Os comandos `ferramentas/...` e as pastas de modelo citadas abaixo ficam dentro dela. Rode pelo caminho completo, a partir da pasta de trabalho, e salve o resultado na pasta de trabalho, nunca aqui dentro. No Linux e no Mac, troque `python` por `python3`.


## Comando pronto
`node ferramentas/novo.cjs "Nome" "Hoje,Tarefas,Metas" saida.html` cria a base em um arquivo só: menu lateral no PC, barra embaixo no celular, telas com transição, lista que marca, progresso e botão de animações. Depois troque a lista de exemplo e os ícones pelos do assunto.
Num sistema que já existe: cole `ferramentas/movimento.css` e `ferramentas/movimento.js`.
Exemplo completo, com modo foco e relógio: `Estudos 2027/estudos.html` no hub.

## Quando não usar
Site de negócio local é `ux-ui-sites`. Não misture: Mazoni recusou o padrão de site num sistema (29/12/2026).

## Cara de sistema
- Abre direto no que fazer agora, sem capa nem propaganda.
- Menu sempre à vista, painéis com título e ícone, números que são da pessoa.
- Um ícone por assunto, repetido no menu, na lista e na tela dele. Ícones Lucide.
- No celular, botão repetido em lista vira só o ícone, para o texto caber.
- Tela vazia diz o que vai aparecer ali.

## O que imerge
1. O toque responde na hora: encolhe um pouco e volta com mola. Nada linear.
2. A tela nova entra do lado para onde a pessoa foi. O cartão tocado vira o topo da tela.
3. A lista entra em sequência, de 50 a 80 ms entre itens, só ao abrir a tela.
4. O que abre nasce de onde a pessoa tocou.
5. O ícone do menu se mexe do jeito dele: o sino balança, o livro abre.
6. Marcar desenha o risco, e a barra anda do valor antigo ao novo.
7. Festa e vibração só ao concluir algo.
8. Modo foco: tela cheia, só o tempo e o que está sendo feito.
9. O que se usa toda hora não leva firula.
10. Botão para desligar as animações. O PC do Mazoni tem as do Windows desligadas e ele quer ver as do sistema, por isso começam ligadas.

## Conferir
Celular 360 e 390 px, PC e modo escuro, com os textos reais. Sem rolagem para o lado e sem erro. Olhe as fotos da tela: os testes passam mesmo com texto espremido.

## Os 10 detalhes do reel (@jorgedaweb), num sistema
Pulsar ao confirmar; cartão que expande na própria tela; ícone que troca com desfoque; elástico; revelar com máscara; escurecer e desfocar o fundo; nada de firula no uso frequente; botão grande perto do polegar (44 a 48 px); um botão principal por tela; resposta em menos de 100 ms e transição de 150 a 300 ms.
Aplicados no Estudos 2027, menos o elástico de arrastar, porque lá nada se arrasta.

## De onde veio
Reel "10 detalhes de design", resumido na skill `ux-ui-por-ramo` da conta do Mazoni, e as microinterações de `ux-ui-sites`. Aqui fica só a parte que serve para sistema.
