# Mascotes no HUB 2027

Copie a pasta `mascotes/` para junto de `index.html`. Nada vem de fora. Os modelos vão em `.json` (o `.glb` em base64), porque o site não aceita `.glb`: depois de gerar um `.glb`, converta. Carregue `mascotes/mascotes.js` só quando precisar (857 KB, 225 KB compactado).

```js
const m = Mascotes.montar(el, {bicho:'nexo', estado:'boasvindas', lado:-1, mov:true});
m.tocar('missao');   // devolve uma promessa que termina com a animação
m.parar(); m.seguir(); m.destruir();
```

- `el` precisa de largura e altura. O canvas ocupa tudo, com fundo transparente. Para 112 px visíveis de bicho, use uma caixa de uns 150 px.
- `bicho`: `nexo`, `lume`, `byte` ou `dupla` (Nexo e Lume juntos, só com `dia`; caixa mais larga que alta). `lado`: 1 olha para a direita, -1 para a esquerda.
- `mov`: passe a chave de animações do app. Sem passar, segue o aparelho. Com `false`, mostra a pose final parada.
- Fora da tela e com a aba escondida, para sozinho. Sem WebGL ou sem arquivo, fica o `.webp`.
- Um mascote montado por vez. Ao trocar de aba, `destruir()`.

## Quem aparece
`Mascotes.QUEM[lugar]` devolve `[bicho, animação]` para: hoje, ingles, japones, instrumentos, ouvido, matematica, metas, biblia, libras, inteligencia, teclado, violino, lembretes, salvos, gastos, gastosResumo, contaPaga, passouLimite, metaGuardada, missao, aula, naoPassou, diaCompleto, voltou. `auto` quer dizer: o bicho que já estiver na tela; no início, alterne Nexo e Lume por dia.

## Falas
`Mascotes.fala(lugar, {nome, n, t, hora})`. Texto sempre fora do canvas. São sugestões, todas em `falas.js`.

## Byte
`Mascotes.analisar(S, hoje, {k, ini, fim, resta, ent}, {ini})` devolve `[{id, anima, texto}]` em ordem de importância. `k` vem de `gMes`, `ini` e `fim` de `gPer`, `resta` e `ent` de `gTot`; o último argumento é o `gPer` do mês anterior. Mostre uma frase por vez, com um botão para a próxima. Roda no aparelho; nenhum número sai dele.

## Dose
- Missão: 1,2 s. Aula: 2,4 s. Dupla: uma vez por dia, só quando fecha tudo.
- Área: toca ao abrir, uma vez por visita, e depois fica quieto.
- Nunca cobre botão. Toque no bicho repete; um botão de fechar guarda a escolha.
- Falta não vira cobrança: use `voltou`, sem contar os dias perdidos.
- Libras: o bicho só observa. Não criar sinal com a pata.
O porquê está em `pesquisa-mascotes-de-apoio.md`.

## Braços e objetos
O braço tem cotovelo: em `clipes.js`, `mao:{D:{em:'violao', p:[x,y,z], de, ate}}` diz onde a pata encosta, e `maoD.x|y|z` move esse ponto. Objeto carregado fica `em:'maoD'`. Todo objeto precisa estar na pata, no chão ou em cima de outro.

## Julgador (rode antes de mostrar)
`node julga.mjs x.png` passa todas as animações e acusa pata que não alcança, objeto solto no ar e corte na borda. `node salto.mjs y.png` acusa pulo entre animações. `node folha.mjs folha.png "c=nexo:violao,lume:biblia&n=6&s=300&l=-1" 1800 600` desenha os quadros: olhe, porque zero defeitos não é aprovação. As páginas `.html` ficam em `hubsite/`, junto da pasta `mascotes/`. Para gerar os modelos: `python bichos_hub.py`, `node pack.mjs outh hubsite/mascotes/`, `node embrulha.mjs hubsite/mascotes`.

Nada de mão nem dedos: Mazoni achou horrível. As patas são bolinhas de pelúcia, curtas, com almofadinhas que só aparecem quando a pata sai do chão. O objeto fica no chão, ao lado, ou abraçado; a pata só encosta. Não precisa fazer sentido, precisa ser fofo.

Julgue em tamanho grande: `bash grandes.sh` monta quadros de 600 px em /tmp/g1 a g5. Em miniatura, pata em forma de bola e braço atravessando objeto passam sem ser vistos.

## Pelo (`pelo.js`)
Mazoni achou a pele lisa "massinha". Nexo e Lume têm pelo em 18 camadas (12 no celular, menos se o aparelho for lento). O comprimento em cada ponto sai do `pack.mjs` (função `pelo`) e vai no quarto número da cor: curto perto dos olhos, zero no lenço. Byte não tem pelo: plástico e metal refletem uma sala (`reflete`, em `hub.js`). `sh gera.sh` monta tudo. O julgador demora: rode em partes, `node julga.mjs x.png "b=nexo&p=1"`.
Entrada do Nexo: só acena e pisca um olho, sem pular (pedido de Mazoni).
