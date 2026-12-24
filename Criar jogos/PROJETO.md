# Criar jogos (RPG de colecionar)

## O que é
RPG original no estilo de Curio Quest e Teeny Titans: andar pela cidade, colecionar personagens e batalhar em times de 3. Personagens, nomes e mundo são nossos.

## Arquivos
- `rpg-estilo-anos-30.pdf`: versão atual. Elenco, evolução e telas em estilo de desenho dos anos 30, clima adulto
- `anos30/`: código dessa versão. `tinta.js` (traço), `elenco.js` (personagens), `cenarios.js` (fundos), `gerar.js` (monta o PDF)
- `estilos-e-ideias-rpg.pdf` (primeira versão, recusada por ser infantil): 6 estilos, 4 temas e telas de exemplo
- `estilos/`: código dos desenhos. `desenhos.js` (2D), `cena3d.js` (bonecos e cenários 3D, dá para aproveitar no jogo), `folha.html` e `gerar.js` (montam o PDF: `npm install`, depois `CHROME=<navegador> node gerar.js saida.pdf`)

## Skill
nenhuma ainda

## Estado atual
Mazoni recusou a primeira versão ("muito pra criança") e pediu desenho tipo Cuphead, com evolução igual a Curio Quest e Laboratz. PDF novo feito, esperando opinião. Nome provisório: Beco da Meia-Noite.

## Evolução dos personagens
- Do Curio Quest: tirar amostra (DNA) na vitória, pagar moedas para copiar (pode falhar), pontos de golpe a cada nível, 4 golpes, vantagem entre elementos.
- Do Laboratz: gastar soro (lá eram pílulas: 60 e 5 min para melhorar, 300 e 1 hora para evoluir) e continuar lutando enquanto espera.
- Ideia nossa: escolher entre dois caminhos na forma 3; níveis 10 e 25 para mudar de forma.
- Fontes: gamezebo.com/reviews/laboratz-review e touchtapplay.com (guia do Curio Quest)

## Próximos passos
- Fazer a primeira versão jogável com 6 personagens

## De onde veio
Projeto "Criar jogos" no Claude
