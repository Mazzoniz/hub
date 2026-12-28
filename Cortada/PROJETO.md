# Cortada (vôlei 3x3 para celular)

## O que é
Jogo próprio em Rust, inspirado na jogabilidade do The Spike Cross: vista de lado, 3 contra 3, você controla 1 jogador. Nome, personagens, ginásio, sons e código são nossos. Serve de base para testar mecânicas novas.

## Arquivos
- `Cortada.apk`: jogo pronto para instalar no Android (único APK liberado no Git, porque é nosso)
- `src/sim.rs`: regras, física e computador (mecânica nova entra aqui)
- `src/draw.rs`: ginásio, jogadores e bola
- `src/main.rs`: telas, botões e efeitos
- `web/page.html`: página que carrega o jogo e os sons
- `android/`: casca do APK. `chave.jks` assina o APK e fica fora do Git; sem ela o celular não aceita atualizar por cima
- `build.sh` (compila) e depois `apk.sh` (gera `dist/Cortada.apk`), em Ubuntu
- `tests_sim/bot.rs`: joga centenas de partidas sozinho para conferir o equilíbrio

## Estado atual
27/12/2026, versão 0.1: partida até 11, 3 posições, 3 dificuldades, treino e Laboratório. Falta testar em celular de verdade.

## Próximos passos
- Mazoni testar no celular e dizer as mecânicas novas
