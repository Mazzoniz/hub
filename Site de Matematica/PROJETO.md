# Site de Matemática

## O que é
Site de matemática em português, pensado para o celular, em forma de jogo: da base do fundamental ao ENEM, ao ITA e a uma trilha própria de Matemática Aplicada I a VI.

## Arquivos
- `site/`: o site inteiro (nome provisório: Degrau), sem etapa de montagem. Precisa de um servidor: `npx http-server site`
- `site/js/niveis.js`: os 6 níveis, os módulos e a ordem dos degraus
- `site/js/modulos/`: aula, exemplo e questões de cada degrau novo, um arquivo por nível. `ajuda.js`: funções comuns
- `site/js/conteudo.js` e `questoes.js`: os 10 primeiros degraus, o treino do ENEM e as questões baseadas em ESA e ITA
- `site/js/aprende.js`: regras de "aprendida", revisão, teste inicial, correção e cópia de segurança
- `site/js/app.js`: telas. `mexe.js` e `figuras.js`: desenhos. `formula.js`: fórmulas. `conta.js`: contas exatas
- `site/js/visual.js`: cor, objeto e legenda de cada degrau. `objetos.js`: os objetos em 3D. `palco.js`: mostra e gira os objetos
- `site/lib/`: Three.js (licença MIT) e o kit 3D da skill `cardapio-digital-3d`
- `site/objetos/`: fotos dos objetos, para as listas e enquanto o 3D carrega. `node ferramentas/gerar-imagens.cjs [nomes]` refaz
- `site/estilo.css`: visual
- `site/sw.js`: uso sem internet. Aumente a `VERSAO` e confira a lista de arquivos a cada publicação
- `testes/`: `npm test` refaz as contas de milhares de questões sorteadas
- `plano-original.txt`: o pedido completo do Mazoni (em inglês), a visão final
- `pesquisa/relatorio.md`: conclusões e decisões recomendadas; `research_sources.md`: fontes; `notas/`: por assunto

## Skill
`skills/site-de-matematica`

## Estado atual
Segunda versão, 26/12/2026: visual refeito com cores cheias, nomes gigantes e objetos em 3D (Mazoni achou a primeira feia) e tela com todos os níveis e módulos. São 55 degraus: Base 12, Fundamental 9, Ensino médio 13, ITA 7 e Matemática Aplicada 14 (I a VI). O nível ENEM é treino de problemas e mistura. Cada nível tem teste próprio.

Mantém revisão, caderno de erros, meta semanal e as 5 questões baseadas na ESA e 5 no ITA. Testada em navegador com telas de celular simuladas e de computador, também sem internet. Falta testar em iPhone e Android de verdade e com alunos.

Mazoni informou em 25/12/2026 que tem permissão e contrato para usar questões do ENEM, ITA, ESA e provas parecidas. Sempre com crédito.

## No ar
https://mazzoniz.github.io/demos/degrau/ (cópia de `site/` na pasta `degrau/` do repositório `demos`), desde 28/12/2026, para Mazoni mandar a amigos. Para atualizar: `ferramentas/por-no-ar.sh <pasta do demos>`, depois commit e push lá.

## Limites
- As questões de ESA e ITA foram reescritas a partir de um resumo da prova, e as respostas recalculadas. As originais, palavra por palavra, dependem dos PDFs das provas.
- Ainda não há questão original do ENEM: pelo mesmo motivo.

## Próximos passos
- Receber os PDFs das provas e incluir as questões originais
- Aprofundar os módulos: cada um tem de 1 a 5 degraus e não cobre todos os assuntos do plano original (ver a lista em `site/js/niveis.js`)
