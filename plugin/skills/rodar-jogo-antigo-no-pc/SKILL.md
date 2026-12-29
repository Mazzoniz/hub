---
name: "rodar-jogo-antigo-no-pc"
description: "Use para analisar (engenharia reversa) um jogo antigo em Flash, Adobe AIR ou Android/Unity e deixá-lo jogável no PC, com atalho e progresso salvo."
---

# Rodar jogo antigo no PC

> **Pasta desta skill:** `${CLAUDE_SKILL_DIR}` (se o nome aparecer sem trocar, e a pasta onde esta este arquivo). Os comandos `ferramentas/...` e as pastas de modelo citadas abaixo ficam dentro dela. Rode pelo caminho completo, a partir da pasta de trabalho, e salve o resultado na pasta de trabalho, nunca aqui dentro. No Linux e no Mac, troque `python` por `python3`.


## Comando pronto (use primeiro, não refaça)
`python ferramentas/jogo.py analisa arquivo` diz a tecnologia, os endereços que usa e se depende de servidor (.swf, .apk, .xapk ou pasta). `python ferramentas/jogo.py flash jogo.swf pasta --ruffle pasta-do-ruffle` monta a pasta que abre com dois cliques e guarda o progresso em `saves/` sozinha.

Objetivo: sair de um link, nome ou arquivo de jogo e chegar a um atalho na área de trabalho que abre o jogo, com o progresso salvo.

## Regras no PC do usuário

- Responda em português do Brasil, em linguagem simples. Evite passos de console: entregue algo de clicar.
- Trabalhe em `C:\Outros\Claude Code\NOME DO JOGO`. Nunca leia, grave nem abra sessão em `C:\Users\Mazzo\OneDrive\Documentos`.
- Não clique nem teste em janelas enquanto o usuário pode estar usando o PC. Avise antes, teste sem som e feche janelas e abas no fim.
- Pergunte antes de baixar ou instalar programas novos.
- O padrão é jogar normalmente, sem trapaça. Só altere valores do jogo se o usuário pedir.
- Faça backup do save antes de qualquer mudança. Para remover algo, use o desinstalador ou a Lixeira e liste o que saiu.

## 1. Identificar a versão certa

- Confirme título, desenvolvedora, ano e versão. Jogos com nome parecido podem ser outro jogo: o "Chrome Wars Arena" do kbhgames é o Chrome Wars 2, não o primeiro.
- Descubra se o usuário quer só entender o jogo, jogar ou modificar. Se não disse, assuma jogar com progresso salvo e diga que assumiu isso.
- Procure também restaurações de fãs já prontas. Podem poupar o trabalho todo.

## 2. Descobrir a tecnologia

| Sinal | Tecnologia | Ferramenta |
|---|---|---|
| Arquivo `.swf` | Flash | JPEXS (ffdec) |
| Pacote Android que começa com `air.` | Adobe AIR, com SWF dentro do APK | JPEXS no SWF extraído |
| `libil2cpp.so` e `global-metadata.dat` | Unity IL2CPP | Il2CppDumper; ler os textos do metadata |

No AIR, prefira o APK ao iOS, porque a versão iOS é compilada para código nativo.

## 3. Ver se depende de servidor

Procure no código endereços, login e chamadas de rede. Separe anúncios e estatísticas, que podem falhar sem problema, do que o jogo exige para abrir.

- Não depende: siga para o passo 4.
- Depende e o servidor morreu: use a skill `reviver-jogo-com-servidor-morto`, se existir, ou explique que será preciso recriar o servidor.

## 4. Montar para jogar

### Flash

- Use o SWF original com Ruffle num servidor local de porta fixa. O save do navegador fica preso ao endereço, então mudar a porta faz o progresso sumir.
- Abra numa janela de aplicativo do navegador e crie um atalho na área de trabalho.
- Inclua botões de salvar e carregar e um backup automático numa pasta `saves`.
- O save é um SharedObject guardado no localStorage. Se uma edição de save não pega, veja se o código recria o save a cada abertura.
- Antes de trocar a versão do Ruffle, confirme que a nova lê o save existente.
- Se travar, desenhe no tamanho original e estique a imagem. Desenhar no tamanho da janela pesa em placa de vídeo integrada.

### Android

- Jogo compilado só para ARM não vira versão de navegador. Diga isso cedo e ofereça emulação.
- Crie um AVD com o emulador do Android SDK, instale o APK e copie o OBB, com o nome original, para `/sdcard/Android/obb/PACOTE/`. Se não funcionar, a alternativa é o MuMu Player.
- Faça o atalho ligar o emulador e abrir o jogo direto.
- Copie o save de `Android/data/PACOTE/files` a cada 2 minutos e guarde uma cópia com data ao fechar. Mantenha as 10 últimas e inclua um script de restaurar.
- Para português, veja primeiro se o jogo já tem a tradução. Se tiver, basta mudar o idioma do aparelho.

### Instalar no celular Android

1. Peça para ligar a Depuração USB, conectar um cabo que passe dados e tocar em Permitir.
2. Com o adb, escolha o aparelho físico, não o `emulator-`.
3. Instale o APK, copie o OBB e confira se o arquivo chegou.
4. Se aparecer `unauthorized`, peça para tocar em Permitir na tela do celular.

## 5. Testar de verdade

- Jogue: menu, uma partida inteira e loja. Medir com a janela parada ou escondida não mostra as travadas.
- Feche e abra de novo para confirmar que o progresso voltou.
- Se algo não foi testado, como o backup com um save real, diga isso.

## 6. Entregar

- Salve um `RELATORIO.md` na pasta do jogo com versão, tecnologia, local do save e o que foi mudado.
- Diga ao usuário, em poucas linhas, onde clicar, onde fica o progresso e o que falta.