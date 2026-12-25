// Desenhos que a pessoa controla durante a aula.
import { barra, cem } from './figuras.js';
import { fr, tf, decimal, mostra, maior, igual } from './conta.js';
import { texto } from './formula.js';

const regua = (id, rot, min, max, v, passo = 1) => `<label>${rot}<input type="range" id="${id}" min="${min}" max="${max}" step="${passo}" value="${v}"></label>`;
const n = (el, id) => +el.querySelector('#' + id).value;

const TIPOS = {
  fracao: [() => regua('md', 'Pedaços no total', 2, 12, 8) + regua('mn', 'Pedaços pintados', 0, 12, 3), el => {
    const d = n(el, 'md'), i = el.querySelector('#mn'); i.max = d; const k = Math.min(+i.value, d);
    return [barra(k, d), `Pintado: $\\frac{${k}}{${d}}$. Vazio: $\\frac{${d - k}}{${d}}$.`];
  }],
  equiv: [() => regua('mk', 'Cortes em cada pedaço', 1, 6, 1), el => { const k = n(el, 'mk'); return [barra(2 * k, 3 * k), `$\\frac{2}{3} = \\frac{2 \\times ${k}}{3 \\times ${k}} = \\frac{${2 * k}}{${3 * k}}$`]; }],
  comparar: [() => regua('ma', 'Pedaços da primeira barra', 2, 10, 2) + regua('mb', 'Pedaços da segunda barra', 2, 10, 3), el => {
    const a = n(el, 'ma'), b = n(el, 'mb'), A = fr(1, a), B = fr(1, b);
    return [barra(1, a) + `<div class="b2">${barra(1, b)}</div>`, igual(A, B) ? 'Agora os pedaços têm o mesmo tamanho.' : `${tf(1, a)} é ${maior(A, B) ? 'maior' : 'menor'} que ${tf(1, b)}.`];
  }],
  pct: [() => regua('mp', 'Porcentagem', 0, 100, 25, 5), el => { const p = n(el, 'mp'), f = fr(p, 100); return [cem(p), `${p}% = $\\frac{${p}}{100}$ = ${mostra(f)} = ${decimal(f)}`]; }],
  pctde: [() => regua('mp', 'Porcentagem', 0, 100, 30, 5), el => { const p = n(el, 'mp'); return [cem(p), `${p}% de R$ 200 são **R$ ${p * 2}**. Sobram R$ ${200 - p * 2}.`]; }],
  variacao: [() => regua('mp', 'Mudança (%)', -50, 50, 20, 5), el => { const p = n(el, 'mp'), c = 100 + p; return [cem(Math.min(c, 100), `Barra do preço: ${c}% do valor antigo`), p === 0 ? 'Sem mudança: R$ 100 × 1 = R$ 100.' : `${p > 0 ? 'Aumento' : 'Desconto'} de ${Math.abs(p)}%: R$ 100 × ${decimal(fr(c, 100), 2)} = **R$ ${c}**.`]; }],
  mistura: [() => regua('mk', 'Quantas receitas', 1, 8, 2), el => { const k = n(el, 'mk'); return [barra(k, 4 * k, `Barra com ${k} partes de suco e ${3 * k} de água`), `${k} de suco + ${3 * k} de água = ${4 * k} de refresco. O suco é sempre $\\frac{1}{4}$ do total.`]; }],
  regra: [() => regua('mk', 'Pessoas na equipe', 1, 12, 4), el => { const k = n(el, 'mk'), d = fr(24, k); return [barra(1, k, `Serviço dividido em ${k} partes`), `${k} × ${decimal({ n: Math.round(240 / k), d: 10 })} = 24. Com ${k} ${k > 1 ? 'pessoas' : 'pessoa'}, ${d.d === 1 ? '' : 'cerca de '}**${decimal({ n: Math.round(240 / k), d: 10 })} dias**.`.replace(/ = 24/, d.d === 1 ? ' = 24' : ' ≈ 24')]; }],
};

export function montarMexe(el, tipo, rotulo) {
  const [ctrl, faz] = TIPOS[tipo];
  el.innerHTML = `<p>${texto(rotulo)}</p><div class="desenho"></div><output></output>${ctrl()}`;
  const d = el.querySelector('.desenho'), o = el.querySelector('output');
  const pinta = () => { const [f, t] = faz(el); d.innerHTML = f; o.innerHTML = texto(t); };
  el.addEventListener('input', pinta); pinta();
}
