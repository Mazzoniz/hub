// Contas exatas com frações e leitura do que a pessoa digita. Nada de número quebrado do computador.
export const mdc = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
export const mmc = (a, b) => Math.abs(a * b) / mdc(a, b);

export function fr(n, d = 1) {
  if (!Number.isSafeInteger(n) || !Number.isSafeInteger(d) || d === 0) throw new Error(`fração inválida: ${n}/${d}`);
  if (d < 0) { n = -n; d = -d; }
  const g = mdc(n, d) || 1;
  return { n: n / g, d: d / g };
}
export const mais = (a, b) => fr(a.n * b.d + b.n * a.d, a.d * b.d);
export const menos = (a, b) => fr(a.n * b.d - b.n * a.d, a.d * b.d);
export const vezes = (a, b) => fr(a.n * b.n, a.d * b.d);
export const dividir = (a, b) => fr(a.n * b.d, a.d * b.n);
export const igual = (a, b) => a.n === b.n && a.d === b.d;
export const maior = (a, b) => a.n * b.d > b.n * a.d;
export const valor = a => a.n / a.d;

export function decimal(a, casas) {
  return valor(a).toLocaleString('pt-BR', casas == null ? { maximumFractionDigits: 6 } : { minimumFractionDigits: casas, maximumFractionDigits: casas });
}
export const reais = a => 'R$ ' + decimal(a, a.d === 1 ? 0 : 2);
export const tf = (n, d) => d === 1 ? `$${n}$` : `$\\frac{${n}}{${d}}$`;
export const mostra = a => tf(a.n, a.d);

// Lê "3/4", "1 1/2", "0,75", "75%", "R$ 1.200,50". Devolve a fração, se foi escrita reduzida e se tem %.
export function ler(texto) {
  let t = String(texto).trim().replace(/^R\$\s*/i, '').replace(/[−–]/g, '-').replace(/\s+/g, ' ');
  const porcento = t.endsWith('%');
  if (porcento) t = t.slice(0, -1).trim();
  let m, r, reduzida = true;
  if ((m = t.match(/^(-?)(\d{1,6}) (\d{1,6})\/(\d{1,6})$/))) {
    if (+m[4] === 0) return null;
    r = mais(fr(+m[2]), fr(+m[3], +m[4]));
    if (m[1]) r = fr(-r.n, r.d);
    reduzida = mdc(+m[3], +m[4]) === 1;
  } else if ((m = t.match(/^(-?\d{1,9}) ?\/ ?(\d{1,9})$/))) {
    if (+m[2] === 0) return null;
    r = fr(+m[1], +m[2]);
    reduzida = mdc(+m[1], +m[2]) === 1;
  } else {
    // Ponto seguido de três algarismos é milhar ("1.200"); em outros casos vale como vírgula.
    if (/^-?[1-9]\d{0,2}(\.\d{3})+(,\d+)?$/.test(t)) t = t.replaceAll('.', '');
    t = t.replace('.', ',');
    m = t.match(/^(-?)(\d{0,9})(?:,(\d{1,6}))?$/);
    if (!m || (!m[2] && !m[3])) return null;
    const c = (m[3] || '').length;
    r = fr(Number((m[2] || '0') + (m[3] || '')) * (m[1] ? -1 : 1), 10 ** c);
  }
  return { v: r, porcento, reduzida, fracao: t.includes('/') };
}

// Sorteio repetível: a mesma semente gera sempre a mesma questão.
export function sorteio(semente) {
  let s = semente >>> 0;
  const r = () => {
    s = (s + 0x6D2B79F5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  r.int = (a, b) => a + Math.floor(r() * (b - a + 1));
  r.um = l => l[Math.floor(r() * l.length)];
  r.embaralha = l => { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = r.int(0, i); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  return r;
}
