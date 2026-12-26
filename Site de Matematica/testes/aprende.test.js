import test from 'node:test';
import assert from 'node:assert/strict';
import * as A from '../site/js/aprende.js';
import { HABS, habPorId } from '../site/js/conteudo.js';
import { MODELOS, gerar } from '../site/js/questoes.js';

const T0 = new Date(2026, 11, 25, 15).getTime(), D = 'digitar', E = 'escolher';
const aprende = (e, id, t) => [D, E, D, E].forEach(f => A.registrar(e, id, { ok: true, f }, t));

test('o que vem antes existe e vem antes', () => {
  HABS.forEach((h, i) => h.antes.forEach(a => { assert.ok(habPorId[a]); assert.ok(HABS.indexOf(habPorId[a]) < i, h.id); }));
});
test('aprendida pede 4 de 5, sem ajuda e em dois formatos', () => {
  const t = l => A.dominou(l.map(([ok, f]) => ({ ok, f })));
  assert.ok(t([[1, D], [1, E], [1, D], [1, E]])); assert.ok(t([[1, D], [0, E], [1, D], [1, E], [1, D]]));
  assert.ok(!t([[1, D], [1, D], [1, D], [1, D], [1, D]])); assert.ok(!t([[1, D], [0, E], [1, D], [0, E], [1, D]])); assert.ok(!t([[1, D], [1, E], [1, D]]));
});
test('revisões se afastam, e fica firme só depois de 7 dias', () => {
  const e = A.novo(); aprende(e, 'ideia', T0); const h = e.hab.ideia;
  assert.equal(h.st, 'aprendida'); assert.deepEqual(A.paraRevisar(e, T0), []); assert.equal(h.prox, A.dia(T0, 2));
  A.registrar(e, 'ideia', { ok: true, f: D, revisao: true }, h.prox + 1); assert.equal(h.st, 'aprendida');
  assert.equal(h.prox, A.dia(T0, 9)); A.registrar(e, 'ideia', { ok: true, f: E, revisao: true }, h.prox + 1); assert.equal(h.st, 'firme'); assert.equal(h.prox, A.dia(T0, 30));
  A.registrar(e, 'ideia', { ok: false, f: E, revisao: true }, h.prox + 1); assert.equal(h.st, 'firme'); assert.equal(h.prox, A.dia(T0, 31));
  A.registrar(e, 'ideia', { ok: false, f: E, revisao: true }, h.prox + 1); assert.equal(h.st, 'praticando'); assert.ok(!A.sabe(e, 'ideia')); assert.deepEqual(A.paraRevisar(e, T0 + 1e12), []);
});
test('próximo passo: diagnóstico, revisão, habilidade nova e treino', () => {
  const e = A.novo(); assert.equal(A.proximo(e, T0).tipo, 'diagnostico');
  A.aplicarDiagnostico(e, ['operacoes', 'multiplos', 'ideia', 'comparar'], T0); assert.deepEqual(A.proximo(e, T0), { tipo: 'habilidade', id: 'equiv' }); assert.deepEqual(A.faltaAntes(e, 'somar'), ['equiv']);
  assert.deepEqual(A.proximo(e, A.dia(T0, 2)), { tipo: 'revisao', habs: ['operacoes', 'multiplos', 'ideia', 'comparar'] });
  e.nivel = 1; assert.equal(A.proximo(e, T0).id, 'negativos'); for (const h of HABS) aprende(e, h.id, T0); assert.equal(A.proximo(e, T0).tipo, 'enem');
});
test('a escolha de questões alterna formatos e passa por todos os modelos', () => {
  for (const h of HABS) {
    const f = Object.fromEntries(Object.keys(MODELOS[h.id]).map(m => [m, gerar(h.id, m, 1).tipo])), u = [];
    for (let i = 0; i < 12; i++) { const m = A.escolherModelo(h.id, u, f); assert.ok(m && m !== u.at(-1)); u.push(m); }
    assert.equal(new Set(u).size, Object.keys(f).length, h.id + u); assert.equal(new Set(u.slice(0, 4).map(m => f[m])).size, 2, h.id);
  }
});
test('cópia de segurança vai e volta, e entrada ruim é recusada', () => {
  const e = A.novo(); aprende(e, 'ideia', T0); e.erros.push({ hab: 'somar', modelo: 'soma', semente: 5, d: T0 }); e.missoes.push(T0); e.provas['ita.3'] = 1; e.pontos = 40;
  assert.deepEqual(A.validar(A.importar(A.exportar(e))), A.importar(A.exportar(e))); const v = A.importar(A.exportar(e));
  assert.equal(v.hab.ideia.st, 'aprendida'); assert.equal(v.erros.length, 1); assert.equal(v.pontos, 40);
  for (const x of ['', 'abc', 'DEGRAU1.@@', 'DEGRAU1.' + btoa('{"v":2}'), 'DEGRAU1.' + btoa('null')]) assert.equal(A.importar(x), null);
  const ruim = A.validar({ v: 1, hab: { ideia: { st: '<b>' }, xx: { st: 'nova' } }, erros: [{ hab: 'constructor', modelo: 'name', semente: 1 }], meta: 99, pontos: 'x', provas: { '<i>': 1 } });
  assert.deepEqual(ruim.hab, {}); assert.deepEqual(ruim.erros, []); assert.equal(ruim.meta, 7); assert.equal(ruim.pontos, 0); assert.deepEqual(ruim.provas, {});
});
test('a semana começa na segunda', () => {
  const e = A.novo(); e.missoes = [new Date(2026, 11, 20, 23).getTime(), new Date(2026, 11, 21, 1).getTime(), T0]; assert.equal(A.feitasNaSemana(e, T0), 2);
});
