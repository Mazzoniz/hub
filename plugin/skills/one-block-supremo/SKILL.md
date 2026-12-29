---
name: one-block-supremo
description: Fluxo de trabalho do mapa "One Block Supremo", o OneBlock para Minecraft Bedrock que o usuário criou (behavior pack + resource pack com Script API, gerado como .mcworld por build.py). Use sempre que ele pedir para mudar loot, baús (Sobrevivência, Comum, Raro, Épico, Mítico, Lendário), fases/biomas, tamanho de fase, missões/Livro de Missões, sacolas, AIOT, encantamentos, chances, gerar uma versão nova do mapa, ou falar de "meu mapa de Minecraft", "one block", "mcworld" ou "tabela do mapa", mesmo sem dizer o nome do mapa.
---

# One Block Supremo (Minecraft Bedrock)

> **Pasta desta skill:** `${CLAUDE_SKILL_DIR}` (se o nome aparecer sem trocar, e a pasta onde esta este arquivo). Os comandos `ferramentas/...` e as pastas de modelo citadas abaixo ficam dentro dela. Rode pelo caminho completo, a partir da pasta de trabalho, e salve o resultado na pasta de trabalho, nunca aqui dentro. No Linux e no Mac, troque `python` por `python3`.


## Comando pronto (use primeiro, não refaça)
`python ferramentas/mapa.py testa` abre milhares de baús e mostra as chances reais com exemplos. `python ferramentas/mapa.py gera` testa, sobe a versão e monta as duas versões (com e sem missões) em `One Block Supremo/prontos/`. Isso cobre os passos 2, 3 e 4 abaixo.

Mapa OneBlock com 18 fases/biomas, baús por raridade, modos de 1 a 4 jogadores (coop e ilhas), modo Ultimate depois de zerar, ferramentas AIOT e Livro de Missões. Baseado no One Block Survival de emywilk, para uso pessoal (não publicar nem distribuir).

## Onde está o projeto

Pasta `C:\Outros\Claude Code\One Block Supremo\` (dentro do hub de projetos). Uma cópia antiga ficou na pasta temporária da sessão "Mapa de Minecraft"; a do hub é a oficial.

```
One Block Supremo/
├── build.py                 # monta o .mcworld (precisa de Pillow)
├── world_template/level.dat
├── BP/                      # behavior pack
│   ├── manifest.json        # versão do pack (header, módulos e dependência do RP)
│   ├── items/               # aiot_*.json, bag_comum/rara/epica.json, quest_book.json
│   └── scripts/             # main.js, phases.js, loot.js, quests*.js, aiot.js, voidnether.js
├── RP/                      # resource pack (texturas geradas pelo build.py)
└── Tabela One Block Supremo.html   # tabela de fases, baús, chances e missões
```

- Fases, tamanhos e blocos que saem: `phases.js`
- Conteúdo e chances dos baús, encantamentos, prêmios: `loot.js`
- Missões e sacolas: `quests.js`, `quests_data.js`, `quests_names.js`
- Dependências: `@minecraft/server` 2.0.0 e `@minecraft/server-ui` 2.0.0, engine mínima 1.21.90

## Fluxo a cada mudança pedida

1. **Fazer a mudança** nos scripts.
2. **Testar na simulação** (rodar a lógica com Node e um mock da API do Minecraft). Abra vários baús/sacolas e mostre exemplos reais do que saiu, para o usuário sentir o equilíbrio.
3. **Subir a versão** em +1 no último número (ex.: 1.0.13 → 1.0.14) em todos os lugares do `BP/manifest.json` (header, módulos e dependência) e no `RP/manifest.json`. Sem isso o Bedrock reaproveita o pack antigo em cache.
4. **Gerar as duas versões** do mapa, sempre:
   - `One Block Supremo vX.Y.Z (com missões).mcworld`, nome no jogo "One Block Supremo"
   - `One Block Supremo vX.Y.Z (sem missões).mcworld`, sem os arquivos/itens/imports das missões, com nome de mundo diferente ("One Block Supremo (sem missões)") para as duas aparecerem juntas no jogo
5. **Atualizar a tabela** HTML com os valores novos.
6. **Commitar no hub** (só o código, o `.mcworld` não vai pro Git) e **copiar para `Downloads`** os dois `.mcworld` e a tabela, e **apagar as versões antigas** de lá para não misturar.
7. **Responder** em português, curto, com tabelas de antes/agora para as chances e os números. Diga sempre que foi testado só na simulação. Quando ele testar no jogo, ofereça ler o log de erros.

## Estado atual do equilíbrio (v1.0.13)

Use como ponto de partida. Se o código disser outra coisa, vale o código.

- **Floresta (fase 1):** 175 / 350 / 560 blocos (Rápido / Normal / Longo). 6 madeiras com folhas que não somem e dão mudas: carvalho, bétula, pinheiro, acácia, carvalho-escuro, selva.
- **Baú de Sobrevivência:** balde de lava, 1 gelo e 5 pães.
- **Épico e Mítico:** itens do bioma + 2 prêmios extras, nunca iguais, sorteados de uma lista que mistura equipamento e itens bons. Sem livros encantados.
  - Chance de equipamento vir encantado: Épico 30%, Mítico 45%. Cada encantamento entra com 65%, mínimo 1. Nível sorteado 2 vezes e fica o menor (nível I é o comum). Só item encantado ganha nome colorido ("Picareta Épica").
- **Lendário:** 1 a 2 comuns + 3 raros do bioma + 1 prêmio (totem 27%, elytra 20%, núcleo pesado, AIOT de netherite, lingote de netherite, maçã dourada encantada). Aparece a cada 12.000 blocos.
- **Fim de cada fase até a 18:** 1 moldura do portal do End + itens do bioma que terminou.
- **Missões:** capítulos Gerais, um por fase (18) e Ultimate. Progresso compartilhado no coop. Sacolas Comum/Rara/Épica com itens do bioma onde foram ganhas.

## Preferências do usuário

- Gosta de loot **dinâmico e variado**: chance em vez de garantido, nada repetido no mesmo baú.
- Não quer coisas fortes demais cedo (ex.: diamante não antes das Cavernas).
- Mudanças pequenas vêm em sequência rápida: aplique, gere e entregue, sem pedir confirmação para cada uma.
