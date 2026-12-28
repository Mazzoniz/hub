// O Zit Cent em 3D: quatro ideias de moeda. Todas têm raio perto de 1, em pé, com a frente virada para +z.
import * as THREE from 'three';
import { PAT as T, p as peca, cil } from './motor.js';
let alvo = 'zc'; const PI = Math.PI, p = (g, c, x, y, z, o) => peca(g, c, x, y, z, { alvo, ...o }), V = (x, y) => new THREE.Vector2(x, y);
const forma = (pts, furos = []) => { const s = new THREE.Shape(pts.map(q => V(...q))); s.holes = furos.map(f => new THREE.Path(f.map(q => V(...q)))); return s; };
// chapa com a borda chanfrada, centrada na espessura
const chapa = (s, esp, ch = .04) => { const g = new THREE.ExtrudeGeometry(s, { depth: esp - ch * 2, bevelEnabled: ch > 0, bevelThickness: ch, bevelSize: ch, bevelOffset: -ch, bevelSegments: 1, curveSegments: 6 }); return g.translate(0, 0, -esp / 2 + ch); };
const roda = (r, n, a0 = 0, f = () => 1) => Array.from({ length: n }, (_, i) => { const a = a0 + i / n * PI * 2; return [Math.cos(a) * r * f(i), Math.sin(a) * r * f(i)]; });
const anel = (r, d, n = 40, a0 = 0) => forma(roda(r, n, a0), [roda(r - d, n, a0).reverse()]);
// o Z da casa: cantos cortados e a perna do meio larga, como um raio
const Z = (k, x = 0, y = 0) => [[-.8, .92], [.86, .92], [.86, .5], [-.12, -.46], [.8, -.46], [.66, -.92], [-.88, -.92], [-.88, -.5], [.1, .46], [-.66, .46]].map(([a, b]) => [a * k + x, b * k + y]);
const face = (fn) => { for (const s of [1, -1]) fn(s); }, vira = s => ({ r: [0, s > 0 ? 0 : PI, 0] });
export const IDEIAS = {
  lua: ['Lua crescente', fino => {
    const n = fino ? 72 : 30, b = .7, bx = .62, by = .5, a0 = Math.atan2(by, bx), D = Math.hypot(bx, by);
    // contorno da lua: volta de fora e a curva de dentro
    const lua = (r, c) => { const k = Math.acos((r * r + D * D - c * c) / (2 * r * D)), q = Math.acos((c * c + D * D - r * r) / (2 * c * D)), P = [], m = fino ? 26 : 12; for (let i = 0; i <= n; i++) { const a = a0 + k + (2 * PI - 2 * k) * i / n; P.push([Math.cos(a) * r, Math.sin(a) * r]); } for (let i = 1; i < m; i++) { const a = a0 + PI + q - 2 * q * i / m; P.push([bx + Math.cos(a) * c, by + Math.sin(a) * c]); } return P; };
    const estrela = r => forma(roda(r, 8, 0, i => i % 2 ? .36 : 1));
    p(chapa(forma(roda(.96, n)), .2, .03), '#26387f'); p(chapa(anel(.985, .07, n), .26, .02), '#5a78d8'); // a noite e o aro dela
    p(chapa(forma(lua(1, b)), .32, .05), '#ffc233'); p(chapa(forma(lua(.89, b + .11)), .35, .01), '#e08a1c');
    face(s => { const o = vira(s), z = s * .175, cr = (x, y, r) => { p(chapa(anel(r, r * .34, fino ? 20 : 10), .05, .01), '#ffc233', x * s, y, z, o); p(chapa(forma(roda(r * .7, fino ? 20 : 10)), .03, 0), '#b8640f', x * s, y, z, o); };
      p(chapa(forma(Z(.36, 0, 0)), .14, .025), '#fff3bd', -.27, -.26, z, { ...o, luz: .4 });
      p(chapa(estrela(.3), .12, .02), '#eefaff', .42, .36, s * .1, { ...o, luz: .9 });
      if (!fino) return; for (const [x, y, r] of [[-.62, .42, .095], [-.42, .68, .055], [.3, -.68, .075], [.58, -.5, .045]]) cr(x * s, y, r);
      for (const [x, y, r] of [[.72, .1, .06], [.16, .66, .075], [.66, .6, .05]]) p(chapa(estrela(r), .05, 0), '#bcd4ff', x, y, s * .1, { ...o, luz: .8 }); });
    if (fino) for (let i = 0; i < 48; i++) { const a = i / 48 * PI * 2, x = Math.cos(a), y = Math.sin(a), ouro = Math.hypot(x - bx, y - by) > b + .04; p(chapa(forma([[-.012, -.02], [.012, -.02], [.012, .02], [-.012, .02]]), .2, 0), ouro ? '#b8640f' : '#26387f', x * (ouro ? 1 : .985), y * (ouro ? 1 : .985), 0, { r: [0, 0, a] }); }
  }],
  roda: ['Engrenagem', () => {
    const D = []; for (let i = 0; i < 10; i++) for (const [o, r] of [[-.2, .84], [-.13, 1.04], [.13, 1.04], [.2, .84]]) { const a = (i + o) / 10 * PI * 2; D.push([Math.cos(a) * r, Math.sin(a) * r]); }
    p(chapa(forma(D), .28, .04), '#c8703a'); p(chapa(forma(roda(.72, 32)), .31, .01), '#3f8f86'); p(chapa(anel(.76, .09), .36, .02), '#f0a860');
    face(s => { p(chapa(forma(Z(.42)), .12, .02), '#ffd98a', 0, 0, s * .17, { ...vira(s), luz: .25 }); });
    for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2; p(cil(.05, .05, .34, 8), '#ffe0a0', Math.cos(a) * .9, Math.sin(a) * .9, -.17, { r: [PI / 2, 0, 0] }); }
  }],
  vazada: ['Z vazado', () => {
    const o = PI / 8; p(chapa(forma(roda(1.02, 8, o), [Z(.6).reverse()]), .34, .05), '#ffb52a'); p(chapa(anel(1.0, .13, 8, o), .42, .03), '#fff0a8');
    p(chapa(forma(roda(.8, 8, o)), .1, 0), '#6affe0', 0, 0, 0, { luz: 1, pat: T.ceu });
    face(s => { for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2 + o; p(cil(.045, .06, .05, 6), '#b8621a', Math.cos(a) * .77, Math.sin(a) * .77, s * .165, { r: [s * PI / 2, 0, 0] }); } });
  }],
  raio: ['Raio', () => {
    p(chapa(forma(roda(.92, 36)), .22, .03), '#1f86a8'); p(chapa(anel(.94, .15), .32, .04), '#e8edf6');
    for (let i = 0; i < 18; i++) { const a = i / 18 * PI * 2; p(chapa(forma([[-.03, -.05], [.03, -.05], [.03, .05], [-.03, .05]]), .35, 0), '#8f9bc0', Math.cos(a) * .865, Math.sin(a) * .865, 0, { r: [0, 0, a] }); }
    p(chapa(forma(Z(.86).map(([x, y]) => [x * .92 + y * .16, y * 1.12])), .46, .05), '#ffc62e', 0, 0, 0, { luz: .2 });
  }]
};
export const ESCOLHIDA = 'lua'; // a que aparece no jogo; se trocar, refaça img/zitcent.webp
export const moeda = (q = ESCOLHIDA, a = 'zc', fino = true) => { alvo = a; IDEIAS[q][1](fino); };
