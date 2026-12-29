// Nível 6: Matemática Aplicada I a VI. A divisão em seis partes é sugestão do site: cada faculdade usa a sua.
import { dig, esco, par, linha, sinal, comb, mat } from '../ajuda.js';
import { fr, tf, mostra, mdc, decimal, mais, menos, vezes } from '../conta.js';
const quad = (a, b, c) => `${linha(a, 0, 'x^2')} ${sinal(b).replace(/ 1$/, ' ')}x${c ? ' ' + sinal(c) : ''}`;
export default [
  /* ---------- I. Modelos ---------- */
  {
    id: 'unidades', nome: 'Unidades e taxas', antes: ['regra3'], bncc: [],
    aula: ['Unidades se multiplicam e se cancelam como números. Isso **mostra se a conta faz sentido** antes de calcular.', 'Para trocar de unidade, multiplique por uma fração que vale 1, como $\\frac{1000 m}{1 km}$.', 'De km/h para m/s, divida por 3,6.'],
    exemplo: { enun: 'Uma torneira enche 12 litros por minuto. Quantos metros cúbicos por hora?', passos: [['12 × 60 = 720 litros por hora.', 'Uma hora tem 60 minutos.'], ['720 ÷ 1.000 = 0,72 m³ por hora.', 'Um metro cúbico são 1.000 litros.']] },
    completar: { enun: 'Um carro anda a 90 km/h. Quantos metros anda em 1 segundo?', passos: ['90 km são 90.000 m, e uma hora são 3.600 s.', '90.000 ÷ 3.600'], pede: 'Quanto dá?', resp: 25 },
    modelos: {
      velocidade(r) {
        const m = r.int(2, 24) * 5, t = r.int(2, 9), k = m * 18 / 5;
        return dig(`Um trem anda a ${k} km/h. Quantos metros percorre em ${t} segundos?`, m * t, ['Passe primeiro para metros por segundo.', `${k} ÷ 3,6 = ${m} m/s.`, `São ${t} segundos.`], [`${k} km/h = ${m} m/s.`, `${m} × ${t} = ${m * t} m.`], [[k * t, 'A velocidade está em km por hora, e o tempo em segundos.'], [m, 'Essa é a distância em 1 segundo.']], { texto: true, unid: 'm' });
      },
      vazao(r) {
        const q = r.int(2, 15) * 5, h = r.int(2, 10) * 60 * q / 1000, min = h * 1000 / q; if (!Number.isInteger(h * 10)) return null;
        return dig(`Uma bomba leva ${q} litros por minuto. Em quantos **minutos** enche um tanque de ${decimal(fr(h * 10, 10))} m³?`, min, ['Passe o volume para litros.', `${decimal(fr(h * 10, 10))} m³ são ${decimal(fr(h * 1000))} litros.`, `Divida por ${q}.`], [`${decimal(fr(h * 1000))} litros ÷ ${q} litros por minuto.`, `São ${min} minutos.`], [[min / 60, 'Esse é o tempo em horas.'], [fr(h * 10, 10 * q), 'O volume está em metros cúbicos e a vazão em litros.']], { texto: true, unid: 'min' });
      },
      coerente(r) {
        const s = r.um([['a densidade', 'kg', 'm³', 'massa', 'volume'], ['a velocidade', 'm', 's', 'distância', 'tempo'], ['a vazão', 'L', 'min', 'volume', 'tempo'], ['o consumo de um carro', 'km', 'L', 'distância', 'combustível'], ['a densidade populacional', 'pessoas', 'km²', 'pessoas', 'área']]), a = r.int(2, 40) * 10, b = r.int(2, 9);
        return esco(r, `Quer-se ${s[0]}, em ${s[1]}/${s[2]}, a partir de ${a} ${s[1]} e ${b} ${s[2]}. Qual conta tem a unidade certa?`, `${a} ÷ ${b}`, [[`${b} ÷ ${a}`, `A unidade sairia ${s[2]}/${s[1]}.`], [`${a} × ${b}`, `A unidade sairia ${s[1]} × ${s[2]}.`], [`${a} − ${b}`, 'Não se subtraem unidades diferentes.']], ['A barra da unidade quer dizer dividido.', `Em cima está ${s[1]}. Embaixo, ${s[2]}.`, `Divida ${s[3]} por ${s[4]}.`], [`${s[1]}/${s[2]} é ${s[3]} dividido por ${s[4]}.`, `A conta é ${a} ÷ ${b}.`], { texto: true });
      },
    },
  },
  {
    id: 'decai', nome: 'Modelos que crescem e caem', antes: ['expo'], bncc: [],
    aula: ['Se algo muda sempre pela **mesma porcentagem**, o modelo é exponencial: $y = A \\times b^t$.', '**A** é o valor inicial, e **b** é o fator de cada período: maior que 1 cresce, menor que 1 cai.', 'Todo modelo vale dentro de um limite. Nenhuma população dobra para sempre.'],
    exemplo: { enun: 'Um remédio cai pela metade a cada 6 horas. De 80 mg, quanto resta em 24 horas?', passos: [['24 ÷ 6 = 4 metades.', 'Conto quantas meias-vidas passaram.'], ['80 ÷ $2^4$ = 5 mg.', 'Divido por 2 quatro vezes.']] },
    completar: { enun: 'Um carro de R$ 50.000 perde 20% do valor por ano. E depois de 2 anos?', passos: ['Fica 80% a cada ano: fator 0,8.', '50.000 × 0,8 × 0,8'], pede: 'Quanto vale, em reais?', resp: 32000 },
    modelos: {
      meiavida(r) {
        const n = r.int(2, 6), a = r.int(1, 12) * 2 ** n, h = r.int(2, 12);
        return dig(`Uma substância cai pela metade a cada ${h} anos. Havia ${a} g. Quantos gramas restam depois de ${n * h} anos?`, a / 2 ** n, ['Quantas vezes ela caiu pela metade?', `${n * h} ÷ ${h} = ${n} vezes.`, `Divida ${a} por $2^${n}$.`], [`${n} meias-vidas.`, `${a} ÷ ${2 ** n} = ${a / 2 ** n} g.`], [[fr(a, 2 * n), 'A cada período divide de novo por 2: use potência.'], [fr(a, 2), 'Isso é depois de um período só.']], { texto: true, unid: 'g' });
      },
      lei(r) {
        const A = r.int(2, 9) * 100, p = r.int(2, 15), s = r() < .5, d = v => decimal(fr(v, 100)), f = (v, x) => `$y = ${v} \\times ${d(x)}^t$`;
        return esco(r, `Uma população de ${A} animais ${s ? 'cresce' : 'diminui'} ${p}% por ano. Qual é o modelo depois de t anos?`, f(A, s ? 100 + p : 100 - p), [[f(A, p), `Com esse fator restariam só ${p}% por ano.`], [f(A, s ? 100 - p : 100 + p), 'O sentido da mudança foi trocado.'], [`$y = ${A} ${s ? '+' : '-'} ${d(p)}t$`, 'Assim mudaria uma quantidade fixa, não uma porcentagem.'], [`$y = ${A} \\times ${d(s ? 100 + p : 100 - p)} t$`, 'O fator se repete: o tempo vai no expoente.']], ['Quanto fica, em porcentagem, depois de um ano?', `Ficam ${s ? 100 + p : 100 - p}%.`, 'O tempo vai no expoente.'], [`A cada ano multiplica por ${d(s ? 100 + p : 100 - p)}.`, `Partindo de ${A}: ${f(A, s ? 100 + p : 100 - p)}.`], { texto: true });
      },
      fator(r) {
        const b = r.int(2, 5), t = r.int(2, 4), A = r.int(2, 20) * 5;
        return dig(`Um modelo é $y = ${A} \\times b^t$. Em t = ${t}, y vale ${decimal(fr(A * b ** t))}. Quanto vale b?`, b, [`Divida os dois lados por ${A}.`, `$b^${t} = ${b ** t}$.`, `Que número elevado a ${t} dá ${b ** t}?`], [`${decimal(fr(A * b ** t))} ÷ ${A} = ${b ** t}.`, `$${b}^${t} = ${b ** t}$, então b = ${b}.`], [[b ** t, `Falta a raiz de ordem ${t}.`], [fr(b ** t, t), 'É potência, não multiplicação.']]);
      },
    },
  },
  /* ---------- II. Cálculo ---------- */
  {
    id: 'derivada', nome: 'Derivada', antes: ['quadratica'], bncc: [],
    aula: ['A **derivada** é a velocidade com que algo muda em um instante. No gráfico, é a inclinação da reta que encosta na curva.', 'Regra da potência: a derivada de $x^n$ é $n x^{n-1}$. Constantes somem.', 'Onde a curva para de subir e começa a descer, a derivada é **zero**. É assim que se acha o máximo.'],
    exemplo: { enun: 'A posição é $s(t) = t^3 - 2t$. Qual é a velocidade em t = 2?', passos: [['$s\'(t) = 3t^2 - 2$', 'Derivo cada parte pela regra da potência.'], ['3 × 4 − 2 = 10.', 'Troco t por 2.']] },
    completar: { enun: 'Onde $f(x) = x^2 - 8x + 1$ tem seu menor valor?', passos: ['$f\'(x) = 2x - 8$', 'No ponto mais baixo, a derivada é zero.'], pede: 'Quanto vale x?', resp: 4 },
    modelos: {
      ponto(r) {
        const a = r.int(1, 4), b = r.int(-6, 6), c = r.int(1, 9), x = r.int(-2, 4), n = r.int(2, 3), v = n * a * x ** (n - 1) + b; if (!b || !x || !v) return null;
        return dig(`Quanto vale $f'(${x})$?`, v, ['Derive primeiro. Depois troque o x.', 'O expoente desce multiplicando e diminui 1.', `$f'(x) = ${linha(n * a, 0, n === 3 ? 'x^2' : 'x')} ${sinal(b)}$.`], [`$f'(x) = ${linha(n * a, 0, n === 3 ? 'x^2' : 'x')} ${sinal(b)}$.`, `$f'(${x}) = ${v}$.`], [[a * x ** n + b * x + c, 'Essa é a função no ponto. Falta derivar.'], [v + c, 'A derivada da constante é zero.'], [a * x ** (n - 1) + b, 'O expoente desce multiplicando.']], { formula: `f(x) = ${linha(a, 0, 'x^' + n)} ${sinal(b).replace(/ 1$/, ' ')}x + ${c}` });
      },
      cerca(r) {
        const x = r.int(5, 40), L = 4 * x;
        return dig(`Com ${L} m de cerca, quer-se um terreno retangular encostado em um rio. O lado do rio não leva cerca. Qual é a **maior área** possível, em m²?`, L * L / 8, ['Chame de x cada lado que sai do rio.', `O outro lado mede ${L} − 2x. A área é $${L}x - 2x^2$.`, `A derivada é $${L} - 4x$. Iguale a zero.`], [`Área: $A(x) = ${L}x - 2x^2$.`, `$A'(x) = ${L} - 4x = 0$: x = ${x}.`, `Lados ${x} e ${2 * x}: área ${2 * x * x} m².`], [[x, 'Essa é a medida de um lado.'], [fr(L * L, 16), 'Esse é o quadrado com cerca nos quatro lados.'], [fr(L * L, 9), 'Três lados iguais não dão a maior área.']], { texto: true });
      },
      regra(r) {
        const n = r.int(3, 9), a = r.int(2, 6), b = r.int(1, 9), f = (k, e, m) => `$${k}(${linha(a, b)})^{${e}}$`.replace('$1(', '$(');
        return esco(r, `Qual é a derivada de $(${linha(a, b)})^${n}$?`, f(n * a, n - 1), [[f(n, n - 1), `Faltou a derivada de dentro, que é ${a}.`], [f(n * a, n), 'O expoente diminui 1.'], [f(a, n - 1), 'O expoente desce multiplicando.'], [`$${n * a}x^{${n - 1}}$`, 'O que está dentro do parêntese continua lá.']], ['Há uma função dentro da outra: use a regra da cadeia.', 'Derive a de fora, mantendo a de dentro.', `Depois multiplique pela derivada de dentro: ${a}.`], [`De fora: $${n}(${linha(a, b)})^{${n - 1}}$.`, `De dentro: ${a}. Produto: ${f(n * a, n - 1)}.`]);
      },
    },
  },
  {
    id: 'integral', nome: 'Integral', antes: ['derivada'], bncc: [],
    aula: ['A **integral** soma infinitas fatias finas. Ela dá a área embaixo da curva e também o total acumulado.', 'Ela desfaz a derivada: a de $x^n$ é $\\frac{x^{n+1}}{n+1}$.', '**Teorema fundamental:** ache uma função cuja derivada é a dada e subtraia o valor do começo do valor do fim.'],
    exemplo: { enun: 'Qual é a área embaixo de $y = x^2$, de 0 a 3?', passos: [['$F(x) = \\frac{x^3}{3}$', 'A derivada dela é $x^2$.'], ['F(3) − F(0) = 9 − 0.', 'Fim menos começo.'], ['9 unidades de área.', 'É um terço do retângulo de 3 por 9.']] },
    completar: { enun: 'A velocidade é v(t) = 2t. Quanto se anda de t = 1 a t = 4?', passos: ['$F(t) = t^2$', 'F(4) − F(1) = 16 − 1'], pede: 'Quanto dá?', resp: 15 },
    modelos: {
      definida(r) {
        const a = r.int(1, 6), b = r.int(0, 8), p = r.int(0, 2), q = p + r.int(1, 4), F = x => fr(a * x * x + 2 * b * x, 2), v = fr(a * q * q + 2 * b * q - a * p * p - 2 * b * p, 2);
        return dig('Quanto vale a integral?', v, ['Ache a função que, derivada, dá essa.', `$F(x) = ${a === 1 ? '\\frac{x^2}{2}' : `\\frac{${a}x^2}{2}`}${b ? ` + ${linha(b, 0)}` : ''}$.`, `Calcule F(${q}) − F(${p}).`], [`F(${q}) = ${decimal(F(q))} e F(${p}) = ${decimal(F(p))}.`, `A diferença é ${decimal(v)}.`], [[F(q), p ? 'Faltou subtrair o valor do começo.' : 'Confira a conta.'], [a * (q - p), 'Essa é a diferença da própria função nos extremos.'], [vezes(v, fr(2)), 'Ao integrar x, divide-se por 2.']], { formula: `\\int_{${p}}^{${q}} (${linha(a, b)}) dx` });
      },
      acumulado(r) {
        const k = r.int(1, 4), T = r.int(2, 6), v = k * T ** 3;
        return dig(`A água entra em um tanque vazio a $${3 * k}t^2$ litros por minuto. Quantos litros há depois de ${T} minutos?`, v, ['A taxa muda a cada instante: some as fatias com uma integral.', `Uma função com derivada $${3 * k}t^2$ é $${linha(k, 0, 't^3')}$.`, `Troque t por ${T}.`], [`$F(t) = ${linha(k, 0, 't^3')}$.`, `F(${T}) − F(0) = ${v} litros.`], [[3 * k * T * T, 'Essa é a taxa no último instante.'], [3 * k * T ** 3, 'Isso suporia a taxa final o tempo todo.']], { texto: true, unid: 'litros' });
      },
      primitiva(r) {
        const n = r.int(2, 7), k = r.int(1, 5), c = k * (n + 1), b = r.int(2, 9), f = (a, e, d) => `$${linha(a, 0, 'x^' + e)} + ${d} + C$`;
        return esco(r, `Qual função tem derivada $${c}x^${n} + ${b}$?`, f(k, n + 1, b + 'x'), [[f(c * n, n - 1, '0').replace(' + 0', ''), 'Você derivou. A pergunta pede o caminho de volta.'], [f(c, n + 1, b + 'x'), `Falta dividir por ${n + 1}.`], [f(k, n + 1, b), `A derivada de ${b} é zero, não ${b}.`], [f(k, n, b + 'x'), 'O expoente aumenta 1.']], ['Suba o expoente em 1 e divida por ele.', `Fica $\\frac{${c}x^${n + 1}}{${n + 1}}$.`, `A constante ${b} vira ${b}x.`], [`$\\frac{${c}}{${n + 1}} = ${k}$.`, `Resultado: ${f(k, n + 1, b + 'x')}. Derive para conferir.`]);
      },
    },
  },
  /* ---------- III. Álgebra linear ---------- */
  {
    id: 'matriz', nome: 'Matrizes', antes: ['sistema'], bncc: [],
    aula: ['Uma matriz é uma tabela que **transforma** pontos: gira, estica, inclina.', 'No produto, cada entrada é uma **linha da primeira** vezes uma **coluna da segunda**, somando.', 'A ordem importa: AB e BA costumam ser diferentes.'],
    exemplo: { enun: 'Para onde vai o ponto (2, 1) com a matriz de linhas (0, −1) e (1, 0)?', passos: [['Primeira: 0 × 2 + (−1) × 1 = −1.', 'Primeira linha vezes o ponto.'], ['Segunda: 1 × 2 + 0 × 1 = 2.', 'Segunda linha vezes o ponto.'], ['(−1, 2).', 'O ponto girou 90°.']] },
    completar: { enun: 'Uma matriz 2 × 3 multiplica uma 3 × 4.', passos: ['O 3 do meio combina: o produto existe.', 'O resultado tem 2 linhas e 4 colunas.'], pede: 'Quantas entradas tem o resultado?', resp: 8 },
    modelos: {
      entrada(r) {
        const g = () => r.int(-4, 6), A = [[g(), g()], [g(), g()]], B = [[g(), g()], [g(), g()]], i = r.int(0, 1), j = r.int(0, 1), v = A[i][0] * B[0][j] + A[i][1] * B[1][j], w = B[i][0] * A[0][j] + B[i][1] * A[1][j]; if (!v || v === w) return null;
        return dig(`No produto, que número fica na ${i + 1}ª linha e ${j + 1}ª coluna?`, v, ['Linha da primeira vezes coluna da segunda.', `Use a linha $(${A[i].join(', ')})$ e a coluna $(${B[0][j]}, ${B[1][j]})$.`, `$${A[i][0]} \\times ${par(B[0][j])} + ${par(A[i][1])} \\times ${par(B[1][j])}$`], [`$${A[i][0]} \\times ${par(B[0][j])} = ${A[i][0] * B[0][j]}$ e $${A[i][1]} \\times ${par(B[1][j])} = ${A[i][1] * B[1][j]}$.`, `Somando: $${v}$.`], [[A[i][j] * B[i][j], 'O produto de matrizes não é entrada por entrada.'], [w, 'A ordem foi trocada.']], { formula: `${mat(A)} ${mat(B)}` });
      },
      tamanho(r) {
        const [m, n, p] = r.embaralha([2, 3, 4, 5, 6]), f = (a, b) => `${a} × ${b}`;
        return esco(r, `A é uma matriz ${f(m, n)} e B é ${f(n, p)}. Qual é o tamanho de AB?`, f(m, p), [[f(p, m), 'Linhas vêm primeiro.'], [f(n, n), 'O número do meio desaparece.'], ['O produto não existe', `O ${n} do meio combina, então existe.`], [f(m, n), 'Esse é o tamanho de A.']], ['Os números do meio precisam ser iguais.', `Eles são ${n} e ${n}: o produto existe.`, 'Sobram os de fora.'], [`(${m} × ${n}) por (${n} × ${p}): o ${n} combina.`, `Sobra ${f(m, p)}.`]);
      },
      custo(r) {
        const a = r.int(2, 9), b = r.int(2, 9), p = r.int(3, 12), q = r.int(3, 12), n = r.int(5, 20);
        return dig(`Cada mesa usa ${a} tábuas e ${b} parafusos. Uma tábua custa R$ ${p} e um parafuso, R$ ${q}. Quanto custa o material de ${n} mesas?`, n * (a * p + b * q), ['É uma linha (quantidades) vezes uma coluna (preços).', `Uma mesa: ${a} × ${p} + ${b} × ${q}.`, `São R$ ${a * p + b * q} por mesa.`], [`Por mesa: ${a * p} + ${b * q} = ${a * p + b * q}.`, `${n} mesas: ${n * (a * p + b * q)} reais.`], [[a * p + b * q, 'Esse é o custo de uma mesa.'], [n * (a + b) * (p + q), 'Cada quantidade combina com o seu preço.']], { texto: true, unid: 'R$' });
      },
    },
  },
  {
    id: 'determinante', nome: 'Determinante', antes: ['matriz'], bncc: [],
    aula: ['Para uma matriz 2 × 2 de linhas (a, b) e (c, d), o **determinante** é ad − bc.', 'Ele diz por quanto a transformação multiplica as **áreas**.', 'Se é zero, a matriz achata o plano, não tem inversa, e o sistema não tem solução única.'],
    exemplo: { enun: 'Qual é a área do paralelogramo formado por (3, 1) e (1, 2)?', passos: [['3 × 2 − 1 × 1 = 5.', 'O determinante dos dois vetores.'], ['A área é 5.', 'Se desse negativo, usaria o valor sem sinal.']] },
    completar: { enun: 'Para que k as linhas (2, 6) e (3, k) têm determinante zero?', passos: ['2k − 18 = 0', '2k = 18'], pede: 'Quanto vale k?', resp: 9 },
    modelos: {
      dois(r) {
        const [a, b, c, d] = Array.from({ length: 4 }, () => r.int(-6, 8)), v = a * d - b * c; if (!v || !a || !d) return null;
        return dig('Quanto vale o determinante desta matriz?', v, ['Multiplique em cruz e subtraia.', `Primeiro $${a} \\times ${par(d)}$.`, `Depois tire $${b} \\times ${par(c)}$.`], [`$${a} \\times ${par(d)} = ${a * d}$ e $${b} \\times ${par(c)} = ${b * c}$.`, `$${a * d} - ${par(b * c)} = ${v}$.`], [[a * d + b * c, 'O segundo produto é subtraído.'], [-v, 'A diagonal que desce da esquerda vem primeiro.'], [a * b - c * d, 'A multiplicação é em diagonal.']], { formula: mat([[a, b], [c, d]]) });
      },
      singular(r) {
        const a = r.int(2, 6), k = r.int(2, 9), c = r.int(2, 6), t = r.int(1, 4) * a, v = t * c / a, f = x => `$${x}$`; if (!Number.isInteger(v)) return null;
        return esco(r, `Para qual k o sistema $${a}x + ${t}y = 1$ e $${c}x + ky = 5$ **não** tem solução única?`, f(v), [[f(-v), 'Confira o sinal.'], [f(t), 'Compare as proporções das duas linhas.'], [f(v + 1), 'Com esse valor o determinante não é zero.'], [f(c + t - a), 'É uma proporção, não uma soma.'], [f(v + 2), 'Com esse valor o determinante não é zero.']], ['Isso ocorre quando o determinante é zero.', `$${a}k - ${t * c} = 0$.`, `$k = \\frac{${t * c}}{${a}}$.`], [`Determinante: $${a}k - ${t} \\times ${c}$.`, `Zero quando $k = ${v}$.`]);
      },
      area(r) {
        const a = r.int(1, 7), b = r.int(0, 4), c = r.int(0, 4), d = r.int(1, 7), v = Math.abs(a * d - b * c), S = r.int(2, 9); if (!v) return null;
        return dig(`Uma figura de área ${S} é transformada pela matriz abaixo. Qual é a nova área?`, v * S, ['O determinante diz por quanto a área é multiplicada.', `Determinante: ${a} × ${d} − ${b} × ${c}.`, `Sem o sinal, é ${v}.`], [`Determinante sem sinal: ${v}.`, `${S} × ${v} = ${S * v}.`], [[v, 'Esse é o fator. Falta multiplicar pela área.'], [S + v, 'A área é multiplicada, não somada.'], [S * (a * d + b * c), 'No determinante, o segundo produto é subtraído.']], { formula: mat([[a, b], [c, d]]) });
      },
    },
  },
  {
    id: 'autovalor', nome: 'Autovalores', antes: ['determinante', 'quadratica'], bncc: [],
    aula: ['Quase todo vetor muda de direção quando a matriz age. Os **autovetores** são os que só esticam ou encolhem.', 'O quanto esticam é o **autovalor**: $A v = \\lambda v$.', 'Os autovalores resolvem $\\lambda^2 - T\\lambda + D = 0$. T é o **traço** (soma da diagonal) e D é o determinante.'],
    exemplo: { enun: 'Quais são os autovalores da matriz de linhas (4, 1) e (2, 3)?', passos: [['Traço: 7. Determinante: 12 − 2 = 10.', 'Tudo o que preciso da matriz.'], ['$\\lambda^2 - 7\\lambda + 10 = 0$', 'Procuro soma 7 e produto 10.'], ['2 e 5.', 'O 5 domina quando a matriz age muitas vezes.']] },
    completar: { enun: 'Uma matriz 2 × 2 tem traço 9, e um autovalor é 4.', passos: ['Os autovalores somam o traço.', '4 + ? = 9'], pede: 'Qual é o outro?', resp: 5 },
    modelos: {
      maior(r) {
        const p = r.int(-3, 5), q = p + r.int(1, 6), a = r.int(-2, 7), d = p + q - a, bc = a * d - p * q; const ds = [1, 2, 3, 4, 5, 6].filter(x => bc % x === 0); if (!bc || !p || !q || p + q === 0 || Math.abs(bc) > 40) return null; const b = r.um(ds), c = bc / b;
        return dig('Qual é o **maior** autovalor desta matriz?', q, ['Ache o traço e o determinante.', `Traço $${p + q}$ e determinante $${p * q}$.`, 'Procure dois números com essa soma e esse produto.'], [`$\\lambda^2 ${sinal(-(p + q)).replace(/ 1$/, ' ')}\\lambda ${sinal(p * q)} = 0$.`, `Os autovalores são $${p}$ e $${q}$.`], [[p, 'Esse é o menor.'], [Math.max(a, d), 'Só quando há zeros fora da diagonal os autovalores ficam nela.'], [p + q, 'Essa é a soma dos dois.']], { formula: mat([[a, b], [c, d]]) });
      },
      vetor(r) {
        const a = r.int(2, 9), b = r.int(1, 8), s = r() < .5, f = (x, y) => `$(${x}, ${y})$`; if (a === b) return null;
        return esco(r, `Qual vetor é autovetor desta matriz, com autovalor $${s ? a + b : a - b}$?`, s ? f(1, 1) : f(1, -1), [[s ? f(1, -1) : f(1, 1), 'Esse é autovetor, mas com outro autovalor.'], [f(1, 0), 'A matriz muda a direção dele.'], [f(0, 1), 'A matriz muda a direção dele.'], [f(2, 1), 'A matriz muda a direção dele.']], ['Multiplique a matriz por cada vetor.', 'O resultado precisa ser um múltiplo do próprio vetor.', `O múltiplo deve ser ${s ? a + b : a - b}.`.replace('-', '−')], [`A matriz leva ${s ? f(1, 1) : f(1, -1)} em ${s ? f(a + b, a + b) : f(a - b, b - a)}.`, `É $${s ? a + b : a - b}$ vezes o vetor.`], { formula: mat([[a, b], [b, a]]) });
      },
      potencia(r) {
        const l = r.int(2, 5), n = r.int(2, 5), x = r.int(1, 6);
        return dig(`v é autovetor de A com autovalor ${l}, e a primeira coordenada de v é ${x}. Qual é a primeira coordenada de $A^${n} v$?`, x * l ** n, ['O que A faz com v?', `Cada vez que A age, v é multiplicado por ${l}.`, `Isso acontece ${n} vezes.`], [`$A^${n} v = ${l}^${n} v$.`, `${x} × ${l ** n} = ${x * l ** n}.`], [[x * l * n, 'A multiplicação se repete: use potência.'], [l ** n, `Falta multiplicar pela coordenada ${x}.`]]);
      },
    },
  },
  /* ---------- IV. Probabilidade e estatística ---------- */
  {
    id: 'esperanca', nome: 'Valor esperado', antes: ['prob'], bncc: [],
    aula: ['O **valor esperado** é a média de longo prazo: cada resultado vezes a sua chance, somando tudo.', 'Ele pode ser um valor que nunca acontece. A média de um dado é 3,5.', 'A esperança da soma é a soma das esperanças, **mesmo sem independência**.'],
    exemplo: { enun: 'Um jogo custa R$ 2 e paga R$ 10 com chance de 15%. Vale a pena?', passos: [['Ganho médio: 10 × 0,15 = 1,50.', 'Cada resultado vezes a sua chance.'], ['1,50 − 2 = −0,50.', 'Desconto o que se paga para jogar.'], ['Não: perde-se R$ 0,50 por jogada, em média.', 'Em cem jogadas, cerca de R$ 50.']] },
    completar: { enun: 'Uma loja vende 0, 1 ou 2 geladeiras por dia, com chances 0,2, 0,5 e 0,3.', passos: ['0 × 0,2 = 0 e 1 × 0,5 = 0,5.', '2 × 0,3 = 0,6'], pede: 'Qual é a média por dia?', resp: [11, 10] },
    modelos: {
      jogo(r) {
        const p = r.int(1, 9) * 10, g = r.int(2, 20) * 5, l = r.int(1, 10) * 5, v = fr(p * g - (100 - p) * l, 100); if (!v.n) return null;
        return dig(`Em um projeto, há ${p}% de chance de ganhar R$ ${g} mil e ${100 - p}% de perder R$ ${l} mil. Qual é o valor esperado, em mil reais?`, v, ['Cada resultado vezes a sua chance.', 'A perda entra com sinal de menos.', `${decimal(fr(p, 100))} × ${g} − ${decimal(fr(100 - p, 100))} × ${l}.`], [`Ganho: ${decimal(fr(p * g, 100))}. Perda: ${decimal(fr((100 - p) * l, 100))}.`, `Diferença: ${decimal(v)}.`.replace('-', '−')], [[fr(p * g + (100 - p) * l, 100), 'A perda entra com sinal de menos.'], [fr(p * g, 100), 'Faltou a parte da perda.'], [g - l, 'As chances não entraram na conta.']], { texto: true });
      },
      justo(r) {
        const n = r.um([4, 5, 8, 10, 20]), v = r.int(2, 12), P = n * v, f = x => `R$ ${x}`;
        return esco(r, `Uma rifa tem ${n} bilhetes e um prêmio de R$ ${P}. Qual preço por bilhete deixa o jogo **justo**, sem ganho médio para ninguém?`, f(v), [[f(2 * v), 'Com esse preço, quem organiza lucra em média.'], [f(P), 'Esse é o prêmio inteiro.'], [f(v + n), 'Divida o prêmio pelos bilhetes.'], [f(3 * v), 'Com esse preço, quem organiza lucra em média.'], [f(v + 1), 'Quase: refaça a divisão.']], ['Justo quer dizer valor esperado zero.', `A chance de ganhar é ${tf(1, n)}.`, `O ganho médio é ${P} ÷ ${n}.`], [`Ganho médio por bilhete: ${P} ÷ ${n} = ${v}.`, `O preço justo é R$ ${v}.`], { texto: true });
      },
      soma(r) {
        const k = r.int(3, 20), f = r.um([4, 6, 8, 10, 12, 20]);
        return dig(`Jogam-se ${k} dados de ${f} lados, numerados de 1 a ${f}. Qual é o valor esperado da soma?`, fr(k * (f + 1), 2), ['Ache a média de um dado.', `Um dado: (1 + ${f}) ÷ 2 = ${decimal(fr(f + 1, 2))}.`, 'A esperança da soma é a soma das esperanças.'], [`Um dado: ${decimal(fr(f + 1, 2))}.`, `${k} dados: ${k} × ${decimal(fr(f + 1, 2))} = ${decimal(fr(k * (f + 1), 2))}.`], [[fr(k * f, 2), 'Os dados começam em 1, não em 0.'], [fr(f + 1, 2), 'Essa é a média de um dado só.'], [k * f, 'Esse é o maior valor possível.']]);
      },
    },
  },
  {
    id: 'binomial', nome: 'Binomial, normal e amostras', antes: ['esperanca', 'binomio'], bncc: [],
    aula: ['**Binomial:** n tentativas independentes com a mesma chance p. A média é np, e a variância é np(1 − p).', '**Normal:** cerca de 68% dos valores ficam a até 1 desvio da média, 95% a até 2 e 99,7% a até 3.', 'A incerteza da média de uma amostra cai com $\\sqrt{n}$: para ter **metade** do erro, é preciso o **quádruplo** de dados.'],
    exemplo: { enun: 'Jogo uma moeda 4 vezes. Qual é a chance de sair exatamente 2 caras?', passos: [['Há 6 formas de escolher quais 2 são cara.', '4 × 3 ÷ 2.'], ['Cada sequência tem chance $\\frac{1}{16}$.', 'Meio, quatro vezes.'], ['$\\frac{6}{16} = \\frac{3}{8}$', 'Menos da metade, ao contrário do que muitos esperam.']] },
    completar: { enun: '100 peças, cada uma com 10% de chance de defeito.', passos: ['Variância: 100 × 0,1 × 0,9 = 9.', 'O desvio é a raiz de 9.'], pede: 'Qual é o desvio padrão?', resp: 3 },
    modelos: {
      moedas(r) {
        const n = r.int(3, 7), k = r.int(0, n), v = fr(comb(n, k), 2 ** n);
        return dig(`Uma moeda honesta é jogada ${n} vezes. Qual é a chance de sair exatamente ${k} ${k === 1 ? 'cara' : 'caras'}?`, v, ['Quantas sequências existem ao todo?', `São $2^${n}$ = ${2 ** n}.`, `Quantas têm ${k} ${k === 1 ? 'cara' : 'caras'}? São ${comb(n, k)}.`], [`Sequências com ${k}: ${comb(n, k)}.`, `Chance: ${tf(comb(n, k), 2 ** n)}${mdc(comb(n, k), 2 ** n) > 1 ? ` = ${mostra(v)}` : ''}.`], [[fr(1, 2 ** n), 'Essa é a chance de uma sequência específica.'], [fr(k, n), 'Conte as sequências, não as jogadas.'], [fr(1, n + 1), 'As quantidades de caras não têm todas a mesma chance.']]);
      },
      normal(r) {
        const m = r.int(10, 60) * 10, s = r.int(2, 9), k = r.int(1, 3), P = ['68%', '95%', '99,7%'];
        return esco(r, `O peso de um pacote segue uma normal com média ${m} g e desvio ${s} g. Que parte dos pacotes fica entre ${m - k * s} g e ${m + k * s} g, aproximadamente?`, P[k - 1], [[P[k % 3], 'Conte de novo quantos desvios são.'], [P[(k + 1) % 3], 'Conte de novo quantos desvios são.'], ['50%', 'Isso é a parte abaixo da média.']], ['A que distância da média ficam os limites?', `São ${k * s} g para cada lado.`, `Isso são ${k} ${k > 1 ? 'desvios' : 'desvio'}.`], [`${k * s} ÷ ${s} = ${k} ${k > 1 ? 'desvios' : 'desvio'} para cada lado.`, `Fica cerca de ${P[k - 1]}.`], { texto: true });
      },
      erro(r) {
        const n = r.int(3, 20) ** 2, s = r.int(2, 30), q = Math.sqrt(n), v = fr(s, q);
        return dig(`Uma medida tem desvio padrão ${s}. Com uma amostra de ${n} valores independentes, qual é o erro padrão da média?`, v, ['A média varia menos que cada valor.', 'Divida o desvio pela raiz do tamanho da amostra.', `$\\sqrt{${n}} = ${q}$.`], [`$\\sqrt{${n}} = ${q}$.`, `${s} ÷ ${q} = ${mostra(v)}.`], [[fr(s, n), 'Divida pela raiz de n, não por n.'], [s, 'Esse é o desvio de um valor só.'], [s * q, 'O erro diminui com mais dados.']]);
      },
      media(r) {
        const n = r.int(2, 20) * 50, p = r.int(1, 19) * 5; return dig(`Um remédio funciona em ${p}% dos casos. Em ${n} pacientes, em quantos se espera que funcione?`, fr(n * p, 100), ['São tentativas com a mesma chance.', 'A média da binomial é n vezes p.', `${n} × ${decimal(fr(p, 100))}.`], [`Média: n × p.`, `${n} × ${decimal(fr(p, 100))} = ${decimal(fr(n * p, 100))}.`], [[fr(n * p * (100 - p), 10000), 'Essa é a variância.'], [fr(n * (100 - p), 100), 'Esses são os casos em que não funciona.']], { texto: true });
      },
    },
  },
  /* ---------- V. Equações diferenciais e métodos numéricos ---------- */
  {
    id: 'edo', nome: 'Equações diferenciais', antes: ['integral', 'decai'], bncc: [],
    aula: ['Uma equação diferencial conta **como algo muda**, e a resposta é a função inteira.', 'Se a velocidade de mudança é proporcional ao valor, $y\' = ky$, a solução é $y = y_0 e^{kt}$.', '**Euler:** ande em passos curtos. Novo valor = valor + passo × derivada.'],
    exemplo: { enun: 'Resolva $y\' = 3y$, com y(0) = 5.', passos: [['Tipo $y\' = ky$, com k = 3.', 'A mudança é proporcional ao valor.'], ['$y = 5e^{3t}$', 'O 5 é o valor inicial.'], ['Conferindo: a derivada é $15e^{3t}$, que é 3y.', 'Sempre dá para derivar e conferir.']] },
    completar: { enun: 'Um café esfria com $T\' = -0,1 (T - 25)$.', passos: ['Quando para de mudar, T\' = 0.', 'Isso só ocorre se T − 25 = 0.'], pede: 'Em que temperatura ele acaba?', resp: 25 },
    modelos: {
      solucao(r) {
        const k = r.int(2, 9) * (r() < .5 ? -1 : 1), a = r.int(2, 12), f = (c, e) => `$y = ${c}e^{${e}t}$`; if (a === Math.abs(k)) return null;
        return esco(r, `Qual função resolve $y' = ${k}y$, com $y(0) = ${a}$?`, f(a, k), [[f(k, a), 'Os papéis foram trocados.'], [f(a, -k), 'O sinal do expoente decide se cresce ou cai.'], [`$y = ${a} ${sinal(k)}t$`, 'Assim a mudança seria sempre a mesma.'], [`$y = e^{${k}t} + ${a}$`, 'Em t = 0 isso dá um a mais.']], ['A mudança é proporcional ao próprio valor.', 'A solução é uma exponencial.', `Em t = 0 ela precisa valer ${a}.`], [`$y = y_0 e^{kt}$, com $k = ${k}$ e $y_0 = ${a}$.`, `Derivando ${f(a, k)}, sai $${k}y$.`]);
      },
      euler(r) {
        const y = r.int(1, 10) * 10, k = r.int(1, 5), h = r.um([1, 2, 5]), s = r() < .5 ? 1 : -1, F = fr(10 + s * k * h, 10), y1 = vezes(fr(y), F), v = vezes(y1, F); if (F.n <= 0) return null;
        return dig(`Use Euler em $y' = ${s * k === 1 ? '' : s * k === -1 ? '-' : s * k}y$, com $y(0) = ${y}$ e passo ${decimal(fr(h, 10))}. Quanto vale y depois de **2 passos**?`, v, ['Novo valor = valor + passo × derivada.', `Passo 1: $${y} + ${decimal(fr(h, 10))} \\times ${par(s * k * y)}$.`, `Dá ${decimal(y1)}. Repita a partir daí.`], [`Cada passo multiplica por ${decimal(F)}.`, `${y} → ${decimal(y1)} → ${decimal(v)}.`], [[y1, 'Esse é o valor depois de 1 passo.'], [mais(y1, menos(y1, fr(y))), 'No segundo passo, a derivada usa o novo valor.']]);
      },
      equilibrio(r) {
        const a = r.int(5, 60), k = r.int(2, 12), e = a * k;
        return dig(`Um tanque recebe ${e} litros por hora e perde água segundo $V' = ${e} - ${k}V$. Em que volume, em litros, ele **para de mudar**?`, a, ['Parar de mudar quer dizer derivada zero.', `$${e} - ${k}V = 0$.`, `Divida ${e} por ${k}.`], [`$V' = 0$ quando $${k}V = ${e}$.`, `$V = ${a}$ litros.`], [[e, 'Essa é a entrada de água.'], [e - k, 'Resolva a equação: divida.']], { texto: true });
      },
    },
  },
  {
    id: 'newton', nome: 'Métodos numéricos', antes: ['derivada'], bncc: [],
    aula: ['Muitas equações não têm fórmula. O computador **chega perto** aos poucos e controla o erro.', '**Bissecção:** corte o intervalo ao meio e fique com a metade onde o sinal muda. O erro cai pela metade a cada passo.', '**Newton:** siga a reta tangente até o eixo: $x - \\frac{f(x)}{f\'(x)}$. Perto da raiz, os acertos dobram a cada passo.'],
    exemplo: { enun: 'Faça um passo de Newton para $\\sqrt{2}$, começando em 1.', passos: [['$f(x) = x^2 - 2$ e $f\'(x) = 2x$.', 'A raiz de f é $\\sqrt{2}$.'], ['$1 - \\frac{-1}{2} = 1,5$', 'f(1) = −1 e f\'(1) = 2.'], ['Mais um passo daria 1,4166...', 'O valor real é 1,4142...']] },
    completar: { enun: 'Um intervalo de tamanho 1 é cortado ao meio até ter no máximo 0,01.', passos: ['Cada corte divide por 2.', '$2^6$ = 64 é pouco. $2^7$ = 128 basta.'], pede: 'Quantos cortes?', resp: 7 },
    modelos: {
      passo(r) {
        const N = r.int(2, 60), x = r.int(1, 8); if (x * x === N || Math.abs(x * x - N) > 3 * x) return null; const v = fr(x * x + N, 2 * x);
        return dig(`Para achar $\\sqrt{${N}}$, use Newton em $f(x) = x^2 - ${N}$, começando em ${x}. Quanto vale o próximo x?`, v, [`Você precisa de f(${x}) e da derivada em ${x}.`, `$f(${x}) = ${x * x - N}$ e $f'(${x}) = ${2 * x}$.`, `$${x} - \\frac{${x * x - N}}{${2 * x}}$`], [`$f(${x}) = ${x * x - N}$ e $f'(${x}) = ${2 * x}$.`, `Próximo: ${mostra(v)}.`], [[fr(3 * x * x - N, 2 * x), 'A fração é subtraída.'], [fr(N - x * x, 2 * x), 'Essa é só a correção. Falta partir do x.'], [fr(N, x), 'Faltou a média com o próprio x.']]);
      },
      trapezio(r) {
        const n = r.int(3, 5), h = r.int(1, 4), y = Array.from({ length: n }, () => r.int(1, 12)), S = y.reduce((a, b) => a + b), v = fr(h * (2 * S - y[0] - y[n - 1]), 2);
        return dig(`Um sensor mediu a velocidade a cada ${h} s: ${y.join(', ')} m/s. Pela regra dos **trapézios**, quantos metros foram percorridos?`, v, ['Entre duas medidas, use a média delas.', `Cada faixa vale ${h} × média das duas pontas.`, 'Os valores das pontas contam metade. Os outros contam inteiros.'], [`Faixas: ${y.slice(1).map((b, i) => decimal(fr(h * (b + y[i]), 2))).join(' + ')}.`, `Total: ${decimal(v)} m.`], [[h * S, 'As pontas contam só metade.'], [h * (S - y[n - 1]), 'Isso usa retângulos pela esquerda.'], [h * (S - y[0]), 'Isso usa retângulos pela direita.']], { texto: true, unid: 'm' });
      },
      troca(r) {
        const f = x => x ** 3 - c, a = r.int(1, 4), c = r.int(a ** 3 + 1, (a + 1) ** 3 - 1), g = u => `Entre ${u} e ${u + 1}`;
        return esco(r, `Em qual intervalo está a raiz de $x^3 - ${c} = 0$?`, g(a), [a - 1, a + 1, a + 2, a + 3].filter(u => u >= 0).map(u => [g(u), 'A função tem o mesmo sinal nas duas pontas.']), ['Procure onde a função troca de sinal.', `Compare ${c} com 1, 8, 27, 64, 125...`, `${a ** 3} é menor que ${c}, e ${(a + 1) ** 3} é maior.`], [`f(${a}) = ${f(a)} e f(${a + 1}) = ${f(a + 1)}.`.replace('= -', '= −'), 'O sinal trocou, então a raiz está ali.']);
      },
    },
  },
  /* ---------- VI. Otimização e matemática discreta ---------- */
  {
    id: 'gradiente', nome: 'Gradiente e otimização', antes: ['derivada'], bncc: [],
    aula: ['Com duas variáveis, há uma derivada para cada uma. Ao derivar em x, trate **y como um número fixo**.', 'O **gradiente** junta as duas e aponta para onde a função cresce mais rápido. No ponto mais alto ou mais baixo, ele é zero.', '**Lagrange:** com uma restrição, no melhor ponto os gradientes ficam na mesma direção.'],
    exemplo: { enun: 'Qual é o gradiente de $x^2 y + 3y$ em (1, 2)?', passos: [['Em x: 2xy = 4.', 'O y fica parado, como um número.'], ['Em y: $x^2$ + 3 = 4.', 'Agora quem fica parado é o x.'], ['(4, 4).', 'A função cresce mais rápido na diagonal.']] },
    completar: { enun: 'Qual é o maior valor de xy quando x + y = 10?', passos: ['Lagrange: y = λ e x = λ, então x = y.', 'x = y = 5'], pede: 'Quanto vale xy?', resp: 25 },
    modelos: {
      parcial(r) {
        const a = r.int(1, 5), b = r.int(1, 6), x = r.int(1, 4), y = r.int(1, 5), s = r() < .5, v = s ? 2 * a * x * y + b : a * x * x + 2 * y;
        return dig(`Quanto vale a derivada parcial em relação a **${s ? 'x' : 'y'}** no ponto (${x}, ${y})?`, v, [`Trate ${s ? 'y' : 'x'} como um número fixo.`, s ? `A derivada é $${2 * a}xy + ${b}$.` : `A derivada é $${linha(a, 0, 'x^2')} + 2y$.`, `Troque x por ${x} e y por ${y}.`], [s ? `Derivada: $${2 * a}xy + ${b}$.` : `Derivada: $${linha(a, 0, 'x^2')} + 2y$.`, `No ponto: ${v}.`], [[s ? a * x * x + 2 * y : 2 * a * x * y + b, 'Essa é a derivada na outra variável.'], [a * x * x * y + y * y + b * x, 'Esse é o valor da função.']], { formula: `f(x, y) = ${linha(a, 0, 'x^2')}y + y^2 + ${linha(b, 0)}` });
      },
      minimo(r) {
        const a = r.int(-6, 6), b = r.int(-6, 6), c = r.int(-9, 9), p = (u, v) => `$(${u}, ${v})$`; if (!a || !b || a === b || a === -b) return null;
        return esco(r, `Em que ponto $x^2 + y^2 ${sinal(-2 * a)}x ${sinal(-2 * b)}y ${c ? sinal(c) : ''}$ tem o menor valor?`, p(a, b), [[p(-a, -b), 'Confira os sinais ao igualar a zero.'], [p(2 * a, 2 * b), 'Falta dividir por 2.'], [p(b, a), 'As coordenadas foram trocadas.'], [p(0, 0), 'Nesse ponto o gradiente não é zero.']], ['No ponto mais baixo, o gradiente é zero.', `Em x: $2x ${sinal(-2 * a)} = 0$.`, `Em y: $2y ${sinal(-2 * b)} = 0$.`], [`$x = ${a}$ e $y = ${b}$.`, 'Como os quadrados abrem para cima, é um mínimo.']);
      },
      lagrange(r) {
        const p = r.int(1, 5), q = r.int(1, 5), k = r.int(2, 9), S = 2 * p * q * k, x = q * k, y = p * k;
        return dig(`Um orçamento de R$ ${S} compra x unidades a R$ ${p} e y unidades a R$ ${q}. A produção é xy. Qual é a **maior produção** possível?`, x * y, ['A restrição é o orçamento.', 'No melhor ponto, metade do dinheiro vai para cada item.', `x = ${S / 2} ÷ ${p} e y = ${S / 2} ÷ ${q}.`], [`Lagrange dá $${linha(p, 0)} = ${linha(q, 0, 'y')} = ${S / 2}$.`, `x = ${x} e y = ${y}.`, `Produção: ${x * y}.`], [[x + y, 'A produção é o produto.'], [fr(S * S, 4), 'Falta dividir pelos preços.']], { texto: true });
      },
    },
  },
  {
    id: 'pl', nome: 'Programação linear', antes: ['sistema', 'afim'], bncc: [],
    aula: ['Muitas decisões têm um objetivo e **limites**: material, tempo, dinheiro.', 'Os limites formam uma região. Quando tudo é do 1º grau, o melhor valor está sempre em um **canto** dela.', 'Ache os cantos, calcule o objetivo em cada um e escolha.'],
    exemplo: { enun: 'Maximize 3x + 2y com x + y ≤ 4, x ≤ 3 e nada negativo.', passos: [['Cantos: (0, 0), (3, 0), (3, 1) e (0, 4).', 'Onde os limites se cruzam.'], ['Valores: 0, 9, 11 e 8.', 'Testo o objetivo em cada canto.'], ['O melhor é 11, em (3, 1).', 'Nenhum ponto de dentro passa disso.']] },
    completar: { enun: 'Maximize 5x + 4y com x + y ≤ 6, x ≤ 2 e nada negativo.', passos: ['Cantos: (0, 0), (2, 0), (2, 4) e (0, 6).', 'Valores: 0, 10, ? e 24.'], pede: 'Quanto vale no canto (2, 4)?', resp: 26 },
    modelos: {
      lucro(r) {
        const N = r.int(6, 20), M = r.int(2, N - 2), a = r.int(2, 12), b = r.int(2, 12); if (a === b) return null; const c = [[0, 0], [M, 0], [M, N - M], [0, N]], V = c.map(([x, y]) => a * x + b * y), v = Math.max(...V);
        return dig(`Uma oficina faz no máximo ${N} peças por dia, e no máximo ${M} do tipo A. O lucro é R$ ${a} por peça A e R$ ${b} por peça B. Qual é o **maior lucro** diário?`, v, ['Escreva os limites e ache os cantos.', `Cantos: (0, 0), (${M}, 0), (${M}, ${N - M}) e (0, ${N}).`, 'Calcule o lucro em cada canto.'], [`Lucros nos cantos: ${V.join(', ')}.`, `O maior é R$ ${v}.`], [[a * N, `Só dá para fazer ${M} do tipo A.`], [a * M, 'Ainda sobra espaço para peças B.'], [Math.min(V[2], V[3]), 'Há um canto melhor.']], { texto: true, unid: 'R$' });
      },
      viavel(r) {
        const a = r.int(1, 3), b = r.int(1, 3), S = r.int(10, 20), M = r.int(2, 4), y = Math.floor((S - a * M) / b), p = (u, v) => `(${u}, ${v})`; if (y < 3) return null;
        return esco(r, `Qual ponto (x, y) respeita **todos** os limites: $${linha(a, 0)} + ${linha(b, 0, 'y')} \\le ${S}$, $x \\le ${M}$ e nada negativo?`, p(M, y), [[p(M + 1, 1), 'Passa do limite de x.'], [p(M, y + 1), 'Passa do primeiro limite.'], [p(-1, 2).replace('-', '−'), 'Não pode haver valor negativo.'], [p(M + 2, 0), 'Passa do limite de x.']], ['Teste cada ponto em todos os limites.', 'Comece pelos limites mais simples.', `Descarte os que têm x maior que ${M}.`], [`${a} × ${M} + ${b} × ${y} = ${a * M + b * y}, que não passa de ${S}.`, `x = ${M} está no limite permitido, e nada é negativo.`]);
      },
      canto(r) {
        const x = r.int(1, 9), y = r.int(1, 9), a = r.int(2, 4);
        return dig(`Os limites $x + y = ${x + y}$ e $${a}x + y = ${a * x + y}$ se cruzam em um canto. Quanto vale o x desse canto?`, x, ['Um canto é a solução de duas equações.', 'Subtraia uma da outra: o y some.', `$${linha(a - 1, 0)} = ${a * x - x}$.`], [`Subtraindo: $${linha(a - 1, 0)} = ${(a - 1) * x}$.`, `x = ${x}, e y = ${y}.`], [[y, 'Esse é o y do canto.'], [(a - 1) * x, `Falta dividir por ${a - 1}.`]]);
      },
    },
  },
  {
    id: 'grafos', nome: 'Grafos e recorrências', antes: ['contagem'], bncc: [],
    aula: ['Um **grafo** são pontos ligados por linhas. Serve para ruas, redes, amizades e tarefas.', 'Somando quantas linhas chegam a cada ponto, dá o **dobro** do número de linhas, porque cada uma tem duas pontas.', 'Uma **recorrência** calcula o próximo a partir dos anteriores, como um algoritmo.'],
    exemplo: { enun: 'Em uma festa com 6 pessoas, todas se cumprimentam. Quantos apertos de mão?', passos: [['Cada pessoa cumprimenta 5: 6 × 5 = 30.', 'É a soma das linhas que chegam a cada ponto.'], ['30 ÷ 2 = 15.', 'Cada aperto foi contado pelos dois.']] },
    completar: { enun: 'Uma torre de Hanói com n discos pede $T_n = 2T_{n-1} + 1$ movimentos, e $T_1 = 1$.', passos: ['$T_2 = 2 \\times 1 + 1 = 3$', '$T_3 = 2 \\times 3 + 1 = 7$'], pede: 'Quanto é $T_4$?', resp: 15 },
    modelos: {
      linhas(r) {
        const n = r.int(4, 7), g = Array.from({ length: n }, () => r.int(1, 4)), s = g.reduce((a, b) => a + b), o = g.slice().sort((a, b) => b - a); if (s % 2) return null; for (let k = 1; k <= n; k++) if (o.slice(0, k).reduce((a, b) => a + b, 0) > k * (k - 1) + o.slice(k).reduce((a, b) => a + Math.min(b, k), 0)) return null;
        return dig(`Em uma rede de ${n} cidades, chegam a elas ${g.slice(0, -1).join(', ')} e ${g.at(-1)} estradas. Quantas estradas há na rede?`, s / 2, ['Some as estradas que chegam a cada cidade.', `A soma é ${s}.`, 'Cada estrada foi contada nas duas pontas.'], [`Soma: ${s}.`, `${s} ÷ 2 = ${s / 2} estradas.`], [[s, 'Cada estrada foi contada duas vezes.']], { texto: true });
      },
      recorrencia(r) {
        const a = r.int(1, 5), k = r.int(2, 3), c = r.int(1, 5), n = r.int(4, 5), l = [a]; while (l.length < n) l.push(k * l.at(-1) + c);
        return dig(`Se $a_1 = ${a}$ e $a_n = ${k}a_{n-1} + ${c}$, quanto vale $a_${n}$?`, l.at(-1), ['Calcule um termo de cada vez.', `$a_2 = ${k} \\times ${a} + ${c} = ${l[1]}$.`, `$a_3 = ${l[2]}$. Continue.`], [`A sequência é ${l.join(', ')}.`, `$a_${n} = ${l.at(-1)}$.`], [[l.at(-2), 'Pare um termo depois.'], [k * l.at(-1) + c, 'Você calculou um termo a mais.']]);
      },
      caminho(r) {
        const [ab, ac, bc, bd, cd] = Array.from({ length: 5 }, () => r.int(1, 12)), P = { 'A, B, D': ab + bd, 'A, C, D': ac + cd, 'A, B, C, D': ab + bc + cd, 'A, C, B, D': ac + bc + bd }, o = Object.entries(P).sort((x, y) => x[1] - y[1]); if (o[0][1] === o[1][1]) return null;
        return esco(r, `Os tempos entre pontos, em minutos, são: A–B ${ab}, A–C ${ac}, B–C ${bc}, B–D ${bd} e C–D ${cd}. Qual é o caminho mais rápido de A até D?`, o[0][0], o.slice(1).map(([k, v]) => [k, `Esse leva ${v} minutos.`]), ['São só quatro caminhos sem repetir ponto.', 'Some os tempos de cada um.', `O melhor leva ${o[0][1]} minutos.`], [`Tempos: ${o.map(([k, v]) => `${k} (${v})`).join('; ')}.`, `O mais rápido é ${o[0][0]}.`], { texto: true });
      },
    },
  },
];
