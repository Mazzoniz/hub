---
name: "envio-eventos-api-rest"
description: "Use para criar, testar ou diagnosticar um programa que envia eventos JSON a uma API REST, com token, retentativas, fila e certificado SSL."
---

# Envio de eventos para API REST

> **Pasta desta skill:** `${CLAUDE_SKILL_DIR}` (se o nome aparecer sem trocar, e a pasta onde esta este arquivo). Os comandos `ferramentas/...` e as pastas de modelo citadas abaixo ficam dentro dela. Rode pelo caminho completo, a partir da pasta de trabalho, e salve o resultado na pasta de trabalho, nunca aqui dentro. No Linux e no Mac, troque `python` por `python3`.


## Comando pronto (use primeiro, não refaça)
Copie `ferramentas/eventos.py` para o projeto: já tem fila no disco, retentativa, token fora do log e certificado. `diagnostico config.json` diz em que ponto parou; `receptor` é a API de mentira; `python teste_eventos.py` prova 200, 409, 401, 422, 429, 500, lento, queda e reinício. Só mude o formato do evento.

Guia geral. A especificação e o contrato de cada projeto mandam. Não registre aqui endereços, tokens, formatos privados ou dados de clientes.

## Definir com a especificação

Endereço, método, autenticação, campos e tipos, fuso horário, tamanho máximo, respostas, retentativas, fila local e ambiente de teste. Se dois documentos se contradisserem, aponte a diferença e peça definição por escrito.

## Construir

- Gere um UUID por evento e mantenha o mesmo em toda retentativa.
- Use data ISO 8601 com fuso.
- Grave o evento localmente antes de enviar.
- Envie em separado do processamento principal, com timeout.
- Deixe endereço e token em configuração, fora do código e dos logs. Remova espaços e quebras de linha no fim do token.
- Imagem em Base64: confira se a API quer texto puro ou com prefixo `data:`, e o limite do corpo.
- Mantenha a verificação de certificado ligada.

## Respostas, se a especificação não disser outra coisa

| Resposta | Ação |
|---|---|
| 2xx | Concluído |
| 409 por evento repetido | Tratar como concluído |
| 400, 413, 422 | Não repetir; corrigir o conteúdo |
| 401, 403 | Parar e alertar; retomar após corrigir a credencial |
| 429, 5xx, timeout | Repetir com intervalo crescente e respeitar `Retry-After` |

Se houver fila, ela deve sobreviver a reinício, ter limite definido e nunca descartar eventos em silêncio.

## Testar

Use um receptor local que simule 200, 409, 401, 422, 500 e timeout. Confirme que o identificador não muda, que o programa principal não trava, que a fila volta após reinício e que o token não aparece nos logs. Só envie teste ao sistema real com autorização.

## Diagnosticar

Teste na máquina onde o programa roda, nesta ordem:

1. Existe evento para enviar?
2. O endereço e o token estão configurados?
3. O nome resolve no DNS?
4. A porta conecta?
5. O certificado é aceito?
6. Qual código HTTP e mensagem voltam?

Um endereço que não resolve fora da rede pode ser interno. Se o certificado for de uma autoridade própria, peça à TI responsável o certificado público dela (`.crt` ou `.cer`) e configure o programa para confiar nele. Nunca peça a chave privada nem desligue a verificação.

## Reenviar pendentes

1. Confirme conexão, certificado e credencial.
2. Conte os pendentes e peça confirmação, porque isso grava dados reais.
3. Reenvie poucos, confira, depois envie o restante com os identificadores originais.
4. Informe aceitos, recusados e restantes.