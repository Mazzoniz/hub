import test from 'node:test';
import assert from 'node:assert/strict';
import { MODELOS, gerar } from '../site/js/questoes.js';
import { HABS, PROVAS } from '../site/js/conteudo.js';
import { NOVOS } from '../site/js/modulos/index.js';
import { nivelDe } from '../site/js/niveis.js';
import { corrigir } from '../site/js/aprende.js';
import { texto, tex } from '../site/js/formula.js';
import { fr, ler, igual, mais, menos, vezes, dividir, mostra } from '../site/js/conta.js';

const N = 400;
// Habilidades em que resposta negativa ou zero faz parte do assunto
const NEGATIVOS = new Set(NOVOS.map(h => h.id).filter(id => !['multiplos', 'area', 'media', 'chance', 'contagem', 'prob', 'volume', 'juros'].includes(id)));
const textos = q => [q.enun, ...q.dicas, ...q.passos, ...(q.ops || []).map(o => o.t), ...(q.ops || []).map(o => o.msg || ''), ...(q.erros || []).map(e => e.msg)];

test('todas as questões geradas são válidas', () => {
  for (const [hab, ms] of Object.entries(MODELOS)) for (const m of Object.keys(ms)) {
    const vistos = new Set();
    for (let s = 1; s <= N; s++) {
      const q = gerar(hab, m, s * 31), onde = `${q.id}: ${q.enun}`;
      assert.deepEqual(gerar(hab, m, s * 31), q, 'mesma semente, mesma questão');
      vistos.add(q.enun + (q.formula || '') + (q.fig || '') + JSON.stringify(q.ops || ''));
      assert.ok(q.dicas.length === 3 && q.passos.length >= 2, onde);
      for (const t of textos(q)) { assert.ok(!/undefined|NaN|null|Infinity|\[object/.test(t), `${onde} => ${t}`); assert.ok(!/undefined|\$/.test(texto(t).replaceAll('R$', '')), `${onde} => ${texto(t)}`); }
      if (q.formula) tex(q.formula);
      if (q.tipo === 'escolher') {
        assert.equal(q.ops.filter(o => o.ok).length, 1, onde);
        assert.equal(new Set(q.ops.map(o => o.t)).size, q.ops.length, onde);
        assert.ok(q.ops.every(o => o.ok || o.msg), onde);
        if (hab === 'enem' && m !== 'embalagem') assert.equal(q.ops.length, 5, onde);
      } else {
        assert.ok(q.resp.n > 0 || NEGATIVOS.has(hab), onde);
        assert.ok(corrigir(q, `${q.resp.n}/${q.resp.d}`).ok, onde);
        for (const e of q.erros) { assert.ok(!igual(e.v, q.resp), onde); assert.ok(!corrigir(q, `${e.v.n}/${e.v.d}`).ok, onde); }
      }
    }
    assert.ok(vistos.size >= (m === 'qualtipo' ? 9 : 10), `${hab}.${m} varia pouco: ${vistos.size}`);
  }
});

test('cada habilidade tem os dois formatos e problema com texto', () => {
  for (const h of HABS) {
    const qs = Object.keys(MODELOS[h.id]).map(m => gerar(h.id, m, 7));
    assert.deepEqual(new Set(qs.map(q => q.tipo)), new Set(['digitar', 'escolher']), h.id);
    if (nivelDe[h.id] < 3) assert.ok(qs.some(q => q.texto), h.id);
  }
});

// Conferência independente: refaz a conta a partir do enunciado, sem usar a resposta do modelo.
const nums = t => [...t.replace(/(\d)\.(\d{3})/g, '$1$2').matchAll(/\d+(?:,\d+)?/g)].map(m => +m[0].replace(',', '.'));
const fracs = t => [...t.matchAll(/\\frac\{(\d+)\}\{(\d+)\}/g)].map(m => fr(+m[1], +m[2]));
const perto = (q, v, o) => assert.ok(Math.abs(q.resp.n / q.resp.d - v) < 1e-9, `${o}: ${q.enun} | esperado ${v}, veio ${q.resp.n}/${q.resp.d}`);
const CONFERE = {
  'ideia.turma': q => { const [T, k] = nums(q.enun); perto(q, (T - k) / T, 'turma'); },
  'somar.soma': q => { const [a, b] = fracs(q.formula); assert.ok(igual(q.resp, mais(a, b))); },
  'somar.diferenca': q => { const [a, b] = fracs(q.formula); assert.ok(igual(q.resp, menos(a, b))); },
  'somar.sobra': q => { const [a, b] = fracs(q.enun); assert.ok(igual(mais(mais(a, b), q.resp), fr(1))); },
  'somar.soma4': q => { const [a, b] = fracs(q.formula); assert.ok(igual(fracs(q.ops.find(o => o.ok).t)[0] || fr(+q.ops.find(o => o.ok).t.replaceAll('$', '')), mais(a, b))); for (const o of q.ops) if (!o.ok) { const f = fracs(o.t)[0]; if (f) assert.ok(!igual(f, mais(a, b)), q.enun + q.formula + o.t); } },
  'multiplicar.parte': q => { const [f] = fracs(q.enun); perto(q, f.n / f.d * nums(q.enun).at(-1), 'parte'); },
  'multiplicar.produto': q => { const [a, b] = fracs(q.formula); assert.ok(igual(q.resp, vezes(a, b))); },
  'multiplicar.divide': q => { const [a, b] = fracs(q.formula); assert.ok(igual(q.resp, dividir(a, b))); },
  'multiplicar.total': q => { const [f] = fracs(q.enun); perto(q, nums(q.enun)[0] / (f.n / f.d), 'total'); },
  'converter.fracpct': q => { const [f] = fracs(q.enun); perto(q, 100 * f.n / f.d, 'fracpct'); },
  'converter.acertos': q => { const [T, k] = nums(q.enun); perto(q, 100 * k / T, 'acertos'); },
  'porcento.de': q => { const [p, Q] = nums(q.enun); perto(q, p * Q / 100, 'de'); },
  'porcento.resto': q => { const [Q, p] = nums(q.enun); perto(q, Q - p * Q / 100, 'resto'); },
  'porcento.volta': q => { const [k, p] = nums(q.enun); perto(q, k / p * 100, 'volta'); },
  'variacao.desconto': q => { const [Q, p] = nums(q.enun); perto(q, Q * (1 - p / 100), 'desconto'); },
  'variacao.aumento': q => { const [Q, p] = nums(q.enun); perto(q, Q * (1 + p / 100), 'aumento'); },
  'variacao.seguidos': q => { const [Q, p, d] = nums(q.enun); perto(q, Q * (1 + (q.enun.includes('subiu') ? p : -p) / 100) * (1 - d / 100), 'seguidos'); },
  'variacao.antes': q => { const [p, F] = nums(q.enun); perto(q, F / (1 - p / 100), 'antes'); },
  'razao.mistura': q => { const [a, b, T] = nums(q.enun); perto(q, T * a / (a + b), 'mistura'); },
  'razao.escala': q => { const [, E, cm] = nums(q.enun.replace(/(\d)\.(\d{3})/g, '$1$2')); perto(q, cm * E / 1e5, 'escala'); },
  'razao.divide': q => { const [a, b, T] = nums(q.enun); perto(q, T * b / (a + b), 'divide'); },
  'regra3.receita': q => { const [a, g, b] = nums(q.enun); perto(q, g / a * b, 'receita'); },
  'regra3.operarios': q => { const [a, d, b] = nums(q.enun); perto(q, a * d / b, 'operarios'); },
  'regra3.viagem': q => { const [v, t, w] = nums(q.enun); perto(q, v * t / w, 'viagem'); },
};
const certaNum = q => nums(q.ops.find(o => o.ok).t)[0];
const CERTA = {
  'enem.combustivel': q => { const [D, c, , , pr, p] = nums(q.enun.replace('um litro', '')).filter((_, i) => true); return D / c * nums(q.enun).at(-2) * (1 - nums(q.enun).at(-1) / 100); },
  'enem.planta': q => { const [, e, a, b] = nums(q.enun); return a * e / 100 * b * e / 100; },
  'enem.pesquisa': q => { const [N, p] = nums(q.enun), [f] = fracs(q.enun); return N * p / 100 * f.n / f.d; },
  'enem.mantimento': q => { const [n, d, k, m] = nums(q.enun); return n * (d - k) / (n + m); },
  'enem.pintura': q => { const [c, l, h, r] = nums(q.enun.replace('m²', '')); return Math.ceil(2 * (c + l) * h / r); },
  'regra3.maquina': q => { const [g, a, b] = nums(q.enun); return g / a * b; },
};
test('resposta confere com a conta refeita a partir do enunciado', () => {
  for (const [k, f] of Object.entries(CONFERE)) for (let s = 1; s <= N; s++) f(gerar(...k.split('.'), s * 17));
  for (const [k, f] of Object.entries(CERTA)) for (let s = 1; s <= N; s++) { const q = gerar(...k.split('.'), s * 13); assert.ok(Math.abs(f(q) - certaNum(q)) < .006, `${k}: ${q.enun} | ${f(q)} x ${certaNum(q)}`); }
  for (let s = 1; s <= N; s++) {
    let q = gerar('comparar', 'maior', s), v = q.ops.filter(o => fracs(o.t)[0]).map(o => [o.ok, fracs(o.t)[0]]).sort((a, b) => b[1].n / b[1].d - a[1].n / a[1].d); assert.ok(v[0][0], q.id);
    q = gerar('comparar', 'ordem', s); v = q.ops.map(o => [o.ok, fracs(o.t)[0]]).sort((a, b) => a[1].n / a[1].d - b[1].n / b[1].d); assert.ok(v[0][0], q.id);
    q = gerar('equiv', 'igual', s); const alvo = fracs(q.enun)[0]; for (const o of q.ops) { const x = fracs(o.t)[0] || fr(+o.t.replaceAll('$', '')); assert.equal(igual(x, alvo), !!o.ok, q.enun + o.t); }
    q = gerar('enem', 'embalagem', s); const l = [...q.enun.matchAll(/\*\*(\w):\*\* (\d+) g por R\$ ([\d,]+)/g)].map(m => [m[1], +m[3].replace(',', '.') / +m[2]]).sort((a, b) => a[1] - b[1]); assert.ok(q.ops.find(o => o.ok).t.endsWith(l[0][0]), q.enun);
    q = gerar('ideia', 'ponto', s); const [, d, kk] = q.fig.match(/dividido em (\d+) .*está (\d+) espaços/).map(Number); assert.ok(igual(fracs(q.ops.find(o => o.ok).t)[0], fr(kk, d))); for (const o of q.ops) if (!o.ok) { const x = fracs(o.t)[0]; if (x) assert.ok(!igual(x, fr(kk, d)), q.id); }
  }
});

test('questões de prova: uma certa, fórmulas legíveis e origem', () => {
  for (const q of PROVAS) {
    assert.equal(q.ops.filter(o => o.ok).length, 1, q.id); assert.equal(q.ops.length, 5, q.id);
    assert.match(q.link, /^https:/); assert.ok(q.reconhecer && q.dicas.length === 3);
    for (const t of [...textos(q), q.reconhecer]) assert.ok(!texto(t).includes('$'), `${q.id}: ${t}`);
  }
  // Contas refeitas por força bruta
  const certa = id => PROVAS.find(q => q.id === id).ops.find(o => o.ok).t;
  const mult = (a, b) => { const r = {}; for (const i in a) for (const j in b) r[+i + +j] = (r[+i + +j] || 0) + a[i] * b[j]; return r; };
  let p = { 0: 1 }; for (let i = 0; i < 6; i++) p = mult(p, { 1: 1, [-1]: 1 }); for (let i = 0; i < 5; i++) p = mult(p, { 1: 1, [-1]: -2 });
  assert.equal(String(p[0] || 0), certa('ita.3'));
  const area = a => Math.abs((a - 1) * 4 * a - 2 * (a * a - 5)) / 2; assert.equal(area(+certa('ita.1')), 200);
  const q1 = mult({ 2: 1, 1: -2, 0: 3 }, { 2: 1, 1: 1, 0: -1 }), p1 = mult({ 2: 1, 1: -2, 0: 3 }, { 3: 1, 2: 2, 0: -6 });
  assert.deepEqual([4, 3, 2, 1, 0].map(i => q1[i] || 0), [1, -1, 0, 5, -3]); assert.deepEqual([5, 4, 3, 2, 1, 0].map(i => p1[i] || 0), [1, 0, -1, 0, 12, -18]);
  for (const a of [.4, .6, 1, 5, 6, 7]) { const y = [2 * a - 1, a + 5]; assert.ok(Math.abs(y[0] * y[1] - (2 * a * a + 9 * a - 5)) < 1e-9); assert.equal(y[0] > 0 && y[1] > 0 && y[0] !== y[1], a > .5 && a !== 6); }
  assert.equal(3 ** (2 * 2 + 2), 729); assert.equal((50 + 65 - 100) / 120, .125);
});

test('leitura do que a pessoa digita', () => {
  const v = (t, n, d = 1) => assert.deepEqual(ler(t)?.v, fr(n, d), t);
  v('3/4', 3, 4); v(' 6 / 8 ', 3, 4); v('1 1/2', 3, 2); v('0,75', 3, 4); v('0.75', 3, 4); v(',5', 1, 2); v('1.200', 1200); v('R$ 1.200,50', 2401, 2); v('-3', -3); v('−1/2', -1, 2); v('0.125', 1, 8); v('35%', 35);
  for (const t of ['', 'abc', '1/0', '3//4', '1,2,3', '/', ',', '%', '--2', '2 1/0']) assert.equal(ler(t), null, t);
});

test('correção aceita formas equivalentes e pede para simplificar', () => {
  const q = { resp: fr(3, 4), erros: [{ v: fr(1, 4), msg: 'x' }] };
  for (const t of ['3/4', '6/8', '0,75', '75%']) assert.ok(corrigir(q, t).ok, t);
  assert.equal(corrigir(q, '1/4').msg, 'x'); assert.ok(corrigir(q, 'oi').nada);
  assert.ok(corrigir({ ...q, irredutivel: true }, '6/8').quase); assert.ok(corrigir({ ...q, irredutivel: true }, '0,75').quase);
  const p = { resp: fr(35), pct: true, erros: [] }; assert.ok(corrigir(p, '35%').ok); assert.ok(corrigir(p, '35').ok); assert.ok(!corrigir(p, '0,35').ok);
  assert.equal(texto('R$ 20 e $x$ por <b>'), 'R$ 20 e <math><mi>x</mi></math> por &lt;b&gt;'); assert.equal(mostra(fr(4, 2)), '$2$');
});
