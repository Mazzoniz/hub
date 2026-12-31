# Estudo: desenvolvimento de jogos e modelagem 3D (29/12/2026)
"Medido" foi testado aqui. "Fonte" foi lido na página indicada. "Leitura" é conclusão do Claude.

## O que deu errado num jogo com 45 criaturas (encerrado em 31/12/2026)
- **Medido:** dos 29 Zits com braço no jogo, 28 têm o braço jogado para a frente parado (mão a mais de 12 graus do ombro ou cotovelo a mais de 9). O defeito que o Mazoni apontou no Cerne estava em quase todos, na posição dos ossos, e não na mão. Em alguns pode ser estilo (Gume, Vigia, Goela): só ele decide.
- **Medido:** nos três testes reprovados do Cerne o comando acusa braços para a frente (18 e 22 graus), antebraço 2,2 vezes mais grosso que o braço, e o espinho do ombro fino demais; na opção da tora, também a lasca com a base à mostra. No corrigido, não acusa nada disso.
- **Medido:** nos corrigidos ele ainda achou os olhos flutuando um fio à frente do rosto.
- **Limite:** os números de braço e inchaço foram acertados num personagem só, o mesmo usado na prova. São alarme, não lei. O pé que ele reprovou (dedos separados do pé) o comando não acusa sozinho; isso continua no olho.

## Modelo feito por IA: erros conhecidos
- Fonte: depois que o programa roda sem erro, o maior problema é peça desconectada e estrutura desalinhada; modelos da família do Claude tendem a "formas simples flutuando". Tentar de novo com a mensagem de erro melhora o funcionamento (de cerca de 70% para 97%), mas não a forma. https://arxiv.org/html/2606.01057v1
- Fonte: corrigir a partir do código que já existe funciona melhor que refazer; sem ele sai outro objeto. A IA olhando imagens deixa passar peça solta. Pedidos de posição podem levar 3 a 4 tentativas. https://arxiv.org/html/2508.08228v1
- Fonte: um crítico separado de quem modela ajuda, mas depois de umas 3 voltas a qualidade para ou piora. https://arxiv.org/html/2601.05016v1
- Leitura: por isso medir com programa, e não só olhar.

## Corpo
- Fonte: em pé, cotovelo na altura do umbigo, pulso logo abaixo do quadril, dedos no meio da coxa. De lado, o braço cai quase reto, o antebraço nunca fica vertical e o pulso para sobre o quadril. Pés embaixo do quadril. https://design.tutsplus.com/articles/human-anatomy-fundamentals-basic-body-proportions--vector-18254
- Fonte: parado, a linha do peso tem que cair dentro da área dos pés. https://www.cs.mcgill.ca/~kry/pubs/abc/abc.pdf
- Fonte: não basta a frente. Girar e ver lado e costas, passar do ângulo em que as peças parecem se tocar, e anotar o defeito com o nome da peça e a vista. https://root-nation.com/en/articles-en/services-en/en-why-a-front-view-is-not-enough-for-ai-generated-3d-game-characters/
- Fonte: em malha que dobra, pelo menos 3 voltas de linhas no cotovelo e no joelho. https://michael-vl.github.io/learning-wiki/blender/topology/
- Fonte: não detalhar antes de a forma ser aprovada; trabalhar o corpo inteiro por igual. https://studio.blender.org/blog/sprite-fright-sculpting-advice-for-production

## Leitura de longe
- Fonte: silhueta diz o papel do personagem; o maior contraste vai na área de perigo, pés e pernas mais escuros, áreas lisas de descanso, poucas cores. Teste: tirar a cor e desfocar. https://medium.com/@xavierck/character-readability-in-team-fortress-2-and-overwatch-68c41d454465
- Fonte: formas grandes primeiro, médias depois, detalhe pequeno por último e pouco. https://80.lv/articles/designing-a-stylized-creature-in-zbrush-blender-marmoset-toolbag

## Golpes
- Fonte: cinco partes: pose de abertura, aviso, golpe, pose final, volta. Aviso mais golpe pelo menos 0,34 s; pose final 0,17 a 0,24 s; a volta é a parte mais longa. https://www.gamedeveloper.com/game-platforms/anatomy-of-an-enemy-attack-in-dark-souls-3
- Fonte: golpe mais forte pede aviso mais longo; segurar a pose depois do golpe para dar tempo de ver; cabelo, pano e membros chegam atrasados. https://www.gamedeveloper.com/production/the-12-principles-of-animation-in-video-games
- Fonte: pausa no impacto de uns 0,06 a 0,1 s, maior no golpe forte; quem apanha treme muito, quem bate treme pouco, e o tremor vai sumindo. https://wikidocs.net/461505 e https://forum.godotengine.org/t/game-feel-checklist-for-godot-4-hit-stop-trauma-shake-coyote-time-and-more/145340.md
- Leitura: braço no lugar quando parado deixa o golpe parecer mais forte, porque há de onde sair.

## Jogo
- Fonte: antes de produzir em quantidade, definir o que é divertido, como cada peça é feita e o critério para passar adiante. https://www.gamedeveloper.com/game-platforms/what-you-should-take-out-of-pre-production
- Fonte: protótipo largo e simples do jogo todo antes de polir uma parte. https://www.wayline.io/blog/vertical-slices-kill-indie-games-2024
- Fonte: testar cedo, com 1 a 5 pessoas (3 costumam bastar), uma pergunta por vez, e agir em pelo menos uma coisa a cada teste. https://media.gdcvault.com/gdc2026/Slides/Cronin_Brian_PlaytestingProcessForUltraSmallTeams.pdf
- Fonte: tabela de fraquezas em trios (pedra, papel, tesoura), de 6 a 9 tipos, sem tipo neutro. https://ilgingell.itch.io/journeymon-quick-start/devlog/990534/journeymon-devlog-2-designing-a-type-chart
- Fonte: no celular, limitar a nitidez a 2 vezes, menos de 1.000 desenhos por quadro, no máximo uma luz com sombra (opiniões de fórum); triângulo com mais de 10 pixels de área. https://discourse.threejs.org/t/what-are-your-best-practices-for-keeping-three-js-scenes-performant-on-mobile-devices/95775.md e https://developer.android.com/games/optimize/geometry
- Leitura: o erro de processo foi fazer 45 de uma vez. O certo era aprovar um personagem inteiro, transformar as regras em conferência e só depois repetir.
