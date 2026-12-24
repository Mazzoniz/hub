// Hinos em domínio público (autores mortos há mais de 70 anos). Só a música, sem letra.
// Melodias conferidas nas partituras do Open Hymnal Project. Acordes simplificados para o treino.
// melodia: distância da tônica em semitons : tempos ("p" é pausa). acordes: grau : tempos.
import { campo, transpor, tonica } from './teoria.js';

// `partes` traz os acordes simplificados. Sem elas, o hino entra só nas vozes e na lição de achar o tom.
export const HINOS = [
  { id: 'noite-feliz', nome: 'Noite Feliz', autor: 'Franz Gruber, 1818', bpm: 58, piso: 67, partes: [
    { melodia: '-5:0.75 -3:0.25 -5:0.5 -8:1.5 -5:0.75 -3:0.25 -5:0.5 -8:1.5 2:1 2:0.5 -1:1.5 0:1 0:0.5 -5:1.5',
      acordes: 'I:6 V:3 I:3' },
    { melodia: '-3:1 -3:0.5 0:0.75 -1:0.25 -3:0.5 -5:0.75 -3:0.25 -5:0.5 -8:1.5 -3:1 -3:0.5 0:0.75 -1:0.25 -3:0.5 -5:0.75 -3:0.25 -5:0.5 -8:1.5',
      acordes: 'IV:3 I:3 IV:3 I:3' },
    { melodia: '2:1 2:0.5 5:0.75 2:0.25 -1:0.5 0:1.5 4:1.5 0:0.5 -5:0.5 -8:0.5 -5:0.75 -7:0.25 -10:0.5 -12:3',
      acordes: 'V:3 I:3 I:1.5 V:1.5 I:3' },
  ] },
  { id: 'santo', nome: 'Santo, Santo, Santo', autor: 'John Dykes, 1861', bpm: 104, piso: 60, partes: [
    { melodia: '0:1 0:1 4:1 4:1 7:2 7:2 9:2 9:1 9:1 7:2 4:2',
      acordes: 'I:2 vi:2 V:2 I:2 IV:4 I:4' },
    { melodia: '7:1.5 7:0.5 7:1 7:1 12:2 11:1 7:1 2:1 7:1 9:1.5 7:0.5 7:4',
      acordes: 'V:4 vi:2 V:4 ii:1.5 V:4.5' },
    { melodia: '0:1 0:1 4:1 4:1 7:2 7:2 9:1.5 9:0.5 9:1 9:1 7:2 7:2 12:2 7:1 7:1 9:2 4:2 5:1 2:1 2:1.5 0:0.5 0:4',
      acordes: 'I:2 vi:2 V:2 I:2 IV:4 I:4 vi:2 I:2 IV:2 I:2 ii:2 V:2 I:4' },
  ] },
  { id: 'preciosa-graca', nome: 'Preciosa Graça', autor: 'melodia tradicional, 1831', bpm: 92, piso: 62, partes: [
    { melodia: '-5:1 0:2 4:0.5 0:0.5 4:2 2:1 0:2 -3:1 -5:2 -5:1 0:2 4:0.5 0:0.5 4:2 2:1 7:5',
      acordes: 'I:7 IV:3 I:6 I:2 V:1 V:5' },
    { melodia: '4:1 7:1.5 4:0.5 7:0.5 4:0.5 0:2 -5:1 -3:1.5 0:0.5 0:0.5 -3:0.5 -5:2 -5:1 0:2 4:0.5 0:0.5 4:2 2:1 0:5',
      acordes: 'I:7 IV:3 I:6 I:2 V:1 I:5' },
  ] },
  { id: 'alegria', nome: 'Hino à Alegria', autor: 'Ludwig van Beethoven, 1824', bpm: 112, piso: 62, partes: [
    { melodia: '4:1 4:1 5:1 7:1 7:1 5:1 4:1 2:1 0:1 0:1 2:1 4:1 4:1.5 2:0.5 2:2',
      acordes: 'I:4 V:4 I:4 I:1.5 V:2.5' },
    { melodia: '4:1 4:1 5:1 7:1 7:1 5:1 4:1 2:1 0:1 0:1 2:1 4:1 2:1.5 0:0.5 0:2',
      acordes: 'I:4 V:4 I:4 V:1.5 I:2.5' },
    { melodia: '2:1 2:1 4:1 0:1 2:1 4:0.5 5:0.5 4:1 0:1 2:1 4:0.5 5:0.5 4:1 2:1 0:1 2:1 -5:2',
      acordes: 'V:2 I:2 V:2 I:2 V:2 I:2 I:1 V:3' },
    { melodia: '4:1 4:1 5:1 7:1 7:1 5:1 4:1 2:1 0:1 0:1 2:1 4:1 2:1.5 0:0.5 0:2',
      acordes: 'I:4 V:4 I:4 V:1.5 I:2.5' },
  ] },
  { id: 'doxologia', nome: 'Doxologia', autor: 'Louis Bourgeois, 1551', bpm: 88, piso: 62, partes: [
    { melodia: '0:2 0:1 -1:1 -3:1 -5:1 0:2 2:2 4:3',
      acordes: 'I:3 V:1 vi:1 I:1 I:2 V:2 I:3' },
    { melodia: '4:2 4:1 4:1 2:1 0:1 5:2 4:2 2:3',
      acordes: 'I:4 V:1 vi:1 IV:2 I:2 V:3' },
    { melodia: '0:2 2:1 4:1 2:1 0:1 -3:2 -1:2 0:3',
      acordes: 'I:2 V:1 I:1 V:1 I:1 IV:2 V:2 I:3' },
    { melodia: '7:2 4:1 0:1 2:1 5:1 4:2 2:2 0:3',
      acordes: 'I:3 vi:1 V:1 ii:1 I:2 V:2 I:3' },
  ] },
  { id: 'bondoso-amigo', nome: 'Quão Bondoso Amigo', autor: 'Charles Converse, 1868', bpm: 84, piso: 62, partes: [
    { melodia: '7:1.5 7:0.5 9:0.5 7:0.5 4:0.5 0:0.5 0:2 -3:2 -5:1.5 0:0.5 4:0.5 0:0.5 7:0.5 4:0.5 2:3 p:1',
      acordes: 'I:4 IV:4 I:4 V:4' },
    { melodia: '7:1.5 7:0.5 9:0.5 7:0.5 4:0.5 0:0.5 0:2 -3:2 -5:1.5 0:0.5 4:0.5 2:0.5 0:0.5 -1:0.5 0:3 p:1',
      acordes: 'I:4 IV:4 I:2.5 V:1.5 I:4' },
    { melodia: '2:1.5 1:0.5 2:0.5 4:0.5 5:0.5 2:0.5 4:2 7:2 9:1.5 9:0.5 7:0.5 4:0.5 5:0.5 4:0.5 2:3 p:1',
      acordes: 'V:4 I:4 IV:2 I:2 V:4' },
    { melodia: '7:1.5 7:0.5 9:0.5 7:0.5 4:0.5 0:0.5 0:2 -3:2 -5:1.5 0:0.5 4:0.5 2:0.5 0:0.5 -1:0.5 0:3 p:1',
      acordes: 'I:4 IV:4 I:2.5 V:1.5 I:4' },
  ] },
  { id: 'sou-feliz', nome: 'Sou Feliz com Jesus', autor: 'Philip Bliss, 1876', bpm: 92, partes: [] },
  { id: 'seguranca', nome: 'Que Segurança, Sou de Jesus', autor: 'Phoebe Knapp, 1873', bpm: 96, partes: [] },
  { id: 'mais-perto', nome: 'Mais Perto Quero Estar', autor: 'Lowell Mason, 1856', bpm: 140, partes: [] },
  { id: 'deus-velara', nome: 'Deus Velará por Ti', autor: 'Walter Stillman Martin, 1905', bpm: 84, partes: [] },
  { id: 'rocha-eterna', nome: 'Rocha Eterna', autor: 'Thomas Hastings, 1830', bpm: 140, partes: [] },
  { id: 'castelo-forte', nome: 'Castelo Forte', autor: 'Martinho Lutero, 1529', bpm: 100, partes: [] },
  { id: 'demos-gloria', nome: 'A Deus Demos Glória', autor: 'William Doane, 1875', bpm: 120, partes: [] },
  { id: 'chamada', nome: 'Quando Deus Fizer Chamada', autor: 'James Black, 1893', bpm: 100, partes: [] },
  { id: 'cristo-me-ama', nome: 'Cristo Tem Amor por Mim', autor: 'William Bradbury, 1862', bpm: 110, partes: [] },
  { id: 'comigo-habita', nome: 'Comigo Habita', autor: 'William Monk, 1861', bpm: 88, partes: [] },
];

const lerParte = p => {
  const ler = s => { let t = 0; return s.split(' ').map(x => { const [v, d] = x.split(':'); const e = { v, t, d: +d }; t += +d; return e; }); };
  return { melodia: ler(p.melodia).filter(e => e.v !== 'p').map(e => ({ ...e, v: +e.v })), acordes: ler(p.acordes) };
};
export const PARTES = HINOS.flatMap(h => h.partes.map(p => ({ hino: h, ...lerParte(p) })));

const GRAUS = { I: 0, ii: 1, iii: 2, IV: 3, V: 4, vi: 5 };
const acordeDoGrau = (t, grau) => campo(t)[GRAUS[grau]];

// Toca do tempo `de` ao tempo `ate`. Devolve notas em segundos e a hora de cada acorde.
export function trecho(parte, t, de = 0, ate = Infinity, inicio = 0) {
  const seg = 60 / parte.hino.bpm;
  const hora = x => inicio + (x - de) * seg;
  const som = [], acordes = [];
  for (const n of parte.melodia) if (n.t >= de - 1e-6 && n.t < ate - 1e-6) som.push({ t: hora(n.t), m: t.m + n.v, dur: n.d * seg * 0.97, vel: 1, livre: true });
  const grave = transpor(t, -12, -7);
  for (const a of parte.acordes) {
    if (a.t < de - 1e-6 || a.t >= ate - 1e-6) continue;
    const ms = acordeDoGrau(grave, a.v).notas.map(n => n.m);
    let baixo = ms[0];
    while (baixo > 51) baixo -= 12;
    acordes.push({ t: hora(a.t), dur: a.d * seg, grau: a.v });
    // Repete o acorde a cada dois ou três tempos, para o som não sumir.
    const passo = a.d > 3 ? (a.d % 3 === 0 ? 3 : 2) : a.d;
    for (let x = 0; x < a.d - 0.4; x += passo) {
      const dur = Math.min(passo, a.d - x) * seg * 0.97;
      for (const m of new Set([baixo, ...ms])) som.push({ t: hora(a.t + x), m, dur, vel: m === baixo ? 0.6 : 0.42, livre: true });
    }
  }
  return { som: som.sort((a, b) => a.t - b.t), acordes, fim: Math.max(...som.map(e => e.t + e.dur)) };
}

export function hinoInteiro(id, pc) {
  const h = HINOS.find(x => x.id === id);
  const t = tonica(pc, 'maior', h.piso);
  let inicio = 0;
  const r = { hino: h, tom: t, som: [], acordes: [] };
  for (const p of PARTES.filter(x => x.hino === h)) {
    const x = trecho(p, t, 0, Infinity, inicio);
    r.som.push(...x.som); r.acordes.push(...x.acordes);
    inicio += p.acordes.reduce((s, a) => s + a.d, 0) * 60 / h.bpm;
  }
  return r;
}
