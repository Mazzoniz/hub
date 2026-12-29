// Montagem das questões, usada por todos os módulos.
import { fr, igual } from './conta.js';
export const NOMES = ['Ana', 'Bruno', 'Caio', 'Dora', 'Elisa', 'Fábio', 'Gabi', 'Heitor', 'Iara', 'João', 'Lara', 'Marcos', 'Nina', 'Otávio', 'Rita', 'Téo'];

// Questão de digitar. erros: [[valor, explicação]]
export function digitar(q) {
  const vistos = [];
  q.erros = (q.erros || []).filter(([v]) => v && !igual(v, q.resp) && !vistos.some(x => igual(x, v)) && vistos.push(v)).map(([v, msg]) => ({ v, msg }));
  return { tipo: 'digitar', ...q };
}
// Questão de escolher. erradas: [[texto, explicação]]
export function escolher(r, q, certa, erradas, minimo = 3) {
  const vistos = [certa];
  const er = erradas.filter(([t]) => !vistos.includes(t) && vistos.push(t)).slice(0, 4);
  if (er.length < minimo) return null;
  const ops = [{ t: certa, ok: true }, ...er.map(([t, msg]) => ({ t, msg }))];
  // Só números: em ordem crescente, como nas provas
  const num = o => { const m = o.t.match(/^(?:R\$ )?([\d.]+(?:,\d+)?)(?:%| m²| dias)?$/); return m ? +m[1].replaceAll('.', '').replace(',', '.') : NaN; };
  if (!q.fixa && ops.every(o => !Number.isNaN(num(o)))) return { tipo: 'escolher', ...q, ops: ops.sort((x, y) => num(x) - num(y)) };
  return { tipo: 'escolher', ...q, ops: q.fixa ? q.fixa.map(t => ops.find(o => o.t === t)) : r.embaralha(ops) };
}

// Formas curtas, usadas nos módulos novos. Número comum vira fração exata; valor impossível é descartado.
const exato = v => typeof v !== 'number' ? v : Number.isSafeInteger(v) ? fr(v) : null;
export function dig(enun, resp, dicas, passos, erros = [], mais = {}) {
  resp = exato(resp); if (!resp) return null;
  return digitar({ enun, resp, dicas, passos, erros: erros.map(([v, m]) => [exato(v), m]), ...mais });
}
export const esco = (r, enun, certa, erradas, dicas, passos, mais = {}) => escolher(r, { enun, dicas, passos, ...mais }, certa, erradas, mais.minimo);
export const sinal = n => n < 0 ? `- ${-n}` : `+ ${n}`;
export const par = n => n < 0 ? `(${n})` : `${n}`;
// a x + b, sem escrever 1x nem + 0
export const linha = (a, b, x = 'x') => `${a === 1 ? '' : a === -1 ? '-' : a}${x}${b ? ' ' + sinal(b) : ''}`;
export const fat = n => n < 2 ? 1 : n * fat(n - 1);
export const comb = (n, k) => k < 0 || k > n ? 0 : Math.round(fat(n) / fat(k) / fat(n - k));
export const mat = l => `\\matriz{${l.map(x => x.join(' & ')).join(' ; ')}}`;
