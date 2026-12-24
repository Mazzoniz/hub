// Desenhos 2D em SVG. Cada forma ganha sombra, luz e contorno.
let n = 0;
const INK = '#2a1b3d';
const esc = (hex, k) => { const v = parseInt(hex.slice(1), 16); const f = c => Math.max(0, Math.min(255, Math.round(k < 0 ? c * (1 + k) : c + (255 - c) * k)));
  return '#' + [v >> 16, v >> 8 & 255, v & 255].map(c => f(c).toString(16).padStart(2, '0')).join(''); };
export let modo = 'cartoon'; export const setModo = m => modo = m;

function forma(tag, cor, o = {}) {
  const id = 'c' + (++n), w = o.w ?? 6, t = o.t ? ` transform="${o.t}"` : '';
  if (modo === 'papel') return `<g filter="url(#papel)"><${tag} fill="${cor}"${t}/></g>`;
  if (modo === 'lapis') return `<${tag} fill="#fffdf6"${t}/><${tag} fill="${cor}" fill-opacity=".38"${t}/><${tag} fill="url(#risco)"${t} style="color:${esc(cor, -.25)}"/><${tag} fill="none" stroke="#3b3b46" stroke-width="2.6"${t}/><${tag} fill="none" stroke="#3b3b46" stroke-width="1.2" opacity=".6" ${o.t ? `transform="translate(2 -2) ${o.t}"` : 'transform="translate(2 -2)"'}/>`;
  const d = o.d ?? 9;
  return `<clipPath id="${id}"><${tag}${t}/></clipPath><g clip-path="url(#${id})"><${tag} fill="${esc(cor, -.24)}"${t}/><g transform="translate(${-d} ${-d})"><${tag} fill="${cor}" stroke="${cor}" stroke-width="2"${t}/></g></g><${tag} fill="none" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"${t}/>`;
}
const E = (x, y, rx, ry, c, o = {}) => forma(`ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"`, c, { ...o, t: o.r ? `rotate(${o.r} ${x} ${y})` : o.t });
const P = (d, c, o) => forma(`path d="${d}"`, c, o);
const R = (x, y, w, h, r, c, o = {}) => forma(`rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"`, c, { ...o, t: o.r ? `rotate(${o.r} ${x + w / 2} ${y + h / 2})` : o.t });
const L = (d, w = 6, c = INK) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const F = (x, y, rx, ry, c, o = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" ${o}/>`;
const olho = (x, y, r = 20, dx = 4, dy = 2) => (modo === 'papel' ? E(x, y, r, r * 1.15, '#ffffff') : F(x, y, r, r * 1.15, '#fff', `stroke="${modo === 'lapis' ? '#3b3b46' : INK}" stroke-width="${modo === 'lapis' ? 2.6 : 5}"`)) + F(x + dx, y + dy, r * .55, r * .68, INK) + F(x + dx + r * .2, y + dy - r * .28, r * .2, r * .22, '#fff');
const boca = (x, y, w, h) => { const d = `M${x - w} ${y} Q${x} ${y + 7} ${x + w} ${y} Q${x + w * .6} ${y + h} ${x} ${y + h} Q${x - w * .6} ${y + h} ${x - w} ${y}Z`; const id = 'b' + (++n);
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="#6b1733"/><g clip-path="url(#${id})">${F(x, y + h, w * .6, h * .45, '#ff7d8a')}</g>${L(d, 4.5)}`; };
const bochecha = (x, y, r = 11) => F(x, y, r, r * .65, '#ff5d73', 'opacity=".5"');
const chao = (w = 85) => modo === 'papel' ? '' : F(150, 300, w, 11, '#000', 'opacity=".2"');

export function cordino() {
  const L1 = '#ff8a2b', T = '#12a594', C = '#ffe7b0', G = '#f7c62f';
  return chao(95)
    + P('M105 215 C70 262 38 250 26 212 C22 200 8 204 10 222 C14 284 80 300 128 268Z', L1)
    + P('M20 218 L2 190 L32 204Z', T, { w: 5, d: 4 }) + P('M36 246 L12 246 L30 226Z', T, { w: 5, d: 4 })
    + R(62, 180, 48, 13, 5, G, { d: 4 }) + E(48, 164, 21, 21, G, { d: 5 }) + E(48, 209, 21, 21, G, { d: 5 }) + F(47, 163, 8, 8, INK) + F(47, 208, 8, 8, INK)
    + P('M82 92 L40 82 L76 56Z', T) + P('M92 62 L64 28 L112 36Z', T) + P('M122 40 L122 2 L156 32Z', T) + P('M82 128 L46 128 L74 100Z', T)
    + E(116, 284, 35, 18, L1) + E(152, 215, 63, 68, L1) + `<g>${E(168, 226, 40, 48, C, { w: 0, d: 5 })}</g>` + (modo === 'cartoon' ? L('M134 208 Q168 218 206 208 M132 230 Q168 241 207 230 M138 252 Q168 262 200 252', 3, '#d9a95c') : '')
    + E(188, 285, 35, 18, L1) + (modo === 'papel' ? '' : L('M178 288v8 M192 289v8 M206 287v7', 4))
    + P('M118 188 C96 196 92 222 108 226 C122 228 130 212 136 202Z', L1, { d: 5 }) + P('M206 190 C232 188 246 170 238 160 C228 150 206 166 196 176Z', L1, { d: 5 })
    + P('M150 34 C200 30 236 62 238 98 C268 104 276 134 262 154 C244 180 196 188 150 184 C98 180 72 148 74 108 C76 66 106 36 150 34Z', L1, { d: 11 })
    + olho(142, 98, 24, 6, 2) + olho(205, 94, 22, 5, 2)
    + F(236, 118, 4, 5, INK) + F(256, 119, 3.5, 5, INK) + boca(200, 142, 46, 28)
    + `<path d="M168 147 l7 13 l8 -11Z M222 148 l5 12 l9 -14Z" fill="#fff" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>` + bochecha(118, 136, 14);
}
const remendo = () => { const c = '#b79bea', c2 = '#f9c6d3'; return chao()
  + P('M112 88 C84 50 82 4 104 2 C130 2 138 50 138 84Z', c) + P('M112 70 C100 44 98 20 106 18 C118 20 124 46 126 70Z', c2, { w: 0, d: 0 })
  + P('M166 84 C172 44 196 18 216 28 C234 38 246 66 232 74 C216 78 206 66 190 92Z', c) + E(110, 288, 34, 17, c) + E(190, 288, 34, 17, c)
  + E(150, 228, 56, 60, c) + E(150, 236, 34, 38, '#f3ebff', { w: 0, d: 4 }) + L('M150 204 V268 M142 214h16 M142 232h16 M142 250h16', 3.5)
  + E(88, 216, 17, 34, c, { r: 32 }) + E(212, 216, 17, 34, c, { r: -32 }) + E(150, 126, 76, 62, c, { d: 11 })
  + olho(118, 122, 20) + E(184, 122, 20, 20, '#e8503a', { d: 4, w: 5 }) + F(178, 116, 3.4, 3.4, INK) + F(190, 116, 3.4, 3.4, INK) + F(178, 128, 3.4, 3.4, INK) + F(190, 128, 3.4, 3.4, INK)
  + R(168, 68, 34, 27, 3, '#36b5a2', { r: 18, d: 4, w: 4 }) + L('M170 68l-4-7 M186 70l3-8 M203 84l8-3', 3.5) + E(151, 143, 9, 6, '#e8503a', { w: 4, d: 2 }) + L('M151 150 V157 Q138 168 130 158 M151 157 Q164 168 172 158', 4.5); };
const blocao = () => { const r = '#e8432f', b = '#2f7de1', y = '#fbc02d', g = '#35ab53'; const pino = (x, y0, c) => R(x, y0, 24, 14, 4, c, { d: 4, w: 5 });
  return chao(100) + R(92, 254, 46, 46, 6, b) + R(162, 254, 46, 46, 6, b) + R(18, 156, 46, 82, 8, y, { r: 10 }) + R(236, 156, 46, 82, 8, y, { r: -10 }) + R(6, 226, 52, 44, 9, r) + R(242, 226, 52, 44, 9, r)
  + pino(82, 134, g) + pino(194, 134, g) + R(66, 146, 168, 112, 8, g) + E(150, 204, 26, 26, y, { d: 4 }) + `<text x="150" y="216" text-anchor="middle" font-size="34" font-weight="900" fill="${INK}">B</text>`
  + pino(100, 22, r) + pino(138, 22, r) + pino(176, 22, r) + R(84, 34, 132, 106, 8, r) + olho(124, 82, 18) + olho(178, 82, 18) + L('M104 56 L140 66 M198 56 L164 66', 8) + R(114, 110, 72, 16, 3, '#ffffff', { d: 3, w: 5 }) + L('M132 110v16 M150 110v16 M168 110v16', 3.5); };
const cogulo = () => chao() + E(116, 288, 28, 15, '#e9d2a8') + E(184, 288, 28, 15, '#e9d2a8') + P('M98 150 C84 220 80 284 150 286 C220 284 216 220 202 150Z', '#fbe9c4')
  + E(84, 224, 14, 27, '#fbe9c4', { r: 38 }) + E(222, 196, 14, 27, '#fbe9c4', { r: 36 }) + P('M22 148 C20 62 84 12 150 12 C216 12 280 62 278 148 C274 172 26 172 22 148Z', '#c2357f', { d: 12 })
  + E(92, 74, 24, 20, '#ffd9ea', { w: 4, d: 4 }) + E(176, 48, 19, 15, '#ffd9ea', { w: 4, d: 4 }) + E(222, 108, 25, 21, '#ffd9ea', { w: 4, d: 4 }) + E(134, 122, 15, 12, '#ffd9ea', { w: 4, d: 3 })
  + olho(124, 198, 17) + olho(178, 198, 17) + boca(151, 224, 24, 22) + bochecha(102, 222) + bochecha(200, 222);
const fofuria = () => { const c = '#28a9c9'; let d = ''; const N = 22; for (let i = 0; i < N * 2; i++) { const a = i / (N * 2) * Math.PI * 2 - Math.PI / 2, k = i % 2 ? 1 : 1.14; d += (i ? 'L' : 'M') + (150 + Math.cos(a) * 94 * k).toFixed(1) + ' ' + (170 + Math.sin(a) * 100 * k).toFixed(1); }
  return chao(95) + E(110, 288, 34, 17, '#f7b733') + E(190, 288, 34, 17, '#f7b733') + P('M84 92 C48 78 40 40 54 14 C66 44 94 50 116 70Z', '#fff0cf') + P('M216 92 C252 78 260 40 246 14 C234 44 206 50 184 70Z', '#fff0cf')
  + P('M66 180 C20 176 12 134 30 122 C48 128 62 146 84 156Z', c, { d: 5 }) + P('M234 180 C280 184 292 222 276 236 C256 232 240 214 218 204Z', c, { d: 5 }) + P(d + 'Z', c, { d: 13 }) + olho(150, 142, 44, 4, 4) + L('M104 86 Q150 72 194 92', 10)
  + boca(150, 206, 48, 40) + `<path d="M112 211l9 18 10-15Z M170 214l9 16 10-19Z" fill="#fff" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`; };
const gosmito = () => { const c = '#7ccb35'; return chao(110) + P('M150 60 C222 60 238 138 246 200 C252 240 288 252 280 280 C272 302 236 286 212 294 C186 304 172 288 146 296 C118 304 96 290 70 296 C38 302 14 292 22 270 C30 250 52 244 56 204 C62 138 78 60 150 60Z', c, { d: 14 })
  + E(98, 64, 34, 34, c, { d: 5 }) + E(202, 64, 34, 34, c, { d: 5 }) + olho(100, 62, 21, 4, 2) + olho(200, 62, 21, -2, 2) + boca(150, 130, 60, 44) + `<path d="M116 134 h16 v15 h-16Z" fill="#fff" stroke="${INK}" stroke-width="4"/>`
  + F(92, 214, 13, 13, '#d8f59a') + F(204, 232, 17, 17, '#d8f59a') + F(140, 246, 8, 8, '#d8f59a') + F(186, 200, 6, 6, '#d8f59a') + L('M80 128 Q76 150 74 170', 8, '#d8f59a'); };
const latao = () => { const c = '#8d9bb0', o = '#f0592a'; return chao(90) + R(96, 252, 32, 44, 6, '#5b667a') + R(172, 252, 32, 44, 6, '#5b667a') + E(108, 292, 32, 14, o) + E(192, 292, 32, 14, o)
  + L('M74 178 C36 176 26 208 38 230 M226 178 C264 170 270 140 262 122', 15) + L('M74 178 C36 176 26 208 38 230 M226 178 C264 170 270 140 262 122', 6, '#b9c4d4') + E(40, 238, 19, 19, o, { d: 5 }) + E(262, 114, 19, 19, o, { d: 5 })
  + P('M70 96 L230 96 L214 262 L86 262Z', c, { d: 12 }) + L('M92 196 L96 246 M122 196 L124 246 M178 196 L176 246 M208 196 L204 246', 5, '#5b667a') + R(94, 112, 112, 62, 26, '#1f2b3f', { d: 0 }) + F(126, 143, 14, 17, '#7df9ff') + F(174, 143, 14, 17, '#7df9ff') + F(130, 137, 4, 5, '#fff') + F(178, 137, 4, 5, '#fff')
  + R(58, 74, 184, 24, 11, '#a9b6c8', { r: -7, d: 6 }) + P('M122 74 C122 44 172 40 174 68', '#a9b6c8', { d: 4 }); };
const torradex = () => { const c = '#3fbfae'; const pao = (x, y, r) => `<g transform="rotate(${r} ${x + 34} ${y + 40})">${P(`M${x} ${y + 24} C${x - 8} ${y - 6} ${x + 76} ${y - 6} ${x + 68} ${y + 24} L${x + 66} ${y + 92} L${x + 2} ${y + 92}Z`, '#e7a14e', { d: 6 })}</g>`;
  return chao(105) + pao(72, 18, -9) + pao(158, 4, 8) + L('M104 262 V288 M196 262 V288', 17) + E(98, 291, 30, 13, '#33415c') + E(202, 291, 30, 13, '#33415c') + P('M44 128 C44 92 256 92 256 128 L264 250 C264 268 36 268 36 250Z', c, { d: 13 }) + R(72, 98, 156, 13, 6, '#1f2b3f', { d: 0, w: 4 })
  + olho(116, 158, 22) + olho(186, 158, 22) + boca(151, 194, 34, 32) + E(64, 226, 13, 13, '#f7c62f', { d: 3, w: 4 }) + E(236, 226, 13, 13, '#ef4d3c', { d: 3, w: 4 })
  + L('M40 190 C10 190 8 222 14 232 M260 176 C290 170 292 144 286 132', 10); };
const ventola = () => { const pa = a => `<g transform="rotate(${a} 150 104)">${P('M150 104 C116 78 122 30 154 30 C184 32 182 78 150 104Z', '#ffd23e', { d: 5 })}</g>`;
  return chao(80) + E(150, 288, 66, 18, '#d43d6a') + R(136, 190, 28, 60, 8, '#8d9bb0') + L('M136 222 C98 214 82 236 76 250 M164 222 C200 214 216 196 228 176', 12) + E(74, 256, 16, 16, '#d43d6a', { d: 4 }) + E(232, 168, 16, 16, '#d43d6a', { d: 4 }) + R(108, 236, 84, 44, 14, '#d43d6a')
  + F(134, 258, 7, 7, '#7df9ff') + F(150, 258, 7, 7, '#fff') + F(166, 258, 7, 7, '#7df9ff') + E(150, 104, 98, 98, '#33415c', { d: 8, w: 9 }) + [0, 72, 144, 216, 288].map(pa).join('') + E(150, 104, 44, 44, '#ffffff', { d: 6 }) + F(136, 98, 7, 10, INK) + F(166, 98, 7, 10, INK) + L('M136 118 Q151 131 166 118', 5); };
const heroi = o => chao(75) + (o.capa ? P('M112 184 C70 216 44 262 34 284 C62 276 74 292 98 282 L202 282 C224 290 238 274 262 282 C254 250 228 212 188 184Z', o.capa) : '') + R(108, 246, 34, 46, 9, o.calca) + R(158, 246, 34, 46, 9, o.calca) + E(118, 289, 28, 14, o.bota) + E(182, 289, 28, 14, o.bota)
  + P('M104 182 C94 214 96 250 104 262 L196 262 C204 250 206 214 196 182Z', o.roupa) + P('M108 190 C78 198 66 224 80 238 C96 242 106 226 116 212Z', o.roupa, { d: 5 }) + E(80, 238, 16, 16, o.luva, { d: 4 }) + P('M186 188 C214 206 236 206 248 188 L262 204 C244 232 212 236 188 218Z', o.roupa, { d: 5 }) + E(260, 188, 17, 17, o.luva, { d: 4 })
  + o.simbolo + (o.tras || '') + E(150, 112, 74, 66, o.pele, { d: 10 }) + (o.mascara ? P('M78 104 C104 84 134 98 150 100 C166 98 196 84 222 104 C220 138 178 146 150 126 C122 146 80 138 78 104Z', o.mascara, { d: 4, w: 5 }) : '') + olho(122, 114, 17) + olho(180, 114, 17) + boca(151, 146, 22, 18) + (o.frente || '');
const trovao = () => heroi({ capa: '#5b2bd9', calca: '#3b2a78', bota: '#ffcf24', roupa: '#7a4dff', luva: '#ffcf24', pele: '#a7673c', mascara: '#3b2a78',
  simbolo: P('M156 194 L132 226 L148 226 L140 252 L170 216 L153 216Z', '#ffcf24', { w: 4, d: 2 }), tras: P('M150 10 L166 28 L192 4 L196 34 L236 20 L226 52 L270 58 L240 84 L280 112 L240 122 L258 158 L214 150 L86 150 L42 158 L60 122 L20 112 L60 84 L30 58 L74 52 L64 20 L104 34 L108 4 L134 28Z', '#ffcf24', { d: 10 }),
  frente: P('M82 92 L92 54 L118 62 L132 42 L152 62 L174 42 L186 62 L210 54 L218 92 L190 76 L170 90 L150 74 L128 90 L108 76Z', '#ffcf24', { d: 4 }) });
const cacto = () => { const g = '#3da35d', e = (x, y) => L(`M${x - 7} ${y - 5}l7 5 7-5 M${x} ${y}v-9`, 3.5, '#eaffd0'); return heroi({ calca: g, bota: '#c4622d', roupa: g, luva: g, pele: '#f2c199', simbolo: e(134, 212) + e(166, 232) + e(136, 246),
  tras: P('M66 150 C48 40 96 4 150 4 C204 4 252 40 234 150 C226 186 74 186 66 150Z', g, { d: 11 }) + P('M68 96 C30 100 20 60 30 44 C44 32 54 48 52 64 C54 72 66 70 74 66Z', g, { d: 5 }) + P('M232 116 C274 112 284 76 274 60 C260 48 250 64 252 80 C248 88 236 86 226 82Z', g, { d: 5 }),
  frente: e(110, 34) + e(194, 34) + e(82, 62) + [0, 72, 144, 216, 288].map(a => `<g transform="rotate(${a} 150 18)">${E(150, 2, 10, 14, '#ff5fa2', { d: 3, w: 4 })}</g>`).join('') + E(150, 18, 9, 9, '#ffd23e', { d: 2, w: 4 }) }); };
const meteoro = () => heroi({ calca: '#27305c', bota: '#ff6a2b', roupa: '#ffffff', luva: '#ff6a2b', pele: '#ffd9b8', simbolo: E(150, 222, 20, 20, '#ff6a2b', { d: 4, w: 5 }) + L('M150 212v20 M140 222h20', 4, '#fff'),
  tras: P('M70 128 C30 116 14 72 26 26 C44 52 56 48 66 14 C82 30 92 24 108 0 C120 24 150 24 170 34 L200 90Z', '#ff6a2b', { d: 8 }) + P('M76 110 C52 96 48 74 52 58 C66 72 78 66 88 44 C98 58 112 56 126 42 L150 90Z', '#ffcf24', { d: 5, w: 4 }) + E(152, 110, 90, 82, '#27305c', { d: 9 }),
  frente: `<path d="M96 76 Q116 54 146 52" stroke="#fff" stroke-width="8" stroke-linecap="round" fill="none" opacity=".75"/>` + L('M150 50 C104 50 78 78 76 112 C76 152 108 178 150 178 C194 178 224 152 224 112 C222 78 196 50 150 50', 8, '#ff6a2b') });

export const temas = [
  { l: 'A', nome: 'Brinquedos que ganham vida', cor: '#ffc93c', t: 'À noite, os brinquedos do quarto acordam e batalham.', b: [[cordino, 'Cordino', 'dá corda e dispara'], [remendo, 'Remendo', 'costura e cura o time'], [blocao, 'Blocão', 'protege e esmaga']] },
  { l: 'B', nome: 'Monstrinhos', cor: '#8fd8c8', t: 'Você explora a floresta e faz amizade com criaturas.', b: [[cogulo, 'Cogulo', 'solta pó do sono'], [fofuria, 'Fofúria', 'morde com força'], [gosmito, 'Gosmito', 'gruda e deixa lento']] },
  { l: 'C', nome: 'Robôs de sucata', cor: '#ff9e80', t: 'Num ferro-velho, você monta robôs e troca as peças.', b: [[latao, 'Latão', 'aguenta pancada'], [torradex, 'Torradex', 'atira torrada quente'], [ventola, 'Ventola', 'empurra com vento']] },
  { l: 'D', nome: 'Heróis inventados', cor: '#a9c4ff', t: 'Uma turma de heróis atrapalhados defende o bairro.', b: [[trovao, 'Trovoada', 'raio que pula alvos'], [cacto, 'Super Cacto', 'espeta quem ataca'], [meteoro, 'Meteora', 'cai do céu em chamas']] },
];
export const svg = (f, x = '') => `<svg viewBox="-6 -8 312 324" ${x}>${f()}</svg>`;

export function pixel() {
  // Desenha ponto a ponto numa grade pequena, com poucas cores
  const W = 44, H = 44, g = Array.from({ length: H }, () => Array(W).fill(null));
  const el = (cx, cy, rx, ry, a, b, c) => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = (x + .5 - cx) / rx, v = (y + .5 - cy) / ry; if (u * u + v * v <= 1) { const s = u * .55 + v * .8; g[y][x] = s > .48 ? c : s < -.62 ? a : b; } } };
  const px = (s, x0, y0, m) => s.split('/').forEach((l, y) => [...l].forEach((k, x) => { if (m[k]) g[y0 + y][x0 + x] = m[k]; }));
  const O = ['#ffb35c', '#ff8a2b', '#d1601a'], T = '#12a594', t = '#0b7469', Y = '#f7c62f', y2 = '#c48d15', K = '#2a1b3d', Wt = '#ffffff';
  el(7, 33, 4, 4.5, ...O); el(11, 36.5, 6, 3.6, ...O); el(5, 29, 2.3, 3, ...O);
  px('.YYY..../YY.Y..../YYYYYYYY/YY.yyyyy/.YYY....', 5, 23, { Y, y: y2 });
  px('...T/..TT/.TTT/TTTT/.ttt', 13, 1, { T, t }); px('TT../TTT./.TTT/..tt', 6, 6, { T, t }); px('TTT./.TTT/..tt', 4, 13, { T, t }); px('..T./.TT./.TTT/TTTT', 19, 0, { T, t });
  el(18, 40.5, 5, 2.6, ...O); el(28, 40.5, 5, 2.6, ...O); el(23, 32, 9, 9, ...O); el(25.5, 33, 5.6, 6.5, '#fff4d0', '#ffe7b0', '#e4bd77');
  el(34, 27, 3.5, 2, ...O); el(15.5, 30, 2.2, 3.4, ...O);
  el(22, 14.5, 13, 11, ...O); el(31, 18.5, 8.5, 6.5, ...O);
  px('.WWWW./WWWKKW/WWKwKK/WWKKKK/WWKKKK/.WWKW.', 18, 9, { W: Wt, K, w: Wt }); px('.WWW./WWKKW/WKwKK/WKKKK/WKKKK/.WKW.', 27, 9, { W: Wt, K, w: Wt });
  px('K..K', 34, 16, { K }); px('KKKKKKKKKKKKK/.KWRRRRRWWRK./..KKRPPPRKK../....KKKKK....', 24, 20, { K, W: Wt, R: '#8f1f43', P: '#ff7d8a' }); px('PP', 17, 18, { P: '#ff6f61' });
  let r = ''; const at = (x, y) => g[y]?.[x];
  for (let y = -1; y <= H; y++) for (let x = -1; x <= W; x++) { const c = at(x, y) || ((at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1)) ? K : null); if (c) r += `<rect x="${x}" y="${y}" width="1.03" height="1.03" fill="${c}"/>`; }
  return `<svg viewBox="-1 -1 46 46" shape-rendering="crispEdges">${r}</svg>`;
}
