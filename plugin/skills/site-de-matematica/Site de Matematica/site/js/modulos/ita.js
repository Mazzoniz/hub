// Nível 5: ITA. Conteúdo além do ensino médio comum; questões próprias, sem copiar provas.
import { dig, esco, par, linha, sinal, comb } from '../ajuda.js';
import { fr, tf, mostra, mdc, decimal } from '../conta.js';
const cx = (a, b) => `$${a ? a : ''}${b ? (a ? (b < 0 ? ' - ' : ' + ') : b < 0 ? '-' : '') + (Math.abs(b) === 1 ? '' : Math.abs(b)) + 'i' : a ? '' : '0'}$`;
export default [
  {
    id: 'complexos', nome: 'Números complexos', antes: ['quadratica'], bncc: [],
    aula: ['O número **i** é definido por $i^2 = -1$. Um complexo tem parte real e parte imaginária: $z = a + bi$.', 'No plano, multiplicar por i **gira 90°**. Por isso as potências de i se repetem de 4 em 4: i, −1, −i, 1.', 'O **módulo** é a distância até a origem: $\\sqrt{a^2 + b^2}$. No produto, os módulos se multiplicam e os ângulos se somam.'],
    exemplo: { enun: 'Quanto é $(1 + i)^8$?', passos: [['$(1 + i)^2 = 2i$', '1 + 2i − 1: os reais se cancelam.'], ['$(2i)^4 = 16 i^4$', 'O expoente 8 são 4 pares.'], ['16.', 'Porque $i^4 = 1$. O módulo confere: $(\\sqrt{2})^8 = 16$.']] },
    completar: { enun: 'Quanto vale o módulo de $(3 + 4i)^3$?', passos: ['O módulo de 3 + 4i é 5.', 'O módulo do cubo é o cubo do módulo.'], pede: 'Qual é o valor?', resp: 125 },
    modelos: {
      potencia(r) {
        const n = r.int(15, 400), k = n % 4, l = ['$1$', '$i$', '$-1$', '$-i$'];
        return esco(r, `Quanto é $i^{${n}}$?`, l[k], l.map((t, j) => [t, `Isso ocorre quando o resto por 4 é ${j}.`]).filter((_, j) => j !== k), ['As potências de i se repetem de 4 em 4.', `Divida ${n} por 4 e olhe o resto.`, `O resto é ${k}.`], [`${n} = 4 × ${(n - k) / 4} + ${k}.`, `Então $i^{${n}} = i^${k}$, que é ${l[k]}.`]);
      },
      modulo(r) {
        const [a, b, c] = r.um([[3, 4, 5], [5, 12, 13], [8, 6, 10], [8, 15, 17]]), n = r.int(2, 3), s = r() < .5 ? -1 : 1;
        return dig(`Qual é o módulo de $(${a} ${sinal(s * b)}i)^${n}$?`, c ** n, ['Não precisa desenvolver a potência.', `O módulo de dentro é $\\sqrt{${a * a} + ${b * b}}$.`, `É ${c}. Agora eleve a ${n}.`], [`Módulo de dentro: ${c}.`, `O módulo da potência é $${c}^${n}$ = ${decimal(fr(c ** n))}.`], [[c, `Falta elevar a ${n}.`], [(a + b) ** n, 'O módulo usa a raiz da soma dos quadrados.'], [c * n, 'É potência, não multiplicação.']]);
      },
      produto(r) {
        const a = r.int(1, 6), b = r.int(1, 6), c = r.int(1, 6), d = -r.int(1, 6), R = a * c - b * d, I = a * d + b * c; if (!I) return null;
        return esco(r, `Quanto é $(${linha(b, 0, 'i').replace(/^/, a + ' + ')})(${c} ${sinal(d).replace(/ 1$/, ' ')}i)$?`, cx(R, I), [[cx(a * c + b * d, I), '$i^2$ vale −1, então esse sinal troca.'], [cx(a * c, b * d), 'Faça todos os produtos, como em (a + b)(c + d).'], [cx(R, -I), 'Confira o sinal da parte com i.'], [cx(a + c, b + d), 'Isso é a soma.']], ['Multiplique cada parte por cada parte.', 'Troque $i^2$ por −1.', `Parte real: $${a} \\times ${c} - ${b} \\times (${d})$.`], [`Real: $${a * c} + ${-b * d} = ${R}$.`, `Imaginária: $${a * d} + ${b * c} = ${I}$.`]);
      },
      inverso(r) {
        const a = r.int(1, 7), b = r.int(1, 7), M = a * a + b * b;
        return dig(`Se $z = ${linha(b, 0, 'i').replace(/^/, a + ' + ')}$, qual é a parte real de $\\frac{1}{z}$?`, fr(a, M), ['Multiplique em cima e embaixo pelo conjugado.', `O conjugado é $${a} - ${linha(b, 0, 'i')}$.`, `Embaixo fica $${a}^2 + ${b}^2 = ${M}$.`], [`$\\frac{1}{z} = \\frac{${a} - ${linha(b, 0, 'i')}}{${M}}$.`, `A parte real é ${mostra(fr(a, M))}.`], [[fr(1, a), 'A parte imaginária também influencia.'], [fr(-b, M), 'Essa é a parte imaginária.'], [a, 'Essa é a parte real de z.']]);
      },
    },
  },
  {
    id: 'polinomios', nome: 'Polinômios', antes: ['quadratica'], bncc: [],
    aula: ['O **resto** da divisão de P(x) por (x − a) é P(a). Se dá 0, a é raiz.', '**Girard:** em $x^3 + bx^2 + cx + d$, a soma das raízes é −b, a soma dos produtos dois a dois é c e o produto é −d.', 'Com isso dá para calcular expressões das raízes **sem achar as raízes**.'],
    exemplo: { enun: 'As raízes de $x^3 - 6x^2 + 11x - 6$ são p, q e s. Quanto é $p^2 + q^2 + s^2$?', passos: [['Soma: 6. Produtos dois a dois: 11.', 'Lidos direto nos coeficientes.'], ['$(p + q + s)^2 = p^2 + q^2 + s^2 + 2 \\times 11$', 'O quadrado da soma traz os produtos em dobro.'], ['36 − 22 = 14.', 'De fato, as raízes são 1, 2 e 3: 1 + 4 + 9.']] },
    completar: { enun: 'Qual é o resto de $x^{10} + 3x - 1$ por $x - 1$?', passos: ['O resto é P(1).', '1 + 3 − 1'], pede: 'Qual é o valor?', resp: 3 },
    modelos: {
      quadrados(r) {
        const [p, q, s] = [r.int(-5, 6), r.int(-5, 6), r.int(-5, 6)], S = p + q + s, D = p * q + p * s + q * s, P = p * q * s; if (!S || !D || !P) return null;
        const f = `x^3 ${sinal(-S).replace(/ 1$/, ' ')}x^2 ${sinal(D).replace(/ 1$/, ' ')}x ${sinal(-P)}`, v = p * p + q * q + s * s;
        return dig('Qual é a soma dos **quadrados** das raízes?', v, ['Não procure as raízes. Use Girard.', `A soma das raízes é $${S}$ e a dos produtos dois a dois é $${D}$.`, 'Quadrado da soma menos o dobro da soma dos produtos.'], [`Soma: $${S}$. Produtos dois a dois: $${D}$.`, `$${par(S)}^2 - 2 \\times ${par(D)} = ${v}$.`], [[S * S, 'Faltou tirar o dobro dos produtos.'], [S * S - D, 'Os produtos aparecem em dobro.'], [S * S + 2 * D, 'O dobro dos produtos é subtraído.']], { formula: f + ' = 0' });
      },
      resto(r) {
        const a = r.int(-3, 3), n = r.int(3, 5), b = r.int(-6, 6), c = r.int(-9, 9), v = a ** n + b * a + c; if (!a || !b || !c || !v) return null;
        return dig(`Qual é o resto da divisão de $x^${n} ${sinal(b).replace(/ 1$/, ' ')}x ${sinal(c)}$ por $x ${sinal(-a)}$?`, v, ['Não precisa fazer a divisão.', `O resto é $P(${a})$.`, `Troque x por $${a}$.`], [`$${par(a)}^${n} = ${a ** n}$ e $${b} \\times ${par(a)} = ${b * a}$.`, `$P(${a}) = ${a ** n} ${sinal(b * a)} ${sinal(c)} = ${v}$.`], [[(-a) ** n - b * a + c, `O divisor zera em $${a}$. Confira o sinal.`], [c, 'Esse é P(0).']]);
      },
      coeficientes(r) {
        const a = r.int(2, 5), b = r.int(1, 4), n = r.int(3, 6), v = (a - b) ** n; if (a === b || a - b === 1) return null;
        return dig(`Qual é a soma dos coeficientes de $(${a}x - ${b === 1 ? 1 : b})^${n}$ depois de desenvolvido?`, v, ['Que valor de x faz sobrar só os coeficientes?', 'Com x = 1, cada termo vira o seu coeficiente.', `Calcule $(${a} - ${b})^${n}$.`], ['Com x = 1, o polinômio vale a soma dos coeficientes.', `$(${a} - ${b})^${n} = ${v}$.`], [[(a + b) ** n, 'O sinal de menos também entra.'], [a ** n - b ** n, 'A potência é da diferença toda.'], [(-b) ** n, 'Esse é o termo sem x, com x = 0.']]);
      },
      parametro(r) {
        const a = r.int(1, 4), b = r.int(1, 6), k = -(a ** 3 + b * a), f = v => `$${v}$`;
        return esco(r, `Para que valor de k o polinômio $x^3 ${sinal(b).replace(/ 1$/, ' ')}x + k$ é divisível por $x - ${a}$?`, f(k), [[f(-k), 'O sinal foi trocado.'], [f(-(a ** 3)), 'Faltou o termo com x.'], [f(a ** 3 - b * a), 'Confira os sinais.'], [f(k + a), 'Refaça P(a).'], [f(k - 1), 'Refaça a conta.']], ['Divisível quer dizer resto 0.', `Então P(${a}) = 0.`, `$${a ** 3} + ${b * a} + k = 0$.`], [`$P(${a}) = ${a ** 3} + ${b * a} + k$.`, `Para dar 0, $k = ${k}$.`]);
      },
    },
  },
  {
    id: 'congruencia', nome: 'Restos e divisibilidade', antes: ['multiplos', 'potencias'], bncc: [],
    aula: ['Dois números são **congruentes** módulo m quando deixam o mesmo resto na divisão por m. É a conta do relógio.', 'Você pode trocar um número pelo resto dele antes de somar ou multiplicar.', 'Os restos das potências **se repetem**. Ache o ciclo e reduza o expoente.'],
    exemplo: { enun: 'Qual é o último algarismo de $7^{100}$?', passos: [['7, 49, 343, 2401: terminam em 7, 9, 3, 1.', 'O último algarismo é o resto por 10.'], ['O ciclo tem tamanho 4.', 'Depois do 1, volta ao 7.'], ['100 é múltiplo de 4, então termina em 1.', 'Cai no fim do ciclo.']] },
    completar: { enun: 'Qual é o resto de $10^{20} + 5$ por 9?', passos: ['10 deixa resto 1 por 9.', 'Então $10^{20}$ também deixa resto 1.'], pede: 'Qual é o resto?', resp: 6 },
    modelos: {
      potencia(r) {
        const m = r.int(5, 13), a = r.int(2, m - 1), n = r.int(20, 200); if (mdc(a, m) !== 1) return null; const c = []; let v = 1; do { v = v * a % m; c.push(v); } while (v !== 1); const k = c.length, R = c[(n - 1) % k]; if (k < 2) return null;
        return dig(`Qual é o resto da divisão de $${a}^{${n}}$ por ${m}?`, R, [`Calcule os restos de ${a}, $${a}^2$, $${a}^3$... até aparecer 1.`, `O ciclo tem tamanho ${k}.`, `${n} dividido por ${k} deixa resto ${n % k}.`], [`Os restos se repetem: ${c.join(', ')}.`, `${n} = ${k} × ${Math.floor(n / k)} + ${n % k}.`, `O resto é ${R}.`], [[c[n % k], 'Você andou um passo a mais no ciclo.'], [a * n % m, 'É potência, não multiplicação.']].filter(([x]) => x));
      },
      semana(r) {
        const D = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'], i = r.int(0, 6), n = r.int(50, 999), c = (i + n) % 7;
        return esco(r, `Hoje é ${D[i]}. Que dia da semana será daqui a ${n} dias?`, D[c], [[D[(c + 1) % 7], 'Contou um dia a mais.'], [D[(c + 6) % 7], 'Contou um dia a menos.'], [D[(i - n % 7 + 7) % 7], 'Você andou para trás.'], [D[(c + 3) % 7], 'Confira o resto por 7.']].filter(([t]) => t !== D[c]), ['A semana se repete de 7 em 7.', `Divida ${n} por 7.`, `O resto é ${n % 7}.`], [`${n} = 7 × ${Math.floor(n / 7)} + ${n % 7}.`, `Andando ${n % 7} dias depois de ${D[i]}: ${D[c]}.`], { texto: true });
      },
      quantos(r) {
        const N = r.int(10, 99) * 10, a = r.int(2, 6), b = r.int(3, 11); if (a >= b || mdc(a, b) > 1) return null; const A = Math.floor(N / a), B = Math.floor(N / b), C = Math.floor(N / (a * b));
        return dig(`Quantos números de 1 a ${N} são divisíveis por ${a} **ou** por ${b}?`, A + B - C, ['Conte os de cada tipo.', `São ${A} por ${a} e ${B} por ${b}. Há repetidos.`, `Os repetidos são os divisíveis por ${a * b}: são ${C}.`], [`Por ${a}: ${A}. Por ${b}: ${B}. Pelos dois: ${C}.`, `${A} + ${B} − ${C} = ${A + B - C}.`], [[A + B, 'Os divisíveis pelos dois foram contados duas vezes.'], [C, 'Esses são divisíveis pelos dois ao mesmo tempo.'], [A + B - 2 * C, 'Tire os repetidos uma vez só.']]);
      },
    },
  },
  {
    id: 'binomio', nome: 'Binômio de Newton', antes: ['contagem', 'polinomios'], bncc: [],
    aula: ['Em $(a + b)^n$, cada termo é uma escolha: de cada parêntese sai a ou b.', 'O termo com $b^k$ aparece de quantas formas se escolhem k parênteses entre n: é o coeficiente do **triângulo de Pascal**.', 'A soma de uma linha do triângulo é $2^n$.'],
    exemplo: { enun: 'Qual é o coeficiente de $x^2$ em $(x + 3)^4$?', passos: [['Preciso de x em 2 parênteses e 3 nos outros 2.', 'Assim aparece $x^2$.'], ['Há 6 formas de escolher 2 entre 4.', '4 × 3 ÷ 2.'], ['6 × 3² = 54.', 'Cada forma traz o fator $3^2$.']] },
    completar: { enun: 'Qual é a soma dos números da linha 6 do triângulo de Pascal?', passos: ['Cada elemento pode ser escolhido ou não.', '$2^6$'], pede: 'Quanto dá?', resp: 64 },
    modelos: {
      coeficiente(r) {
        const n = r.int(4, 8), k = r.int(2, n - 1), a = r.int(2, 4), v = comb(n, k) * a ** (n - k); if (v > 1e5) return null;
        return dig(`Qual é o coeficiente de $x^${k}$ em $(x + ${a})^${n}$?`, v, [`De quantos parênteses sai o x? E o ${a}?`, `O x sai de ${k} e o ${a} sai de ${n - k}.`, `São ${comb(n, k)} formas de escolher.`], [`Formas de escolher ${k} entre ${n}: ${comb(n, k)}.`, `${comb(n, k)} × $${a}^${n - k}$ = ${decimal(fr(v))}.`], [[comb(n, k), `Faltou o fator $${a}^${n - k}$.`], [comb(n, k) * a ** k, `O ${a} aparece ${n - k} vezes.`], [a ** (n - k), 'Faltou contar as formas de escolher.']]);
      },
      independente(r) {
        const n = r.um([4, 6, 8, 10]), a = r.int(2, 5), v = comb(n, n / 2) * a ** (n / 2);
        const b = r.um(['x', 'x^2', 'x^3', 'y']);
        return dig(`Qual é o termo que não depende de ${b[0]} em $(${b} + \\frac{${a}}{${b}})^{${n}}$?`, v, [`As partes com ${b[0]} precisam se cancelar.`, `Isso pede quantidades iguais dos dois: ${n / 2} de cada.`, `Formas de escolher: ${comb(n, n / 2)}.`], [`${n / 2} parênteses com cada parte: o ${b[0]} se cancela.`, `${comb(n, n / 2)}${a > 1 ? ` × $${a}^${n / 2}$` : ''} = ${decimal(fr(v))}.`], [[2 ** n, 'Isso é a soma dos coeficientes de (1 + 1).'], [comb(n, n / 2), `Faltou o fator $${a}^${n / 2}$.`], [comb(n, 1) * a, 'O cancelamento ocorre no termo do meio.']]);
      },
      soma(r) {
        const n = r.int(5, 14), t = r() < .5, p = x => `$2^{${x}}$`;
        return esco(r, t ? `Quantos subconjuntos tem um conjunto de ${n} elementos?` : `Um conjunto tem ${n} elementos. Quantos subconjuntos têm uma quantidade **par** de elementos?`, p(t ? n : n - 1), [[p(t ? n - 1 : n), t ? 'Cada elemento tem duas opções: entrar ou não.' : 'Esses são todos os subconjuntos.'], [`$${n}^2$`, 'A base é 2: entrar ou não entrar.'], [p(n + 1), 'Contou um fator a mais.'], [`$${2 * n}$`, 'As opções se multiplicam.']], ['Para cada elemento: entra ou não entra.', `São ${n} escolhas com 2 opções.`, t ? 'Multiplique.' : 'Metade dos subconjuntos tem quantidade par.'], [`Todos os subconjuntos: $2^{${n}}$.`, t ? 'Inclui o vazio e o próprio conjunto.' : `Pares e ímpares empatam, porque $(1 - 1)^{${n}} = 0$: são $2^{${n - 1}}$.`]);
      },
    },
  },
  {
    id: 'logeq', nome: 'Equações com exponencial e log', antes: ['expo', 'quadratica'], bncc: [],
    aula: ['Quando aparecem $4^x$ e $2^x$ juntos, chame $2^x$ de y: vira uma equação do 2º grau.', 'O que está dentro do log precisa ser **positivo**. Resolva e depois descarte o que não serve.', 'Esquecer essa condição é o erro mais comum nesse tipo de questão.'],
    exemplo: { enun: 'Resolva $\\log_2 x + \\log_2 (x - 2) = 3$.', passos: [['x precisa ser maior que 2.', 'Os dois logs precisam existir.'], ['$x (x - 2) = 2^3$', 'Soma de logs é log do produto.'], ['$x^2 - 2x - 8 = 0$: x = 4 ou x = −2.', 'Soma 2 e produto −8.'], ['Só x = 4.', '−2 não respeita a condição.']] },
    completar: { enun: 'Resolva $4^x - 6 \\times 2^x + 8 = 0$. As soluções são x = 1 e outra.', passos: ['Com $y = 2^x$: $y^2 - 6y + 8 = 0$.', 'y = 2 ou y = 4.'], pede: 'Qual é a outra solução?', resp: 2 },
    modelos: {
      soma(r) {
        const b = r.um([2, 3, 6]), e = r.int(1, b === 6 ? 2 : 4), P = b ** e, ds = []; for (let d = 1; d * d < P; d++) if (P % d === 0) ds.push(d); const d = r.um(ds), x = P / d, k = x - d; if (!k) return null;
        return dig(`Resolva $\\log_{${b}} x + \\log_{${b}} (x - ${k}) = ${e}$.`, x, ['Que condição o x precisa cumprir?', `x maior que ${k}. Depois junte os logs.`, `$x (x - ${k}) = ${P}$.`], [`Condição: x > ${k}.`, `$x^2 - ${linha(k, 0)} - ${P} = 0$: $x = ${x}$ ou $x = ${-d}$.`, `Só ${x} respeita a condição.`], [[-d, 'Esse valor não respeita a condição do log.'], [P, 'O produto é que vale esse número.'], [P + k, 'Junte os logs antes.']]);
      },
      substituicao(r) {
        const p = r.int(0, 4), q = r.int(p + 1, p + 4), b = r.um([2, 3]), A = b ** p, B = b ** q; if (B > 250) return null;
        return dig(`Qual é a **soma** das soluções de $${b * b}^x - ${A + B} \\times ${b}^x + ${A * B} = 0$?`, p + q, [`Chame $${b}^x$ de y.`, `Fica $y^2 - ${A + B}y + ${A * B} = 0$.`, `y = ${A} ou y = ${B}. Volte para o x.`], [`$y^2 - ${A + B}y + ${A * B} = 0$: y = ${A} ou y = ${B}.`, `$${b}^x = ${A}$ dá x = ${p}; $${b}^x = ${B}$ dá x = ${q}.`, `Soma: ${p + q}.`], [[A + B, 'Essa é a soma dos valores de y.'], [q, 'Essa é só a maior solução.'], [p * q, 'A pergunta pede a soma.']]);
      },
      condicao(r) {
        const a = r.int(-5, 5), b = r.int(a + 1, a + 9), f = v => `${v}`.replace('-', '−'); if (!a || !b) return null;
        return esco(r, `Para quais x a expressão $\\log (x ${sinal(-a)}) + \\log (${b} - x)$ existe?`, `Entre ${f(a)} e ${f(b)}`, [[`Maiores que ${f(a)}`, 'Falta a condição do segundo log.'], [`Menores que ${f(b)}`, 'Falta a condição do primeiro log.'], ['Todos os reais', 'O log só existe para números positivos.'], [`Menores que ${f(a)} ou maiores que ${f(b)}`, 'Nesse caso, um dos logs não existe.']], ['Dentro de cada log precisa haver um número positivo.', `Primeira condição: x maior que ${f(a)}.`, `Segunda: x menor que ${f(b)}.`], [`$x ${sinal(-a)} > 0$ dá x > ${f(a)}.`, `$${b} - x > 0$ dá x < ${f(b)}.`, 'As duas precisam valer ao mesmo tempo.']);
      },
    },
  },
  {
    id: 'trigoid', nome: 'Identidades trigonométricas', antes: ['trigo'], bncc: [],
    aula: ['A relação que sustenta tudo: $sen^2 x + cos^2 x = 1$.', 'Arco duplo: $sen 2x = 2 sen x cos x$ e $cos 2x = 1 - 2 sen^2 x$.', '$a sen x + b cos x$ é uma onda só, com altura máxima $\\sqrt{a^2 + b^2}$.'],
    exemplo: { enun: 'Se sen x + cos x = 1,2, quanto é sen 2x?', passos: [['Elevo ao quadrado: 1 + 2 sen x cos x = 1,44.', 'Aparecem a relação fundamental e o arco duplo.'], ['sen 2x = 0,44.', 'Porque 2 sen x cos x é sen 2x.']] },
    completar: { enun: 'Qual é o maior valor de 6 sen x + 8 cos x?', passos: ['A altura da onda é $\\sqrt{6^2 + 8^2}$.', '$\\sqrt{100}$'], pede: 'Qual é o valor?', resp: 10 },
    modelos: {
      duplo(r) {
        const [a, b, c] = r.um([[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17], [7, 24, 25], [24, 7, 25]]), s = r() < .5, v = s ? fr(2 * a * b, c * c) : fr(b * b - a * a, c * c);
        return dig(`x é um ângulo entre 0° e 90° com sen x = ${tf(a, c)}. Quanto vale ${s ? 'sen 2x' : 'cos 2x'}?`, v, ['Ache o cosseno pela relação fundamental.', `cos x = ${tf(b, c)}.`, s ? 'sen 2x = 2 sen x cos x.' : 'cos 2x = cos² x − sen² x.'], [`cos x = ${tf(b, c)}.`, s ? `2 × ${tf(a, c)} × ${tf(b, c)} = ${mostra(v)}.` : `${tf(b * b, c * c)} − ${tf(a * a, c * c)} = ${mostra(v)}.`], [[fr(2 * a, c), 'Dobrar o ângulo não dobra o seno.'], [s ? fr(a * b, c * c) : fr(a * a - b * b, c * c), s ? 'Faltou o fator 2.' : 'O cosseno ao quadrado vem primeiro.'], [fr(2 * b, c), 'Dobrar o ângulo não dobra o cosseno.']]);
      },
      onda(r) {
        const [a, b, c] = r.um([[3, 4, 5], [5, 12, 13], [8, 6, 10], [8, 15, 17], [7, 24, 25], [9, 12, 15]]), k = r.int(-9, 12), mx = r() < .5; if (!k) return null; const v = mx ? k + c : k - c; if (!v) return null;
        return dig(`Qual é o **${mx ? 'maior' : 'menor'}** valor de $${a} sen x ${r() < .5 ? '+' : '-'} ${b} cos x ${sinal(k)}$?`, v, ['As duas partes juntas formam uma onda só.', `A altura dela é $\\sqrt{${a * a} + ${b * b}} = ${c}$.`, `A onda vai de −${c} a ${c}. Falta o $${sinal(k).replace('+ ', '')}$.`], [`A onda vai de −${c} a ${c}.`, `$${mx ? c : -c} ${sinal(k)} = ${v}$.`], [[mx ? a + b + k : k - a - b, 'Seno e cosseno não chegam ao máximo no mesmo ângulo.'], [mx ? c : -c, 'Faltou o número do fim.']]);
      },
      soma(r) {
        const n = r.int(101, 141); if (n === 100) return null; const v = fr(n * n - 10000, 10000);
        return dig(`Se sen x + cos x = ${decimal(fr(n, 100))}, quanto vale sen 2x?`, v, ['Eleve os dois lados ao quadrado.', 'Aparece sen² x + cos² x, que vale 1.', `1 + sen 2x = ${decimal(fr(n * n, 10000))}.`], [`1 + 2 sen x cos x = ${decimal(fr(n * n, 10000))}.`, `sen 2x = ${decimal(v)}.`], [[fr(n * n, 10000), 'Faltou tirar o 1.'], [fr(n * n - 10000, 20000), 'Esse é sen x cos x. Falta o dobro.']]);
      },
      solucoes(r) {
        const k = r.int(1, 6), v = r.um([[0, 2], [1, 1], ['\\frac{1}{2}', 2], [-1, 1], ['\\frac{1}{3}', 2]]), z = v[0] === 0, n = v[1] * k, l = x => `${x}`;
        return esco(r, `Quantas soluções tem $sen ${k === 1 ? '' : k}x = ${v[0]}$ com $0 \\le x < 2\\pi$?`, l(n), [[l(v[1]), 'O número que multiplica x faz a onda se repetir.'], [l(n + 1), 'O $2\\pi$ não entra no intervalo.'], [l(2 * n), 'Conte as soluções em uma volta só.'], [l(n + 2), 'Conte uma onda e depois multiplique.'], [l(n + 3), 'Conte uma onda e depois multiplique.']], [`Em $[0, 2\\pi)$ a onda se repete ${k} ${k > 1 ? 'vezes' : 'vez'}.`, 'Quantas vezes a altura aparece em uma onda?', `Aparece ${v[1]} ${v[1] > 1 ? 'vezes' : 'vez'} em cada onda.`], [`São ${k} ${k > 1 ? 'ondas' : 'onda'}, com ${v[1]} ${v[1] > 1 ? 'soluções' : 'solução'} em cada.`, `Total: ${n}.`]);
      },
    },
  },
  {
    id: 'circulo', nome: 'Circunferência e potência de ponto', antes: ['angulos', 'pitagoras'], bncc: [],
    aula: ['O ângulo com vértice **na** circunferência vale metade do ângulo central que enxerga o mesmo arco.', '**Potência de ponto:** se duas retas saem de P e cortam a circunferência, o produto (perto × longe) é o mesmo nas duas.', 'Na tangente, os dois pontos se juntam: tangente² = perto × longe.'],
    exemplo: { enun: 'De P sai uma tangente de 6 cm e uma secante cujo ponto mais perto está a 4 cm. A que distância está o mais longe?', passos: [['6² = 4 × longe.', 'Tangente ao quadrado é perto vezes longe.'], ['longe = 36 ÷ 4 = 9 cm.', 'Meço sempre a partir de P.']] },
    completar: { enun: 'Duas cordas se cruzam. Uma fica dividida em 3 e 8; a outra, em 4 e ?', passos: ['Os produtos são iguais: 3 × 8 = 24.', '4 × ? = 24'], pede: 'Quanto falta?', resp: 6 },
    modelos: {
      secantes(r) {
        const a = r.int(2, 8), b = r.int(a + 2, 20), c = r.int(2, 12), P = a * b; if (P % c || P / c <= c || c === a) return null;
        return dig(`De um ponto P fora da circunferência saem duas secantes. Na primeira, os pontos ficam a ${a} cm e ${b} cm de P. Na segunda, o mais perto está a ${c} cm. A quantos centímetros de P está o mais longe?`, P / c, ['O produto perto × longe é igual nas duas.', `Na primeira: ${a} × ${b} = ${P}.`, `Resolva ${c} × longe = ${P}.`], [`${a} × ${b} = ${P}.`, `${P} ÷ ${c} = ${P / c} cm.`], [[b - a + c, 'As diferenças não são iguais. São os produtos.'], [fr(P, c) && P / c - c, 'Esse é o pedaço dentro da circunferência. A pergunta mede a partir de P.']], { unid: 'cm' });
      },
      tangente(r) {
        const [t, R, d] = r.um([[4, 3, 5], [12, 5, 13], [8, 6, 10], [15, 8, 17], [24, 7, 25], [3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17], [21, 20, 29], [9, 12, 15], [12, 16, 20]]);
        return dig(`Um ponto está a ${d} cm do centro de uma circunferência de raio ${R} cm. Quantos centímetros tem a tangente traçada desse ponto?`, t, ['A tangente forma um canto reto com o raio.', 'Há um triângulo com canto reto: raio, tangente e distância ao centro.', `Tangente² = ${d}² − ${R}².`], [`${d}² − ${R}² = ${t * t}.`, `Tangente = ${t} cm.`], [[d - R, 'Essa é a distância até a circunferência em linha reta.'], [t * t, 'Falta a raiz quadrada.'], [d + R, 'Use Pitágoras.']], { unid: 'cm' });
      },
      inscrito(r) {
        const c = r.int(25, 85) * 2, i = c / 2, v = x => `${x} graus`;
        return esco(r, `Um arco é visto do centro com um ângulo de ${c}°. Com que ângulo ele é visto de um ponto da circunferência, do outro lado?`, v(i), [[v(c), 'Só do centro ele é visto assim.'], [v(180 - i), 'Isso seria de um ponto do próprio arco.'], [v(180 - c), 'O ângulo na circunferência é metade do central.'], [v(2 * c), 'De mais longe, o arco parece menor, não maior.'], [v(i + 10), 'Confira a metade.']], ['Um ponto da circunferência fica mais longe do arco que o centro.', 'O ângulo inscrito é metade do central.', `Metade de ${c}.`], ['Ângulo inscrito = metade do central.', `${c} ÷ 2 = ${i} graus.`]);
      },
    },
  },
];
