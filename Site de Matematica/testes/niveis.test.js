// Conferência independente das questões dos níveis novos: refaz a conta a partir do que está escrito na tela.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HABS } from '../site/js/conteudo.js';
import { NIVEIS, habsDe } from '../site/js/niveis.js';
import { VISUAL } from '../site/js/visual.js';
import { gerar } from '../site/js/questoes.js';
import { tex, texto } from '../site/js/formula.js';

const js = f => f.replace(/\\times|\\cdot/g, '*').replace(/\\pi/g, '@').replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '(($1)/($2))').replace(/\\sqrt\{([^{}]+)\}/g, '√($1)')
  .replace(/(?<=\d),(?=\d)/g, '.').replace(/\)\s*\(/g, ')*(').replace(/(\d)\s*([a-zA-Z(@√])/g, '$1*$2').replace(/([xyt])\s*(?=[xyt(])/g, '$1*').replace(/\^\{([^{}]+)\}/g, '**($1)').replace(/\^(\d|[a-z])/g, '**$1').replace(/−/g, '-').replace(/(^|[(=+*]|- )-(\d+|x|y)\*\*/g, '$1-1*$2**').replaceAll('@', 'Math.PI').replaceAll('√', 'Math.sqrt');
const val = (f, o = {}) => Function(...Object.keys(o), `return ${js(f)}`)(...Object.values(o));
const n = t => [...t.replace(/(\d)\.(\d{3})/g, '$1$2').replace(/−/g, '-').matchAll(/(?<![\w)] ?)-?\d+(?:,\d+)?|\d+(?:,\d+)?/g)].map(m => +m[0].replace(',', '.'));
const mat = f => [...f.matchAll(/\\matriz\{([^}]*)\}/g)].map(m => m[1].split(';').map(l => l.split('&').map(Number)));
const fs = t => [...t.matchAll(/\$([^$]+)\$/g)].map(m => m[1]);
const C = (a, k) => { let v = 1; for (let i = 0; i < k; i++) v = v * (a - i) / (i + 1); return v; };
const certa = q => q.ops.find(o => o.ok).t;
const raiz = (f, x) => { const [a, b] = f.split('='); return Math.abs(val(a, { x }) - val(b, { x })) < 1e-6; };
const deriva = (f, x) => (f(x + 1e-5) - f(x - 1e-5)) / 2e-5;
const soma = l => l.reduce((a, b) => a + b, 0), media = l => soma(l) / l.length;

// Cada função devolve o valor esperado, ou true/false quando testa a resposta direto.
const DIGITAR = {
  'operacoes.conta': q => eval(q.enun.match(/é (.*)\?/)[1].replace('×', '*')), 'operacoes.parenteses': q => eval(q.enun.match(/é (.*)\?/)[1].replace('×', '*').replace('−', '-')),
  'operacoes.troco': q => { const [a, b, c] = n(q.enun); return 100 - a * b - c; },
  'multiplos.juntos': q => { const [a, b] = n(q.enun); let t = 1; while (t % a || t % b) t++; return t; }, 'multiplos.cortar': q => { const [a, b] = n(q.enun); let t = a; while (a % t || b % t) t--; return t; },
  'negativos.temperatura': q => { const [a, b] = n(q.enun); return a - b; }, 'negativos.soma': q => eval(q.enun.match(/é (.*)\?/)[1]), 'negativos.tirar': q => eval(q.enun.match(/é (.*)\?/)[1].replace('−', '-')),
  'potencias.valor': q => val(q.formula), 'potencias.raiz': q => val(q.formula),
  'equacao.simples': (q, x) => raiz(q.formula, x), 'equacao.doislados': (q, x) => raiz(q.formula, x), 'equacao.corrida': q => { const [f, k, t] = n(q.enun); return (t - f) / k; },
  'sistema.somadif': q => { const [s, d] = n(q.enun); return (s + d) / 2; }, 'sistema.ingressos': q => { const [t, i, m, a] = n(q.enun); return (a - t * m) / (i - m); },
  'angulos.terceiro': q => { const [a, b] = n(q.enun); return 180 - a - b; }, 'angulos.poligono': q => { const [k] = n(q.enun.replace('regular ', '')); return (k - 2) * 180 / (q.enun.includes('cada') ? k : 1); }, 'angulos.escada': q => 90 - n(q.enun)[0],
  'pitagoras.maior': q => { const [a, b] = n(q.enun); return Math.hypot(a, b); }, 'pitagoras.menor': q => { const [a, b] = n(q.enun); return Math.sqrt(a * a - b * b); }, 'pitagoras.caminho': q => { const [a, b] = n(q.enun); return a + b - Math.hypot(a, b); },
  'area.triangulo': q => { const [a, b] = n(q.enun); return a * b / 2; }, 'area.cerca': q => { const [a, b, p] = n(q.enun); return 2 * (a + b) * p; }, 'area.emL': q => { const [a, b, c, d] = n(q.enun); return a * b - c * d; },
  'media.media': q => media(n(q.enun)), 'media.mediana': q => { const l = n(q.enun).sort((a, b) => a - b), m = l.length / 2; return l.length % 2 ? l[m - .5] : (l[m] + l[m - 1]) / 2; }, 'media.falta': (q, x) => { const l = n(q.enun), m = l.pop(); return Math.abs(media([...l, x]) - m) < 1e-9; },
  'chance.bolas': q => { const l = n(q.enun); return l[0] / soma(l); }, 'chance.nao': q => { const [a, b] = n(q.enun); return (a - b) / a; },
  'conjuntos.nenhum': q => { const [t, a, b, d] = n(q.enun); return t - a - b + d; }, 'conjuntos.ambos': q => { const [a, b, u] = n(q.enun); return a + b - u; },
  'afim.valor': q => val(q.formula.split('=')[1], { x: +q.enun.match(/f\((-?\d+)\)/)[1] }), 'afim.zero': (q, x) => Math.abs(val(q.formula.split('=')[1], { x })) < 1e-9, 'afim.planos': (q, x) => { const [a, p, b, r] = n(q.enun); return a + p * x === b + r * x; },
  'quadratica.raiz': (q, x) => raiz(q.formula, x) && [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].every(k => !raiz(q.formula, x + k)), 'quadratica.altura': q => { const f = fs(q.enun)[0].split('=')[1]; let m = 0; for (let t = 0; t < 30; t++) m = Math.max(m, val(f, { t })); return m; },
  'expo.equacao': (q, x) => raiz(q.formula, x), 'expo.log': (q, x) => { const [b, v] = q.formula.match(/\d+/g).map(Number); return b ** x === v; }, 'expo.dobra': (q, x) => { const [a, h, f] = n(q.enun); return Math.abs(a * 2 ** (x / h) - f) < 1e-6; },
  'pa.termo': q => { const [a, b, , , k] = n(q.enun.replace('A sequência ', '')); return a + (k - 1) * (b - a); }, 'pa.soma': q => { const [k, a, d] = n(q.enun); let s = 0; for (let i = 0; i < k; i++) s += a + i * d; return s; },
  'pg.termo': q => { const [k, a, b] = n(q.enun); return a * (b / a) ** (k - 1); }, 'pg.infinita': q => { const a = n(q.enun)[0], r = val(fs(q.enun)[0]); let s = 0; for (let i = 0; i < 400; i++) s += a * r ** i; return s; }, 'pg.boato': q => { const [k, , r] = n(q.enun); let s = 0; for (let i = 0; i <= r; i++) s += k ** i; return s; },
  'juros.simples': q => { const [c, i, k] = n(q.enun); return c + c * i / 100 * k; }, 'juros.compostos': q => { const [c, i] = n(q.enun); return c * (1 + i / 100) ** 2; },
  'trigo.razoes': q => { const [o, a, h] = n(q.enun); return q.enun.includes('cosseno') ? a / h : q.enun.includes('seno') ? o / h : o / a; }, 'trigo.altura': q => n(q.enun)[0] * Math.sin(Math.PI / 6),
  'volume.litros': q => { const [a, b, c] = n(q.enun); return a * b * c / 1000; }, 'volume.piramide': q => { const [l, h] = n(q.enun); return l * l * h / 3; }, 'volume.escala': q => { const [v, k] = n(q.enun); return v * k ** 3; },
  'analitica.distancia': q => { const [a, b, c, d] = n(q.enun); return Math.hypot(a - c, b - d); }, 'analitica.inclinacao': q => { const [a, b, c, d] = n(q.enun); return (d - b) / (c - a); },
  'contagem.escolhas': q => { const [a, b, c] = n(q.enun); return a * b * c; }, 'contagem.podio': q => { const k = n(q.enun)[0]; let c = 0; for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) for (let d = 0; d < k; d++) if (a !== b && b !== d && a !== d) c++; return c; }, 'contagem.comissao': q => { const [k, t] = n(q.enun); let c = 0; for (let m = 0; m < 2 ** t; m++) if (m.toString(2).replaceAll('0', '').length === k) c++; return c; },
  'prob.semdevolver': q => { const [a, b] = n(q.enun); return C(a, 2) / C(a + b, 2); }, 'prob.condicional': q => { const [a, b] = n(q.enun); return a / (a + b); },
  'desvio.ponderada': q => { const [p, r, a, b] = n(q.enun); return (a * p + b * r) / (p + r); }, 'desvio.variancia': q => { const l = n(q.enun), m = media(l); return media(l.map(x => (x - m) ** 2)); },
  'complexos.modulo': q => { const [, a, s, b, e] = q.enun.match(/\((\d+) ([+-]) (\d+)i\)\^(\d)/); return Math.hypot(+a, +b) ** +e; }, 'complexos.inverso': q => { const [, a, b] = q.enun.match(/z = (\d+) \+ (\d*)i/), y = +(b || 1); return +a / (a * a + y * y); },
  'polinomios.quadrados': q => { const f = q.formula.split('=')[0], P = x => val(f, { x }), l = []; for (let x = -9; x < 10; x++) if (Math.abs(P(x)) < 1e-9) { l.push(x); if (Math.abs(deriva(P, x)) < 1e-3) { l.push(x); if (Math.abs(P(x + 1) - 1) < 1e-9 && Math.abs(P(x - 1) + 1) < 1e-9) l.push(x); } } assert.equal(l.length, 3, q.formula); return soma(l.map(x => x * x)); },
  'polinomios.resto': q => { const [p, d] = fs(q.enun), [, s, k] = d.match(/x ([+-]) (\d+)/); return val(p, { x: s === '-' ? +k : -k }); }, 'polinomios.coeficientes': q => val(fs(q.enun)[0], { x: 1 }),
  'congruencia.potencia': q => { const [, a, e, m] = q.enun.match(/\$(\d+)\^\{(\d+)\}\$ por (\d+)/); return Number(BigInt(a) ** BigInt(e) % BigInt(m)); }, 'congruencia.quantos': q => { const [, t, a, b] = n(q.enun); let c = 0; for (let i = 1; i <= t; i++) if (i % a === 0 || i % b === 0) c++; return c; },
  'binomio.coeficiente': q => { const [, k, a, e] = q.enun.match(/x\^(\d)\$ em \$\(x \+ (\d)\)\^(\d)/).map(Number); let p = [1]; for (let i = 0; i < e; i++) p = Array.from({ length: p.length + 1 }, (_, j) => (p[j] || 0) * a + (p[j - 1] || 0)); return p[k]; },
  'binomio.independente': q => { const [, a] = q.enun.match(/frac\{(\d)\}/), e = +q.enun.match(/\^\{(\d+)\}\$\?/)[1]; let p = { 0: 1 }; for (let i = 0; i < e; i++) { const z = {}; for (const [k, v] of Object.entries(p)) { z[+k + 1] = (z[+k + 1] || 0) + v; z[k - 1] = (z[k - 1] || 0) + v * a; } p = z; } return p[0]; },
  'logeq.soma': (q, x) => { const [, b, k, e] = q.enun.match(/_\{(\d)\} x .* - (\d+)\) = (\d+)/).map(Number); return x > k && Math.abs((Math.log(x) + Math.log(x - k)) / Math.log(b) - e) < 1e-9; }, 'logeq.substituicao': q => { const f = fs(q.enun)[0].split('=')[0]; let s = 0, c = 0; for (let x = 0; x < 12; x++) if (Math.abs(val(f, { x })) < 1e-6) { s += x; c++; } assert.equal(c, 2, f); return s; },
  'trigoid.duplo': q => { const x = Math.asin(val(fs(q.enun)[0])); return q.enun.includes('sen 2x?') ? Math.sin(2 * x) : Math.cos(2 * x); }, 'trigoid.onda': q => { const [, a, s, b, t, k] = q.enun.match(/(\d+) sen x ([+-]) (\d+) cos x ([+-]) (\d+)/); const h = Math.hypot(a, b), z = t === '-' ? -k : +k; return q.enun.includes('maior') ? z + h : z - h; }, 'trigoid.soma': q => n(q.enun)[0] ** 2 - 1,
  'circulo.secantes': q => { const [a, b, c] = n(q.enun); return a * b / c; }, 'circulo.tangente': q => { const [d, r] = n(q.enun); return Math.sqrt(d * d - r * r); },
  'unidades.velocidade': q => { const [v, t] = n(q.enun); return v * 1000 / 3600 * t; }, 'unidades.vazao': q => { const [v, t] = n(q.enun); return t * 1000 / v; }, 'decai.meiavida': q => { const [h, a, t] = n(q.enun); return a * .5 ** (t / h); }, 'decai.fator': (q, b) => { const A = +q.enun.match(/= (\d+)/)[1], [, t, y] = q.enun.replace(/(\d)\.(\d{3})/g, '$1$2').match(/t = (\d), y vale (\d+)/); return A * b ** t === +y; },
  'derivada.ponto': q => deriva(x => val(q.formula.split('=')[1], { x }), +q.enun.match(/\((-?\d+)\)/)[1]), 'derivada.cerca': q => { const L = n(q.enun)[0]; let m = 0; for (let x = 0; x <= L / 2; x += .5) m = Math.max(m, x * (L - 2 * x)); return m; },
  'integral.definida': q => { const [, a, b, f] = q.formula.match(/_\{(\d+)\}\^\{(\d+)\} \((.*)\) dx/), g = x => val(f, { x }); return (b - a) / 6 * (g(+a) + 4 * g((+a + +b) / 2) + g(+b)); }, 'integral.acumulado': q => { const g = t => val(fs(q.enun)[0], { t }), T = n(q.enun).at(-1); return T / 6 * (4 * g(T / 2) + g(T)); },
  'matriz.entrada': q => { const [A, B] = mat(q.formula), [i, j] = n(q.enun); return A[i - 1][0] * B[0][j - 1] + A[i - 1][1] * B[1][j - 1]; }, 'matriz.custo': q => { const [a, b, p, r, k] = n(q.enun); return k * (a * p + b * r); },
  'determinante.dois': q => { const [[[a, b], [c, d]]] = mat(q.formula); return a * d - b * c; }, 'determinante.area': q => { const [[[a, b], [c, d]]] = mat(q.formula); return Math.abs(a * d - b * c) * n(q.enun)[0]; },
  'autovalor.maior': q => { const [[[a, b], [c, d]]] = mat(q.formula); return (a + d + Math.sqrt((a - d) ** 2 + 4 * b * c)) / 2; }, 'autovalor.potencia': q => { const [l, x] = n(q.enun), k = +q.enun.match(/A\^(\d)/)[1]; return x * l ** k; },
  'esperanca.jogo': q => { const [p, g, r, l] = n(q.enun); return (p * g - r * l) / 100; }, 'esperanca.soma': q => { const [k, f] = n(q.enun); let s = 0; for (let i = 1; i <= f; i++) s += i / f; return k * s; },
  'binomial.moedas': q => { const [t, k] = n(q.enun); let c = 0; for (let m = 0; m < 2 ** t; m++) if (m.toString(2).replaceAll('0', '').length === k) c++; return c / 2 ** t; }, 'binomial.erro': q => { const [s, k] = n(q.enun); return s / Math.sqrt(k); }, 'binomial.media': q => { const [p, k] = n(q.enun); return p * k / 100; },
  'edo.euler': q => { const k = q.enun.match(/= (-?\d*)y/)[1], K = k === '' ? 1 : k === '-' ? -1 : +k, y0 = +q.enun.match(/y\(0\) = (\d+)/)[1], h = +q.enun.match(/passo ([\d,]+)\./)[1].replace(',', '.'); let y = y0; for (let i = 0; i < 2; i++) y += h * K * y; return y; }, 'edo.equilibrio': (q, V) => Math.abs(val(q.enun.match(/= (\d+ - \d+)V/)[1].replace(/- (\d+)/, `- $1*${V}`))) < 1e-9,
  'newton.passo': q => { const [N, , , x] = [...q.enun.matchAll(/\d+/g)].map(m => +m[0]); const X = +q.enun.match(/em (\d+)\./)[1]; return (X + N / X) / 2; }, 'newton.trapezio': q => { const [h, ...y] = n(q.enun); let s = 0; for (let i = 1; i < y.length; i++) s += h * (y[i] + y[i - 1]) / 2; return s; },
  'gradiente.parcial': q => { const [x, y] = n(q.enun), f = q.formula.split('=')[1], g = (x, y) => val(f, { x, y }); return q.enun.includes('**x**') ? deriva(t => g(t, y), x) : deriva(t => g(x, t), y); }, 'gradiente.lagrange': q => { const [S, p, r] = n(q.enun); let m = 0; for (let x = 0; x <= S / p; x += .5) m = Math.max(m, x * (S - p * x) / r); return m; },
  'pl.lucro': q => { const [N, M, a, b] = n(q.enun); let m = 0; for (let x = 0; x <= M; x++) for (let y = 0; x + y <= N; y++) m = Math.max(m, a * x + b * y); return m; }, 'pl.canto': q => { const [s, a, t] = q.enun.match(/= (\d+)\$ e \$(\d)x \+ y = (\d+)/).slice(1).map(Number); return (t - s) / (a - 1); },
  'grafos.linhas': q => soma(n(q.enun).slice(1)) / 2, 'grafos.recorrencia': q => { const a = +q.enun.match(/a_1 = (\d+)/)[1], [, k, c] = q.enun.match(/= (\d)a_\{n-1\} \+ (\d)/).map(Number), t = +q.enun.match(/a_(\d)\$\?/)[1]; let v = a; for (let i = 1; i < t; i++) v = k * v + c; return v; },
};
test('digitar: a resposta bate com a conta refeita', () => {
  for (const [k, f] of Object.entries(DIGITAR)) for (let s = 1; s <= 150; s++) {
    const q = gerar(...k.split('.'), s * 23), x = q.resp.n / q.resp.d, v = f(q, x);
    assert.ok(v === true || typeof v === 'number' && Math.abs(v - x) < 1e-4 * Math.max(1, Math.abs(x)), `${k}: ${q.enun} ${q.formula || ''} | esperado ${v}, veio ${x}`);
  }
});

// Para escolher: diz se uma opção é verdadeira. Só a marcada como certa pode ser.
const op = { '×': '*', '−': '-', '÷': '/' }, ar = t => eval(t.replace(/[×−÷]/g, m => op[m]));
const cplx = t => { const z = t.replaceAll('$', '').replaceAll(' ', ''); const i = z.match(/([+-]?\d*)i$/); const im = i ? (/^[+-]?$/.test(i[1]) ? +(i[1] + '1') : +i[1]) : 0; return [+(i ? z.slice(0, i.index) : z) || 0, im]; };
const ESCOLHER = {
  'operacoes.qual': (q, t) => { const [a, c, b] = n(q.enun); return ar(t) === a + b * c; }, 'multiplos.divide': (q, t) => +t % n(q.enun)[0] === 0, 'negativos.sinais': (q, t) => +t.replaceAll('$', '') === ar(q.enun.match(/é (.*)\?/)[1]),
  'potencias.expoente': (q, t) => Math.abs(val(t.replaceAll('$', '')) / val(q.formula.replace('\\div', '/')) - 1) < 1e-9, 'potencias.cientifica': (q, t) => Math.abs(val(t.replaceAll('$', '')) / n(q.enun.replaceAll('.000', '000').replace(/(\d)\.(\d{3})/g, '$1$2'))[0] - 1) < 1e-9 && val(t.match(/\$(\S+)/)[1]) < 10,
  'sistema.par': (q, t) => { const [x, y] = n(t); return q.formula.split('\\quad').every(e => { const [a, b] = e.split('='); return val(a, { x, y }) === val(b); }); },
  'pitagoras.trio': (q, t) => { const [a, b, c] = n(t).sort((a, b) => a - b); return a * a + b * b === c * c; }, 'area.circulo': (q, t) => { const r = n(q.enun)[0]; return +t.match(/\d+/)[0] === (q.enun.includes('área') ? r * r : 2 * r); },
  'media.moda': (q, t) => { const l = n(q.enun), c = x => l.filter(y => y === x).length; return l.every(y => c(y) <= c(+t)); }, 'chance.roleta': (q, t) => { const [, N, k] = n(q.enun); return Math.abs(val(t.replaceAll('$', '')) - Math.floor(N / k) / N) < 1e-9; },
  'conjuntos.intervalo': (q, t) => { const [a, b, c, d] = n(q.enun), [x, y] = n(t); return x === Math.max(a, c) && y === Math.min(b, d); }, 'afim.lei': (q, t) => { const [a, b, c, d] = n(q.enun), f = x => val(t.split('=')[1].replace('$', ''), { x }); return f(a) === b && f(c) === d; },
  'quadratica.quantas': (q, t) => { const f = q.formula.split('=')[0], c = val(f, { x: 0 }), a = (val(f, { x: 1 }) + val(f, { x: -1 })) / 2 - c, b = val(f, { x: 1 }) - a - c, D = b * b - 4 * a * c; return t === (D < 0 ? 'Nenhuma' : D ? 'Duas diferentes' : 'Uma só'); },
  'pa.razao': (q, t) => { const [i, a, j, b] = n(q.enun.replaceAll('º', '')); return +t === (b - a) / (j - i); }, 'pg.tipo': (q, t) => { const [a, b, c, d] = n(q.enun); return t === (b - a === c - b && c - b === d - c ? 'É uma PA' : b * b === a * c && c * c === b * d ? 'É uma PG' : 'Não é PA nem PG'); },
  'juros.fator': (q, t) => { const [C0, k, i] = n(q.enun); return Math.abs(val(t.replaceAll('$', '')) - C0 * (1 + i / 100) ** k) < 1e-6; }, 'trigo.radianos': (q, t) => Math.abs(val(t.replaceAll('$', '').replace(/(\d) \\pi/, '$1*\\pi')) - n(q.enun)[0] * Math.PI / 180) < 1e-9,
  'volume.cilindro': (q, t) => { const [r, h] = n(q.enun); return +t.match(/\d+/)[0] === r * r * h; }, 'analitica.medio': (q, t) => { const [a, b, c, d] = n(q.enun), [x, y] = n(t); return x === (a + c) / 2 && y === (b + d) / 2; },
  'analitica.paralela': (q, t) => { const i = s => { const [l, r] = s.replaceAll('$', '').split('='); return l.trim() === 'y' ? val(r, { x: 1 }) - val(r, { x: 0 }) : 1 / (val(r, { y: 1 }) - val(r, { y: 0 })); }; return Math.abs(i(t) - i(fs(q.enun)[0])) < 1e-9; },
  'prob.independentes': (q, t) => Math.abs(val(t.replaceAll('$', '')) - val(fs(q.enun)[0]) ** n(q.enun.split('acertar')[1])[0]) < 1e-9, 'desvio.regular': (q, t) => { const d = s => { const l = n(s); return Math.max(...l) - Math.min(...l); }; return q.ops.every(o => d(o.t) >= d(t)); },
  'complexos.potencia': (q, t) => t === ['$1$', '$i$', '$-1$', '$-i$'][+q.enun.match(/\d+/)[0] % 4], 'complexos.produto': (q, t) => { const [z, w] = q.enun.match(/\(([^)]*)\)/g).map(x => cplx(x.slice(1, -1))), [x, y] = cplx(t); return x === z[0] * w[0] - z[1] * w[1] && y === z[0] * w[1] + z[1] * w[0]; },
  'polinomios.parametro': (q, t) => { const [p, d] = fs(q.enun).slice(0), a = +d.match(/\d+/)[0]; return val(p.replace('k', `(${t.replaceAll('$', '')})`), { x: a }) === 0; }, 'congruencia.semana': (q, t) => { const D = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'], i = D.indexOf(q.enun.match(/é (\S+)\./)[1]); return D[(i + n(q.enun)[0]) % 7] === t; },
  'binomio.soma': (q, t) => { const k = n(q.enun)[0]; return val(t.replaceAll('$', '')) === 2 ** (q.enun.includes('par') ? k - 1 : k); }, 'trigoid.solucoes': (q, t) => { const m = q.enun.match(/sen (\d?)x = (\S+)\$/), k = +(m[1] || 1), v = val(m[2]); let c = 0, M = 720 * k; for (let i = 0; i < M; i++) { const f = x => Math.sin(k * x) - v, a = (i - .37) * 2 * Math.PI / M, b = (i + .63) * 2 * Math.PI / M; if (Math.abs(v) === 1 ? f(a) * v < 0 && Math.abs(f((i * 2 * Math.PI) / M)) < 1e-12 : f(a) * f(b) < 0) c++; } return +t === c; },
  'circulo.inscrito': (q, t) => n(t)[0] === n(q.enun)[0] / 2, 'derivada.regra': (q, t) => { const f = fs(q.enun)[0], g = t.replaceAll('$', ''); return Math.abs(deriva(x => val(f, { x }), .3) / val(g, { x: .3 }) - 1) < 1e-4; },
  'integral.primitiva': (q, t) => { const f = fs(q.enun)[0], g = t.replaceAll('$', '').replace('+ C', ''); return Math.abs(deriva(x => val(g, { x }), 1.3) / val(f, { x: 1.3 }) - 1) < 1e-4; }, 'matriz.tamanho': (q, t) => { const [m, , , p] = n(q.enun); return t === `${m} × ${p}`; },
  'determinante.singular': (q, t) => { const [, a, b, c] = q.enun.match(/(\d+)x \+ (\d+)y = 1\$ e \$(\d+)x/).map(Number); return a * +t.replaceAll('$', '') === b * c; }, 'autovalor.vetor': (q, t) => { const [[[a, b], [c, d]]] = mat(q.formula), l = +fs(q.enun)[0], [x, y] = t.match(/-?\d+/g).map(Number); return a * x + b * y === l * x && c * x + d * y === l * y; },
  'esperanca.justo': (q, t) => { const [k, P] = n(q.enun); return n(t)[0] === P / k; }, 'binomial.normal': (q, t) => { const [m, s, a, b] = n(q.enun); assert.equal(m - a, b - m); return t === ['68%', '95%', '99,7%'][(b - m) / s - 1]; },
  'edo.solucao': (q, t) => { const k = +q.enun.match(/= (-?\d+)y/)[1], a = +q.enun.match(/\(0\) = (\d+)/)[1], f = x => val(t.split('=')[1].replace('$', '').replace(/e\^\{([^}]*)\}/, 'exp^{$1}').replace(/(\d)exp/, '$1*exp').replace('exp^', 'E^'), { t: x, E: Math.E }); return Math.abs(f(0) - a) < 1e-9 && Math.abs(deriva(f, .1) / (k * f(.1)) - 1) < 1e-4; },
  'newton.troca': (q, t) => { const [a, b] = n(t), c = +q.enun.match(/- (\d+) =/)[1]; return a ** 3 < c && c < b ** 3; }, 'gradiente.minimo': (q, t) => { const f = fs(q.enun)[0], [x, y] = t.match(/-?\d+/g).map(Number), g = (x, y) => val(f, { x, y }); return [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([a, b]) => g(x + a, y + b) > g(x, y)); },
  'pl.viavel': (q, t) => { const [x, y] = n(t), [f, g] = fs(q.enun), [a, b] = f.split('\\le'); return val(a, { x, y }) <= +b && x <= +g.split('\\le')[1] && x >= 0 && y >= 0; }, 'decai.lei': (q, t) => { const [A, p] = n(q.enun), k = 1 + (q.enun.includes('cresce') ? p : -p) / 100, f = x => val(t.split('=')[1].replace('$', ''), { t: x }); return [0, 1, 2].every(x => Math.abs(f(x) - A * k ** x) < 1e-6); },
};
test('escolher: só a opção marcada é verdadeira', () => {
  for (const [k, f] of Object.entries(ESCOLHER)) for (let s = 1; s <= 150; s++) { const q = gerar(...k.split('.'), s * 29); for (const o of q.ops) assert.equal(!!f(q, o.t), !!o.ok, `${k}: ${q.enun} ${q.formula || ''} | ${o.t}`); }
});
test('níveis: todo degrau está em um módulo, na ordem, e tem tela', () => {
  assert.deepEqual(NIVEIS.flatMap(habsDe).sort(), HABS.map(h => h.id).sort());
  for (const h of HABS) { assert.ok(VISUAL[h.id]?.l.length && VISUAL[h.id].leg.length === 2, h.id); for (const t of [...h.aula, h.exemplo.enun, ...h.exemplo.passos.flat(), h.completar.enun, ...h.completar.passos, h.completar.pede, ...VISUAL[h.id].leg]) assert.ok(!texto(t).replaceAll('R$', '').includes('$'), h.id + t); }
});
