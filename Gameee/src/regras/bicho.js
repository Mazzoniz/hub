import { ESPECIES, EVOLUI, TETO, RODA } from '../dados/especies.js';
const CORPO = [0, 1, 1.22, 1.48];
let serie = 0;
export const estagioNatural = (n) => (n >= EVOLUI[2] ? 3 : n >= EVOLUI[1] ? 2 : 1);
export const novo = (esp, nivel, estagio = estagioNatural(nivel)) => ({ id: Date.now().toString(36) + (serie++).toString(36), esp, nivel, xp: 0, estagio });
export function atributos(b) {
  const e = ESPECIES[b.esp], m = CORPO[b.estagio], n = b.nivel, f = (v) => Math.floor(2 * v * m * n / 100) + 5;
  return { vida: Math.floor((Math.floor(2 * e.vida * m * n / 100) + n + 10) * 1.9), ataque: f(e.ataque), defesa: f(e.defesa), rapidez: e.rapidez * (0.9 + 0.1 * b.estagio) };
}
export const golpes = (b) => ESPECIES[b.esp].golpes.map((g, i) => ({ ...g, forca: i === 2 && b.estagio === 3 ? Math.round(g.forca * 1.12) : g.forca, trancado: i === 2 && b.estagio < 2 }));
export const contra = (a, d) => { const i = RODA.indexOf(a), j = RODA.indexOf(d); return (i + 1) % 5 === j ? 1.5 : (j + 1) % 5 === i ? 0.67 : 1; };
export const xpPara = (n) => Math.round(9 * n ** 1.75);
export const podeEvoluir = (b) => b.estagio < 3 && b.nivel >= EVOLUI[b.estagio];
export function ganhaXp(b, q) { // devolve quantos níveis subiu
  let s = 0; if (b.nivel >= TETO) return 0;
  b.xp += q; while (b.nivel < TETO && b.xp >= xpPara(b.nivel)) { b.xp -= xpPara(b.nivel); b.nivel++; s++; }
  if (b.nivel >= TETO) b.xp = 0; return s;
}
