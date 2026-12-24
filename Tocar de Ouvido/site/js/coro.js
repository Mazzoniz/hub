// Hinos cantados a quatro vozes, sem instrumento.
import { tonica } from './teoria.js';
import { HINOS } from './hinos.js';
import { VOZES } from './vozes.js';

const ler = s => { let t = 0; return s.split(' ').map(x => { const [v, d] = x.split(':'); const e = { v, t, d: +d }; t += +d; return e; }).filter(e => e.v !== 'p').map(e => ({ ...e, v: +e.v })); };
const CORAIS = Object.fromEntries(HINOS.map(h => {
  const vozes = VOZES[h.id].vozes.map(ler);
  return [h.id, { hino: h, original: VOZES[h.id].tom, vozes, tempos: Math.max(...vozes[0].map(n => n.t + n.d)) }];
}));

// Onde começa a última frase, contando os tempos de trás para a frente.
const FINAL = { 'noite-feliz': 12, santo: 16, 'preciosa-graca': 12, alegria: 16, doxologia: 13, 'bondoso-amigo': 15,
  'sou-feliz': 13, seguranca: 15, 'mais-perto': 23, 'deus-velara': 12, 'rocha-eterna': 24, 'castelo-forte': 17, 'demos-gloria': 24, chamada: 17, 'cristo-me-ama': 16, 'comigo-habita': 16 };
export const temposDe = id => CORAIS[id].tempos;
export const inicioDoFinal = id => CORAIS[id].tempos - FINAL[id];

// Deixa a tônica perto do tom da partitura, para as vozes não ficarem agudas ou graves demais.
export const tonicaDoCoro = (id, pc) => tonica(pc, 'maior', CORAIS[id].original - 6);

// Uma emissão nova só acontece quando a nota muda ou é cantada outra vez.
export function coral(id, t, { de = 0, soMelodia = false } = {}) {
  const { hino, vozes } = CORAIS[id];
  const seg = 60 / hino.bpm;
  return vozes.slice(0, soMelodia ? 1 : 4).flatMap((v, k) => v.filter(n => n.t >= de - 1e-6).map(n => {
    let m = t.m + n.v;
    while (m < 40) m += 12;
    return { t: (n.t - de) * seg, m, dur: n.d * seg * 0.98, vel: k ? 0.6 : 1, livre: true, coro: true };
  })).sort((a, b) => a.t - b.t);
}
