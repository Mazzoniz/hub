import { numeros, fundamental, medio, ita, aplicada } from './modulos/index.js';
// As 10 habilidades, com aula, exemplo e exemplo para completar. A ordem é sugestão do site.
// bncc: só códigos cujo texto foi lido no documento (ver pesquisa/notas/bncc_enem.md).
// completar.resp é [de cima, de baixo] ou um número.
const PRIMEIROS = [
  {
    id: 'ideia', nome: 'O que é uma fração', antes: [], bncc: [], brinca: 'fracao',
    aula: ['Uma fração conta **pedaços iguais** de um inteiro.', 'O número de baixo diz em quantos pedaços o inteiro foi dividido. O de cima diz quantos pedaços temos.'],
    mexa: 'Mude os dois números e veja a barra.',
    exemplo: { enun: 'Uma pizza foi cortada em 8 pedaços iguais. Comeram 3. Que fração **sobrou**?', passos: [['O inteiro tem 8 pedaços, então embaixo vai 8.', 'O número de baixo vem sempre do total.'], ['Sobraram 8 − 3 = 5 pedaços.', 'A pergunta é sobre o que sobrou, não sobre o que comeram.'], ['A fração é $\\frac{5}{8}$.', 'Cinco pedaços de um total de oito.']] },
    completar: { enun: 'Uma caixa tem 10 ovos, e 3 quebraram. Que fração ficou **inteira**?', passos: ['O total é 10, então embaixo vai 10.', 'Inteiros: 10 − 3 = 7 ovos.'], pede: 'Agora escreva a fração.', resp: [7, 10] },
  },
  {
    id: 'equiv', nome: 'Frações iguais', antes: ['ideia'], bncc: [], brinca: 'equiv',
    aula: ['Frações escritas de jeitos diferentes podem valer o mesmo: $\\frac{1}{2}$ e $\\frac{2}{4}$ pintam o mesmo tanto da barra.', 'Para passar de uma para outra, **multiplique ou divida** em cima e embaixo pelo mesmo número.'],
    mexa: 'Corte os pedaços em partes menores. O tanto pintado não muda.',
    exemplo: { enun: 'Escreva $\\frac{12}{18}$ na forma mais simples.', passos: [['12 e 18 podem ser divididos por 6.', '6 é o maior número que divide os dois sem sobrar resto.'], ['12 ÷ 6 = 2 e 18 ÷ 6 = 3.', 'A mesma divisão em cima e embaixo mantém o valor.'], ['$\\frac{12}{18} = \\frac{2}{3}$', 'Nada além de 1 divide 2 e 3, então terminou.']] },
    completar: { enun: 'Escreva $\\frac{15}{20}$ na forma mais simples.', passos: ['15 e 20 podem ser divididos por 5.', '15 ÷ 5 = 3.'], pede: 'Termine a conta e escreva a fração.', resp: [3, 4], irredutivel: true },
  },
  {
    id: 'comparar', nome: 'Comparar frações', antes: ['equiv'], bncc: [], brinca: 'comparar',
    aula: ['Quanto mais pedaços o inteiro tem, **menor** é cada pedaço. Por isso $\\frac{1}{3}$ é maior que $\\frac{1}{5}$.', 'Para comparar qualquer par, deixe o mesmo número embaixo. Aí basta olhar o de cima.'],
    mexa: 'Compare as duas barras.',
    exemplo: { enun: 'Qual é maior: $\\frac{2}{3}$ ou $\\frac{3}{5}$?', passos: [['Vamos usar 15 embaixo.', '15 é o menor número que está nas tabuadas do 3 e do 5.'], ['$\\frac{2}{3} = \\frac{10}{15}$ e $\\frac{3}{5} = \\frac{9}{15}$', 'Cada fração foi multiplicada em cima e embaixo pelo mesmo número.'], ['$\\frac{2}{3}$ é maior.', 'São 10 pedaços contra 9, todos do mesmo tamanho.']] },
    completar: { enun: 'Para comparar $\\frac{3}{4}$ e $\\frac{5}{6}$, vamos usar 12 embaixo.', passos: ['$\\frac{3}{4} = \\frac{9}{12}$', '6 × 2 = 12, então multiplique o 5 por 2 também.'], pede: 'Que número fica em cima do 12 na segunda fração?', resp: 10 },
  },
  {
    id: 'somar', nome: 'Somar e subtrair', antes: ['equiv'], bncc: [], brinca: 'comparar',
    aula: ['Só dá para juntar pedaços **do mesmo tamanho**. Se os números de baixo são diferentes, iguale primeiro.', 'Depois, some ou subtraia só os de cima. O de baixo é o tamanho do pedaço e não muda.'],
    mexa: 'Os pedaços das duas barras têm tamanhos diferentes. Por isso não dá para contar todos juntos.',
    exemplo: { enun: 'Quanto é $\\frac{1}{2} + \\frac{1}{3}$?', passos: [['Vamos usar 6 embaixo.', '6 está nas tabuadas do 2 e do 3.'], ['$\\frac{1}{2} = \\frac{3}{6}$ e $\\frac{1}{3} = \\frac{2}{6}$', 'Agora todos os pedaços têm o mesmo tamanho.'], ['$\\frac{3}{6} + \\frac{2}{6} = \\frac{5}{6}$', 'São 3 pedaços mais 2 pedaços. O tamanho continua sendo um sexto.']] },
    completar: { enun: 'Quanto é $\\frac{3}{4} - \\frac{1}{6}$?', passos: ['Com 12 embaixo: $\\frac{3}{4} = \\frac{9}{12}$.', '$\\frac{1}{6} = \\frac{2}{12}$'], pede: 'Faça a subtração.', resp: [7, 12] },
  },
  {
    id: 'multiplicar', nome: 'Multiplicar e dividir', antes: ['equiv'], bncc: [], brinca: 'fracao',
    aula: ['**Fração de uma quantidade:** divida pelo número de baixo e multiplique pelo de cima.', '**Fração vezes fração:** cima com cima, baixo com baixo.', '**Dividir por uma fração:** multiplique pela segunda fração virada. É perguntar quantas vezes ela cabe.'],
    mexa: 'Imagine que a barra inteira vale 60. Quanto vale a parte pintada?',
    exemplo: { enun: 'Um tanque com 40 litros está $\\frac{3}{5}$ cheio. Quantos litros há nele?', passos: [['40 ÷ 5 = 8 litros.', 'Dividir em 5 partes dá o valor de um quinto.'], ['3 × 8 = 24 litros.', 'Queremos três dessas partes.'], ['Há 24 litros.', 'Faz sentido: é um pouco mais que a metade de 40.']] },
    completar: { enun: 'Quantos copos de $\\frac{1}{4}$ de litro cabem em 3 litros?', passos: ['"Quantos cabem" é divisão: $3 \\div \\frac{1}{4}$.', 'Virando a segunda fração: $3 \\times \\frac{4}{1}$.'], pede: 'Quantos copos são?', resp: 12 },
  },
  {
    id: 'converter', nome: 'Fração, decimal e %', antes: ['equiv'], bncc: ['EF06MA13'], brinca: 'pct',
    aula: ['**Por cento** quer dizer "de cada 100". Então 25% é $\\frac{25}{100}$, que também é 0,25.', 'São três jeitos de escrever o mesmo valor. Escolha o mais fácil para cada conta.'],
    mexa: 'Arraste e veja os três jeitos ao mesmo tempo.',
    exemplo: { enun: 'Escreva $\\frac{3}{20}$ em porcentagem.', passos: [['20 × 5 = 100.', 'Queremos 100 embaixo, porque porcentagem é "de cada 100".'], ['3 × 5 = 15.', 'A mesma multiplicação em cima.'], ['$\\frac{3}{20} = \\frac{15}{100}$, ou seja, 15%.', 'Também é 0,15 em decimal.']] },
    completar: { enun: 'Escreva $\\frac{7}{25}$ em porcentagem.', passos: ['25 × 4 = 100.', 'Agora multiplique o 7 por 4.'], pede: 'Quantos por cento são?', resp: 28, unid: '%', pct: true },
  },
  {
    id: 'porcento', nome: 'Porcentagem de um valor', antes: ['multiplicar', 'converter'], bncc: ['EF06MA13'], brinca: 'pctde',
    aula: ['Para achar 10%, divida por 10. A partir daí, muita conta sai de cabeça: 20% é o dobro, 5% é a metade.', 'Também dá para multiplicar pelo decimal: 30% de 80 é 0,30 × 80.', 'Antes de calcular, pergunte: o número do problema é o **total** ou é só a **parte**?'],
    mexa: 'Mude a porcentagem de R$ 200.',
    exemplo: { enun: 'Uma turma de 40 alunos teve 15% de faltas. Quantos **vieram**?', passos: [['Vieram 100% − 15% = 85%.', 'A pergunta é sobre quem veio, não sobre quem faltou.'], ['0,85 × 40 = 34.', '85% escrito como decimal é 0,85.'], ['Vieram 34 alunos.', 'Conferindo: 15% de 40 é 6, e 40 − 6 = 34.']] },
    completar: { enun: '18 alunos são 30% de uma turma. Quantos alunos tem a turma?', passos: ['18 é a parte, não o total.', '30% valem 18, então 10% valem 18 ÷ 3 = 6.'], pede: 'Quanto valem os 100%?', resp: 60 },
  },
  {
    id: 'variacao', nome: 'Aumento e desconto', antes: ['porcento'], bncc: ['EF06MA13'], brinca: 'variacao',
    aula: ['O valor antigo é 100%. Um aumento de 20% leva a 120%: multiplique por **1,20**. Um desconto de 20% leva a 80%: multiplique por **0,80**.', 'Mudanças seguidas não se somam. Cada uma é calculada sobre o valor **do momento**.', 'De 10% para 15% são 5 **pontos percentuais**, mas é um aumento de 50% sobre o valor antigo.'],
    mexa: 'Veja um preço de R$ 100 mudar.',
    exemplo: { enun: 'Um preço de R$ 200 subiu 10% e depois teve 10% de desconto. Voltou ao que era?', passos: [['Com o aumento: 200 × 1,10 = R$ 220.', 'O aumento foi calculado sobre 200.'], ['Com o desconto: 220 × 0,90 = R$ 198.', 'O desconto foi calculado sobre 220, um valor maior.'], ['Não voltou: ficou R$ 2 mais barato.', 'A mesma porcentagem sobre valores diferentes dá quantias diferentes.']] },
    completar: { enun: 'Com 20% de desconto, uma camisa saiu por R$ 64. Quanto custava antes?', passos: ['R$ 64 são 80% do preço antigo.', 'Antigo × 0,80 = 64, então antigo = 64 ÷ 0,80.'], pede: 'Qual era o preço?', resp: 80, unid: 'R$' },
  },
  {
    id: 'razao', nome: 'Proporção e escala', antes: ['multiplicar'], bncc: ['EF07MA17'], brinca: 'mistura',
    aula: ['Duas quantidades estão em **proporção** quando crescem multiplicadas pelo mesmo número.', 'Em misturas e divisões, pense em **partes**: some as partes, ache o valor de uma e depois multiplique.', 'Em mapas, a escala 1 : 50.000 diz que 1 cm no papel vale 50.000 cm de verdade, que são 500 m.'],
    mexa: 'A mistura é sempre 1 parte de suco para 3 de água.',
    exemplo: { enun: 'Uma mistura usa 2 partes de cimento para 3 de areia. Quanto cimento vai em 20 baldes de mistura?', passos: [['São 2 + 3 = 5 partes ao todo.', 'Os 20 baldes juntam cimento e areia.'], ['Cada parte vale 20 ÷ 5 = 4 baldes.', 'O total dividido pelo número de partes.'], ['Cimento: 2 × 4 = 8 baldes.', 'Conferindo: areia são 12, e 8 + 12 = 20.']] },
    completar: { enun: 'Em um mapa na escala 1 : 100.000, duas cidades estão a 7 cm. Qual é a distância real em quilômetros?', passos: ['7 × 100.000 = 700.000 cm.', '1 km tem 100.000 cm.'], pede: 'Quantos quilômetros são?', resp: 7, unid: 'km' },
  },
  {
    id: 'regra3', nome: 'Regra de três', antes: ['razao'], bncc: ['EF07MA17'], brinca: 'regra',
    aula: ['Antes da conta, pergunte: se uma quantidade **dobra**, o que acontece com a outra?', '**Dobra também:** ache o valor de um e multiplique.', '**Cai pela metade:** o que não muda é a multiplicação das duas. Ache esse total e divida.', '**Nenhum dos dois:** a regra de três não serve.'],
    mexa: 'Um serviço precisa de 24 dias de trabalho de uma pessoa. Mude o tamanho da equipe.',
    exemplo: { enun: '6 torneiras enchem um tanque em 4 horas. Em quanto tempo 8 torneiras iguais enchem?', passos: [['Mais torneiras, menos tempo.', 'Decidir isso primeiro evita o erro mais comum.'], ['O tanque precisa de 6 × 4 = 24 horas de torneira.', 'Essa multiplicação não muda.'], ['24 ÷ 8 = 3 horas.', 'Faz sentido: deu menos que 4.']] },
    completar: { enun: '5 ingressos custam R$ 90. Quanto custam 8?', passos: ['Mais ingressos, mais dinheiro: crescem juntos.', 'Um ingresso custa 90 ÷ 5 = R$ 18.'], pede: 'Quanto custam os 8?', resp: 144, unid: 'R$' },
  },
];

const n = l => l.map(({ modelos, ...h }) => h);
// Na ordem do caminho: números, frações até proporção, e depois os níveis seguintes
export const HABS = [...n(numeros), ...PRIMEIROS, ...n(fundamental), ...n(medio), ...n(ita), ...n(aplicada)];
export const habPorId = Object.fromEntries(HABS.map(h => [h.id, h]));

const ITA = { prova: 'ITA', nome: 'ITA 2025, 1ª fase', link: 'https://vestibular.ita.br/provas/2025_fase1.pdf' };
const ESA = { prova: 'ESA', nome: 'ESA, concurso de 2024', link: 'https://arquivos.qconcursos.com/prova/arquivo_prova/131502/exercito-2024-essa-sargento-geral-prova.pdf' };
const op = (certa, ...l) => l.map((t, i) => ({ t: Array.isArray(t) ? t[0] : t, ok: i === certa || undefined, msg: Array.isArray(t) ? t[1] : undefined }));

// Questões baseadas em provas. O enunciado foi reescrito a partir de um resumo; as respostas foram recalculadas.
export const PROVAS = [
  {
    ...ESA, n: 5, tema: 'Conjuntos e probabilidade',
    enun: 'Em uma companhia há 120 militares: 50 falam inglês, 65 falam espanhol e 20 não falam nenhum dos dois idiomas. Um deles é sorteado. Qual é a probabilidade de que fale os **dois** idiomas?',
    ops: op(1, '0,1', '0,125', '0,15', ['0,175', 'Confira quantos falam pelo menos um idioma: 120 − 20.'], '0,2'),
    dicas: ['Quantos falam pelo menos um idioma?', '120 − 20 = 100 falam algum idioma. Mas 50 + 65 passa de 100. Por quê?', 'Quem fala os dois foi contado duas vezes. A sobra é esse grupo.'],
    passos: ['Falam pelo menos um idioma: 120 − 20 = 100.', 'Somando os grupos: 50 + 65 = 115. São 15 a mais, porque quem fala os dois foi contado duas vezes.', 'Falam os dois: 15 militares.', 'Probabilidade: $\\frac{15}{120}$ = 0,125.'],
    reconhecer: 'Dois grupos que se misturam e um "nenhum dos dois": desenhe dois círculos que se cruzam.',
  },
  {
    ...ESA, n: 4, tema: 'Polinômios',
    enun: 'Considere $p(x) = (x^3 + 2x^2 + 3x - 3)^{n^2} \\cdot (x^2 + x + 1)^n$, com $n$ natural. Para qual valor de $n$ a soma dos coeficientes de $p(x)$ é 729?',
    ops: op(1, '1', '2', '4', '5', '7'),
    dicas: ['Como achar a soma dos coeficientes sem abrir as potências?', 'A soma dos coeficientes é o valor do polinômio quando $x = 1$.', 'Com $x = 1$, os dois parênteses valem 3.'],
    passos: ['A soma dos coeficientes é $p(1)$, porque toda potência de 1 é 1.', 'Primeiro parêntese: 1 + 2 + 3 − 3 = 3. Segundo: 1 + 1 + 1 = 3.', '$p(1) = 3^{n^2} \\cdot 3^n = 3^{n^2 + n}$', '729 = $3^6$, então $n^2 + n = 6$, ou seja, $n(n + 1) = 6$.', 'Como 2 × 3 = 6, $n = 2$.'],
    reconhecer: '"Soma dos coeficientes" quase sempre pede trocar $x$ por 1.',
  },
  {
    ...ESA, n: 3, tema: 'Binômio de Newton',
    enun: 'No desenvolvimento de $(x + a)^n$, com $a$ inteiro e $n$ natural, o terceiro termo é $60x^4$ e a soma de todos os números binomiais é 64. Quanto vale $a^2 + 2n$?',
    ops: op(2, '13', '15', '16', '21', '37'),
    dicas: ['A soma dos números binomiais de $(x + a)^n$ é $2^n$.', '$2^n = 64$ dá $n = 6$. Qual é o terceiro termo?', 'O terceiro termo é $15 \\cdot a^2 \\cdot x^4$.'],
    passos: ['A soma dos números binomiais é $2^n$. Como $2^6 = 64$, $n = 6$.', 'O terceiro termo é $\\frac{6 \\cdot 5}{2} a^2 x^4 = 15a^2x^4$.', '$15a^2 = 60$, então $a^2 = 4$.', '$a^2 + 2n = 4 + 12 = 16$.'],
    reconhecer: 'Soma dos binomiais é $2^n$. Não confunda com a soma dos coeficientes, que depende de $a$.',
  },
  {
    ...ESA, n: 1, tema: 'Números complexos',
    enun: 'Se $z = 3(\\cos \\frac{\\pi}{3} + i \\sen \\frac{\\pi}{3})$, quanto vale $z^4$?',
    ops: op(0, '$81(-\\frac{1}{2} - i\\frac{\\sqrt{3}}{2})$', '$\\frac{\\sqrt{3}}{4}(\\frac{\\sqrt{2}}{2} - i\\frac{\\sqrt{2}}{2})$', '$81(\\frac{\\sqrt{3}}{2} + \\frac{i}{2})$', ['$27(-\\frac{1}{2} + i\\frac{\\sqrt{3}}{2})$', 'Esse 27 é $3^3$. A potência é 4.'], '$\\frac{\\sqrt{3}}{4}(-\\frac{\\sqrt{2}}{2} - i\\frac{\\sqrt{2}}{2})$'),
    dicas: ['Na forma com ângulo, elevar a uma potência fica fácil.', 'Eleve o 3 à potência 4 e multiplique o ângulo por 4.', 'O ângulo passa a ser $\\frac{4\\pi}{3}$, ou 240°.'],
    passos: ['Pela fórmula de De Moivre, o tamanho é elevado à potência e o ângulo é multiplicado por ela.', '$3^4 = 81$ e $4 \\cdot \\frac{\\pi}{3} = \\frac{4\\pi}{3}$, que são 240°.', '$\\cos$ 240° $= -\\frac{1}{2}$ e $\\sen$ 240° $= -\\frac{\\sqrt{3}}{2}$.', '$z^4 = 81(-\\frac{1}{2} - i\\frac{\\sqrt{3}}{2})$'],
    reconhecer: 'Potência de complexo dado por ângulo: use De Moivre, sem abrir a multiplicação.',
  },
  {
    ...ESA, n: 11, tema: 'Matrizes',
    enun: 'Uma matriz $A$ tem primeira linha (2, 1) e segunda linha (1, 2). Quais são os valores de $\\lambda$ para os quais $\\det(A - \\lambda I) = 0$?',
    ops: op(2, '$1 + 2i$ e $1 - 2i$', '−2 e −2', '1 e 3', ['2 e 2', 'Esses são os números da diagonal. Falta descontar o produto dos outros dois.'], '1 e 1'),
    dicas: ['Subtraia $\\lambda$ dos dois números da diagonal.', 'O determinante fica $(2 - \\lambda)(2 - \\lambda) - 1 \\cdot 1$.', 'Resolva $(2 - \\lambda)^2 = 1$.'],
    passos: ['$A - \\lambda I$ tem linhas $(2 - \\lambda, 1)$ e $(1, 2 - \\lambda)$.', 'Determinante: $(2 - \\lambda)^2 - 1 = 0$.', '$2 - \\lambda = 1$ ou $2 - \\lambda = -1$.', 'Então $\\lambda = 1$ ou $\\lambda = 3$.'],
    reconhecer: 'O nome disso é autovalor. O caminho é sempre montar o determinante e resolver a equação.',
  },
  {
    ...ITA, n: 3, tema: 'Binômio de Newton',
    enun: 'Qual é o termo independente de $x$ em $(x + \\frac{1}{x})^6 (x - \\frac{2}{x})^5$?',
    ops: op(2, '−18', '−12', '0', '12', '18'),
    dicas: ['Antes de calcular, veja quais expoentes de $x$ podem aparecer em cada parêntese.', 'No primeiro, os expoentes são 6, 4, 2, 0, −2... E no segundo?', 'No segundo são 5, 3, 1, −1... Um par e um ímpar podem somar zero?'],
    passos: ['Em $(x + \\frac{1}{x})^6$, cada troca de $x$ por $\\frac{1}{x}$ muda o expoente de 2 em 2: só aparecem expoentes **pares**.', 'Em $(x - \\frac{2}{x})^5$, pelo mesmo motivo, só aparecem expoentes **ímpares**.', 'Par mais ímpar é sempre ímpar, então o expoente 0 nunca aparece.', 'O termo independente é 0.'],
    reconhecer: 'Quando a conta parece enorme, teste primeiro par ou ímpar.',
  },
  {
    ...ITA, n: 6, tema: 'Equação exponencial com parâmetro',
    enun: 'Para quais valores reais de $a$ a equação $9^x - (3a + 4) \\cdot 3^x + 2a^2 + 9a - 5 = 0$ tem duas soluções reais distintas?',
    ops: op(1, ['$a > 6$', 'Valores como $a = 1$ também servem. Teste.'], '$a > \\frac{1}{2}$, com $a \\ne 6$', '$a > \\frac{3}{2}$, com $a \\ne 6$', ['todo $a \\ne 6$', 'Lembre que $3^x$ é sempre positivo. Isso limita $a$.'], 'todo $a$ real'),
    dicas: ['Chame $3^x$ de $y$. O que vira $9^x$?', 'Fica $y^2 - (3a + 4)y + (2a - 1)(a + 5) = 0$. Repare que $(2a - 1) + (a + 5) = 3a + 4$.', 'As raízes são $2a - 1$ e $a + 5$. Que condição $y = 3^x$ impõe?'],
    passos: ['Com $y = 3^x$, temos $9^x = y^2$ e $y > 0$.', '$2a^2 + 9a - 5 = (2a - 1)(a + 5)$, e a soma dos fatores é $3a + 4$. Logo, as raízes são $y = 2a - 1$ e $y = a + 5$.', 'Cada $y$ positivo dá um único $x$. Precisamos de duas raízes **positivas** e **diferentes**.', '$2a - 1 > 0$ dá $a > \\frac{1}{2}$, e aí $a + 5$ também é positivo.', 'São diferentes quando $2a - 1 \\ne a + 5$, ou seja, $a \\ne 6$.'],
    reconhecer: 'Aparecem $9^x$ e $3^x$ juntos: troque por $y$ e não esqueça que $y$ é positivo.',
  },
  {
    ...ITA, n: 10, tema: 'Polinômios',
    enun: 'Qual destes números é raiz comum de $p(x) = x^5 - x^3 + 12x - 18$ e $q(x) = x^4 - x^3 + 5x - 3$?',
    ops: op(3, '$-1 + \\sqrt{2}i$', '$\\sqrt{2} + \\sqrt{2}i$', '$\\sqrt{2} + i$', '$1 + \\sqrt{2}i$', '$-\\sqrt{2} + i$'),
    dicas: ['Os coeficientes são reais. Se um complexo é raiz, o que dizer do seu conjugado?', 'Cada opção e seu conjugado formam um fator do 2º grau. O de $1 + \\sqrt{2}i$ é $x^2 - 2x + 3$.', 'Veja se $q(x)$ é divisível por $x^2 - 2x + 3$.'],
    passos: ['Se $1 + \\sqrt{2}i$ é raiz, $1 - \\sqrt{2}i$ também é. Soma 2 e produto 3 dão o fator $x^2 - 2x + 3$.', '$q(x) = (x^2 - 2x + 3)(x^2 + x - 1)$. Multiplique para conferir.', '$p(x) = (x^2 - 2x + 3)(x^3 + 2x^2 - 6)$. Confira também.', 'O fator aparece nos dois, então $1 + \\sqrt{2}i$ é raiz comum.'],
    reconhecer: 'Raiz complexa com coeficientes reais: pense no par de conjugados e no fator do 2º grau.',
  },
  {
    ...ITA, n: 1, tema: 'Complexos e geometria',
    enun: 'Seja $z = a + 2i$, com $a$ real e positivo. No plano, os pontos que representam 1, $z$ e $z^2$ formam um triângulo de área 200. Quanto vale $a$?',
    ops: op(1, '14', '15', '16', '17', '18'),
    dicas: ['Escreva as coordenadas dos três pontos.', '$z^2 = (a^2 - 4) + 4ai$. Os pontos são $(1, 0)$, $(a, 2)$ e $(a^2 - 4, 4a)$.', 'A área é metade do módulo de $(a - 1) \\cdot 4a - 2(a^2 - 5)$.'],
    passos: ['$z^2 = a^2 - 4 + 4ai$.', 'A partir de $(1, 0)$, os lados são $(a - 1, 2)$ e $(a^2 - 5, 4a)$.', 'Área $= \\frac{1}{2} |4a(a - 1) - 2(a^2 - 5)| = |a^2 - 2a + 5|$.', '$a^2 - 2a + 5 = 200$ dá $a^2 - 2a - 195 = 0$, ou $(a - 15)(a + 13) = 0$.', 'Como $a$ é positivo, $a = 15$.'],
    reconhecer: 'Complexos em um desenho: troque cada um por um ponto e use geometria.',
  },
  {
    ...ITA, n: 12, tema: 'Divisores',
    enun: 'Um número natural $m$, multiplicado por 16, resulta em um número com 231 divisores positivos. Considere:\nI. $m$ é par.\nII. $m$ é um quadrado perfeito.\nIII. $16m$ tem três fatores primos distintos.\nQuais são **necessariamente** verdadeiras?',
    ops: op(2, 'apenas I', 'apenas II', 'I e II', ['I e III', 'Um número com um ou dois fatores primos também pode ter 231 divisores.'], 'II e III'),
    dicas: ['O número de divisores é o produto de (expoente + 1) de cada fator primo.', '231 = 3 × 7 × 11, um número ímpar. O que isso diz sobre os expoentes?', 'O expoente do 2 em $16m$ é pelo menos 4. Ele pode ser exatamente 4?'],
    passos: ['231 é ímpar, então cada (expoente + 1) é ímpar e todos os expoentes são pares. Logo, $16m$ é quadrado perfeito.', '16 também é quadrado perfeito, então $m$ é quadrado perfeito. **II é verdadeira.**', 'Se $m$ fosse ímpar, o expoente do 2 seria 4, e 5 dividiria 231. Não divide. Então $m$ é par. **I é verdadeira.**', '$2^{230}$ tem 231 divisores e um só fator primo. **III pode falhar.**'],
    reconhecer: 'Quantidade ímpar de divisores só acontece em quadrado perfeito.',
  },
].map(q => ({ ...q, tipo: 'escolher', id: `${q.prova.toLowerCase()}.${q.n}` }));
