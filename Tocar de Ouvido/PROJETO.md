# Tocar de Ouvido (site "Near")

## O que é
Site de treino de ouvido para teclado e mais 14 instrumentos, para quem começa do zero. Funciona em iPhone e Android, sem ligar o teclado ao celular e sem mensalidade. Para várias pessoas usarem; venda talvez bem mais à frente. O pedido completo do Mazoni é a visão final; aqui está a primeira versão.

## Arquivos
- `site/`: o site inteiro, sem etapa de montagem. Precisa de um servidor (não abre com dois cliques): `npx http-server site`
- `site/js/teoria.js`: notas, intervalos, escalas e acordes nos 12 tons
- `site/js/licoes.js`: as 21 lições, o sorteio das perguntas e o desafio (`alvos`: a nota que a pessoa procura no teclado depois de responder)
- Tela `#campos`: até 14 campos harmônicos (sete maiores, sete menores), com acordes ou notas. É a lição `meus-campos`, fora da trilha, com sequência própria: um campo de cada vez
- `site/js/midi.js`: teclado de verdade por USB ou Bluetooth. Não existe no iPhone nem no Safari
- `site/js/coro.js` e `vozes.js`: hinos a quatro vozes, sem instrumento (`ferramentas/gerar-coro.py` prepara partituras e sons). Vozes da FluidR3, CC BY 3.0: o crédito na Ajuda é obrigatório
- `site/js/instrumentos.js`: os 15 instrumentos (som, desenho na tela, dicas). `ferramentas/gerar-instrumentos.py` prepara os sons em `site/audio/inst/`
- `site/js/escrita.js`: entende as respostas escritas do modo difícil (não mostra o campo; a pessoa digita)
- `site/js/dicas.js`: passo a passo, dicas e caminho de oito semanas da tela `#dicas`
- `site/js/pontos.js`: pontos de cada tentativa e ranking das cinco melhores rodadas (só no aparelho)
- Tela `#hinos` e lições de hino: vozes, melodia ou instrumento (`cfg.ouvirHino`). O tom fica escondido até a pessoa pedir
- `site/js/hinos.js`: 16 hinos em domínio público, sem letra. Seis têm acordes simplificados (lições `hino-qual` e `hino-depois`); os outros entram nas vozes e na lição de achar o tom
- `site/js/falas.js`: tudo o que a voz diz. Mudou uma frase, rode `ferramentas/gerar-voz.py`
- `site/js/som.js`: junta piano e voz em um áudio só e toca
- `site/js/sessao.js`: monta o treino de mãos livres
- `site/js/progresso.js`: progresso, revisão e ajustes salvos no aparelho
- `site/js/teclado.js`: teclado que toca na tela (som ao vivo, vários dedos, letras do computador)
- `site/js/app.js`, `site/estilo.css`: telas e visual
- `site/sw.js`: funcionamento sem internet. Aumente a `VERSAO` a cada publicação
- `ferramentas/`: gravar a voz, preparar o piano, trocar o nome do site
- `testes/`: `npm test`

## Skill
`skills/site-audio-maos-livres`

## Estado atual
Primeira versão pronta: notas, dentro do tom, intervalos, acordes maiores e menores com inversões, campo harmônico (I, IV, V e depois os sete), teclado na tela, teclas que acendem com o som, animações de acerto e erro, mãos livres, download do treino em áudio. Testado em navegador e tela de celular simulada. Falta testar em iPhone e Android de verdade, principalmente com a tela apagada.

## Limites
- Ninguém pode garantir som com a tela apagada: depende do celular. O site avisa se funcionou naquele aparelho.
- Botão de volume só muda o volume.

## Próximos passos
- Teste no celular e ajustes
- Endereço próprio, para instalar na tela inicial e outras pessoas usarem
- Depois: baixo trocado (D/F#), progressões, sétimas, melodia, ritmo, técnica, teste de nível, outros timbres
- Por último: responder cantando

## Créditos e licenças (permitem venda)
- Piano: Salamander Grand Piano, de Alexander Holm, CC BY 3.0. O crédito na tela de Ajuda é obrigatório
- Voz: Kokoro, voz `pf_dora`, Apache 2.0
- Letras: Gabarito e Atkinson Hyperlegible Next, OFL
- Outros instrumentos: FluidR3, de Frank Wen, CC BY 3.0 (crédito obrigatório). Cavaquinho e ukulele usam sons de violão
- Hinos: compositor morto há mais de 70 anos (Lei 9.610, art. 41) e publicado antes de 1931. Ficaram de fora: A Mensagem da Cruz (protegida no Brasil até o fim de 2028), Grandioso És Tu, Porque Ele Vive e louvores atuais, como os do Get Worship

## Fontes das dicas
Pesquisa de 24/12/2026. A evidência é pequena e quase toda com músicos em formação; o caminho de oito semanas é uma sugestão nossa.
- Cantar e tocar de ouvido: https://journalhosting.ucalgary.ca/index.php/cjnse/article/view/75284/56372
- Sessões curtas: https://discovery.ucl.ac.uk/id/eprint/1507397/1/Barry2002Practicing151.pdf
- Misturar exercícios: https://ink.library.smu.edu.sg/soss_research/4316
- Prática de professores: https://sonarmusical.com.br/blog/como-tirar-musica-de-ouvido/ e https://www.riffloop.com.br/aprender/como-descobrir-o-tom-de-uma-musica

## No ar
https://mazzoniz.github.io/demos/near/ (cópia de `site/` na pasta `near/` do repositório `demos`). Para atualizar: `ferramentas/por-no-ar.sh <pasta do demos>`, depois commit e push lá.
