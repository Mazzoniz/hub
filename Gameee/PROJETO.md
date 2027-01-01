# Gameee (RPG de criaturas)

## O que é
Jogo nosso: andar pelo mapa, colecionar e comprar criaturas, lutar, evoluir em 3 estágios e vencer 3 taças. Referências de ideia: Pokémon FireRed (raridade, torneio, progressão), Teeny Titans (mapa, lojas, barra da luta), Curio Quest (criatura em desenho de tinta). Nada copiado deles. Nome provisório.

## Arquivos
- `src/dados/`: criaturas, golpes, mapa, pessoas, lojas, taças. Quase todo ajuste é aqui.
- `src/regras/`: luta, experiência, dinheiro, missões, salvamento. Sem tela, dá para testar sozinho.
- `src/arte/criaturas.js`: os 24 desenhos. Para usar um desenho pronto, pôr em `PRONTOS` com a chave `nome-estágio`.
- `src/mundo/`: mapa 3D e cena da luta. `src/telas/`: botões e janelas. `src/jogo.js`: junta tudo.
- `ferramentas/sons.sh` baixa e monta os sons; `ferramentas/montar.js` gera `pronto/Gameee.html`, um arquivo só, sem internet.
- Sons e jogo pronto não vão para o hub (ver `.gitignore`).

## Comandos (na pasta Gameee)
`npm install`, `sh ferramentas/sons.sh`, `npm run build`, `npm test`. Equilíbrio: `node testes/equilibrio.mjs` e `node testes/campanha.mjs`. Robô que joga pela tela: `node testes/robo.cjs 1 0 0` (minutos, criatura inicial, taças já vencidas).

## Skill
`sons-e-musica-livres` (sons). Mazoni pediu para não criar skill deste jogo.

## Decidido por Mazoni
- Luta com barra que enche, como Teeny Titans (01/01/2027).
- Três estágios por criatura. Os oito nomes: Nexo, Pingo, Musgo, Lume, Mimo, Tofu, Filo, Tiko.

## Escolhido pelo Claude, pode mudar
- Mundo em 3D com three.js e criaturas em desenho; roda no navegador, PC e celular, sem servidor. Por quê: abre num link, o mesmo código serve aos dois e cada desenho se troca sozinho.
- Que bicho é cada nome, os 5 elementos em roda, equipe de 3, evolução nos níveis 7 e 15, preços, mapa, nomes das pessoas.
- Raridade muda a dificuldade de achar, não a força: a soma dos atributos é 260 para todas.
- Criatura vencida segue o jogador por chance, que sobe a cada recusa. Vida volta entre lutas, menos na taça.

## Estado atual
01/01/2027: primeira versão completa, do começo à terceira taça.

## Próximos passos
- Aprovação dos desenhos, ou troca pelos dele.
- Ouvir os sons (o Claude não ouve) e acertar a dificuldade jogando de verdade.

## De onde veio
Projeto Gameee no Claude.
