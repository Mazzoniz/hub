import test from 'node:test';
import assert from 'node:assert/strict';
import { lerAcorde, lerGrau, lerNota, lerIntervalo } from '../site/js/escrita.js';
import { INSTRUMENTOS, GAITA, arranjar } from '../site/js/instrumentos.js';
import { DICAS, CAMINHO } from '../site/js/dicas.js';
import { LICOES, TODAS_AS_LICOES, CAMPOS, criarPergunta, licaoPorId, sorteio } from '../site/js/licoes.js';

test('acordes e notas escritos de vários jeitos', () => {
  const casos = { 'Dó': [0, 'maior'], do: [0, 'maior'], C: [0, 'maior'], CM: [0, 'maior'], Cm: [0, 'menor'], 'ré menor': [2, 'menor'], Rem: [2, 'menor'], Dm: [2, 'menor'], mi: [4, 'maior'], Mim: [4, 'menor'],
    'fá sustenido': [6, 'maior'], 'F#': [6, 'maior'], 'Sol♭': [6, 'maior'], 'si bemol menor': [10, 'menor'], Bbm: [10, 'menor'], b: [11, 'maior'], 'Si dim': [11, 'diminuto'], 'B°': [11, 'diminuto'], 'tom de Sol maior': [7, 'maior'], 'la m': [9, 'menor'] };
  for (const [t, [pc, tipo]] of Object.entries(casos)) { const a = lerAcorde(t); assert.ok(a, t); assert.deepEqual([a.pc, a.tipo], [pc, tipo], t); }
  for (const t of ['', 'xyz', '4', 'casa', 'h']) assert.equal(lerAcorde(t), null, t);
  assert.equal(lerNota('Mi♭'), 3);
  for (const [t, g] of [['4', 4], ['IV', 4], ['iv', 4], ['4º grau', 4], ['quinto', 5], ['vii°', 7], ['nota 2', 2]]) assert.equal(lerGrau(t), g, t);
  for (const [t, i] of [['3m', '3m'], ['3M', '3M'], ['terça menor', '3m'], ['quinta', '5J'], ['Oitava', '8J'], ['trítono', 'TT'], ['7 maior', '7M']]) assert.equal(lerIntervalo(t), i, t);
  assert.equal(lerIntervalo('terça'), null);
  assert.equal(lerGrau('quatro'), 4);
  const q = criarPergunta('maior-menor', sorteio(1), { tons: [0] });
  assert.deepEqual(['M', 'm', 'maior', 'Menor', 'não é menor'].map(q.escrita), ['maior', 'menor', 'maior', 'menor', undefined]);
  const c = criarPergunta('campo-7', sorteio(1), { tons: [0] });
  assert.deepEqual(['Ré', 'Dm', 'D°', 'Si', 'quatro'].map(c.escrita), ['c2', 'c2', 'outra', 'c7', 'c4']);
});

test('modo difícil: escrever o nome da opção certa é aceito em toda lição', () => {
  const r = sorteio(4);
  for (const l of TODAS_AS_LICOES) {
    assert.ok(l.como, l.id);
    for (let i = 0; i < 150; i++) {
      const q = criarPergunta(l.id, r, { tons: [0, 1, 4, 6, 10] });
      const rotulo = l.opcoes('nomes', q).find(o => o.id === q.resposta).rotulo;
      for (const t of rotulo.split(/ · | \/ /)) if (!/perto de casa|repouso|pede|firme|suave|quase|sai de casa|puxa para casa|^casa$/.test(t) || l.id === 'casa') assert.equal(q.escrita(t), q.resposta, `${l.id}: ${t}`);
      assert.equal(q.escrita('zzz'), undefined, l.id);
    }
  }
});

test('ouvir uma opção: a certa soa como a pergunta, e cada opção tem som próprio', () => {
  const r = sorteio(9);
  for (const l of LICOES) for (let i = 0; i < 60; i++) {
    const q = criarPergunta(l.id, r, { tons: [0, 7, 3] });
    if (!q.amostras) { assert.ok(['igual', 'direcao', 'tamanho', 'casa'].includes(l.id), l.id); continue; }
    const ids = l.opcoes('nomes', q).map(o => o.id);
    const sons = ids.map(id => q.amostras[id]().map(e => e.m).join());
    assert.equal(new Set(sons).size, ids.length, `${l.id} ${sons}`);
    const certa = q.amostras[q.resposta]().map(e => e.m % 12);
    assert.ok(q.notas.every(n => certa.includes(n.m % 12)), l.id);
  }
});

test('instrumentos: som na região certa e sem mexer em falas e coro', () => {
  const som = [{ t: 0, m: 48, dur: 1, vel: 1 }, { t: 0, m: 60, dur: 1, vel: 1 }, { t: 0, m: 64, dur: 1, vel: 1 }, { t: 2, m: 67, dur: 1 }, { t: 3, id: 's.fim' }, { t: 4, m: 60, dur: 1, coro: true }];
  assert.equal(arranjar(som, 'piano'), som);
  for (const [id, i] of Object.entries(INSTRUMENTOS)) {
    const x = arranjar(som, id);
    assert.equal(x.length, som.length);
    assert.equal(x[4].id, 's.fim'); assert.equal(x[5].m, 60);
    if (i.notas) for (const e of x.filter(e => e.inst)) assert.ok(e.m >= i.notas[0] - 4 && e.m <= i.notas.at(-1) + 4, `${id} ${e.m}`);
    x.slice(0, 4).forEach((e, k) => assert.equal(Math.abs(e.m - som[k].m) % 12, 0, id));
    assert.ok(i.dicas.length === 2 && i.onde, id);
  }
  assert.deepEqual(arranjar(som, 'baixo').slice(0, 3).map(e => e.inst), ['baixo', undefined, undefined]);
  assert.ok(GAITA.sopra.every(m => [0, 4, 7].includes(m % 12)) && GAITA.sopra.length === 10 && GAITA.puxa.length === 10);
});

test('modo difícil: campos misturados, sem repetir o mesmo em seguida, e passa por tudo', () => {
  const campos = ['maior:0', 'maior:7', 'menor:9'];
  const p = licaoPorId('meus-campos').sequencia(sorteio(3), { campos, sons: 'os-dois', dificil: true });
  const itens = Array.from({ length: p.passada }, () => p().item);
  assert.equal(new Set(itens).size, 42);
  const doCampo = itens.map(i => i.split(':').slice(0, 2).join(':'));
  for (let i = 1; i < 42; i++) assert.notEqual(doCampo[i], doCampo[i - 1]);
});

test('dicas apontam para lições que existem', () => {
  assert.equal(DICAS.length, 10);
  for (const [, ls] of CAMINHO) for (const l of ls) assert.ok(licaoPorId(l), l);
  assert.equal(CAMPOS.length, 14);
});

test('hinos: três jeitos de ouvir, sem entregar o tom nas opções', () => {
  for (const id of ['hino-tom', 'hino-qual', 'hino-depois']) for (const ouvir of ['vozes', 'melodia', 'instrumento']) {
    const q = criarPergunta(id, sorteio(7), { tons: [2], ouvir });
    assert.deepEqual(Object.keys(q.jeitos), id === 'hino-qual' ? ['vozes', 'instrumento'] : ['vozes', 'melodia', 'instrumento']);
    assert.equal(q.som, q.jeitos[ouvir] ?? q.jeitos.vozes);
    assert.ok(q.jeitos.vozes.some(e => e.coro) && !q.jeitos.instrumento.some(e => e.coro));
    if (q.jeitos.melodia) assert.ok(q.jeitos.melodia.length < q.jeitos.vozes.length);
    if (id !== 'hino-tom') for (const o of licaoPorId(id).opcoes('nomes', q)) assert.ok(!/Dó|Ré|Mi|Fá|Sol|Lá|Si\b/.test(o.rotulo), o.rotulo);
  }
});
