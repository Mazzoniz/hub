---
name: "reviver-jogo-com-servidor-morto"
description: "Use quando um jogo online antigo não abre porque os servidores foram desligados e o usuário quer jogar offline, ou quer ampliar e balancear um jogo já revivido assim."
---

# Reviver jogo com servidor morto

> **Pasta desta skill:** `${CLAUDE_SKILL_DIR}` (se o nome aparecer sem trocar, e a pasta onde esta este arquivo). Os comandos `ferramentas/...` e as pastas de modelo citadas abaixo ficam dentro dela. Rode pelo caminho completo, a partir da pasta de trabalho, e salve o resultado na pasta de trabalho, nunca aqui dentro. No Linux e no Mac, troque `python` por `python3`.


## Comando pronto (use primeiro, não refaça)
`node ferramentas/reviver.js novo pasta "Nome"` cria o servidor pronto (login, prêmio, save com cópia, dados e regras que recarregam com F5). Jogue, e `falta pasta` lista o que o jogo pediu e ninguém respondeu. `chances pasta` testa os sorteios e escreve o `CHANCES.md`.

Objetivo: manter o jogo original intacto e criar um servidor local que responde no lugar do oficial. Foi o caminho usado no Curio Quest.

## Regras no PC do usuário

- Responda em português do Brasil, em linguagem simples.
- Trabalhe em `C:\Outros\Claude Code\NOME DO JOGO`. Nunca use `C:\Users\Mazzo\OneDrive\Documentos`.
- Não abra nem clique em janelas enquanto o usuário pode estar usando o PC. Feche o que abrir para testar.
- Pergunte antes de instalar programas.
- Se o usuário cancelar, pare na hora, deixe o jogo funcionando e não apague nada sem pedido.

## 1. Confirmar o que falta

1. Decompile o cliente (JPEXS para Flash e AIR) e ache a conexão e o protocolo.
2. Liste todas as chamadas ao servidor, por módulo, num arquivo `chamadas_servidor.md`.
3. Separe o que está no cliente (telas, arte, textos) do que vinha do servidor (monstros, golpes, fases, lojas, cálculo de batalha).
4. Procure os dados originais: projeto de fãs no GitHub, wiki, fórum arquivado e outras versões do jogo no archive.org. Faça pedidos devagar, porque o archive.org bloqueia quem pede demais.
5. Diga ao usuário o que é original e o que terá de ser recriado.

## 2. Fazer a menor versão jogável

Monte primeiro uma fatia pequena: login automático, mapa, uma fase, poucos personagens, batalha, save e atalho na área de trabalho. Só amplie depois que isso funcionar do começo ao fim.

## 3. Separar em partes fáceis de editar

O usuário quer mudanças rápidas e baratas. Use esta estrutura:

- `jogar\dados\*.json`: personagens, fases, lojas, prêmios
- `jogar\regras\*.js`: batalha, captura, evolução, sorteios
- `jogar\servidor\chamadas\`: uma parte por módulo do servidor
- `jogar\MAPA.md`: onde fica cada coisa

O servidor deve recarregar dados e regras sem reiniciar. Em toda edição futura, leia o `MAPA.md` primeiro e abra só o arquivo necessário. Faça backup antes de reorganizar.

## 4. Balancear

Preferências do usuário:

- Prêmios, cartas e sorteios justos, com as chances escritas em `CHANCES.md`.
- Energia e moeda paga de graça, já que o jogo é offline.
- Sem trapaça e sem deixar tudo no máximo.
- Chance de captura fixa, sem subir a cada falha.
- Poder repetir fases já vencidas.

Mantenha as regras originais conhecidas, a menos que o usuário peça para mudar. Não invente como funcionava um modo sem registro: diga que não achou.

## 5. Ampliar o conteúdo

- Conte antes a arte que existe no jogo: personagens, ícones e mapas. Ela é o limite do que dá para criar sem desenhar.
- Use os nomes originais quando houver fonte.
- Aumente a dificuldade aos poucos e libere em sequência.
- Botões sem função devem ser listados ao usuário, não escondidos.

## 6. Testar e entregar

1. Teste as regras sem abrir janela.
2. Confirme que a mudança chegou ao servidor que o usuário está usando, não só à cópia de teste.
3. Confira se o save antigo continua abrindo.
4. Atualize `MAPA.md` e, se mudou alguma chance, `CHANCES.md`.
5. Diga o que mudou, onde aparece no jogo e se basta apertar F5 ou se precisa reabrir. Sem isso, parece que nada mudou.