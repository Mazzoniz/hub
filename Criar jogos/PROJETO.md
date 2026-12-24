# Criar jogos (RPG de colecionar)

## O que é
RPG original no estilo de Curio Quest e Teeny Titans: andar pela cidade, colecionar personagens e batalhar em times de 3. Personagens, nomes e mundo são nossos.

## Regra
Nada de diabo: sem demônio, chifre, inferno, caveira ou parecido.

## Arquivos
- `rpg-6-versoes.pdf`: versão atual, 6 visuais para escolher (código em `anos30/versoes.html` e `anos30/turma.js`; gerar com `node gerar.js saida.pdf versoes.html`)
- `rpg-estilo-anos-30.pdf`: versão anterior, tem personagens que saíram. Elenco, evolução e telas em estilo de desenho dos anos 30, clima adulto
- `anos30/`: código dessa versão. `tinta.js` (traço), `elenco.js` (personagens), `cenarios.js` (fundos), `gerar.js` (monta o PDF)
- `estilos-e-ideias-rpg.pdf` (primeira versão, recusada por ser infantil): 6 estilos, 4 temas e telas de exemplo
- `estilos/`: código dos desenhos. `desenhos.js` (2D), `cena3d.js` (bonecos e cenários 3D, dá para aproveitar no jogo), `folha.html` e `gerar.js` (montam o PDF: `npm install`, depois `CHROME=<navegador> node gerar.js saida.pdf`)

## Skill
nenhuma ainda

## Estado atual
Esperando Mazoni escolher 1 das 6 versões: 1 Beco Preto e Branco, 2 Porto Afundado, 3 Poeira e Chumbo, 4 Fábrica Trovão, 5 Bichos de Rua, 6 Planeta Sucata. Sugestão: 5. Quer traço tipo Cuphead, menos infantil, e evolução igual a Curio Quest e Laboratz.

## Evolução dos personagens
- Do Curio Quest: tirar amostra (DNA) na vitória, pagar moedas para copiar (pode falhar), pontos de golpe a cada nível, 4 golpes, vantagem entre elementos.
- Do Laboratz: gastar soro (lá eram pílulas: 60 e 5 min para melhorar, 300 e 1 hora para evoluir) e continuar lutando enquanto espera.
- Ideia nossa: escolher entre dois caminhos na forma 3; níveis 10 e 25 para mudar de forma.
- Fontes: gamezebo.com/reviews/laboratz-review e touchtapplay.com (guia do Curio Quest)

## Próximos passos
- Fazer a primeira versão jogável com 6 personagens

## De onde veio
Projeto "Criar jogos" no Claude
