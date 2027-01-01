---
name: modelar-personagem-3d
description: Cria, corrige e confere personagem ou criatura 3D para jogo, feito por código (Blender sem tela ou three.js). Use quando Mazoni pedir modelo 3D, evolução, mão, braço, pé, golpe ou animação de personagem, ou reclamar de movimento de massinha, pele puxada, braço de dinossauro, pé escorregando, cara de IA, braço inchado, mão para a frente, dedo solto, espinho mal conectado ou pé errado.
---
# Modelar personagem 3D

> **Pasta desta skill:** `${CLAUDE_SKILL_DIR}` (se o nome aparecer sem trocar, e a pasta onde esta este arquivo). Os comandos `ferramentas/...` e as pastas de modelo citadas abaixo ficam dentro dela. Rode pelo caminho completo, a partir da pasta de trabalho, e salve o resultado na pasta de trabalho, nunca aqui dentro. No Linux e no Mac, troque `python` por `python3`.


## Comando pronto (rode antes de mostrar qualquer modelo)
Precisa de `pip install bpy numpy pillow` (o bpy 4.5 só instala no Python 3.11: `uv venv --python 3.11`). Leva cerca de 3 segundos por modelo.
1. Escreva os ossos num arquivo: `{"B": [[ombro, cotovelo, pulso, ponta]], "P": [[quadril, joelho, tornozelo, chão]]}`, cada ponto `[lado, altura, frente]`. `python ferramentas/exemplo.py boneco.json` cria um boneco simples e os ossos dele, para partir daí.
2. `python ferramentas/confere_modelo.py modelo.json --ossos ossos.json --saida folha.png` lista os defeitos e desenha 6 lados com o defeito em vermelho. Aceita também `.glb` e `.obj`.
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
| `dinossauro` | braço curto e dobrado para a frente |
| `some` | mais da metade do braço enterrada no corpo, de longe vira um risco |

## Julgar o movimento (rode antes de mostrar qualquer animação)
O conferidor acima só vê o boneco parado. Em 01/01/2027 um cogumelo passou no olho do Claude e Mazoni reprovou: "se move como massinha, braço de dinossauro". O juiz novo achou 37 defeitos nele.
1. Na página do personagem, use `filma` de `ferramentas/filme.js` e guarde em `window.FILME` (inclua `F.ossos`, no formato `B` e `P` acima).
2. `npm i playwright-core` e `node ferramentas/grava.mjs C:/caminho/pagina.html filme.json` (usa o Edge do PC).
3. `python ferramentas/confere_movimento.py filme.json` e `python ferramentas/confere_modelo.py filme.json --saida folha.png`: o mesmo filme serve aos dois.
4. Olhe os quadros lado a lado, grandes, de frente e de lado. Zero defeitos não é aprovação.

| Regra | O que acusa |
|---|---|
| `massinha`, `puxada` | peça que estica, amassa ou repuxa a pele |
| `patina`, `afunda`, `voa` | pé que escorrega, entra no chão ou não encosta |
| `tranco`, `emenda` | pulo seco entre quadros, ciclo que não fecha |
| `boia` | tudo balançando no mesmo ritmo, sem pausa |
| `gemeo` | os dois braços iguais e espelhados |
| `atravessa` | braço ou pé entrando em outra peça |
| `humano` | braço com cotovelo ou comprido, de gente (articulado e aprovado: `--aceita humano`) |
| `torto` | braço erguido com o cotovelo para cima, parece quebrado |
| `golpe` | sem aviso, lento, ou sem segurar a pancada |

Passe a função `juntas` ao `filma`, senão `humano` e `torto` não são conferidos. Ainda não vistas em caso real: `atravessa` e `emenda`. Não pega: feiura, falta de carisma, pouca semelhança com o desenho. **Defeito novo apontado por Mazoni vira regra nova aqui**, e a regra só vale depois de acusar o modelo que ele reprovou.

O que resolveu: cada membro é uma peça inteira presa na junta, nada de pele única esticando; nenhuma escala no corpo, o peso vem de agachar sobre as pernas; pé parado no chão enquanto apoia; um braço atrasado em relação ao outro; golpe com recuo, trava, batida curta e pausa; sombra de borda marcada com pincel, não degradê liso.

Para esculpir: `ferramentas/kit.py` (blocos talhados, cada peça presa inteira num osso) e `ferramentas/pecas.py` (caixa, cilindro, tubo, rocha, junta). O `exemplo.py` mostra o uso.

### Vários bichos na mesma página
- Peça com tamanho fixo diferente de 1: informe `escala` em `filma`, senão o juiz acusa massinha à toa. Perna articulada: use `filtro` para mandar só a ponta que pisa.
- Cada osso e placa é uma peça inteira. Perna com junta: calcule o joelho a partir do pé plantado, nunca estique.
- Ao trocar de bicho, zere a pose anterior: misturar a pose de um com a do outro faz peças sumirem. O filme não pega isso; clique na página trocando rápido.
- No ar, gire em volta do próprio meio, não do ponto mais baixo (dá tranco).
- `confere_modelo.py` foi feito para bicho de duas pernas em pé. Sentado, de quatro ou mais patas: compare com o desenho, no olho.

## Regras do Mazoni
- Defeito apontado: **corrigir o mesmo modelo**. Nunca responder com outro modelo nem com "3 opções" novas.
- Ele aponta um defeito num personagem: procurar o mesmo defeito em **todos** antes de responder.
- Um personagem de cada vez, as 3 evoluções dele, e só entra no jogo depois do ok.
- **Criatura não é gente** (01/01/2027): em bicho redondo o braço é um toco curto, liso e inteiro, sem cotovelo e sem mão, como no desenho.
- Nada de dedo realista. Mão é bloco, garra ou ferramenta, saída da mesma peça do braço.
- Não inventar o que ele não pediu.
- **As 3 evoluções têm que parecer o mesmo ser crescendo.** Antes de mostrar, pôr as três lado a lado, no tamanho certo entre elas, junto do desenho aprovado. Ligar por 4 ou 5 peças que vão até o fim e deixar a do meio com cara de jovem, não igual à última. Ele reclamou de evoluções "desconexas" quando isso faltou.

## Ordem do trabalho
1. **Silhueta**: blocos grandes, de frente e de lado, em preto. Se não dá para reconhecer, não detalhar.
2. **Pose parada**: braço cai do ombro, cotovelo na altura da cintura, pulso perto do quadril e só um pouco à frente. O lado é a vista que mostra o erro.
3. **Encaixes**: galho, dedo e espinho nascem largos e de dentro da peça maior; de preferência são a própria peça se abrindo.
4. **Conferir** com o comando, corrigir, conferir de novo.
5. **Detalhe** só depois, concentrado no rosto e na arma, com áreas lisas em volta.
6. **Golpes**: olhar cada um de frente e de lado no meio do movimento.
7. Mostrar ao Mazoni a folha com os 6 lados.

O porquê de cada regra, os números de golpe e as fontes estão em `ESTUDO.md`.
