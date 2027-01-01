// A luta inteira, sem tela: recebe o tempo que passou e devolve o que aconteceu. A tela só mostra os eventos.
import { ESPECIES } from '../dados/especies.js';
import { atributos, golpes, contra } from './bicho.js';
export const ENCHE = 21, TROCA = 2.2; // barra por segundo; espera entre trocas
const lutador = (b) => { const a = atributos(b); return { b, a, vida: b.vida ?? a.vida, max: a.vida, elem: ESPECIES[b.esp].elem, golpes: golpes(b), escudo: 0, queima: 0, lento: 0, furia: 0 }; };
export function criaLuta(meus, deles, { rng = Math.random, ia = 1 } = {}) {
  const lado = (l) => { const t = l.map(lutador); return { time: t, ativo: Math.max(0, t.findIndex((x) => x.vida > 0)), barra: 20, prep: null, trava: 0, troca: 0 }; };
  return { rng, ia, t: 0, lados: [lado(meus), lado(deles)], fim: null, ev: [], pensa: 1.2, plano: null };
}
export const atual = (L, l) => L.lados[l].time[L.lados[l].ativo];
export const podeUsar = (L, l, i) => { const s = L.lados[l], g = atual(L, l).golpes[i]; return L.fim === null && !s.prep && s.trava <= 0 && !g.trancado && s.barra >= g.custo; };
export function usar(L, l, i) {
  if (!podeUsar(L, l, i)) return false;
  const s = L.lados[l], g = atual(L, l).golpes[i]; s.barra -= g.custo; s.prep = { i, g, t: g.prep }; L.ev.push({ q: 'prepara', l, i, g }); return true;
}
export const podeTrocar = (L, l, k) => { const s = L.lados[l]; return L.fim === null && k !== s.ativo && !!s.time[k] && s.time[k].vida > 0 && s.troca <= 0 && !s.prep && s.trava <= 0; };
export function trocar(L, l, k) { if (!podeTrocar(L, l, k)) return false; entra(L, l, k); L.lados[l].troca = TROCA; return true; }
function entra(L, l, k) { const s = L.lados[l]; s.ativo = k; s.prep = null; s.trava = 0.45; L.ev.push({ q: 'entra', l, k }); }
export function dano(a, d, g, rng) {
  const N = a.b.nivel, v = contra(a.elem, d.elem), c = rng() < (g.crit ?? 0.07);
  const x = ((2 * N / 5 + 2) * g.forca * (a.a.ataque / d.a.defesa) / 50 + 2) * v * (c ? 1.5 : 1) * (a.furia > 0 ? 1.4 : 1) * (0.88 + 0.12 * rng());
  return { n: Math.max(1, Math.round(x)), v, c };
}
function tira(L, l, n) { const f = atual(L, l), p = Math.min(f.escudo, n); f.escudo -= p; f.vida = Math.max(0, f.vida - (n - p)); return p; }
function acerta(L, l, g) {
  const a = atual(L, l), o = 1 - l, s = L.lados[o], d = atual(L, o), e = g.efeito;
  if (g.forca) {
    const r = dano(a, d, g, L.rng), p = tira(L, o, r.n); L.ev.push({ q: 'golpe', l, g, ...r, escudo: p });
    if (e === 'suga') { const h = Math.round(r.n * 0.5); a.vida = Math.min(a.max, a.vida + h); L.ev.push({ q: 'cura', l, n: h }); }
    if (e === 'quebra' && s.prep) { s.prep = null; s.trava = 0.5; L.ev.push({ q: 'quebra', l: o }); }
    if (d.vida > 0 && e === 'queima') { d.queima = 4; d.qn = Math.max(1, Math.round(d.max * 0.022)); d.qt = 1; L.ev.push({ q: 'efeito', l: o, e }); }
    if (d.vida > 0 && e === 'lento') { d.lento = 5; L.ev.push({ q: 'efeito', l: o, e }); }
    if (e === 'furia') { a.furia = 8; L.ev.push({ q: 'efeito', l, e }); }
  } else if (e === 'escudo') { a.escudo = Math.round(a.max * 0.2); L.ev.push({ q: 'efeito', l, e }); }
  cai(L, o);
}
function cai(L, l) {
  const s = L.lados[l]; if (atual(L, l).vida > 0) return; s.prep = null; L.ev.push({ q: 'cai', l, k: s.ativo });
  const k = s.time.findIndex((x) => x.vida > 0);
  if (k < 0) { L.fim = 1 - l; L.ev.push({ q: 'fim', vence: L.fim }); } else { s.vem = { k, t: 0.9 }; s.trava = 2; }
}
export function passo(L, dt) {
  if (L.fim !== null) return; L.t += dt;
  for (const l of [0, 1]) {
    const s = L.lados[l], f = atual(L, l); s.trava = Math.max(0, s.trava - dt); s.troca = Math.max(0, s.troca - dt);
    if (s.vem) { s.vem.t -= dt; if (s.vem.t <= 0) { const k = s.vem.k; s.vem = null; entra(L, l, k); } continue; }
    s.barra = Math.min(100, s.barra + dt * ENCHE * (0.62 + f.a.rapidez / 170) * (f.lento > 0 ? 0.6 : 1));
    for (const e of ['lento', 'furia']) f[e] = Math.max(0, f[e] - dt);
    if (f.queima > 0) { f.qt -= dt; if (f.qt <= 0) { f.qt = 1; f.queima--; tira(L, l, f.qn); L.ev.push({ q: 'arde', l, n: f.qn }); cai(L, l); if (L.fim !== null) return; } }
    if (s.prep && (s.prep.t -= dt) <= 0) { const g = s.prep.g; s.prep = null; s.trava = 0.35; acerta(L, l, g); if (L.fim !== null) return; }
  }
  L.pensa -= dt; if (L.pensa <= 0) { L.pensa = [0.9, 0.55, 0.3][L.ia] * (0.7 + 0.6 * L.rng()); pensar(L, 1, L.ia); }
}
// quem comanda o outro lado: 0 distraído, 1 normal, 2 campeão
export function pensar(L, l, ia) {
  const s = L.lados[l], o = L.lados[1 - l], a = atual(L, l), d = atual(L, 1 - l);
  if (s.prep || s.trava > 0 || s.vem) return;
  if (ia > 0 && s.troca <= 0 && contra(a.elem, d.elem) < 1 && L.rng() < (ia === 2 ? 0.5 : 0.15)) { const k = s.time.findIndex((x, i) => i !== s.ativo && x.vida > x.max * 0.25 && contra(x.elem, d.elem) > 1); if (k >= 0) return void trocar(L, l, k); }
  const G = a.golpes, q = G.findIndex((g) => g.efeito === 'quebra' && !g.trancado);
  if (ia > 0 && o.prep && o.prep.g.prep >= 0.6 && q >= 0 && G[q].prep < o.prep.t + 0.1 && podeUsar(L, l, q) && L.rng() < (ia === 2 ? 0.8 : 0.35)) return void usar(L, l, q);
  for (const i of [0, 1]) if (G[i].forca && podeUsar(L, l, i) && d.vida + d.escudo <= dano(a, d, G[i], () => 0.5).n) return void usar(L, l, i);
  if (L.plano === null || L.planoDe !== a) { // escolhe um golpe e junta barra para ele
    const r = L.rng(), p = ia === 0 ? [0.65, 0.95] : ia === 1 ? [0.4, 0.75] : [0.22, 0.6]; let i = r < p[0] ? 0 : r < p[1] ? 1 : 2;
    if (G[i].trancado) i = 1; if (G[i].efeito === 'escudo' && (a.escudo > 0 || a.vida > a.max * 0.85)) i = 0; L.plano = i; L.planoDe = a;
  }
  if (usar(L, l, L.plano)) L.plano = null;
}
