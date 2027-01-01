# Gameee (RPG de criaturas)

## O que é
Jogo nosso: andar pelo mapa, colecionar e comprar criaturas, lutar, evoluir em 3 estágios e vencer 3 taças. Referências de ideia: Pokémon FireRed (raridade, torneio, progressão), Teeny Titans (mapa, lojas, barra da luta), Curio Quest (visual e evolução das criaturas). Nada copiado deles. Nome provisório.

## Arquivos
- `src/dados/`: criaturas, golpes, mapa, pessoas, lojas, taças. Quase todo ajuste é aqui.
- `src/regras/`: luta, experiência, dinheiro, missões, salvamento. Sem tela, dá para testar sozinho.
- Arte nova: `src/arte/traco.js`, `criaturas.js` (por enquanto só Lume), `gente.js` e `src/mundo/cidade.js`; amostra em `testes/praca.html`. Arte antiga reprovada: `tinta.js` e `criaturas_v1.js`, apagar quando a nova entrar no jogo.
- `personagens-3d/`: os personagens em 3D aprovados, com animações. `personagens-3d.html` abre direto; `cogu1`, `cogu2`, `cogu3` e `vert.js` são os bichos; `desenhos/` são os originais de Mazoni. Montar: `npm install` e `python montar.py` nessa pasta. Ainda não estão no jogo.
- `personagens-3d-novos/`: mais 12 em 3D aprovados: Rocha 1 a 3, Raiz 1 e 2, Orbe 1 a 4, Nuvem, Tempestade e Fita (nomes provisórios). Têm shiny, parado, andar, pular e festa, sem ataque. `novos-3d.html` abre direto; `folha4.webp` é o desenho dele. Montar igual à pasta acima. Separado para não mexer nos seis aprovados.
- `personagens-3d-familias/`: mais 38 em 3D, 12 famílias (Caracol, Lagarto, Lesma, Salamandra, Pássaro, Caranguejo, Gárgula, Mariposa, Preguiça, Mergulhador, Origami e Camaleão; nomes provisórios), **esperando aprovação de Mazoni**. Shiny, parado, andar, pular e festa, sem ataque. `familias-3d.html` abre direto; `kit.js` é o motor comum e cada família tem o seu arquivo; `ref/` são os desenhos dele; `lista_c.py` tem nomes e recortes. Montar igual às pastas acima.
- Desenhos prontos: pôr em `PRONTOS` com a chave `nome-estágio`.
- `src/mundo/`: mapa 3D e cena da luta. `src/telas/`: botões e janelas. `src/jogo.js`: junta tudo.
- `ferramentas/montar.js` gera `pronto/Gameee.html`, um arquivo só, sem internet.
- O jogo pronto não vai para o hub (ver `.gitignore`).

## Comandos (na pasta Gameee)
`npm install`, `npm run build`, `npm test`. Equilíbrio: `node testes/equilibrio.mjs` e `node testes/campanha.mjs`. Robô que joga pela tela: `node testes/robo.cjs 1 0 0` (minutos, criatura inicial, taças já vencidas).

## Decidido por Mazoni
- Luta com barra que enche, como Teeny Titans (01/01/2027).
- Usar só o contexto que Mazoni mandou no projeto Gameee. Nada de gosto, estilo, sons ou regras de outros lugares do hub.
- Primeira direção de arte reprovada. Não se ganha criatura por vencer alguém.
- Personagens 3D aprovados e guardados (01/01/2027): Cogumelo 1, 2 e 3 e Vértebro 1, 2 e 3, com shiny, parado, andar, pular e festa. **Não mudar modelo nem movimento sem ele pedir.** Cogumelo 1 tem dois ataques: 1. Cabeçada, 2. Nuvem tóxica. Os outros cinco ainda sem ataque.
- Mais 12 personagens 3D aprovados (01/01/2027): Rocha 1 a 3, Raiz 1 e 2, Orbe 1 a 4, Nuvem, Tempestade e Fita. **Não mudar sem ele pedir.** Ainda sem ataque.
- Não criar skill deste jogo.
- Três estágios por criatura. Os oito nomes: Nexo, Pingo, Musgo, Lume, Mimo, Tofu, Filo, Tiko.

## Escolhido pelo Claude, pode mudar
- Mundo em 3D com three.js e criaturas em desenho; roda no navegador, PC e celular, sem servidor. Por quê: abre num link, o mesmo código serve aos dois e cada desenho se troca sozinho.
- Que bicho é cada nome, os 5 elementos em roda, equipe de 3, evolução nos níveis 7 e 15, preços, mapa, nomes das pessoas.
- Raridade muda a dificuldade de achar, não a força: a soma dos atributos é 260 para todas.
- Criatura vem da loja ou do prêmio das três taças. Vida volta entre lutas, menos na taça.

## Estado atual
01/01/2027: jogável do começo à terceira taça, sem sons e ainda com a arte antiga. Amostra da arte nova feita.

## Próximos passos
- Mazoni aprovar a amostra; depois refazer as outras 7 criaturas, o mapa e a luta nesse visual.
- Mazoni aprovar ou corrigir os 38 de `personagens-3d-familias/`. O Camaleão 3 ficou sem o galho do desenho, para poder andar.
- Personagens 3D: ataques dos outros cinco; colocar no jogo só quando Mazoni pedir.
- Escolher sons novos.

## De onde veio
Projeto Gameee no Claude.
