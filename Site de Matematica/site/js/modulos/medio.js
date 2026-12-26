// Nível 3: Ensino médio.
import { NOMES, dig, esco, par, linha, sinal, fat, comb } from '../ajuda.js';
import { fr, tf, mostra, mdc, decimal, reais, mais, menos, vezes } from '../conta.js';
const m$ = v => `$${v}$`;
export default [
  {
    id: 'conjuntos', nome: 'Conjuntos', antes: ['operacoes'], bncc: [],
    aula: ['A **união** (A ou B) junta tudo. A **interseção** (A e B) fica só com o que está nos dois.', 'Ao somar dois grupos, quem está nos dois é contado duas vezes. Por isso: total de A ou B = A + B − (os dois).', 'Em intervalos, o colchete virado para dentro inclui o número: [2, 5] tem o 2 e o 5.'],
    exemplo: { enun: 'Em uma turma, 18 gostam de futebol, 15 de vôlei e 7 dos dois. Quantos gostam de pelo menos um?', passos: [['18 + 15 = 33.', 'Aqui, os 7 foram contados duas vezes.'], ['33 − 7 = 26.', 'Tiro uma das contagens repetidas.']] },
    completar: { enun: 'De 40 pessoas, 25 leem jornal, 20 leem revista e 10 leem os dois.', passos: ['Pelo menos um: 25 + 20 − 10 = 35.', 'O resto não lê nenhum.'], pede: 'Quantas não leem nenhum?', resp: 5 },
    modelos: {
      nenhum(r) {
        const d = r.int(4, 15), a = d + r.int(5, 25), b = d + r.int(5, 25), z = r.int(3, 20), T = a + b - d + z, [x, y] = r.um([['o aplicativo A', 'o aplicativo B'], ['inglês', 'espanhol'], ['ônibus', 'metrô']]);
        return dig(`Em uma pesquisa com ${T} pessoas, ${a} usam ${x}, ${b} usam ${y} e ${d} usam os dois. Quantas **não usam nenhum**?`, z, ['Quem usa os dois foi contado duas vezes.', `Usam pelo menos um: ${a} + ${b} − ${d}.`, `São ${a + b - d}. Tire do total.`], [`Pelo menos um: ${a} + ${b} − ${d} = ${a + b - d}.`, `Nenhum: ${T} − ${a + b - d} = ${z}.`], [[a + b - d, 'Esses usam pelo menos um.'], [T - a - b, 'Quem usa os dois foi descontado duas vezes.'], [T - a - b - d, 'Quem usa os dois precisa ser devolvido, não tirado de novo.']], { texto: true });
      },
      ambos(r) {
        const d = r.int(3, 14), a = d + r.int(3, 20), b = d + r.int(3, 20), u = a + b - d;
        return dig(`A tem ${a} elementos, B tem ${b}, e a união de A e B tem ${u}. Quantos elementos estão **nos dois**?`, d, ['Some A e B. Dá mais que a união. Por quê?', 'A diferença são os que foram contados duas vezes.', `${a} + ${b} = ${a + b}.`], [`${a} + ${b} = ${a + b}.`, `${a + b} − ${u} = ${d} foram contados duas vezes.`], [[a + b, 'Essa soma conta duas vezes os que estão nos dois.'], [u - a, 'Esses estão só em B.'], [u - b, 'Esses estão só em A.']]);
      },
      intervalo(r) {
        const a = r.int(-6, 2), c = a + r.int(1, 4), b = c + r.int(1, 5), d = b + r.int(1, 5), f = (x, y) => `[${x}, ${y}]`.replaceAll('-', '−');
        return esco(r, `Se A = ${f(a, b)} e B = ${f(c, d)}, quais números estão em A **e** em B?`, f(c, b), [[f(a, d), 'Essa é a união: junta tudo.'], [f(a, c), 'Essa parte está só em A.'], [f(b, d), 'Essa parte está só em B.'], ['Nenhum', 'Desenhe os dois na mesma reta: eles se cruzam.']], ['Desenhe os dois intervalos na mesma reta.', 'Procure o trecho coberto pelos dois.', 'Ele começa no maior dos inícios.'], [`O maior dos inícios é ${c}, e o menor dos fins é ${b}.`.replaceAll('-', '−'), `Os dois cobrem ${f(c, b)}.`]);
      },
    },
  },
  {
    id: 'afim', nome: 'Função do 1º grau', antes: ['equacao'], bncc: [],
    aula: ['Uma **função** é uma máquina: entra um número, sai outro. $f(3)$ é o que sai quando entra o 3.', 'Em $f(x) = ax + b$, o **b** é o valor de partida e o **a** é quanto muda a cada passo. O gráfico é uma reta.', 'O **zero** da função é a entrada que faz sair 0.'],
    exemplo: { enun: 'Uma caixa d’água tem 500 litros e perde 20 por hora. Quando esvazia?', passos: [['V(t) = 500 − 20t.', 'Parte de 500 e muda −20 a cada hora.'], ['500 − 20t = 0, então t = 25.', 'Procuro o zero da função.'], ['Em 25 horas.', 'Conferindo: 20 × 25 = 500.']] },
    completar: { enun: 'Uma reta passa por (0, 3) e (2, 11).', passos: ['Quando x é 0, sai 3: então b = 3.', 'Em 2 passos subiu 8, então a = 8 ÷ 2.'], pede: 'Quanto vale a?', resp: 4 },
    modelos: {
      valor(r) {
        const a = r.int(2, 9) * (r() < .4 ? -1 : 1), b = r.int(-12, 12), x = r.int(-5, 9), v = a * x + b; if (!b || !x || !v) return null;
        return dig(`Quanto vale $f(${x})$?`, v, [`Troque o x por ${x}.`, 'Faça o vezes antes do mais ou menos.', `${a} × ${par(x)} = ${a * x}.`], [`$f(${x}) = ${a} \\times ${par(x)} ${sinal(b)}$.`, `$${a * x} ${sinal(b)} = ${v}$.`], [[a * x - b, 'Confira o sinal do último número.'], [a + x + b, `${a}x quer dizer ${a} vezes x.`]], { formula: `f(x) = ${linha(a, b)}` });
      },
      zero(r) {
        const a = r.int(2, 9), x = r.int(-9, 9), b = -a * x; if (!x) return null;
        return dig('Qual é o zero da função?', x, ['Zero da função é a entrada que faz sair 0.', `Resolva $${linha(a, b)} = 0$.`, `Fica $${a}x = ${-b}$.`], [`$${linha(a, b)} = 0$.`, `$${a}x = ${-b}$, então $x = ${x}$.`], [[-x, 'Confira o sinal.'], [b, 'Esse é o valor quando x é 0.']], { formula: `f(x) = ${linha(a, b)}` });
      },
      planos(r) {
        const k = r.int(4, 20), p = r.int(1, 4), q = p + r.int(1, 3), a = r.int(10, 40), b = a + (q - p) * k;
        return dig(`O plano A custa R$ ${b} por mês mais R$ ${p} por hora. O plano B custa R$ ${a} por mês mais R$ ${q} por hora. Com quantas horas os dois custam **o mesmo**?`, k, ['Escreva o custo de cada plano para x horas.', `A: $${b} + ${linha(p, 0)}$. B: $${a} + ${linha(q, 0)}$. Iguale os dois.`, `Fica $${linha(q - p, 0)} = ${b - a}$.`], [`$${b} + ${linha(p, 0)} = ${a} + ${linha(q, 0)}$.`, `$${linha(q - p, 0)} = ${b - a}$.`, `$x = ${k}$ horas.`], [[b - a, 'Essa é a diferença da mensalidade. Falta dividir pela diferença por hora.'], [fr(b + a, p + q), 'Iguale os dois custos em vez de somar.']], { texto: true });
      },
      lei(r) {
        const a = r.int(-5, 6), b = r.int(-6, 9), x = r.int(1, 4); if (!a || !b || a === b || a === 1 || a === -1) return null; const f = (u, v) => `$f(x) = ${linha(u, v)}$`;
        return esco(r, `Uma reta passa por (0, ${b}) e (${x}, ${a * x + b}). Qual é a função?`.replaceAll('-', '−'), f(a, b), [[f(b, a), 'Os papéis foram trocados: quem aparece quando x é 0 é o termo sozinho.'], [f(-a, b), 'Confira se a reta sobe ou desce.'], [f(a, -b), 'Confira o valor quando x é 0.'], [f(a + 1, b), 'Teste o segundo ponto.']], ['O que sai quando entra 0?', `O termo sozinho é ${b}.`, `Em ${x} ${x > 1 ? 'passos' : 'passo'}, o valor mudou ${a * x}.`], [`Com x = 0 sai ${b}: esse é o termo sozinho.`, `A mudança por passo é ${a * x} ÷ ${x} = ${a}.`, `${f(a, b)}.`]);
      },
    },
  },
  {
    id: 'quadratica', nome: 'Função do 2º grau', antes: ['afim', 'potencias'], bncc: [],
    aula: ['O gráfico de $f(x) = ax^2 + bx + c$ é uma **parábola**. Se a é positivo, abre para cima. Se é negativo, para baixo.', 'As raízes saem de $x = \\frac{-b \\pm \\sqrt{\\Delta}}{2a}$, com $\\Delta = b^2 - 4ac$.', 'O ponto mais alto ou mais baixo fica em $x = \\frac{-b}{2a}$, bem no meio das raízes.'],
    exemplo: { enun: 'Quais são as raízes de $x^2 - 5x + 6$?', passos: [['Procuro dois números com soma 5 e produto 6.', 'Quando a = 1, a soma das raízes é −b e o produto é c.'], ['2 e 3.', '2 + 3 = 5 e 2 × 3 = 6.'], ['Conferindo: 4 − 10 + 6 = 0 e 9 − 15 + 6 = 0.', 'As duas zeram a função.']] },
    completar: { enun: 'O lucro é $L(x) = -x^2 + 40x - 100$. Quantas unidades dão o maior lucro?', passos: ['A parábola abre para baixo, então há um ponto mais alto.', 'Ele fica em $x = \\frac{-40}{2 \\times (-1)}$.'], pede: 'Quanto vale x?', resp: 20 },
    modelos: {
      raiz(r) {
        const p = r.int(-7, 7), q = r.int(p + 1, p + 10), S = p + q, P = p * q; if (!S || !P) return null;
        return dig('Qual é a **maior** raiz?', q, ['Procure dois números pela soma e pelo produto.', `A soma é ${S} e o produto é ${P}.`.replaceAll('-', '−'), `Ou use Bhaskara, com $\\Delta = ${S * S - 4 * P}$.`], [`$\\Delta = ${S * S - 4 * P}$, e a raiz quadrada é ${q - p}.`, `$x = \\frac{${S} \\pm ${q - p}}{2}$: as raízes são $${p}$ e $${q}$.`, `A maior é $${q}$.`], [[p, 'Essa é a menor.'], [-p, 'Confira os sinais: a soma das raízes é −b.'], [-q, 'O sinal foi trocado.']], { formula: `x^2 ${sinal(-S).replace(/ 1$/, ' ')}x ${sinal(P)} = 0` });
      },
      altura(r) {
        const t = r.int(2, 8), c = r.int(1, 20), h = 5 * t * t + c;
        return dig(`Uma bola é lançada para cima de uma varanda. Sua altura, em metros, depois de t segundos é $h(t) = -5t^2 + ${10 * t}t + ${c}$. Qual é a **altura máxima**?`, h, ['A parábola abre para baixo. Onde fica o ponto mais alto?', `Em $t = \\frac{-${10 * t}}{2 \\times (-5)}$.`, `É no instante ${t}. Agora ache a altura nesse instante.`], [`Instante do ponto mais alto: t = ${10 * t} ÷ 10 = ${t}.`, `Altura: −5 × ${t * t} + ${10 * t} × ${t} + ${c} = ${h} m.`], [[t, 'Esse é o instante, em segundos. A pergunta quer a altura.'], [5 * t * t, `Faltou a altura da varanda, ${c} m.`], [10 * t * t, 'Faltou o termo com −5.']], { texto: true, unid: 'm' });
      },
      quantas(r) {
        const a = r.int(1, 3), b = r.int(1, 8) * (r() < .5 ? -1 : 1), t = r.int(0, 2); let c = t === 1 ? b * b / (4 * a) : t === 0 ? Math.floor(b * b / (4 * a)) + r.int(1, 4) : r.int(1, 9) * -1; if (!Number.isInteger(c) || !c) return null;
        const D = b * b - 4 * a * c, l = ['Nenhuma', 'Uma só', 'Duas diferentes'], i = D < 0 ? 0 : D ? 2 : 1;
        return esco(r, 'Quantas raízes reais tem esta equação?', l[i], [0, 1, 2].filter(j => j !== i).map(j => [l[j], 'Calcule Δ e olhe o sinal dele.']).concat([['Três', 'Uma equação do 2º grau tem no máximo duas raízes.']]), ['Não precisa achar as raízes.', 'Calcule $\\Delta = b^2 - 4ac$.', 'Positivo: duas. Zero: uma. Negativo: nenhuma.'], [`$\\Delta = ${b * b} - 4 \\times ${a} \\times ${par(c)} = ${D}$.`, `${D < 0 ? 'Negativo: nenhuma raiz real.' : D ? 'Positivo: duas raízes.' : 'Zero: uma raiz só.'}`], { formula: `${linha(a, 0, 'x^2')} ${sinal(b).replace(/ 1$/, ' ')}x ${sinal(c)} = 0` });
      },
    },
  },
  {
    id: 'expo', nome: 'Exponencial e logaritmo', antes: ['potencias'], bncc: [],
    aula: ['Na função **exponencial**, a cada passo o valor é **multiplicado** pelo mesmo número. Por isso cresce tão rápido.', 'O **logaritmo** responde: a quanto preciso elevar? $\\log_2 8 = 3$ porque $2^3 = 8$.', 'O log transforma vezes em mais: $\\log(a \\times b) = \\log a + \\log b$.'],
    exemplo: { enun: 'Resolva $2^{x+1} = 32$.', passos: [['32 = $2^5$', 'Escrevo os dois lados com a mesma base.'], ['x + 1 = 5.', 'Bases iguais, expoentes iguais.'], ['x = 4.', 'Conferindo: $2^5 = 32$.']] },
    completar: { enun: 'Uma população de 100 dobra a cada hora. Quando chega a 3.200?', passos: ['3.200 ÷ 100 = 32.', '32 = $2^5$'], pede: 'Em quantas horas?', resp: 5 },
    modelos: {
      equacao(r) {
        const b = r.um([2, 3, 5]), e = r.int(3, { 2: 9, 3: 6, 5: 4 }[b]), k = r.int(1, 4), x = e - k; if (!x) return null;
        return dig('Quanto vale x?', x, [`Escreva ${b ** e} como potência de ${b}.`, `${b ** e} = $${b}^${e}$.`, `Iguale os expoentes: x + ${k} = ${e}.`], [`${b ** e} = $${b}^${e}$.`, `x + ${k} = ${e}, então x = ${x}.`.replaceAll('-', '−')], [[e, `Falta tirar o ${k} do expoente.`], [e + k, 'O sinal foi trocado.'], [fr(b ** e, b), 'Não é uma divisão: compare os expoentes.']], { formula: `${b}^{x + ${k}} = ${b ** e}` });
      },
      log(r) {
        const b = r.um([2, 3, 4, 5, 10]), e = r.int(2, { 2: 10, 3: 5, 4: 5, 5: 4, 10: 6 }[b]);
        return dig('Quanto é?', e, [`A pergunta é: a quanto elevo o ${b}?`, `Vá multiplicando por ${b} e conte.`, `${b}, ${b * b}, ${decimal(fr(b ** 3))}...`], [`$${b}^${e}$ = ${decimal(fr(b ** e))}.`, `Então o logaritmo é ${e}.`], [[fr(b ** e, b), 'Isso é dividir. O logaritmo conta quantas vezes o fator aparece.']], { formula: `\\log_{${b}} ${b ** e}` });
      },
      dobra(r) {
        const h = r.int(2, 6), n = r.int(3, 7), a = r.int(2, 9) * 50;
        return dig(`Uma cultura começa com ${a} bactérias e dobra a cada ${h} horas. Em quantas horas chega a ${decimal(fr(a * 2 ** n))}?`, h * n, ['Quantas vezes ela aumentou?', `${decimal(fr(a * 2 ** n))} ÷ ${a} = ${2 ** n}. Quantas dobras são?`, `São ${n} dobras, porque $2^${n}$ = ${2 ** n}.`], [`Aumentou ${2 ** n} vezes.`, `${2 ** n} = $2^${n}$: são ${n} dobras.`, `${n} × ${h} = ${h * n} horas.`], [[n, 'Esse é o número de dobras. Falta o tempo de cada uma.'], [2 ** n * h, 'O crescimento é por multiplicação, não por soma.']], { texto: true });
      },
      propriedade(r) {
        const a = r.int(2, 9), b = r.int(2, 9), s = r() < .5; if (a === b || (s ? a * b : 0) === a + b) return null; const l = x => `$\\log ${x}$`;
        return esco(r, s ? `Qual é o valor de $\\log ${a} + \\log ${b}$?` : `Qual é o valor de $\\log ${a * b} - \\log ${b}$?`, s ? l(a * b) : l(a), s ? [[l(a + b), 'Somar logs é multiplicar os números de dentro.'], [l(a * b * 10), 'Sobrou um fator 10.'], [`$\\log ${a} \\times \\log ${b}$`, 'A soma de logs não vira produto de logs.'], [l(a * a * b), 'Confira o produto.']] : [[l(a * b - b), 'Subtrair logs é dividir os números de dentro.'], [l(a * b * b), 'Subtrair corresponde a dividir, não a multiplicar.'], [`$\\frac{\\log ${a * b}}{\\log ${b}}$`, 'A diferença de logs não é a divisão dos logs.'], [l(b), 'Esse foi o que saiu.']], ['O logaritmo troca vezes por mais e dividir por menos.', s ? 'Soma de logs: multiplique o que está dentro.' : 'Diferença de logs: divida o que está dentro.', s ? `${a} × ${b}` : `${a * b} ÷ ${b}`], [s ? `$\\log ${a} + \\log ${b} = \\log (${a} \\times ${b})$.` : `$\\log ${a * b} - \\log ${b} = \\log (${a * b} \\div ${b})$.`, `O resultado é ${s ? l(a * b) : l(a)}.`]);
      },
    },
  },
  {
    id: 'pa', nome: 'Progressão aritmética', antes: ['afim'], bncc: [],
    aula: ['Em uma **PA**, cada termo é o anterior **mais** um número fixo, a razão.', 'Do 1º ao 10º termo há 9 passos. Por isso $a_n = a_1 + (n - 1) r$.', 'Para somar, junte o primeiro com o último: cada par dá o mesmo valor. $S = \\frac{(a_1 + a_n) n}{2}$'],
    exemplo: { enun: 'Quanto é 1 + 2 + 3 + ... + 100?', passos: [['1 + 100 = 101, 2 + 99 = 101...', 'Os pares das pontas dão sempre 101.'], ['São 50 pares.', '100 números, de dois em dois.'], ['50 × 101 = 5.050.', 'Somar ficou fácil.']] },
    completar: { enun: 'Uma PA começa em 7 e a razão é 4. Qual é o 11º termo?', passos: ['Do 1º ao 11º são 10 passos.', '10 passos de 4 são 40.'], pede: 'Qual é o termo?', resp: 47 },
    modelos: {
      termo(r) {
        const a = r.int(-9, 20), q = r.int(2, 9), n = r.int(8, 40), v = a + (n - 1) * q;
        return dig(`A sequência ${[0, 1, 2, 3].map(i => a + i * q).join(', ')}, ... continua do mesmo jeito. Qual é o ${n}º termo?`.replaceAll('-', '−'), v, ['Quanto aumenta de um para o outro?', `Aumenta ${q}. Quantos passos há do 1º ao ${n}º?`, `São ${n - 1} passos.`], [`Razão: ${q}. Passos: ${n} − 1 = ${n - 1}.`, `$${a} + ${n - 1} \\times ${q} = ${v}$.`], [[a + n * q, `Do 1º ao ${n}º são ${n - 1} passos, não ${n}.`], [(n - 1) * q, 'Faltou somar o primeiro termo.']]);
      },
      soma(r) {
        const a = r.int(5, 20), q = r.int(2, 6), n = r.int(8, 20), u = a + (n - 1) * q, S = (a + u) * n / 2;
        return dig(`Um teatro tem ${n} fileiras. A primeira tem ${a} cadeiras, e cada uma tem ${q} a mais que a da frente. Quantas cadeiras há ao todo?`, S, ['Quantas cadeiras tem a última fileira?', `A última tem ${a} + ${n - 1} × ${q} = ${u}.`, 'Junte a primeira com a última e conte os pares.'], [`Última fileira: ${a} + ${n - 1} × ${q} = ${u}.`, `Soma: (${a} + ${u}) × ${n} ÷ 2 = ${decimal(fr(S))}.`], [[u, 'Essa é só a última fileira.'], [(a + u) * n, 'Faltou dividir por 2.'], [a * n, 'As fileiras vão aumentando.']], { texto: true });
      },
      razao(r) {
        const a = r.int(1, 15), q = r.int(2, 9), i = r.int(2, 4), k = r.int(3, 6), f = v => `${v}`;
        return esco(r, `Em uma PA, o ${i}º termo é ${a} e o ${i + k}º é ${a + k * q}. Qual é a razão?`, f(q), [[f(k * q), `Essa é a mudança em ${k} passos.`], [f(q + 1), 'Conte de novo os passos entre os dois termos.'], [f(k), 'Esse é o número de passos.'], [f(q + k), 'Divida a mudança pelo número de passos.'], [f(a + k * q), 'Esse é um dos termos.']], [`Quantos passos há do ${i}º ao ${i + k}º?`, `São ${k} passos.`, `A mudança foi ${k * q}.`], [`Mudança: ${a + k * q} − ${a} = ${k * q}.`, `${k * q} ÷ ${k} = ${q}.`]);
      },
    },
  },
  {
    id: 'pg', nome: 'Progressão geométrica', antes: ['expo', 'pa'], bncc: [],
    aula: ['Em uma **PG**, cada termo é o anterior **vezes** um número fixo, a razão.', 'O termo de número n é $a_n = a_1 \\times q^{n-1}$.', 'Se a razão fica entre −1 e 1, os termos vão sumindo, e a soma de **infinitos** termos é $\\frac{a_1}{1 - q}$.'],
    exemplo: { enun: 'Quanto é 1 + 1/2 + 1/4 + 1/8 + ... sem parar?', passos: [['A razão é $\\frac{1}{2}$.', 'Cada termo é metade do anterior.'], ['A soma é $\\frac{1}{1 - \\frac{1}{2}} = 2$.', 'Uso a fórmula da soma infinita.'], ['Faz sentido.', 'Cada passo anda metade do que falta para chegar ao 2.']] },
    completar: { enun: 'Uma PG começa em 5 e a razão é 2. Qual é o 6º termo?', passos: ['Do 1º ao 6º são 5 passos.', '5 passos de dobrar: $2^5$ = 32.'], pede: 'Qual é o termo?', resp: 160 },
    modelos: {
      termo(r) {
        const a = r.int(1, 9), q = r.int(2, 5), n = r.int(5, q > 3 ? 6 : 8), v = a * q ** (n - 1);
        return dig(`Qual é o ${n}º termo da sequência ${a}, ${a * q}, ${a * q * q}, ...?`, v, ['De um termo para o outro, por quanto se multiplica?', `A razão é ${q}. Quantos passos até o ${n}º?`, `São ${n - 1} passos: $${q}^${n - 1}$ = ${q ** (n - 1)}.`], [`Razão ${q}, com ${n - 1} passos.`, `${a} × $${q}^${n - 1}$ = ${decimal(fr(v))}.`], [[a * q ** n, `São ${n - 1} passos, não ${n}.`], [a + (n - 1) * (a * q - a), 'A sequência multiplica, não soma.']]);
      },
      infinita(r) {
        const d = r.int(2, 6), n = r.int(1, d - 1), a = r.int(1, 12), q = fr(n, d), S = fr(a * d, d - n); if (mdc(n, d) > 1) return null;
        return dig(`Uma PG infinita começa em ${a} e tem razão ${mostra(q)}. Qual é a soma de todos os termos?`, S, ['Os termos ficam cada vez menores, então a soma se aproxima de um valor.', 'A soma é $\\frac{a_1}{1 - q}$.', `Embaixo fica 1 − ${mostra(q)} = ${tf(d - n, d)}.`], [`1 − ${mostra(q)} = ${tf(d - n, d)}.`, `${a} dividido por ${tf(d - n, d)} é ${mostra(S)}.`], [[fr(a * d, n), 'Embaixo vai 1 menos a razão.'], [fr(a * (d - n), d), 'É para dividir por 1 − q, não multiplicar.']]);
      },
      boato(r) {
        const q = r.int(2, 4), n = r.int(3, 5), N = r.um(NOMES), T = Array.from({ length: n + 1 }, (_, i) => q ** i).reduce((a, b) => a + b);
        return dig(`${N} mandou uma notícia para ${q} pessoas. Uma hora depois, cada uma mandou para outras ${q}, e assim por diante, sem repetir ninguém. Contando ${N}, quantas pessoas sabem depois de ${n} rodadas?`, T, [`Rodada 1: ${q} pessoas novas. Rodada 2: ${q * q}.`, 'Some todas as rodadas.', `Não esqueça de contar ${N}.`], [`Pessoas novas: ${Array.from({ length: n }, (_, i) => q ** (i + 1)).join(' + ')} = ${T - 1}.`, `Com ${N}: ${T}.`], [[T - 1, `Faltou contar ${N}.`], [q ** n, 'Essas são só as da última rodada.'], [q * n + 1, 'A cada rodada o número se multiplica.']], { texto: true });
      },
      tipo(r) {
        const a = r.int(1, 6), q = r.int(2, 5), t = r.int(0, 2), s = [[0, 1, 2, 3].map(i => a + i * (q + 1)), [0, 1, 2, 3].map(i => a * q ** i), [1, 2, 3, 4].map(i => (a + i) ** 2)][t], l = ['É uma PA', 'É uma PG', 'Não é PA nem PG'];
        return esco(r, `O que é a sequência ${s.join(', ')}, ...?`, l[t], [0, 1, 2].filter(i => i !== t).map(i => [l[i], ['A diferença entre vizinhos não é sempre a mesma.', 'A divisão entre vizinhos não é sempre a mesma.', 'Teste a diferença e a divisão entre vizinhos.'][i]]), ['Veja a diferença entre vizinhos.', 'Depois veja a divisão entre vizinhos.', `As diferenças são ${s[1] - s[0]}, ${s[2] - s[1]} e ${s[3] - s[2]}.`], [`Diferenças: ${s[1] - s[0]}, ${s[2] - s[1]}, ${s[3] - s[2]}.`, [`São iguais: PA de razão ${q + 1}.`, `São diferentes, mas cada termo é ${q} vezes o anterior: PG.`, 'São diferentes, e as divisões também.'][t]], { minimo: 2 });
      },
    },
  },
  {
    id: 'juros', nome: 'Juros', antes: ['variacao'], bncc: [],
    aula: ['Nos juros **simples**, o juro é sempre calculado sobre o valor inicial.', 'Nos **compostos**, cada mês rende sobre o total do mês anterior: multiplique por (1 + taxa) a cada mês.', 'A taxa e o tempo precisam estar na mesma unidade: taxa ao mês, tempo em meses.'],
    exemplo: { enun: 'R$ 1.000 a 10% ao mês, juros compostos, por 2 meses.', passos: [['Mês 1: 1.000 × 1,10 = 1.100.', 'Rendeu 100.'], ['Mês 2: 1.100 × 1,10 = 1.210.', 'Rendeu 110, porque o juro também rendeu.'], ['R$ 1.210.', 'Nos juros simples seriam R$ 1.200.']] },
    completar: { enun: 'R$ 500 a 4% ao mês, juros simples, por 6 meses.', passos: ['Juro de um mês: 4% de 500 = 20.', 'Em 6 meses: 6 × 20 = 120.'], pede: 'Qual é o total, em reais?', resp: 620 },
    modelos: {
      simples(r) {
        const C = r.int(2, 30) * 100, i = r.int(1, 8), n = r.int(3, 18), J = C * i * n / 100;
        return dig(`Um empréstimo de ${reais(fr(C))} cobra juros simples de ${i}% ao mês. Quanto será pago **no total** depois de ${n} meses?`, C + J, ['Calcule o juro de um mês.', `${i}% de ${C} são ${C * i / 100}.`, `São ${n} meses. Depois junte o valor emprestado.`], [`Juro de um mês: ${C * i / 100}.`, `Em ${n} meses: ${decimal(fr(J))}.`, `Total: ${decimal(fr(C))} + ${decimal(fr(J))} = ${reais(fr(C + J))}.`], [[J, 'Esses são só os juros. Falta o valor emprestado.'], [C + C * i / 100, 'Esse é o total depois de um mês só.']], { texto: true, unid: 'R$' });
      },
      compostos(r) {
        const i = r.um([5, 10, 20, 30, 50]), C = r.int(1, 12) * 400, v = fr(C * (100 + i) ** 2, 10000);
        return dig(`${reais(fr(C))} rendem juros compostos de ${i}% ao mês. Quanto haverá depois de 2 meses?`, v, ['No segundo mês, o juro é calculado sobre o novo total.', `Multiplique por ${decimal(fr(100 + i, 100))} a cada mês.`, `Depois do 1º mês: ${decimal(fr(C * (100 + i), 100))}.`], [`Mês 1: ${decimal(fr(C))} × ${decimal(fr(100 + i, 100))} = ${decimal(fr(C * (100 + i), 100))}.`, `Mês 2: × ${decimal(fr(100 + i, 100))} = ${reais(v)}.`], [[fr(C * (100 + 2 * i), 100), 'Isso seria com juros simples. No composto, o juro também rende.'], [menos(v, fr(C)), 'Esse é só o rendimento.'], [fr(C * (100 + i), 100), 'Esse é o valor depois de 1 mês.']], { texto: true, unid: 'R$' });
      },
      fator(r) {
        const i = r.int(1, 9), n = r.int(3, 24), d = v => decimal(fr(v, 100)), C = r.int(2, 9) * 100;
        return esco(r, `R$ ${C} ficam ${n} meses a ${i}% ao mês, com juros compostos. Qual conta dá o valor final?`, `$${C} \\times ${d(100 + i)}^{${n}}$`, [[`$${C} \\times ${d(i)}^{${n}}$`, `Multiplicar por ${d(i)} deixaria só o juro, não o total.`], [`$${C} \\times (1 + ${n} \\times ${d(i)})$`, 'Essa conta é a dos juros simples.'], [`$${C} \\times ${d(100 + i)} \\times ${n}$`, 'A multiplicação se repete a cada mês: use potência.'], [`$${C} + ${d(100 + i)}^{${n}}$`, 'O valor inicial é multiplicado, não somado.']], ['Por quanto se multiplica em um mês?', `Ficam 100% + ${i}%, ou seja, ${d(100 + i)}.`, `Isso se repete ${n} vezes.`], [`Cada mês multiplica por ${d(100 + i)}.`, `São ${n} vezes seguidas: $${C} \\times ${d(100 + i)}^{${n}}$.`], { texto: true });
      },
    },
  },
  {
    id: 'trigo', nome: 'Seno, cosseno e tangente', antes: ['pitagoras', 'razao'], bncc: [],
    aula: ['No triângulo com canto reto, escolha um ângulo. O lado em frente é o **oposto**, o que encosta nele é o **adjacente** e o maior é a **hipotenusa**.', 'Seno = oposto ÷ hipotenusa. Cosseno = adjacente ÷ hipotenusa. Tangente = oposto ÷ adjacente.', 'Meia volta, 180°, é o mesmo que $\\pi$ radianos.'],
    exemplo: { enun: 'Uma rampa sobe com 30° e tem 8 m de comprimento. Que altura alcança?', passos: [['A altura é o lado oposto ao ângulo, e a rampa é a hipotenusa.', 'Então uso o seno.'], ['sen 30° = $\\frac{1}{2}$', 'É um dos valores que vale a pena guardar.'], ['Altura = 8 × $\\frac{1}{2}$ = 4 m.', 'Metade do comprimento da rampa.']] },
    completar: { enun: 'Um poste faz sombra de 12 m quando o sol está a 45°.', passos: ['A altura é o oposto e a sombra é o adjacente: use a tangente.', 'tan 45° = 1, então altura ÷ 12 = 1.'], pede: 'Quantos metros tem o poste?', resp: 12 },
    modelos: {
      razoes(r) {
        const [b, c, a] = r.um([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [6, 8, 10], [20, 21, 29], [4, 3, 5], [12, 5, 13]]), t = r.int(0, 2), nm = ['seno', 'cosseno', 'tangente'][t], v = [fr(b, a), fr(c, a), fr(b, c)];
        return dig(`Em um triângulo com canto reto, o lado **oposto** a um ângulo mede ${b}, o **adjacente** mede ${c} e a hipotenusa mede ${a}. Quanto vale o ${nm} desse ângulo?`.replace('o tangente', 'a tangente'), v[t], ['Lembre quais lados entram em cada razão.', ['Seno: oposto sobre hipotenusa.', 'Cosseno: adjacente sobre hipotenusa.', 'Tangente: oposto sobre adjacente.'][t], `Em cima vai o ${t === 1 ? c : b}.`], [['Seno = oposto ÷ hipotenusa.', 'Cosseno = adjacente ÷ hipotenusa.', 'Tangente = oposto ÷ adjacente.'][t], `O valor é ${mostra(v[t])}.`], [[v[(t + 1) % 3], 'Você usou outra razão.'], [v[(t + 2) % 3], 'Você usou outra razão.'], [vezes(fr(1), fr(v[t].d, v[t].n)), 'A fração está de cabeça para baixo.']]);
      },
      altura(r) {
        const h = r.int(5, 60) * 2, o = r.um(['Um drone é preso por um fio esticado', 'Uma pipa voa com a linha esticada', 'Um cabo reto vai do chão ao topo de uma torre, com comprimento']);
        const enun = o.startsWith('Um cabo') ? `Um cabo reto de ${h} m vai do chão ao topo de uma torre e forma 30° com o chão. Qual é a altura da torre?` : `${o} de ${h} m, que forma 30° com o chão. A que altura está?`;
        return dig(enun, h / 2, ['A altura fica em frente ao ângulo.', 'Oposto e hipotenusa: use o seno.', 'sen 30° = $\\frac{1}{2}$.'], ['sen 30° = altura ÷ comprimento.', `Altura = ${h} × $\\frac{1}{2}$ = ${h / 2} m.`], [[h, 'Esse é o comprimento, não a altura.'], [2 * h, 'A altura não pode ser maior que o comprimento.']], { texto: true, unid: 'm' });
      },
      radianos(r) {
        const g = r.um([30, 45, 60, 90, 120, 135, 150, 210, 225, 240, 270, 300, 315, 330]), f = fr(g, 180), p = (n, d) => { const q = fr(n, d), k = q.n === 1 ? '' : q.n + ' '; return q.d === 1 ? `$${k}\\pi$` : `$\\frac{${k}\\pi}{${q.d}}$`; };
        return esco(r, `Quanto é ${g}° em radianos?`, p(g, 180), [[p(g, 360), 'Meia volta, 180°, é π.'], [p(g, 90), 'Quem vale π é 180°, não 90°.'], [p(360 - g, 180), 'Esse é o ângulo que falta para a volta.'], [p(f.d, f.n), 'A fração ficou de cabeça para baixo.'], [p(g + 30, 180), 'Confira a simplificação.']], ['180° valem π.', `Que fração de 180° é ${g}°?`, `Simplifique $\\frac{${g}}{180}$.`], [`$\\frac{${g}}{180}$ = ${mostra(f)}.`, `São ${p(g, 180)} radianos.`]);
      },
    },
  },
  {
    id: 'volume', nome: 'Volume', antes: ['area'], bncc: [],
    aula: ['Prismas e cilindros: **área da base vezes a altura**.', 'Pirâmides e cones com a mesma base e altura têm **um terço** disso.', 'Um metro cúbico são 1.000 litros. Se todas as medidas dobram, o volume fica 8 vezes maior.'],
    exemplo: { enun: 'Um aquário tem 50 cm × 30 cm × 40 cm. Quantos litros cabem?', passos: [['50 × 30 × 40 = 60.000 cm³.', 'Base vezes altura.'], ['60.000 ÷ 1.000 = 60 litros.', 'Cada litro são 1.000 cm³.']] },
    completar: { enun: 'Um cone tem a mesma base e a mesma altura de um cilindro de 90 cm³.', passos: ['O cone ocupa um terço do cilindro.', '90 ÷ 3'], pede: 'Qual é o volume do cone, em cm³?', resp: 30 },
    modelos: {
      litros(r) {
        const a = r.int(2, 9) * 10, b = r.int(2, 6) * 10, c = r.int(2, 6) * 10, L = a * b * c / 1000;
        return dig(`Uma caixa d’água pequena tem ${a} cm por ${b} cm por ${c} cm. Quantos litros cabem nela?`, L, ['Multiplique as três medidas.', `O volume é ${decimal(fr(a * b * c))} cm³.`, 'Cada litro são 1.000 cm³.'], [`${a} × ${b} × ${c} = ${decimal(fr(a * b * c))} cm³.`, `Dividindo por 1.000: ${L} litros.`], [[a * b * c, 'Esse é o volume em cm³. Falta passar para litros.'], [fr(a * b * c, 100), 'Um litro são 1.000 cm³.']], { texto: true, unid: 'litros' });
      },
      piramide(r) {
        const l = r.int(3, 12), h = r.int(3, 15); if (l * l * h % 3) return null;
        return dig(`Uma pirâmide tem base quadrada de lado ${l} m e altura ${h} m. Quantos metros cúbicos tem seu volume?`, l * l * h / 3, ['Compare com a caixa de mesma base e altura.', `A caixa teria ${l * l * h} m³.`, 'A pirâmide é um terço dela.'], [`Base: ${l} × ${l} = ${l * l} m².`, `Volume: ${l * l} × ${h} ÷ 3 = ${l * l * h / 3} m³.`], [[l * l * h, 'Essa é a caixa. A pirâmide é um terço.'], [fr(l * l * h, 2), 'É um terço, não metade.'], [fr(l * h, 3), 'A base é um quadrado: lado vezes lado.']]);
      },
      escala(r) {
        const k = r.int(2, 5), v = r.int(2, 30);
        return dig(`Uma estátua pequena usa ${v} kg de bronze. Quantos quilos usa uma igual, com todas as medidas ${k} vezes maiores?`, v * k ** 3, ['O bronze ocupa volume. O comprimento, a largura e a altura aumentam.', `Cada uma das três medidas é multiplicada por ${k}.`, `O volume é multiplicado por ${k} × ${k} × ${k}.`], [`${k}³ = ${k ** 3}.`, `${v} × ${k ** 3} = ${v * k ** 3} kg.`], [[v * k, 'As três medidas aumentam, não só uma.'], [v * k * k, 'Isso valeria para uma área.']], { texto: true, unid: 'kg' });
      },
      cilindro(r) {
        const R = r.int(2, 8), h = r.int(3, 15), f = k => `$${k} \\pi$`; if (h === 2 * R || h === R) return null;
        return esco(r, `Uma lata cilíndrica tem raio ${R} cm e altura ${h} cm. Qual é o volume, em cm³?`, f(R * R * h), [[f(2 * R * h), 'Essa é a área do lado da lata.'], [f(4 * R * R * h), 'Você usou o diâmetro no lugar do raio.'], [f(R * h), 'O raio entra ao quadrado.'], [f(R * h * h), 'Quem vai ao quadrado é o raio.']], ['Volume: área da base vezes altura.', 'A base é um círculo: $\\pi r^2$.', `A base tem $${R * R} \\pi$ cm².`], [`Base: $\\pi \\times ${R}^2 = ${R * R} \\pi$.`, `Vezes a altura ${h}: ${f(R * R * h)}.`]);
      },
    },
  },
  {
    id: 'analitica', nome: 'Geometria no plano', antes: ['afim', 'pitagoras'], bncc: [],
    aula: ['A **distância** entre dois pontos é Pitágoras: a diferença na horizontal e a diferença na vertical são os lados menores.', 'O **ponto médio** é a média das coordenadas.', 'A **inclinação** da reta é quanto sobe dividido por quanto anda. Retas paralelas têm a mesma inclinação.'],
    exemplo: { enun: 'Qual é a distância de (1, 2) a (4, 6)?', passos: [['Horizontal: 4 − 1 = 3. Vertical: 6 − 2 = 4.', 'São os lados menores do triângulo.'], ['$\\sqrt{3^2 + 4^2} = 5$', 'A distância é o lado maior.']] },
    completar: { enun: 'Uma reta passa por (2, 1) e (5, 13).', passos: ['Andou 5 − 2 = 3.', 'Subiu 13 − 1 = 12.'], pede: 'Qual é a inclinação?', resp: 4 },
    modelos: {
      distancia(r) {
        const [a, b, c] = r.um([[3, 4, 5], [4, 3, 5], [6, 8, 10], [5, 12, 13], [8, 6, 10], [12, 5, 13], [8, 15, 17]]), x = r.int(-6, 6), y = r.int(-6, 6);
        return dig(`Em um mapa quadriculado, a escola está em (${x}, ${y}) e a praça em (${x + a}, ${y + b}). Qual é a distância em linha reta?`.replaceAll('-', '−'), c, ['Ache a diferença na horizontal e na vertical.', `São ${a} e ${b}. Que figura elas formam?`, `Use Pitágoras: ${a}² + ${b}².`], [`Diferenças: ${a} e ${b}.`, `$\\sqrt{${a * a} + ${b * b}} = \\sqrt{${c * c}} = ${c}$.`], [[a + b, 'Isso é andando pelas ruas. Em linha reta é menos.'], [c * c, 'Falta a raiz quadrada.']], { texto: true });
      },
      inclinacao(r) {
        const x = r.int(-5, 5), y = r.int(-5, 5), a = r.int(2, 6), b = r.int(-9, 9), v = fr(b, a); if (!b) return null;
        return dig(`Qual é a inclinação da reta que passa por (${x}, ${y}) e (${x + a}, ${y + b})?`.replaceAll('-', '−'), v, ['Inclinação: quanto sobe para cada passo na horizontal.', `Andou ${a} na horizontal.`, `Na vertical mudou ${b}. Divida.`.replace('-', '−')], [`Vertical: $${y + b} - ${par(y)} = ${b}$. Horizontal: $${x + a} - ${par(x)} = ${a}$.`, `Inclinação: ${mostra(v)}.`], [[fr(a, b), 'A divisão está ao contrário: vertical em cima.'], [fr(-b, a), 'Confira se a reta sobe ou desce.']]);
      },
      medio(r) {
        const x = r.int(-6, 6), y = r.int(-6, 6), a = r.int(1, 5), b = r.int(1, 5), p = (u, v) => `(${u}, ${v})`.replaceAll('-', '−'); if (a === b) return null;
        return esco(r, `Qual é o ponto médio entre ${p(x, y)} e ${p(x + 2 * a, y + 2 * b)}?`, p(x + a, y + b), [[p(a, b), 'Essa é metade da diferença. Falta partir do primeiro ponto.'], [p(2 * x + 2 * a, 2 * y + 2 * b), 'Você somou, mas faltou dividir por 2.'], [p(x + b, y + a), 'As coordenadas foram trocadas.'], [p(x + a + 1, y + b), 'Confira a média da primeira coordenada.']], ['Faça a média das primeiras coordenadas.', 'Depois a média das segundas.', `A primeira é (${x} + ${x + 2 * a}) ÷ 2.`.replaceAll('-', '−')], [`Primeira: $\\frac{${x} + ${par(x + 2 * a)}}{2} = ${x + a}$.`, `Segunda: $\\frac{${y} + ${par(y + 2 * b)}}{2} = ${y + b}$.`]);
      },
      paralela(r) {
        const a = r.int(2, 7) * (r() < .5 ? -1 : 1), b = r.int(1, 9), c = r.int(-9, 9), f = (u, v) => `$y = ${linha(u, v)}$`; if (c === b || !c) return null;
        return esco(r, `Qual reta é **paralela** a ${f(a, b)}?`, f(a, c), [[f(-a, b), 'A inclinação tem o sinal trocado.'], [f(a + 1, b), 'Tem o mesmo ponto de partida, mas outra inclinação: as retas se cruzam.'], [f(c === a ? c + 2 : c, a), 'Os papéis dos números foram trocados.'], [`$x = ${linha(a, c, 'y')}$`, 'Aqui a letra isolada é o x, e a inclinação muda.']], ['Paralelas têm a mesma inclinação.', 'A inclinação é o número que multiplica o x.', `Procure a que tem $${a}x$.`], [`A inclinação de ${f(a, b)} é ${a}.`.replace(/é -/, 'é −'), `${f(a, c)} tem a mesma inclinação e começa em outro ponto.`]);
      },
    },
  },
  {
    id: 'contagem', nome: 'Contagem', antes: ['multiplos'], bncc: [],
    aula: ['Escolhas em sequência se **multiplicam**: 3 camisas e 4 calças dão 3 × 4 = 12 roupas.', 'Se a **ordem importa** (senha, pódio, fila), vá multiplicando as opções que restam.', 'Se a ordem **não importa** (comissão, sorteio), divida pelo número de ordens do grupo: $\\frac{n!}{k! (n-k)!}$.'],
    exemplo: { enun: 'De 6 pessoas, quantas duplas dá para formar?', passos: [['Escolhendo em ordem: 6 × 5 = 30.', 'Seis opções para a primeira e cinco para a segunda.'], ['30 ÷ 2 = 15.', 'Ana e Bia é a mesma dupla que Bia e Ana: cada uma foi contada duas vezes.']] },
    completar: { enun: 'De quantos jeitos 4 pessoas podem formar uma fila?', passos: ['Para o 1º lugar há 4 opções; para o 2º, 3; para o 3º, 2.', '4 × 3 × 2 × 1'], pede: 'Quantos jeitos?', resp: 24 },
    modelos: {
      escolhas(r) {
        const a = r.int(3, 9), b = r.int(2, 7), c = r.int(2, 5);
        return dig(`Um restaurante tem ${a} pratos, ${b} bebidas e ${c} sobremesas. Quantas refeições diferentes, com um de cada, é possível montar?`, a * b * c, ['Para cada prato, quantas bebidas?', `Prato e bebida: ${a} × ${b}.`, `São ${a * b}. Cada uma combina com ${c} sobremesas.`], [`${a} × ${b} × ${c} = ${a * b * c}.`, 'Cada escolha combina com todas as outras.'], [[a + b + c, 'As escolhas combinam entre si: multiplique.'], [a * b, 'Faltaram as sobremesas.']], { texto: true });
      },
      podio(r) {
        const n = r.int(5, 15);
        return dig(`Uma corrida tem ${n} atletas. De quantas formas diferentes pode sair o pódio de 1º, 2º e 3º lugares?`, n * (n - 1) * (n - 2), ['A ordem importa aqui?', `Para o 1º lugar há ${n} opções.`, `Sobram ${n - 1} para o 2º e ${n - 2} para o 3º.`], [`${n} × ${n - 1} × ${n - 2} = ${decimal(fr(n * (n - 1) * (n - 2)))}.`, 'A ordem importa, então não se divide.'], [[n ** 3, 'O mesmo atleta não pode ocupar dois lugares.'], [comb(n, 3), 'Aqui a ordem importa: não divida.'], [3 * n, 'As escolhas se multiplicam.']], { texto: true });
      },
      comissao(r) {
        const n = r.int(5, 12), k = r.int(2, 4); if (k > n - 2) return null; const P = Array.from({ length: k }, (_, i) => n - i);
        return dig(`De quantas formas é possível escolher ${k} pessoas entre ${n} para uma comissão, sem cargos?`, comb(n, k), ['A ordem das pessoas muda a comissão?', `Em ordem seriam ${P.join(' × ')}.`, `Divida pelas ordens de ${k} pessoas: ${fat(k)}.`], [`Em ordem: ${P.join(' × ')} = ${decimal(fr(P.reduce((a, b) => a * b)))}.`, `Cada comissão apareceu ${fat(k)} vezes: a divisão dá ${comb(n, k)}.`], [[P.reduce((a, b) => a * b), 'Sem cargos, a ordem não importa. Falta dividir.'], [n * k, 'Multiplique as opções que restam e depois divida pelas ordens.']], { texto: true });
      },
      ordem(r) {
        const n = r.int(8, 20), k = r.int(3, 5), c = `Escolher ${k} entre ${n} pessoas para um sorteio de prêmios iguais`;
        return esco(r, `Em qual situação a ordem **não** importa?`, c, [[`Criar uma senha com ${k} letras diferentes`, 'Trocar a ordem muda a senha.'], [`Definir presidente, vice e secretário entre ${n} pessoas`, 'Trocar os cargos muda o resultado.'], [`Colocar ${k} livros em uma prateleira`, 'Trocar os lugares muda a arrumação.'], [`Decidir os três primeiros entre ${n} corredores`, 'Chegar em 1º é diferente de chegar em 3º.']], ['Troque duas escolhas de lugar. O resultado muda?', 'Se nada muda, a ordem não importa.', 'Prêmios iguais: tanto faz quem foi chamado antes.'], ['Com prêmios iguais, só interessa quem foi escolhido.', 'Nas outras situações, trocar a ordem muda o resultado.']);
      },
    },
  },
  {
    id: 'prob', nome: 'Probabilidade', antes: ['chance', 'contagem'], bncc: [],
    aula: ['Dois acontecimentos em sequência: **multiplique** as chances. Mas veja se a primeira mudou a segunda.', 'Um **ou** outro: some as chances e tire o que foi contado duas vezes.', '**Condicional:** quando você já sabe de algo, o total diminui. Conte só dentro do grupo que sobrou.'],
    exemplo: { enun: 'Uma caixa tem 3 bolas azuis e 2 vermelhas. Tiro duas, sem devolver. Qual é a chance de as duas serem azuis?', passos: [['Primeira azul: $\\frac{3}{5}$.', 'Três em cinco.'], ['Segunda azul: $\\frac{2}{4}$.', 'Já saiu uma azul: restam 2 em 4 bolas.'], ['$\\frac{3}{5} \\times \\frac{2}{4} = \\frac{3}{10}$', 'As duas precisam acontecer.']] },
    completar: { enun: 'Em um dado, qual é a chance de sair um número par **ou** maior que 4?', passos: ['Pares: 2, 4, 6. Maiores que 4: 5, 6.', 'O 6 está nos dois. Juntos: 2, 4, 5, 6.'], pede: 'Escreva a chance.', resp: [2, 3] },
    modelos: {
      semdevolver(r) {
        const a = r.int(3, 8), b = r.int(2, 8), T = a + b, v = fr(a * (a - 1), T * (T - 1));
        return dig(`Um pacote tem ${a} balas de morango e ${b} de limão. Tirando duas ao acaso, sem devolver, qual é a chance de as **duas** serem de morango?`, v, ['Qual é a chance da primeira?', `É ${tf(a, T)}. Depois dela, o pacote mudou.`, `A segunda tem chance ${tf(a - 1, T - 1)}.`], [`Primeira: ${tf(a, T)}. Segunda: ${tf(a - 1, T - 1)}.`, `Multiplicando: ${mostra(v)}.`], [[fr(a * a, T * T), 'A primeira bala não voltou para o pacote.'], [fr(a, T), 'Essa é a chance de uma só.'], [mais(fr(a, T), fr(a - 1, T - 1)), 'As duas precisam acontecer: multiplique.']], { texto: true });
      },
      condicional(r) {
        const a = r.int(5, 20), b = r.int(5, 20), c = r.int(5, 20), d = r.int(5, 20);
        return dig(`Em uma escola, ${a} meninas e ${b} meninos fazem teatro; ${c} meninas e ${d} meninos não fazem. Sorteando alguém **que faz teatro**, qual é a chance de ser menina?`, fr(a, a + b), ['O sorteio é entre quem?', 'Só entre os que fazem teatro.', `São ${a + b} pessoas nesse grupo.`], [`Fazem teatro: ${a} + ${b} = ${a + b}.`, `Meninas nesse grupo: ${a}. Chance: ${mostra(fr(a, a + b))}.`], [[fr(a, a + b + c + d), 'O sorteio não é na escola toda.'], [fr(a, a + c), 'O grupo são os que fazem teatro, não as meninas.'], [fr(a + c, a + b + c + d), 'Considere só quem faz teatro.']], { texto: true });
      },
      independentes(r) {
        const p = r.um([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5]]), n = r.int(2, 4), f = (a, b) => mostra(fr(a, b)), [x, y] = p;
        return esco(r, `Uma jogadora acerta ${tf(x, y)} dos arremessos, e um não influencia o outro. Qual é a chance de acertar ${n} seguidos?`, f(x ** n, y ** n), [[f(x * n, y), 'Todas precisam acontecer: multiplique as chances.'], [f(x, y * n), 'Em cima também se multiplica.'], [f(y ** n - x ** n, y ** n), 'Essa é a chance de errar pelo menos um.'], [f(x, y), 'Essa é a chance de um só.'], [f((y - x) ** n, y ** n), 'Essa é a chance de errar todos.']].filter(([t]) => t !== f(x ** n, y ** n)), ['Os arremessos são independentes.', 'Multiplique a chance por ela mesma.', `São ${n} fatores iguais a ${tf(x, y)}.`], [`Multiplicando ${n} vezes ${tf(x, y)}.`, `Dá ${f(x ** n, y ** n)}.`], { texto: true });
      },
    },
  },
  {
    id: 'desvio', nome: 'Média ponderada e variação', antes: ['media'], bncc: [],
    aula: ['Na **média ponderada**, cada valor conta tantas vezes quanto o seu peso. Divida pela soma dos pesos.', 'A **variância** mede o quanto os valores se espalham: média dos quadrados das distâncias até a média.', 'O **desvio padrão** é a raiz da variância. Quanto menor, mais regular.'],
    exemplo: { enun: 'Qual é a variância de 2, 4 e 6?', passos: [['Média: 4.', '(2 + 4 + 6) ÷ 3.'], ['Distâncias até a média: −2, 0 e 2. Ao quadrado: 4, 0 e 4.', 'O quadrado evita que negativos cancelem positivos.'], ['8 ÷ 3 = $\\frac{8}{3}$', 'Média dos quadrados.']] },
    completar: { enun: 'Prova vale peso 3 e trabalho peso 1. Tirei 6 na prova e 10 no trabalho.', passos: ['6 × 3 + 10 × 1 = 28.', 'Soma dos pesos: 4.'], pede: 'Qual é a média?', resp: 7 },
    modelos: {
      ponderada(r) {
        const p = r.int(2, 5), q = r.int(1, 4), a = r.int(3, 10), b = r.int(3, 10), v = fr(a * p + b * q, p + q); if (p === q || a === b || v.d > 2 && v.d !== 5) return null;
        return dig(`Em um concurso, a prova escrita tem peso ${p} e a oral tem peso ${q}. ${r.um(NOMES)} tirou ${a} na escrita e ${b} na oral. Qual foi a média?`, v, ['A nota de maior peso conta mais.', `Faça ${a} × ${p} + ${b} × ${q}.`, `Divida pela soma dos pesos, ${p + q}.`], [`${a} × ${p} + ${b} × ${q} = ${a * p + b * q}.`, `${a * p + b * q} ÷ ${p + q} = ${decimal(v)}.`], [[fr(a + b, 2), 'Essa é a média sem os pesos.'], [fr(a * p + b * q, 2), 'Divida pela soma dos pesos, não por 2.'], [fr(a * q + b * p, p + q), 'Os pesos foram trocados.']], { texto: true });
      },
      variancia(r) {
        const m = r.int(5, 20), a = r.int(1, 4), b = r.int(0, 4), l = r.embaralha([m - a, m + a, m - b, m + b]), v = fr(a * a + b * b, 2); if (a === b) return null;
        return dig(`Qual é a variância de ${l.join(', ')}?`, v, ['Comece pela média.', `A média é ${m}. Ache a distância de cada valor até ela.`, `Eleve ao quadrado: ${l.map(x => (x - m) ** 2).join(', ')}. Agora a média deles.`], [`Média: ${m}.`, `Quadrados das distâncias: ${l.map(x => (x - m) ** 2).join(', ')}.`, `Média deles: ${2 * (a * a + b * b)} ÷ 4 = ${decimal(v)}.`], [[2 * (a * a + b * b), 'Falta dividir pela quantidade de valores.'], [fr(a + b, 2), 'As distâncias entram ao quadrado.'], [m, 'Essa é a média.']]);
      },
      regular(r) {
        const m = r.int(20, 60), d = r.embaralha([1, 4, 8, 13]), nm = r.embaralha(NOMES).slice(0, 4), i = d.indexOf(1), f = k => `${nm[k]}: ${[m - d[k], m, m + d[k]].join(', ')}`;
        return esco(r, `Quatro atletas têm a mesma média de pontos em três jogos. Quem é **mais regular**?`, f(i), [0, 1, 2, 3].filter(k => k !== i).map(k => [f(k), 'Os pontos se espalham mais em volta da média.']), ['A média é igual para todos.', 'Regular é quem varia menos.', 'Compare o maior e o menor de cada atleta.'], [`Todos têm média ${m}.`, `Os pontos de ${nm[i]} ficam a no máximo 1 da média: é o menor desvio padrão.`], { texto: true });
      },
    },
  },
];
