// Os seis níveis, cada um com seus módulos. Todo degrau de HABS aparece uma vez, exceto o nível ENEM, que mistura.
export const NIVEIS = [
  { id: 'base', nome: 'Base', l: ['Base'], d: 'Contas, frações, porcentagem e proporção. Comece aqui se a matemática travou cedo.', mods: [
    { nome: 'Números', habs: ['operacoes', 'multiplos'] }, { nome: 'Frações', habs: ['ideia', 'equiv', 'comparar', 'somar', 'multiplicar'] },
    { nome: 'Porcentagem', habs: ['converter', 'porcento', 'variacao'] }, { nome: 'Proporção', habs: ['razao', 'regra3'] }] },
  { id: 'fundamental', nome: 'Fundamental', l: ['Funda', 'mental'], d: 'Do 6º ao 9º ano: negativos, equações, geometria e dados.', mods: [
    { nome: 'Negativos e potências', habs: ['negativos', 'potencias'] }, { nome: 'Equações', habs: ['equacao', 'sistema'] },
    { nome: 'Geometria', habs: ['angulos', 'pitagoras', 'area'] }, { nome: 'Dados e chance', habs: ['media', 'chance'] }] },
  { id: 'medio', nome: 'Ensino médio', l: ['Ensino', 'médio'], d: 'Funções, trigonometria, volume e probabilidade.', mods: [
    { nome: 'Conjuntos e funções', habs: ['conjuntos', 'afim', 'quadratica', 'expo'] }, { nome: 'Sequências e juros', habs: ['pa', 'pg', 'juros'] },
    { nome: 'Trigonometria e espaço', habs: ['trigo', 'volume', 'analitica'] }, { nome: 'Contagem e estatística', habs: ['contagem', 'prob', 'desvio'] }] },
  { id: 'enem', nome: 'ENEM', l: ['ENEM'], d: 'Problemas longos, com dados que sobram e mais de um passo.', mods: [], treino: true },
  { id: 'ita', nome: 'ITA', l: ['ITA'], d: 'Conteúdo além da escola e questões que pedem criatividade.', mods: [
    { nome: 'Álgebra', habs: ['complexos', 'polinomios', 'logeq'] }, { nome: 'Números e contagem', habs: ['congruencia', 'binomio'] }, { nome: 'Geometria e trigonometria', habs: ['trigoid', 'circulo'] }] },
  { id: 'aplicada', nome: 'Matemática Aplicada', l: ['Matemática', 'Aplicada'], d: 'De I a VI: a matemática da faculdade.', mods: [
    { nome: 'I. Modelos', habs: ['unidades', 'decai'] }, { nome: 'II. Cálculo', habs: ['derivada', 'integral'] }, { nome: 'III. Álgebra linear', habs: ['matriz', 'determinante', 'autovalor'] },
    { nome: 'IV. Probabilidade e estatística', habs: ['esperanca', 'binomial'] }, { nome: 'V. Equações diferenciais e métodos', habs: ['edo', 'newton'] }, { nome: 'VI. Otimização e grafos', habs: ['gradiente', 'pl', 'grafos'] }] },
];
export const habsDe = n => n.mods.flatMap(m => m.habs);
export const nivelDe = Object.fromEntries(NIVEIS.flatMap((n, i) => habsDe(n).map(h => [h, i])));
