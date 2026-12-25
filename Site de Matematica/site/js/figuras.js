// Desenhos das questões e aulas. Todo desenho leva descrição para quem não enxerga.
const svg = (w, h, desc, corpo) => `<svg class="fig" viewBox="0 0 ${w} ${h}" role="img" aria-label="${desc}">${corpo}</svg>`;

export function barra(n, d, desc = `Barra dividida em ${d} partes iguais, com ${n} pintadas`) {
  const w = 320 / d; let s = '';
  for (let i = 0; i < d; i++) s += `<rect x="${(4 + i * w).toFixed(2)}" y="4" width="${w.toFixed(2)}" height="48" class="${i < n ? 'cheia' : 'vazia'}"/>`;
  return svg(328, 56, desc, s);
}

export function reta(k, d, ate = 1) {
  const x = v => 20 + v * 288 / ate;
  let s = '<line x1="8" y1="40" x2="320" y2="40" class="risco"/>';
  for (let i = 0; i <= d * ate; i++) {
    const inteiro = i % d === 0, p = x(i / d);
    s += `<line x1="${p}" y1="${inteiro ? 28 : 33}" x2="${p}" y2="${inteiro ? 52 : 47}" class="risco"/>`;
    if (inteiro) s += `<text x="${p}" y="70" text-anchor="middle">${i / d}</text>`;
  }
  s += `<circle cx="${x(k / d)}" cy="40" r="8" class="ponto"/><text x="${x(k / d)}" y="20" text-anchor="middle" class="forte">P</text>`;
  return svg(328, 78, `Reta de 0 a ${ate}, com cada inteiro dividido em ${d} espaços iguais. O ponto P está ${k} espaços depois do zero`, s);
}

export function cem(p, desc = `Barra de 100% com ${p}% pintados`) {
  const w = 320 * Math.min(p, 100) / 100;
  let s = `<rect x="4" y="4" width="320" height="40" class="vazia"/><rect x="4" y="4" width="${w}" height="40" class="cheia"/>`;
  for (let i = 1; i < 10; i++) s += `<line x1="${4 + i * 32}" y1="34" x2="${4 + i * 32}" y2="44" class="risco"/>`;
  s += '<text x="4" y="62">0%</text><text x="164" y="62" text-anchor="middle">50%</text><text x="324" y="62" text-anchor="end">100%</text>';
  return svg(328, 68, desc, s);
}
