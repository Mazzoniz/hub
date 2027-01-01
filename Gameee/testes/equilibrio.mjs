// joga milhares de lutas para medir equilíbrio. node testes/equilibrio.mjs
import { ESPECIES } from '../src/dados/especies.js'; import { novo } from '../src/regras/bicho.js'; import * as X from '../src/regras/luta.js';
const E = Object.keys(ESPECIES);
export const jogadores = {
  esperto(L) { const s = L.plano; const a = L.plano, b = L.planoDe; L.plano = L.p0 ?? null; L.planoDe = L.d0; X.pensar(L, 0, 2); L.p0 = L.plano; L.d0 = L.planoDe; L.plano = a; L.planoDe = b; },
  martela(L) { X.usar(L, 0, 0); }, pesado(L) { const g = X.atual(L, 0).golpes; X.usar(L, 0, g[2].trancado ? 1 : 2); }, medio(L) { X.usar(L, 0, 1); } };
export function joga(a, b, j, ia = 1) { const L = X.criaLuta(a, b, { ia }); let p = 0; while (L.fim === null && L.t < 400) { X.passo(L, 0.05); p -= 0.05; if (p <= 0) { p = 0.35; j(L); } L.ev.length = 0; } return L; }
if (process.argv[1].endsWith('equilibrio.mjs')) {
  const sorteia = () => E[Math.random() * E.length | 0], tres = (n) => [0, 1, 2].map(() => novo(sorteia(), n));
  for (const n of [5, 10, 18]) {
    for (const [k, j] of Object.entries(jogadores)) { let v = 0, t = 0; for (let i = 0; i < 1500; i++) { const L = joga(tres(n), tres(n), j, 1); v += L.fim === 0; t += L.t; } console.log('nível', n, k, 'vence', (v / 15).toFixed(0) + '%', 'tempo', (t / 1500).toFixed(0) + 's'); }
    console.log(' 1x1:', E.map((e) => { let v = 0, c = 0; for (const o of E) if (o !== e) for (let i = 0; i < 120; i++) { c++; v += joga([novo(e, n)], [novo(o, n)], jogadores.esperto, 2).fim === 0; } return e + ' ' + (100 * v / c).toFixed(0); }).join('  '));
  }
}
