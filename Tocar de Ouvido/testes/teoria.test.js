import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../site/js/teoria.js';
import { LICOES, criarPergunta, sorteio, duracao } from '../site/js/licoes.js';
import { soando } from '../site/js/teclado.js';
import { HINOS, PARTES, hinoInteiro } from '../site/js/hinos.js';
import { FALAS } from '../site/js/falas.js';

const cifras = ns => ns.map(T.cifra).join(' ');
const NAT = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const coerente = n => ((NAT[T.LETRAS[n.l]] + n.a - n.m) % 12 + 12) % 12 === 0;

test('acordes e inversões conhecidos', () => {
  const D = T.nota('D');
  assert.equal(cifras(T.acorde(D, 'maior', 0)), 'D F# A');
  assert.equal(cifras(T.acorde(D, 'maior', 1)), 'F# A D');
  assert.equal(cifras(T.acorde(D, 'maior', 2)), 'A D F#');
  assert.equal(cifras(T.acorde(T.nota('C'), 'menor')), 'C Eb G');
  assert.equal(cifras(T.acorde(T.nota('F#'), 'maior')), 'F# A# C#');
  assert.equal(cifras(T.acorde(T.nota('Ab'), 'maior')), 'Ab C Eb');
});

test('tríades nos 12 tons: fórmula, ordem e grafia', () => {
  for (const [tipo, terca] of [['maior', 4], ['menor', 3]]) for (let pc = 0; pc < 12; pc++) for (let inv = 0; inv < 3; inv++) {
    const r = T.tonica(pc, tipo, 52);
    assert.equal(r.m % 12, pc);
    const ns = T.acorde(r, tipo, inv);
    const alvo = [r.m, r.m + terca, r.m + 7, r.m + 12, r.m + 12 + terca].slice(inv, inv + 3);
    assert.deepEqual(ns.map(n => n.m), alvo);
    for (const n of ns) { assert.ok(coerente(n)); assert.ok(Math.abs(n.a) <= 1, cifras(ns)); }
  }
});

test('escalas nos 12 tons usam as sete letras, uma vez cada', () => {
  for (const modo of ['maior', 'menor']) for (let pc = 0; pc < 12; pc++) {
    const e = T.escala(T.tonica(pc, modo), modo);
    assert.equal(new Set(e.map(n => n.l)).size, 7);
    e.forEach(n => { assert.ok(coerente(n)); assert.ok(Math.abs(n.a) <= 1); });
  }
  assert.equal(cifras(T.escala(T.nota('F#'), 'maior')), 'F# G# A# B C# D# E#');
  assert.equal(cifras(T.escala(T.nota('A'), 'menor')), 'A B C D E F G');
});

test('intervalos em todas as alturas', () => {
  for (const id of Object.keys(T.INTERVALOS)) for (let m = 55; m < 67; m++) {
    const [a, b] = T.intervalo(m, id);
    assert.equal(b.m - a.m, T.INTERVALOS[id].semis);
    assert.equal((b.l - a.l + 7) % 7, T.INTERVALOS[id].passos % 7);
    for (const n of [a, b]) { assert.ok(coerente(n)); assert.ok(Math.abs(n.a) <= 1, `${id} ${m}`); }
  }
});

test('afinação', () => {
  assert.equal(T.frequencia(69), 440);
  assert.ok(Math.abs(T.frequencia(60) - 261.6256) < 0.001);
});

test('cadência: acordes certos nos dois modos', () => {
  const pcs = a => [...new Set(a.map(m => m % 12))].sort((x, y) => x - y);
  assert.deepEqual(T.cadencia(T.nota('C'), 'maior').map(pcs), [[0, 4, 7], [0, 5, 9], [2, 7, 11], [0, 4, 7]]);
  assert.deepEqual(T.cadencia(T.nota('C'), 'menor').map(pcs), [[0, 3, 7], [0, 5, 8], [2, 7, 11], [0, 3, 7]]);
});

test('toda pergunta de toda lição é válida nos 12 tons', () => {
  const r = sorteio(7);
  const usadas = new Set();
  for (const l of LICOES) for (const item of l.itens) for (let pc = 0; pc < 12; pc++) for (let k = 0; k < 6; k++) {
    const q = criarPergunta(l.id, r, { tons: [pc], item });
    assert.ok(l.opcoes('nomes').some(o => o.id === q.resposta), `${l.id} ${item}`);
    for (const f of [l.fala, ...q.falas, q.porque].filter(Boolean)) { assert.ok(FALAS[f], `sem fala: ${f}`); usadas.add(f); }
    for (const e of [...q.som, ...q.curto, ...q.depois]) assert.ok(Number.isInteger(e.m) && e.m >= 40 && e.m <= 86 && e.t >= 0 && e.dur > 0, `${l.id} ${e.m}`);
    q.notas.forEach(n => { assert.ok(coerente(n)); assert.ok(Math.abs(n.a) <= 1); });
    assert.ok(q.titulo('nomes') && q.detalhe('cifras'));
    for (const m of [...q.notas.map(n => n.m), q.marca?.[0] ?? 60]) assert.ok(m >= 48 && m <= 84, `${l.id}: ${m} fora do teclado da tela`);
    const tocadas = new Set([...q.som, ...q.depois].map(e => e.m));
    q.notas.forEach(n => assert.ok(tocadas.has(n.m), `${l.id}: mostra nota que não tocou`));
  }
  const fora = Object.keys(FALAS).filter(f => !usadas.has(f) && !f.startsWith('s.'));
  console.log('falas:', Object.keys(FALAS).length, 'sem uso:', fora.join(' '));
});

test('o som corresponde à resposta', () => {
  const r = sorteio(3);
  for (let i = 0; i < 3000; i++) {
    const l = r.de(LICOES);
    const q = criarPergunta(l.id, r, { tons: [0, 3, 6, 8, 11] });
    const [a, b] = q.som.slice(-2).map(e => e.m);
    if (l.id === 'igual') assert.equal(a === b, q.resposta === 'igual');
    if (l.id === 'direcao') assert.equal(b > a, q.resposta === 'sobe');
    if (l.id === 'tamanho') assert.equal(Math.abs(a - b) <= 2, q.resposta === 'perto');
    if (l.id === 'casa') assert.equal((b - q.contexto[0].m) % 12 === 0, q.resposta === 'casa');
    if (l.id.startsWith('interv')) assert.equal(Math.abs(a - b), T.INTERVALOS[q.resposta].semis);
  }
});

test('mesma semente, mesma sessão', () => {
  const faz = () => { const r = sorteio(42); return JSON.stringify(Array.from({ length: 20 }, () => criarPergunta('interv-3', r, { tons: [0, 5, 7] }))); };
  assert.equal(faz(), faz());
});

test('teclas acendem junto com o som', () => {
  const e = [{ t: 0, m: 60, dur: 1 }, { t: 0.6, m: 62, dur: 1 }, { t: 2, m: 60, dur: 1 }, { t: 2, m: 64, dur: 1 }];
  assert.deepEqual([0.1, 0.55, 0.7, 1.95, 2.1, 3.1].map(t => soando(e, t)), [[60], [], [62], [], [60, 64], []]);
});

test('achar a casa: a demonstração sempre termina na casa', () => {
  const r = sorteio(9);
  for (let i = 0; i < 300; i++) {
    const q = criarPergunta('casa', r, { tons: [0, 4, 9] });
    assert.equal((q.depois.at(-1).m - q.contexto[0].m) % 12, 0);
    assert.deepEqual(q.depois.slice(0, 4).map(e => e.m), q.curto.map(e => e.m));
  }
});

test('campo harmônico: qualidades certas nos 12 tons', () => {
  assert.deepEqual(T.campo(T.nota('G')).map(c => cifras(c.notas)), ['G B D', 'A C E', 'B D F#', 'C E G', 'D F# A', 'E G B', 'F# A C']);
  const forma = { maior: [4, 3], menor: [3, 4], diminuto: [3, 3] };
  for (let pc = 0; pc < 12; pc++) for (const c of T.campo(T.tonica(pc, 'maior', 57))) {
    const [a, b, d] = c.notas.map(n => n.m);
    assert.deepEqual([b - a, d - b], forma[c.tipo]);
  }
});

test('hinos: melodia e acordes têm o mesmo tamanho e combinam', () => {
  const pcs = { I: [0, 4, 7], ii: [2, 5, 9], IV: [5, 9, 0], V: [7, 11, 2], vi: [9, 0, 4] };
  for (const p of PARTES) {
    const soma = p.acordes.reduce((s, a) => s + a.d, 0);
    const ult = p.melodia.at(-1);
    assert.ok(ult.t + ult.d <= soma + 1e-6 && ult.t + ult.d >= soma - 1.001, p.hino.id);
    for (const a of p.acordes) {
      const n = p.melodia.find(x => x.t <= a.t + 1e-6 && x.t + x.d > a.t + 1e-6);
      if (n) assert.ok(pcs[a.v].includes(((n.v % 12) + 12) % 12), `${p.hino.id} ${a.v} em ${a.t}`);
    }
  }
  for (const h of HINOS) for (let pc = 0; pc < 12; pc++) {
    const x = hinoInteiro(h.id, pc);
    assert.equal(Math.abs(x.som.filter(e => e.vel === 1).at(-1).m - x.tom.m) % 12, 0, `${h.id} termina na casa`);
    for (const e of x.som) assert.ok(e.m >= 40 && e.m <= 84, `${h.id} ${e.m}`);
  }
});

test('desafio: a nota pedida foi mesmo tocada e cabe no teclado', () => {
  const r = sorteio(4);
  for (const l of LICOES) for (let i = 0; i < 200; i++) {
    const q = criarPergunta(l.id, r, { tons: [0, 3, 6, 11] });
    if (l.id.startsWith('nomes')) { assert.equal(q.desafio, undefined); continue; }
    const [texto, m] = q.desafio;
    assert.ok(q.som.some(e => e.m === m), `${l.id}: ${texto}`);
    assert.ok(m >= 48 && m <= 84);
    if (texto.includes('começou')) assert.equal(q.curto[0].m, m);
    if (texto.includes('terminou')) assert.equal(q.curto.at(-1).m, m);
  }
});

test('na tela, nenhuma lição de acorde toca sozinha uma versão longa', () => {
  const r = sorteio(9);
  for (const l of LICOES.filter(x => /^(campo|inv|maior)/.test(x.id))) for (let i = 0; i < 60; i++) {
    const q = criarPergunta(l.id, r, { tons: [0, 5, 7] });
    assert.ok(duracao(q.tela) <= 4.5, `${l.id} pergunta`);
    assert.ok(duracao(q.breve) <= 2.6, `${l.id} resposta`);
    assert.equal(new Set(q.breve.map(e => e.t)).size, 1);
  }
});
