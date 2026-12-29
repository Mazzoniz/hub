---
name: site-audio-maos-livres
description: Use para criar ou melhorar site de treino por áudio, como música, idiomas ou quiz falado, que funcione no celular com voz gravada em português e tela apagada.
---

# Site de áudio com mãos livres

> **Pasta desta skill:** `${CLAUDE_SKILL_DIR}` (se o nome aparecer sem trocar, e a pasta onde esta este arquivo). Os comandos `ferramentas/...` e as pastas de modelo citadas abaixo ficam dentro dela. Rode pelo caminho completo, a partir da pasta de trabalho, e salve o resultado na pasta de trabalho, nunca aqui dentro. No Linux e no Mac, troque `python` por `python3`.


## Comando pronto (use primeiro, não refaça)
`node ferramentas/audio.mjs treino casa 10 treino.mp3` grava um treino num arquivo só; `licoes` lista; `novo pasta "Nome"` cria outro site em cima do Near; `confere` vê se toda fala tem voz gravada e roda os testes.

O exemplo pronto é o Near, em `Tocar de Ouvido/site`. Reaproveite `som.js`, `sessao.js` e `progresso.js` em vez de refazer.

## Tela apagada
- Cronômetros e voz do navegador costumam parar com a tela apagada. Monte a sessão inteira (pergunta, pausa, resposta) como um único arquivo de áudio e toque em um `<audio>`.
- 20 minutos em mono, 24 kHz, dão uns 58 MB e montam em cerca de 1 segundo no PC.
- O celular só libera som depois de um toque: toque um silêncio curto no primeiro clique, no mesmo `<audio>`.
- Ligue os botões do fone e da tela de bloqueio com `mediaSession`. Botão de volume não responde nada.
- Nunca prometa que funciona. Compare o tempo fora com o tempo tocado e diga à pessoa se deu certo. Ofereça tela sempre ligada e baixar o áudio.

## Voz em português
- Kokoro (Apache 2.0) permite venda. Modelo nos releases do GitHub `thewh1teagle/kokoro-onnx`. Script: `Tocar de Ouvido/ferramentas/gerar-voz.py`.
- A voz solta um chiado no fim de palavras como "maior" e "Fá". O script já corta.
- Frase curta demais sai confusa: "O nome da nota é Fá" ficou claro, "É a nota Fá" não.
- Confira todas as falas por transcrição automática (whisper pelo `sherpa-onnx`) antes de entregar. Notas soltas confundem o transcritor; olhe o padrão dos erros.

## Sons
- Confira a licença na fonte antes de usar. Piano Salamander é CC BY 3.0: crédito obrigatório.
- Iguale o volume das notas e meça a afinação de cada arquivo.

## Conteúdo
- Regras e perguntas separadas das telas, com sorteio por semente, para testar tudo sem navegador.
- Escolha o próximo exercício pelo que a pessoa mais erra. Chute certo não conta como aprendido.
- Equilibre as respostas: "igual" e "diferente" devem sair metade cada.

## Antes de entregar
`npm test`, tela de 375 px sem rolagem lateral, treino completo, mãos livres até o fim, site sem internet, e por fim um celular de verdade.
