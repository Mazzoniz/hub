# Site de Matemática

## O que é
Site de matemática em português, pensado para o celular, em forma de jogo: da base do fundamental ao ENEM, ao ITA e a uma trilha própria de Matemática Aplicada I a VI.

## Arquivos
- `site/`: o site inteiro (nome provisório: Degrau), sem etapa de montagem. Precisa de um servidor: `npx http-server site`
- `site/js/conteudo.js`: as 10 habilidades (aula, exemplo, o que vem antes) e as questões baseadas em ESA e ITA
- `site/js/questoes.js`: os modelos que sorteiam as questões, com dicas, solução e erros típicos
- `site/js/aprende.js`: regras de "aprendida", revisão, teste inicial, correção e cópia de segurança
- `site/js/app.js`: telas. `mexe.js` e `figuras.js`: desenhos. `formula.js`: fórmulas. `conta.js`: contas exatas
- `site/estilo.css`: visual, com as cores das barrinhas de Cuisenaire em escada
- `site/sw.js`: uso sem internet. Aumente a `VERSAO` a cada publicação
- `testes/`: `npm test` refaz as contas de milhares de questões sorteadas
- `plano-original.txt`: o pedido completo do Mazoni (em inglês), a visão final
- `pesquisa/relatorio.md`: conclusões e decisões recomendadas; `research_sources.md`: fontes; `notas/`: por assunto

## Skill
`skills/site-de-matematica`

## Estado atual
Primeira versão pronta em 25/12/2026: teste inicial, 10 habilidades (frações, porcentagem, proporção e regra de três), revisão, caderno de erros, meta semanal, treino no estilo do ENEM, 5 questões baseadas na ESA e 5 no ITA. Testada em navegador com tela de celular simulada, também sem internet. Falta testar em iPhone e Android de verdade e com alunos.

Mazoni informou em 25/12/2026 que tem permissão e contrato para usar questões do ENEM, ITA, ESA e provas parecidas. Sempre com crédito.

## Limites
- As questões de ESA e ITA foram reescritas a partir de um resumo da prova, e as respostas recalculadas. As originais, palavra por palavra, dependem dos PDFs das provas.
- Ainda não há questão original do ENEM: pelo mesmo motivo.

## Próximos passos
- Receber os PDFs das provas e incluir as questões originais
- Publicar em endereço próprio, para funcionar sem internet no celular
- Próximos degraus: negativos, equações, geometria e leitura de gráficos; depois ensino médio, ITA e Matemática Aplicada
