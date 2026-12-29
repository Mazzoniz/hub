---
name: site-de-matematica
description: Use para planejar, construir ou criar aulas e questões do site de matemática (base, ENEM, ITA e Matemática Aplicada), ou para atualizar a pesquisa dele.
---

# Site de matemática

> **Pasta desta skill:** `${CLAUDE_SKILL_DIR}` (se o nome aparecer sem trocar, e a pasta onde esta este arquivo). Os comandos `ferramentas/...` e as pastas de modelo citadas abaixo ficam dentro dela. Rode pelo caminho completo, a partir da pasta de trabalho, e salve o resultado na pasta de trabalho, nunca aqui dentro. No Linux e no Mac, troque `python` por `python3`.


## Comando pronto (use primeiro, não refaça)
`node ferramentas/lista.mjs gera somar,porcento 12 lista.html` faz uma lista para imprimir (e PDF), com questões novas e respostas resolvidas; aceita um nível inteiro (`base`, `fundamental`, `medio`, `ita`, `aplicada`). `assuntos` mostra o que existe e `confere` refaz as contas do site.

Pasta: `Site de Matematica/`. Leia o resumo de `pesquisa/relatorio.md` e só a parte da tarefa. As notas ficam em `pesquisa/notas/`.

## Antes de escrever conteúdo oficial
- Copie BNCC, matriz do ENEM e programa do ITA do documento original. As notas trazem trechos lidos por ferramenta, que podem ter falhas.
- Confira se saiu versão nova: ENEM muda até 2028; o programa do ITA lido é o de 2026.
- Etiquete cada item: oficial (com ano), ferramenta útil ou sugestão do site.
- Nunca invente código da BNCC, habilidade do ENEM ou estatística. Nunca prometa aprovação.

## Questões
- Mazoni informou que tem permissão para questões do ENEM, ITA, ESA e parecidas. Use a original inteira, copiada do PDF, com prova, ano e número. Sem o PDF, escreva "baseada em" e diga que foi reescrita; não faça isso com o ENEM.
- As demais, escreva do zero, a partir da habilidade.
- Toda questão tem: enunciado, resposta, solução passo a passo, dicas em degraus, erros comuns e o que cada um revela, pré-requisito e origem.
- Confira a resposta por programa e procure enunciado ambíguo ou alternativa repetida.

## Mudar o site
- Degrau novo: aula e modelos em `site/js/modulos/<nível>.js`, lugar em `niveis.js`, cor, objeto e legenda em `visual.js`. Objeto novo em `objetos.js` e foto por `ferramentas/gerar-imagens.cjs`.
- Modelo novo de questão: devolve `digitar(...)` ou `escolher(...)`. Cada habilidade precisa dos dois formatos e de um problema com texto.
- Some em `testes/niveis.test.js` uma conferência que refaça a conta a partir do enunciado. Rode `npm test`.
- Veja no navegador com 360 px de largura, claro e escuro. Aumente a `VERSAO` em `site/sw.js`.
- Não mude `id` de habilidade nem nome de modelo: o progresso salvo das pessoas depende deles.

## Visual (escolhido por Mazoni, que achou a versão simples feia)
- Siga a skill `cardapio-digital-3d`: uma cor cheia por degrau, nome gigante e um objeto em 3D que explica o assunto e gira com o dedo.
- Os níveis e módulos aparecem logo na primeira tela.
- Textos de aula e questão em folha lisa. Vidro só nos botões flutuantes. Nada que prenda a rolagem.

## Aulas e revisão (propostas a testar, não resultados provados)
- Exemplo resolvido, problema para completar, prática sozinho. Quem já domina pula os exemplos.
- Aprendido: 4 acertos nas últimas 5, sem dica e em dois formatos. Guardado: acerto em questão nova após 7 dias.
- Revisão em cerca de 2, 7, 21 e 60 dias, sempre com questão nova.

## Jogo e lei
- Meta semanal, pausa livre e fim visível. Sem prêmio por tempo, sem prêmio sorteado, sem anúncio e sem rastreador.
- Uso sem cadastro, progresso no aparelho e cópia de segurança. No iPhone, sugerir pôr na tela inicial.

## Atualizar a pesquisa
Some a fonte em `pesquisa/research_sources.md` (endereço, data, oficial ou não, limite) e corrija o relatório no mesmo envio.
