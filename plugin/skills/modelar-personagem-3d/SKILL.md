---
name: modelar-personagem-3d
description: Cria, corrige e confere personagem ou criatura 3D para jogo, feito por código (Blender sem tela ou three.js). Use quando Mazoni pedir modelo 3D, evolução, mão, braço, pé, golpe ou animação de personagem, ou reclamar de braço inchado, mão para a frente, dedo solto, espinho mal conectado ou pé errado.
---
# Modelar personagem 3D

> **Pasta desta skill:** `${CLAUDE_SKILL_DIR}` (se o nome aparecer sem trocar, e a pasta onde esta este arquivo). Os comandos `ferramentas/...` e as pastas de modelo citadas abaixo ficam dentro dela. Rode pelo caminho completo, a partir da pasta de trabalho, e salve o resultado na pasta de trabalho, nunca aqui dentro. No Linux e no Mac, troque `python` por `python3`.


## Comando pronto (rode antes de mostrar qualquer modelo)
Precisa de `pip install bpy numpy pillow`. Leva cerca de 3 segundos por modelo.
1. `node ferramentas/ossos.mjs "<hub>/Criar jogos/mecha/esqueletos.js" cerne-2 ossos.json` tira os ossos do jogo. Em outro projeto, escreva o arquivo à mão: `{"B": [[ombro, cotovelo, pulso, ponta]], "P": [[quadril, joelho, tornozelo, chão]]}`, cada ponto `[lado, altura, frente]`.
2. `python ferramentas/confere_modelo.py modelo.json --ossos ossos.json --saida folha.png` lista os defeitos e desenha 6 lados com o defeito em vermelho. Aceita também `.glb`, `.obj` e o `.bin` da Cidade da Lua (`--forma 1|2|3`; nesse, encaixe não é medido).
3. **Abra a folha e olhe os 6 lados.** Zero defeitos não é aprovação: o comando não sabe se ficou bonito.
4. Se algo é de propósito (garra de louva-a-deus, braço de clava), use `--aceita frente` e diga isso ao Mazoni.

| Regra | O que acusa |
|---|---|
| `solta` | peça que não encosta no corpo |
| `encaixe` | base da peça aparecendo para fora de onde nasce, ou só encostada |
| `espeto` | espinho fino saindo de peça grossa, parece colado |
| `frente` | mão a mais de 12 graus ou cotovelo a mais de 9 à frente do ombro, parado |
| `inchado` | antebraço mais de 1,9 vez a parte fina do braço |
| `pe`, `toco` | pé no ar, tornozelo fora do pé, sola menor que o tornozelo |
| `equilibrio` | peso caindo fora dos pés |

Só esboço (frente, lado e costas do mesmo corpo, uns 10 a 30 segundos por bicho; `zits2.py` sai colorido em traço de quadrinho, que ele prefere, e `curios.py` sai a lápis): `python "Criar jogos/mecha/esboco/esboco.py" folha.png bigorna,manta`. Cada bicho é uma função curta em `curios.py`; copie uma e mude os pontos. Precisa de gcc, numpy e pillow. Bom para ele escolher antes de esculpir.

Para esculpir: `Criar jogos/mecha/blender/kit.py` (blocos talhados) e `cerne.py` (exemplo com 3 evoluções). Peças soltas durante os golpes: `Criar jogos/cidade/ferramentas/confere-soltos.mjs` no hub.

## Regras do Mazoni
- Defeito apontado: **corrigir o mesmo modelo**. Nunca responder com outro modelo nem com "3 opções" novas.
- Ele aponta um defeito num personagem: procurar o mesmo defeito em **todos** antes de responder.
- Um personagem de cada vez, as 3 evoluções dele, e só entra no jogo depois do ok.
- Nada de dedo realista. Mão é bloco, garra ou ferramenta, saída da mesma peça do braço.
- Não inventar o que ele não pediu.
- **As 3 evoluções têm que parecer o mesmo ser crescendo.** Antes de mostrar, pôr as três lado a lado, no tamanho certo entre elas, junto do desenho aprovado. Ligar por 4 ou 5 peças que vão até o fim (no Cerne: rosto, coroa de folhas, folhas grandes, espinho, cipó e cinta) e deixar a do meio com cara de jovem, não igual à última. Ele reclamou de evoluções "desconexas" quando isso faltou.

## Ordem do trabalho
1. **Silhueta**: blocos grandes, de frente e de lado, em preto. Se não dá para reconhecer, não detalhar.
2. **Pose parada**: braço cai do ombro, cotovelo na altura da cintura, pulso perto do quadril e só um pouco à frente. O lado é a vista que mostra o erro.
3. **Encaixes**: galho, dedo e espinho nascem largos e de dentro da peça maior; de preferência são a própria peça se abrindo.
4. **Conferir** com o comando, corrigir, conferir de novo.
5. **Detalhe** só depois, concentrado no rosto e na arma, com áreas lisas em volta.
6. **Golpes**: olhar cada um de frente e de lado no meio do movimento.
7. Mostrar ao Mazoni a folha com os 6 lados.

O porquê de cada regra, os números de golpe e as fontes estão em `ESTUDO.md`.
