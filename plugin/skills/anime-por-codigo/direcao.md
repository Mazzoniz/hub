# Direção: como não ficar "duro e IA pura"

Origem: guia de animação 2D que o Mazoni mandou estudar (22/12/2026), resumido e comparado com os erros do `ultima-ficha`.
Ele achou aquele curta duro. Ler antes de animar qualquer personagem.

## O que deu errado no Última Ficha
| Erro | Conserto |
|---|---|
| Corpo movido por seno contínuo, sem peso | Poses-chave desenhadas à mão, com tempo próprio; o seno fica só para vento e respiração |
| Golpe e salto começam do nada | Preparar no sentido contrário, agir rápido, passar do ponto, acomodar |
| Cabeça, tronco, braço e casaco param juntos | Olhos, cabeça, ombro, tronco, braço, cabelo e casaco, cada um com atraso |
| Rosto de frente e parado, só pisca | Pupila, sobrancelha, pálpebra, boca e giro da cabeça mudam com a intenção; lados diferentes |
| Personagem colado no cenário | Sombra de contato, sombra projetada e a mesma luz no corpo e no chão |
| Tudo saturado e brilhando | Uma cor de destaque por cena; fundo mais apagado; conferir em cinza |
| Grama, partículas, câmera e corpo mexendo juntos | Um foco por vez; o resto quase parado |
| 17 cenas em 30 s | Menos planos, com pausa para ler a reação |
| Contorno e forma limpos demais | Traço com espessura variável e desenho levemente diferente a cada pose |
| Lia sempre inteira e de lado | Variar plano, ângulo, primeiro plano cobrindo parte e espaço vazio |

## Ordem de trabalho
1. Cada cena em uma linha: o que ela quer, percebe, sente e o que muda.
2. Poses principais em silhueta preta. Não deu para entender, refaz a pose.
3. Versão rascunho só com poses e tempos. Conferir ritmo antes de detalhar.
4. Passagens, atrasos e peso. Depois luz, sombra e textura. Efeito por último.
5. Conferir a ação quadro a quadro (tira de 12 a 24 quadros seguidos). Folha com um quadro por cena NÃO mostra se está duro.

## Tempos de partida (24 quadros por segundo; ajustar no olho)
- Golpe: preparar 8 a 12, segurar 2 a 4, golpe 2 a 3, passar do ponto 3, acomodar 8 a 14.
- Susto: olhos 2, cabeça 2 a 3 depois, ombro e tronco 3 a 4 depois, cabelo e roupa por último.
- Queda: comprime 2 a 3, volta 6 a 10. Pesado demora a sair e a parar.
- Personagem em 12 desenhos por segundo; câmera e luz em 24; golpe rápido também em 24.
- Reação importante: segurar pelo menos 12 quadros.

## Luta em 3D (modelo pronto: `Anime Curtas/ate-amanhecer`)
- Tela 2.39 com barras, uma lente e um foco por plano, algo desfocado na frente, luz de contorno. Mundo numa cor só; a cor quente guardada para a virada.
- Leia a luta de perfil. Alterne: aberto, mão, rosto, troca de golpes, choque de perto, voo, silêncio, virada.
- Mão: mostre fechada em torno de um objeto, com os dedos fechando um a um. Confira cada mão em plano fechado antes do render.
- No choque, prenda a mão do outro na própria lâmina (posição calculada pela espada), com a lâmina entre os rostos.
- Capa: malha de triângulos com vizinhos presos entre si. Varetas soltas viram tentáculos.
- Neblina demais deixa tudo leitoso: escureça e guarde o brilho para a luz principal.
- Desenho em GPU: uma única chamada da cena num só laço (marcha, sombra e contorno), senão o navegador não termina de preparar. Todo "espaço vazio" precisa de distância real até o objeto; valor fixo gera faixa preta.

## Perguntas antes de entregar
Tem peso? Sei onde olhar? Alguma coisa para? A pose explica sem legenda? Tirando brilho e partícula, ainda é boa?
