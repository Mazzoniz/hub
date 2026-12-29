import test from 'node:test';
import assert from 'node:assert/strict';
import { daPergunta, doDesafio, soma, faixa, classificar, MAX_PERGUNTA, MAX_DESAFIO } from '../site/js/pontos.js';
import { conferir } from '../site/js/progresso.js';

test('pontos: cada ajuda usada tira a sua parte', () => {
  assert.equal(soma(daPergunta({ certo: true })), MAX_PERGUNTA);
  assert.equal(soma(daPergunta({ certo: true, repetiu: true })), 15);
  assert.equal(soma(daPergunta({ certo: true, tocou: true })), 17);
  assert.equal(soma(daPergunta({ certo: true, repetiu: true, tocou: true, ajuda: true })), 10);
  assert.equal(soma(daPergunta({ certo: false })), 0);
});

test('desafio: quanto mais teclas erradas, menos pontos', () => {
  assert.deepEqual([0, 1, 2, 3, 9].map(n => doDesafio(n)[0]), [MAX_DESAFIO, 6, 4, 2, 2]);
  assert.equal(doDesafio(0, true)[0], 5);
});

test('ranking: guarda as cinco melhores, em ordem', () => {
  let l = [];
  for (const p of [100, 250, 30, 180, 90, 200, 10]) l = classificar(l, { p, max: 300, d: p });
  assert.deepEqual(l.map(x => x.p), [250, 200, 180, 100, 90]);
  assert.equal(faixa(270, 300), 'Ouvido de ouro');
});

test('ranking salvo: aceita o antigo sem pontos e descarta o que não é válido', () => {
  assert.deepEqual(conferir({ v: 1 }).rodadas, {});
  const e = conferir({ v: 1, rodadas: { igual: [{ p: 50, max: 100, d: 1 }, { p: '<b>', max: 1, d: 1 }, { p: 9, max: 5, d: 1 }], nada: [{ p: 1, max: 2, d: 3 }] } });
  assert.deepEqual(e.rodadas, { igual: [{ p: 50, max: 100, d: 1 }] });
});
