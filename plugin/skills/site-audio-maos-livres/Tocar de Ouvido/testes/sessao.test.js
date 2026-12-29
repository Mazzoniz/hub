import test from 'node:test';
import assert from 'node:assert/strict';
import { roteiro, marcaEm } from '../site/js/sessao.js';
import * as P from '../site/js/progresso.js';
import { sorteio, LICOES } from '../site/js/licoes.js';
import { ler } from '../site/js/midi.js';
import { misturarNota, renderizar, cabecalhoWav, SR } from '../site/js/som.js';

const cfg = { minutos: 5, pensar: 5, repetir: true, explicar: true, falarSempre: false };

test('roteiro: nada se atropela e a pausa para pensar é respeitada', () => {
  for (const l of LICOES) {
    const x = roteiro(P.sequencia(sorteio(1), l.id), cfg, () => 2);
    assert.ok(x.duracao >= 300 && x.duracao < 345, `${l.id} ${x.duracao}`);
    const falas = x.eventos.filter(e => e.id);
    for (let i = 1; i < falas.length; i++) assert.ok(falas[i].t >= falas[i - 1].t + 2);
    for (const n of x.eventos.filter(e => e.m)) assert.ok(!falas.some(f => n.t < f.t + 2 && f.t < n.t + n.dur), 'nota sobre a voz');
    x.marcas.forEach((m, i) => { if (m.fase === 'pense') assert.ok(x.marcas[i + 1].t - m.t >= 5); });
    assert.equal(x.marcas.at(-1).fase, 'fim');
  }
});

test('marcaEm acha a fase', () => {
  const m = [{ t: 1 }, { t: 5 }, { t: 9 }];
  assert.deepEqual([0, 1, 4, 5, 20].map(t => marcaEm(m, t)), [-1, 0, 0, 1, 2]);
});

test('nota sai na altura certa', () => {
  const piano = new Map();
  for (let m = 39; m <= 84; m += 3) {
    const hz = 440 * 2 ** ((m - 69) / 12);
    piano.set(m, Int16Array.from({ length: SR * 4 }, (_, i) => 8000 * Math.sin(2 * Math.PI * hz * i / SR)));
  }
  for (let m = 40; m <= 86; m++) {
    const s = new Int16Array(SR * 1.5);
    misturarNota(s, { t: 0, m, dur: 1.2 }, piano);
    let cruz = 0;
    for (let i = 1; i < SR; i++) if (s[i - 1] < 0 && s[i] >= 0) cruz++;
    assert.ok(Math.abs(cruz - 440 * 2 ** ((m - 69) / 12)) < 2, `${m}: ${cruz}`);
  }
});

test('wav bem formado', () => {
  const v = new DataView(cabecalhoWav(1000));
  assert.equal(v.getUint32(40, true), 2000);
  assert.equal(v.getUint32(24, true), SR);
});

test('revisão: erro volta logo, acerto espaça, chute não conta', () => {
  P.trocar(P.conferir({ v: 1 }));
  const q = { chave: 'direcao/sobe-perto', licao: 'direcao' };
  P.registrar(q, true, false, 900, 1e12);
  assert.equal(P.estado.itens[q.chave].caixa, 1);
  P.registrar(q, true, true, 900, 1e12);
  assert.equal(P.estado.itens[q.chave].caixa, 0);
  assert.equal(P.acertosRecentes('direcao'), 1);
  for (let i = 0; i < 12; i++) P.registrar(q, true, false, 900, 1e12);
  assert.ok(P.dominada('direcao'));
});

test('sequência: respostas equilibradas e lição atual primeiro', () => {
  P.trocar(P.conferir({ v: 1 }));
  const prox = P.sequencia(sorteio(5), 'igual');
  let iguais = 0;
  for (let i = 0; i < 1000; i++) iguais += prox().resposta === 'igual';
  assert.ok(iguais > 400 && iguais < 600, String(iguais));
  assert.equal(P.sequencia(sorteio(5))().licao, 'igual');
});

test('cópia de segurança estragada é recusada ou limpa', () => {
  assert.equal(P.conferir(null), null);
  assert.equal(P.conferir({ v: 9 }), null);
  const e = P.conferir({ v: 1, cfg: { tons: ['x', 40], pensar: 'a' }, dias: { '<b>': {} }, itens: { 'igual/igual': { n: '<img>' } } });
  assert.deepEqual(e.cfg.tons, P.PADRAO.tons);
  assert.equal(Object.keys(e.dias).length, 0);
  assert.equal(e.itens['igual/igual'].n, 0);
});

test('campos à escolha: sem encostar, o treino passa por todos os campos marcados', () => {
  P.estado.cfg.campos = ['maior:0', 'maior:2', 'menor:4', 'menor:9'];
  const x = roteiro(P.sequencia(sorteio(1), 'meus-campos'), { ...cfg, minutos: 1 }, () => 2);
  assert.equal(x.perguntas.length, 28);
  assert.equal(new Set(x.perguntas.map(q => q.item)).size, 28);
  assert.equal(x.eventos.filter(e => e.id?.startsWith('tom.') && e.id !== 'tom.pergunta').length, 4);
});

test('teclado MIDI: entende tecla apertada, solta e ignora o resto', () => {
  assert.deepEqual(ler([0x90, 60, 127]), { tipo: 'desce', m: 60, forca: 1 });
  assert.equal(ler([0x93, 64, 0]).tipo, 'sobe');
  assert.equal(ler([0x80, 60, 64]).tipo, 'sobe');
  assert.equal(ler([0xfe]), null);
  assert.equal(ler([0xb0, 64, 127]), null);
});
