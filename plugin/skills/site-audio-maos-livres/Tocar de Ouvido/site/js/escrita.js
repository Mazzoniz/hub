// Entende respostas escritas, sem exigir acento nem maiúscula: "fá#", "F#", "fa sustenido" e "solb" são a mesma nota.
const NOTAS = { do: 0, re: 2, mi: 4, fa: 5, sol: 7, la: 9, si: 11, c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
const ROMANOS = ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii'];
const NUMEROS = ['um', 'dois', 'tres', 'quatro', 'cinco', 'seis', 'sete'];
const ORDINAIS = ['primeir', 'segund', 'terceir', 'quart', 'quint', 'sext', 'setim'];

export const simples = s => s.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[.,;!?]/g, ' ').replace(/\s+/g, ' ').trim();

// Devolve { pc, tipo } ou null. Sem dizer o tipo, vale maior, como nas cifras.
export function lerAcorde(texto) {
  const maiorDaCifra = /^\s*[A-G][#♯b♭]?M\s*$/.test(texto);
  const s = simples(texto).replace(/^(o )?(acorde|tom|campo|nota)( e| de)? /, '').replace(/sustenid[oa]/g, '#').replace(/bemol/g, 'b').replace(/♯/g, '#').replace(/♭/g, 'b').replace(/\s/g, '');
  const k = s.match(/^(do|re|mi|fa|sol|la|si|[a-g])(#|b)?(maior|menor|diminuto|dim|min|m|°|º|o)?$/);
  if (!k) return null;
  const pc = (NOTAS[k[1]] + (k[2] === '#' ? 1 : k[2] === 'b' ? 11 : 0)) % 12;
  const tipo = maiorDaCifra || !k[3] || k[3] === 'maior' ? 'maior' : /^m/.test(k[3]) ? 'menor' : 'diminuto';
  return { pc, tipo, dito: !!k[3] || maiorDaCifra };
}
export const lerNota = texto => { const a = lerAcorde(texto); return a && !a.dito ? a.pc : null; };

// "4", "IV", "4º grau", "quarto". Devolve de 1 a 7 ou null.
export function lerGrau(texto) {
  const s = simples(texto).replace(/[°ºª]/g, '').replace(/\b(grau|nota|numero|o|a)\b/g, '').replace(/\s/g, '');
  if (/^[1-7]$/.test(s)) return +s;
  if (NUMEROS.includes(s)) return NUMEROS.indexOf(s) + 1;
  const r = ROMANOS.indexOf(s.replace(/(dim|o)$/, ''));
  if (r >= 0) return r + 1;
  const o = ORDINAIS.findIndex(x => s === `${x}o` || s === `${x}a`);
  return o < 0 ? null : o + 1;
}

// Acha a primeira opção cuja lista de palavras aparece na resposta.
export function porPalavra(texto, mapa) {
  const s = simples(texto);
  if (/\bnao\b/.test(s)) return undefined;
  return Object.entries(mapa).find(([, re]) => re.test(s))?.[0];
}

const INTERVALO = { segunda: '2', terca: '3', quarta: '4', quinta: '5', sexta: '6', setima: '7', oitava: '8' };
export function lerIntervalo(texto) {
  const cru = texto.trim();
  if (/^([2367][mM]|[45][Jj]|8[Jj]?|TT)$/.test(cru)) return cru === '8' ? '8J' : cru.replace('j', 'J');
  const s = simples(texto);
  if (/tritono|quarta aumentada|quinta diminuta/.test(s)) return 'TT';
  const k = s.match(/(segunda|terca|quarta|quinta|sexta|setima|oitava|[2-8])[aª]?( ?(maior|menor|justa|m))?/);
  if (!k) return undefined;
  const n = INTERVALO[k[1]] ?? k[1];
  if ('458'.includes(n)) return `${n}J`;
  if (!k[3]) return null; // falta dizer maior ou menor
  return n + (k[3] === 'maior' ? 'M' : 'm');
}
