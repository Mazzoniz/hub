# Teen Titans Go / Teeny Titans (estudo de jogo antigo)

## O que é
Estudo do APK 1.2.7 do Teeny Titans (archive.org) para rodar localmente. Arquivos do jogo são de terceiros: só este contexto vai pro Git.

## Arquivos
- `RELATORIO.md`: relatório (fica no PC)
- `apk/`, `obb/`, `jogar/`, `tools/`

## Skill
`skills/rodar-jogo-antigo-no-pc`, `skills/descobrir-jogo-antigo`

## Estado atual (02/01/2027)
- O jogo roda no PC pelo atalho "Teeny Titans" (emulador do Android SDK) e no celular Galaxy S25 Ultra (Android 16), em português.
- APK único para o celular (jogo + OBB juntos, assinado com chave própria) em `apk_unico/`: `TeenyTitans-1.2.7-completo.apk` e `-S25.apk` (só arm64). Fica no PC, fora do Git.
- Duas correções foram necessárias para o Android 16 (detalhes no RELATORIO, seções 8.1 e 8.2):
  1. Fechava ao abrir: `NoSuchMethodError` no `onServiceConnected` de 3 argumentos. Corrigido no smali do `bitter.jnibridge.JNIBridge$a` + classe `Fix` em `classes2.dex`.
  2. Travava no carregamento com "Using memoryadresses from more that 16GB": o Unity 2017 rastreia só 5 janelas de 4 GB de memória. Corrigido com `libttm.so` (dlmalloc numa janela de 4 GB) e os imports de malloc da `libunity.so` redirecionados para ela.
- Essas duas correções servem para qualquer jogo Unity 2017/2018 IL2CPP que não abre no Android 16.

- Teto de level up aumentado para vida 160 e força 35 (antes 75/20), já instalado no celular. As mecânicas estão em `MECANICAS.md` (fica no PC).

- Combos de equipe religados: o objeto `TeamBonusStatGroup` do level8 vinha desligado (`estudo/ligar_combos.py`). Confirmado no celular.

## Próximos passos
- Jogar e ver se alguma parte ainda fecha (batalhas, loja). Se fechar, ler o logcat com o cabo.
- Passar as duas correções para a skill rodar-jogo-antigo-no-pc.

## De onde veio
Chats na pasta do projeto
