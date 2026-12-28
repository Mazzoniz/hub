# Criar jogos (RPG de colecionar)

## O que é
RPG original no estilo de Curio Quest e Teeny Titans: andar pela cidade, colecionar personagens e batalhar em times de 3. Personagens, nomes e mundo são nossos.

## Regra
Nada de diabo: sem demônio, chifre, inferno, caveira ou parecido. Nada infantil: sem olhão, sorriso, luva, forma arredondada ou traço de desenho antigo.

## Arquivos
- `rpg-robos-evolucoes-3.pdf`: VERSÃO ATUAL, 7 famílias em pixel, uma por página: evoluções 1, 2, 3 e o veículo em que se transformam
- `mecha/linhas.js` (famílias e veículos atuais, usa peças de `bichos.js` e `racas.js`)
- `rpg-robos-evolucoes-2.pdf`: versão anterior, as evoluções estavam diferentes demais
- `rpg-robos-evolucoes.pdf`: versão anterior, as evoluções estavam muito iguais
- `mecha/racas.js` (modelos da versão 2, alguns ainda usados), `mecha/bichos.js` (peças comuns e modelos anteriores, alguns ainda usados), `mecha/evolucoes.js` (cenários e pixel), `mecha/folha3.html` (páginas; gerar com `node gerar.js pdf saida.pdf folha3.html`)
- `rpg-robos-meio-termo.pdf`: versão anterior, de onde saiu o estilo do Vigia: 6 robôs diferentes, cada um com seu cenário e seu desenho
- `mecha/turma.js` (os 6 robôs), `mecha/versoes.js` (cenário e desenho de cada um), `mecha/folha2.html` (páginas; gerar com `node gerar.js pdf saida.pdf folha2.html`)
- `rpg-robos-6-estilos.pdf`: versão anterior, o mesmo robô sério em 6 estilos ("foi tudo igual")
- `mecha/`: código das duas. `robo.js` (robô, caminhão e chefão em 3D, prontos para usar no jogo), `estilos.js` (os 6 acabamentos), `gerar.js` (imagens e PDF)
- `rpg-robos.pdf`: recusada por ser infantil, robôs que se transformam (código em `anos30/robos.html`, `robos.js`, `cenarios2.js`; gerar com `node gerar.js saida.pdf robos.html`)
- `rpg-6-versoes.pdf`: versão anterior, 6 visuais (código em `anos30/versoes.html` e `anos30/turma.js`; gerar com `node gerar.js saida.pdf versoes.html`)
- `rpg-estilo-anos-30.pdf`: versão anterior, tem personagens que saíram. Elenco, evolução e telas em estilo de desenho dos anos 30, clima adulto
- `anos30/`: código dessa versão. `tinta.js` (traço), `elenco.js` (personagens), `cenarios.js` (fundos), `gerar.js` (monta o PDF)
- `estilos-e-ideias-rpg.pdf` (primeira versão, recusada por ser infantil): 6 estilos, 4 temas e telas de exemplo
- `estilos/`: código dos desenhos. `desenhos.js` (2D), `cena3d.js` (bonecos e cenários 3D, dá para aproveitar no jogo), `folha.html` e `gerar.js` (montam o PDF: `npm install`, depois `CHROME=<navegador> node gerar.js saida.pdf`)

## Skill
nenhuma ainda

## Estado atual
Tema decidido: robôs originais, com chefões gigantes. ESTILO ESCOLHIDO por Mazoni: o do Vigia (pixel, máquina-bicho de um olho só, tomada pela natureza). Regra: lógica de família. Mesma cor, mesmo olho e mesma marca nas 3 formas; o corpo muda aos poucos (umas famílias quase não mudam, outras mudam bastante). Todos têm peças de veículo no corpo e viram um veículo. Vigito, Vigia, Vigiarca (aranha, jipe). Casquim, Cascudo, Cascorte (tartaruga, tanque). Fisguinho, Fisgo, Fisgarra (peixe, submarino). Bicota, Pernalta, Rasante (ave, jato). Broquinha, Brocão, Brocolosso (verme, perfuratriz). Tranquinho, Tranco, Trancaço (macaco, caminhão). Farinho, Faro, Farol (lobo, moto). Esperando ele dizer quais ficam. Nomes e poderes são sugestão.
- Ideia de luta: trocar de forma gasta a vez. Robô bate forte, máquina é rápida e desvia.

## Evolução dos personagens
- Do Curio Quest: tirar amostra (DNA) na vitória, pagar moedas para copiar (pode falhar), pontos de golpe a cada nível, 4 golpes, vantagem entre elementos.
- Do Laboratz: gastar soro (lá eram pílulas: 60 e 5 min para melhorar, 300 e 1 hora para evoluir) e continuar lutando enquanto espera.
- Ideia nossa: escolher entre dois caminhos na forma 3; níveis 10 e 25 para mudar de forma.
- Fontes: gamezebo.com/reviews/laboratz-review e touchtapplay.com (guia do Curio Quest)

## Próximos passos
- Fazer a primeira versão jogável com 6 personagens

## De onde veio
Projeto "Criar jogos" no Claude
