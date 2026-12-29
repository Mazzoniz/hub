---
name: "leitura-codigos-iso-6346"
description: "Use para criar, testar ou melhorar leitura de códigos de contêiner ISO 6346 por imagem ou vídeo, com detecção, OCR e validação, em qualquer projeto."
---

# Leitura de códigos ISO 6346

> **Pasta desta skill:** `${CLAUDE_SKILL_DIR}` (se o nome aparecer sem trocar, e a pasta onde esta este arquivo). Os comandos `ferramentas/...` e as pastas de modelo citadas abaixo ficam dentro dela. Rode pelo caminho completo, a partir da pasta de trabalho, e salve o resultado na pasta de trabalho, nunca aqui dentro. No Linux e no Mac, troque `python` por `python3`.


## Comando pronto (use primeiro, não refaça)
`python ferramentas/iso6346.py confere|corrige|digito|vota|mede`. No programa: `from iso6346 import valido, corrige, vota`. `vota` junta várias leituras do mesmo contêiner; `mede gabarito.csv leituras.csv --erros erros.csv` dá acerto por cenário, falsos, não lidos e as trocas mais comuns.

Guia geral, baseado em norma pública e técnicas conhecidas. Não traga para cá código, modelos, pesos, imagens, resultados ou dados de clientes. Em cada projeto, siga o contrato dele sobre dados e reutilização.

## Código e dígito verificador

Formato: 3 letras do dono, 1 letra de categoria (U, J ou Z), 6 números e 1 dígito verificador.

1. Dê valor às letras a partir de A=10, pulando 11, 22 e 33: A=10, B=12, K=21, L=23, U=32, V=34, Z=38.
2. Multiplique cada um dos 10 primeiros caracteres por 2 elevado à posição, de 0 a 9, e some.
3. Dígito = (soma mod 11) mod 10.

Exemplo para teste: CSQU3054383 é válido.

O dígito certo não prova a leitura: cerca de 1 em cada 11 textos errados passa por acaso. Marque como calculado qualquer caractere que não foi lido.

## Fluxo

1. Capturar os quadros e guardar a hora da captura.
2. Detectar a região do código com um modelo de detecção.
3. Recortar com margem e na resolução original.
4. Rodar OCR, testando texto horizontal, vertical e girado.
5. Corrigir confusões pela posição: letras nas 4 primeiras, números nas 7 últimas (O/0, I/1, S/5, B/8, Z/2).
6. Validar formato e dígito.
7. Combinar os quadros da mesma passagem por votação e gerar um evento por contêiner.

Pode haver mais de um contêiner na mesma passagem. Ignore textos sobrepostos pela câmera, como data e hora.

## Testar

1. Tenha um gabarito conferido. Sistemas de referência também erram, então confira as divergências na imagem.
2. Separe treino e teste por dia ou passagem, não por quadro, para não haver vazamento.
3. Compare a versão atual e a nova nos mesmos dados.
4. Conte por ocorrência: só é acerto se os 11 caracteres estiverem certos. Registre à parte falsos e não lidos.
5. Separe os resultados por cenário: dia e noite, parado e em movimento, horizontal e vertical, um ou vários contêineres.
6. Veja as imagens dos erros e classifique a causa: detecção, OCR, borrão, fora do quadro, agrupamento ou referência errada.

## Melhorar

- Ataque primeiro a maior causa de erro.
- Corrija a captura antes de treinar: foco, ângulo, luz e obturador mais rápido contra borrão.
- Treine com dados novos do tipo que falha e com autorização de uso.
- Aceite a versão nova só se ela acertar mais em dados nunca vistos, sem aumentar falsos nem passar do tempo permitido.
- Guarde a versão anterior e registre também as tentativas descartadas.

## Relatar

Informe acertos sobre total, falsos, conjunto usado e limites do teste. Não apresente resultado em fotos como desempenho ao vivo.