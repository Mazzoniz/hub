# Áudio para anotar ideias (uso pessoal, só no celular)

Marcas: [A] = página aberta (lida por extração automática). Nada foi citado só por resultado de busca. "Inferences" é opinião minha.

## 1. Falar ou digitar? Por que o áudio fica sem ser ouvido?

### Takeaway
Falar é cerca de 3x mais rápido para pôr texto curto no celular, mas o teste foi de frases copiadas, não de ideias. O problema do áudio é achar e reler: as pessoas ouvem em sequência e escrevem notas para não ouvir de novo.

### Cited Findings
- Stanford/Baidu, 48 universitários: fala 153 x teclado 52 palavras/min em inglês; 123 x 43 em mandarim. Erros que sobraram no texto: fala 1,30% x teclado 0,79%. [A] — [Ruan et al.](https://www.arxiv.org/pdf/1608.07323)
- Limites: copiar frases, sala silenciosa, servidor remoto, sem pontuação. [A] — [Ruan et al.](https://www.arxiv.org/pdf/1608.07323).
- Correio de voz: 76% procuram ouvindo mensagem por mensagem; 72% "quase sempre" anotam por escrito para não reouvir; 46% reouvem "cerca de metade das vezes". [A] — [SCANMail, 2002](https://www.cse.unr.edu/~sushil/class/ps/papers/p275-whittaker.pdf)
- Mesmo com 8 mensagens de ~30 s, as pessoas se perdiam e lembravam pouco do conteúdo. A maioria guardava o original, porque a entonação importa. [A] — [Whittaker et al., 1998](https://www.cs.columbia.edu/~julia/papers/Almost_i98_1002.pdf)
- Jotmail (só 9 usuários): notas escritas tinham em média 6,3 palavras, e mensagens com nota foram mais tocadas. Tocar do início foi 51% das ações, pular 43%, ir a um ponto pelo texto só 7%; em áudio curto, repetir tudo custa pouco. [A] — [Jotmail, 2000](https://core.ac.uk/download/13250423.pdf)
- Transcrição ruim ainda ajuda: com 76% de palavras certas, em 24% dos acessos ninguém tocou o áudio. Mas era cansativa de ler, e a busca foi só 1% dos acessos. [A] — [SCANMail](https://www.cse.unr.edu/~sushil/class/ps/papers/p275-whittaker.pdf)

### Inferences
- O que mais ajuda, em ordem: uma linha de texto (título) junto do áudio, data e duração visíveis, áudio curto, transcrição, pular 10-15 s, velocidade.
- O título deve ser opcional e pedido **depois** de gravar. Sem título: "Áudio de qui 14:32 · 0:48".

### Gaps
- Os estudos são de recados **de outras pessoas**, de 1998 a 2002. Não achei prova direta de que as pessoas "raramente ouvem" os próprios áudios: tratar como hipótese (recados eram bastante reouvidos).

## 2. O que os bons apps oferecem

### Takeaway
O comum é: pausar/retomar, título, pular, velocidade, apagar com recuperação e, quando existe, texto junto do áudio. Para uma pessoa só, falantes, resumo por IA, cortar e nuvem são dispensáveis.

### Cited Findings
- **Google Recorder:** pausar/retomar, renomear, grava com a tela apagada; apagar é permanente em todos os aparelhos. [A] — [Ajuda Pixel](https://support.google.com/pixelphone/answer/16267367?hl=en)
- Busca palavras e sons e edita a transcrição. Português (Brasil) só aparece na lista de "transcrever de novo", que pode usar servidores do Google, não na de tempo real. [A] — [Ajuda Pixel](https://support.google.com/pixelphone/answer/16267698?hl=en)
- **Apple Gravador:** velocidade, pular silêncio, melhorar som e ±15 s. [A] — [Apple, iOS 16](https://support.apple.com/en-bh/guide/iphone/play-it-back-iphebbd067ce/16.0/ios). Apagados ficam 30 dias por padrão. [A] — [Apple, iOS 16](https://support.apple.com/mr-in/guide/iphone/edit-or-delete-a-recording-iphc9bdaee83/16.0/ios/16.0)
- **WhatsApp:** pausar/retomar, onda sonora, ouvir antes de enviar, lembrar onde parou, 1,5x/2x (em 2022, citado para áudios encaminhados). [A] — [Meta, 2022](https://about.fb.com/news/2022/03/new-voice-message-features-on-whatsapp/)
- **Google Keep:** transcreve enquanto você fala; texto em cima, áudio embaixo. **Otter:** grátis até 300 min/mês e 30 min por gravação. [A, imprensa] — [Popular Science](https://www.popsci.com/diy/how-to-transcribe-voice-memos-into-text)

### Inferences
- **Obrigatório:** gravar, pausar, salvar, descartar; tempo na tela; ouvir, arrastar, voltar/avançar 10 s; título/texto; apagar com desfazer; baixar o arquivo.
- **Bom ter:** 1x/1,5x/2x, lembrar onde parou, barra de volume, áudio dentro da nota de texto, como no Keep.

### Gaps
- AudioPen não foi verificado; limites do Keep não achados em página oficial.

## 3. Como deve ser a gravação

### Takeaway
Tocar para começar e tocar para salvar, com tempo e volume visíveis, pausa e descarte. Salvar aos pedaços e supor que ligação ou troca de app pode silenciar ou cortar.

### Cited Findings
- Em ligação, "the call always receives audio", e app comum não captura. Dois apps comuns não gravam juntos: um recebe silêncio **sem ser parado**. [A] — [Android](https://developer.android.com/media/platform/sharing-audio-input?hl=en)
- Android 9+ entrega silêncio a app em segundo plano sem serviço em primeiro plano. [A] — [Android](https://developer.android.com/media/platform/sharing-audio-input?hl=en). Com serviço, é preciso declarar o tipo `microphone`, e ele não acessa o microfone se foi iniciado em segundo plano. [A] — [Android 11](https://developer.android.com/about/versions/11/privacy/foreground-services?hl=hi)
- `MediaRecorder` tem `pause()`/`resume()`. `start(ms)` entrega pedaços; sem isso, vem um bloco só no fim. Se a faixa termina, entrega o que tem e para. `audioBitsPerSecond` é só uma sugestão. [A] — [W3C](https://www.w3.org/TR/mediastream-recording)
- Opus para voz: 16-20 kbit/s (banda larga) ou 28-40 (banda completa). [A] — [RFC 7587](https://datatracker.ietf.org/doc/html/rfc7587)
- Por padrão o navegador pode apagar tudo do site sob falta de espaço, embora seja raro; `navigator.storage.persist()` protege. Apagar os dados do navegador apaga os áudios. [A] — [MDN](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria)

### Inferences
- Tamanho (conta: kbit/s × 60 ÷ 8, sem o invólucro):

| Taxa | 1 min | 100 áudios de 1 min |
|---|---|---|
| 24 kbit/s | 180 KB | 18 MB |
| **32 kbit/s (sugestão)** | 240 KB | 24 MB |
| 128 kbit/s | 960 KB | 96 MB |

- **Tocar, não segurar:** segurar serve para recado de segundos; ideia longa cansa a mão e soltar sem querer corta.
- Pedir `start(1000)` e gravar os pedaços no IndexedDB, como Blob; nunca em `localStorage`. Conferir `isTypeSupported` e guardar o tipo real.
- Ao sair da tela: pausar, salvar e avisar "Gravação pausada, toque para continuar". Também avisar se o volume ficar em zero por ~5 s.
- Descartar grava na lixeira: "Apagado. Desfazer", e lixeira de 30 dias.
- Pedir o microfone só no primeiro toque em Gravar; se negado, explicar como liberar e oferecer texto.
- Frase de privacidade: "O áudio fica só neste aparelho. Se apagar os dados do app, ele some." O backup do app precisa dizer se inclui áudio.

### Gaps
- Não achei estudo comparando tocar x segurar; é opinião.
- Não testei o app empacotado: microfone dentro do WebView pede permissão no app **e** repasse à página. Testar em aparelho real, com ligação e tela apagada.

## 4. Transcrição em português no aparelho

### Takeaway
Sim: o microfone do teclado é a melhor resposta simples para virar **texto**. Ele não guarda o áudio, e o ditado avançado, no aparelho, não lista português; não prometer "offline" nem "privado".

### Cited Findings
- **Gboard comum:** tocar no campo, tocar no microfone, falar. Há comandos de pontuação e nova linha, não em todos os idiomas. A página não diz se funciona offline. [A] — [Ajuda Gboard](https://support.google.com/gboard/answer/2781851)
- **Ditado avançado** (Pixel 6+, processado no aparelho, pontuação automática): inglês, francês, alemão, italiano, japonês e espanhol; **sem português**. [A] — [Ajuda Gboard](https://support.google.com/gboard/answer/11197787?hl=en)
- **SpeechRecognizer do Android:** provavelmente envia áudio a servidores, não é para reconhecimento contínuo e exige `RECORD_AUDIO`. [A, cópia antiga da documentação] — [Android](https://spot.pcc.edu/~mgoodman/developer.android.com/reference/android/speech/SpeechRecognizer.html)
- **Reconhecimento na web:** suporte limitado; em alguns navegadores o áudio vai a um servidor, salvo `processLocally`. [A] — [MDN](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition)
- **whisper.cpp:** tem exemplos para Android e navegador. Disco/memória: tiny 75 MiB/273 MB; base 142/388; small 466/852. [A] — [whisper.cpp](https://github.com/ggml-org/whisper.cpp)
- Palavras erradas em português (Common Voice 9 / FLEURS): tiny 35,2% / 20,1%; base 23,7% / 13,0%; small 12,5% / 7,3%. [A] — [Whisper, tabelas 11 e 13](https://arxiv.org/pdf/2212.04356)

### Inferences
- O Whisper só fica bom a partir do small, pesado demais para esta aba. Não incluir agora.
- Dois caminhos claros: **"Ditar"** (foca o campo e mostra "toque no microfone do teclado") e **"Gravar áudio"** (guarda a voz). A página não consegue apertar o microfone do teclado.
- Depois de gravar, oferecer "Escreva em uma linha do que se trata": substituto barato da transcrição.

### Gaps
- A documentação atual do SpeechRecognizer veio cortada: não confirmei português no reconhecimento local; depende do aparelho.
- Não achei medição de velocidade do whisper.cpp em celular comum com português, nem de erro do Gboard em português.
