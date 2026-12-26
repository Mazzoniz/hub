// Transforma $...$ em fórmula de verdade (MathML), que o navegador desenha e o leitor de tela entende.
const NOME = { times: '×', div: '÷', pi: 'π', cdot: '·', le: '≤', ge: '≥', ne: '≠', in: '∈', lambda: 'λ', infty: '∞', pm: '±', Delta: 'Δ', int: '∫' };
const FUNC = ['sen', 'cos', 'tan', 'log', 'ln', 'det'];
const LETRA = ['pi', 'lambda', 'infty', 'Delta'];
export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function tex(src) {
  const tk = src.match(/\\[a-zA-Z]+|sen|cos|tan|\\.|\d+(?:[.,]\d+)*|\s+|./g) || [];
  let i = 0;
  const pula = () => { while (/^\s+$/.test(tk[i] || '')) i++; };
  function grupo() { let s = ''; for (pula(); i < tk.length && tk[i] !== '}'; pula()) s += item(); i++; return `<mrow>${s}</mrow>`; }
  function comando(n) {
    if (n === 'frac') { const a = atomo(), b = atomo(); return `<mfrac>${a}${b}</mfrac>`; }
    if (n === 'sqrt') return `<msqrt>${atomo()}</msqrt>`;
    if (n === 'quad') return '<mspace width="1.6em"></mspace>';
    if (n === 'matriz') {
      pula(); i++; let c = [['']]; for (; i < tk.length && tk[i] !== '}'; pula()) { if (tk[i] === '&') { i++; c.at(-1).push(''); } else if (tk[i] === ';') { i++; c.push(['']); } else c.at(-1)[c.at(-1).length - 1] += item(); } i++;
      return `<mrow><mo>(</mo><mtable>${c.map(l => `<mtr>${l.map(x => `<mtd>${x}</mtd>`).join('')}</mtr>`).join('')}</mtable><mo>)</mo></mrow>`;
    }
    if (n === ',') return '<mspace width=".25em"></mspace>';
    if (FUNC.includes(n)) return `<mi>${n}</mi><mspace width=".15em"></mspace>`;
    if (!NOME[n]) throw new Error('fórmula desconhecida: ' + n);
    return LETRA.includes(n) ? `<mi>${NOME[n]}</mi>` : `<mo>${NOME[n]}</mo>`;
  }
  function atomo() {
    pula();
    const t = tk[i++];
    if (t === undefined) return '';
    if (t === '{') return grupo();
    if (t[0] === '\\') return comando(t.slice(1));
    if (/^\d/.test(t)) return `<mn>${t}</mn>`;
    if (FUNC.includes(t)) return comando(t);
    if (/[a-zA-Z]/.test(t)) return `<mi>${t}</mi>`;
    return `<mo>${esc(t === '-' ? '−' : t)}</mo>`;
  }
  function item() {
    const b = atomo(); let sup, sub;
    while (tk[i] === '^' || tk[i] === '_') { if (tk[i++] === '^') sup = atomo(); else sub = atomo(); }
    if (sup && sub) return `<msubsup><mrow>${b}</mrow>${sub}${sup}</msubsup>`;
    if (sup) return `<msup><mrow>${b}</mrow>${sup}</msup>`;
    if (sub) return `<msub><mrow>${b}</mrow>${sub}</msub>`;
    return b;
  }
  let s = '';
  for (pula(); i < tk.length; pula()) s += item();
  return `<math${src.includes('frac') ? ' displaystyle="true"' : ''}>${s}</math>`;
}

// Texto com $fórmula$ e **negrito**. O resto é tratado como texto puro.
// O cifrão de "R$ 20" não abre fórmula, porque vem depois de um R.
export const texto = s => String(s).split(/(?<!R)\$([^$]+)\$/)
  .map((p, i) => i % 2 ? tex(p) : esc(p.replace(/(^|[\s(\[=])-(?=\d)/g, '$1−')).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')).join('');
