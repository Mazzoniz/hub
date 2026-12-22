# Som com gravações reais (sem gastar)
O Mazoni não quer som sintetizado com cara de IA. Modelo: `Anime Curtas/plantava-estrelas/audio.py`. Sons já escolhidos, links e trechos bons: `Anime Curtas/sons/FONTES.md`.

## Onde achar
- Freesound com licença Creative Commons 0 (confira na página de cada som; há muitos com crédito obrigatório ou proibidos para uso comercial). Sem conta, dá para baixar a versão `-hq.mp3`.
- Mixkit e Pixabay servem para efeitos. Evite música do Pixabay (pode gerar aviso de direitos no YouTube).
- Instrumentos: Splendid Grand Piano (domínio público) e VCSL (CC0), no GitHub.
- Mostre a lista com nome, fonte e tamanho e peça o sim antes de baixar. Os arquivos ficam só no PC; no Git vai o `FONTES.md`.

## Como montar
1. Ouvir não dá: ache os trechos pelo espectro (`showspectrumpic`) e pelos picos de volume.
2. Camadas separadas: ambiente, passos, roupa, objetos, música.
3. Um trecho diferente para cada passo ou golpe, colocado no quadro do contato. Os tempos saem da tabela `RT` do `cena.html`.
4. Corte os graves de cada gravação (a partir de 110 Hz; roupa, 260 Hz) e use fade em toda ponta.
5. A roupa é mais sentida do que ouvida. Reverberação grande só na música; ao ar livre, quase nenhuma.
6. Os efeitos precisam ficar perto do volume da música. Na primeira mistura sumiram, 20 dB abaixo do piano.
7. Silêncio é escolha: ação delicada sem música, e o ambiente cai no momento mais emocionante.
8. Final entre -17 e -16 LUFS, pico abaixo de -1 dB.

## Música que conta a história
Dê um instrumento a cada personagem. Em `casa-que-esperava`, o piano (ele) chama com quatro notas e a kalimba (ela) só responde durante a lembrança; no fim ele chama e ninguém responde. Lembrança não faz barulho: tire os efeitos dela.

## Ritmo
Emoção pede tempo: ação de cada vez, objeto importante uns 2 s na tela, frase final uns 3 s. A tabela `RT` (tempo do filme → tempo da pose) muda o ritmo sem redesenhar; vento e brilho usam o tempo real para não virar câmera lenta.
