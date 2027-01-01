// Ferramentas de desenho a tinta. Uma criatura é uma lista de grupos; cada grupo ganha contorno, sombra e luz juntos.
// Espaço do desenho: 400 x 400, chão em y = 372, olhando para a direita.
export const LADO = 400;
const num = (s) => s.trim().split(/\s+/).map((p) => p.split(',').map(Number));

function curva(p, passos = 6) {
  if (p.length < 3) return p.map((q) => [...q]);
  const r = [];
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], d = p[i + 2] || c;
    for (let k = 0; k < passos; k++) {
      const t = k / passos, t2 = t * t, t3 = t2 * t;
      r.push(b.map((_, j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
    }
  }
  r.push([...p[p.length - 1]]);
  return r;
}
// tubo que afina: pontos x,y,largura
export function t(c, s, o = {}) {
  const q = curva(typeof s === 'string' ? num(s) : s), e = [], d = [];
  q.forEach(([x, y, w], i) => {
    const a = q[Math.max(0, i - 1)], b = q[Math.min(q.length - 1, i + 1)], m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = -(b[1] - a[1]) / m, ny = (b[0] - a[0]) / m; w = Math.max(0, w) / 2;
    if (i === 0 && w > 2) e.push([x - ny * -w * -0.7, y + nx * -w * 0.7 * -1]);
    e.push([x + nx * w, y + ny * w]); d.push([x - nx * w, y - ny * w]);
    if (i === q.length - 1 && w > 2) e.push([x + ny * w * 0.7, y - nx * w * 0.7]);
  });
  return { c, pts: e.concat(d.reverse()), ...o };
}
// recorte de cantos vivos; m = quanto arredonda os cantos (0 a 0.5)
export const p = (c, s, m = 0, o = {}) => ({ c, pts: typeof s === 'string' ? num(s) : s, m, ...o });
// fileira de pontas ao longo de uma linha; lado 1 ou -1
export function crista(c, s, n, comp, { incl = 0.5, lado = 1, base = 1.5, varia = 0.25, o = {} } = {}) {
  const q = curva(num(s), 12), r = [];
  let tot = 0; const ac = [0];
  for (let i = 1; i < q.length; i++) ac.push(tot += Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]));
  const em = (d) => { let i = 1; while (i < q.length - 1 && ac[i] < d) i++; const f = (d - ac[i - 1]) / (ac[i] - ac[i - 1] || 1); return q[i].map((v, j) => q[i - 1][j] + (v - q[i - 1][j]) * f); };
  for (let k = 0; k < n; k++) {
    const d = tot * (k + 0.5) / n, h = tot / n * base / 2, a = em(Math.max(0, d - h)), b = em(Math.min(tot, d + h)), m = em(d);
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, tx = (b[0] - a[0]) / L, ty = (b[1] - a[1]) / L;
    const f = Math.sin(Math.PI * (0.18 + 0.72 * (k + 0.5) / n)), w = comp * (0.55 + 0.45 * f) * (1 + varia * Math.sin(k * 2.7));
    const px = (ty * lado - tx * incl) * w, py = (-tx * lado - ty * incl) * w;
    r.push({ c, pts: [a, [m[0] + px * 0.5 - tx * L * 0.12, m[1] + py * 0.5 - ty * L * 0.12], [m[0] + px, m[1] + py], b], m: 0, ...o });
  }
  return r;
}
// risco de tinta, sem contorno
export const r = (s, c = '#120d10') => t(c, s, { liso: 1 });
// marca acesa (brasa, raio)
export const luz = (c, s) => t(c, s, { liso: 1, luz: 1 });
export const raio = (c, s) => { const q = num(s), e = [], d = []; q.forEach(([x, y, w = 3], i) => { const a = q[Math.max(0, i - 1)], b = q[Math.min(q.length - 1, i + 1)], m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / m * w / 2, ny = (b[0] - a[0]) / m * w / 2; e.push([x + nx, y + ny]); d.push([x - nx, y - ny]); }); return { c, pts: e.concat(d.reverse()), liso: 1, luz: 1 }; };
export function olho(x, y, s, c, a = 0.25) { // fenda brava: pálpebra pesada, íris acesa
  const g = (l) => l.map(([u, v]) => [x + (u * Math.cos(a) - v * Math.sin(a)) * s, y + (u * Math.sin(a) + v * Math.cos(a)) * s]);
  return [{ c: '#120d10', pts: g([[-1.35, -0.75], [1.3, -0.3], [1.1, 0.35], [0.1, 0.75], [-1, 0.35]]), liso: 1 }, { c, pts: g([[-0.85, -0.22], [0.95, -0.05], [0.6, 0.28], [0, 0.42], [-0.65, 0.18]]), liso: 1, luz: 1 }, { c: '#120d10', pts: g([[0.1, -0.15], [0.34, -0.1], [0.28, 0.34], [0.12, 0.36]]), liso: 1 }];
}
export const em = (x, y, e, a, l) => [l].flat(9).map((i) => i.g ? { ...i, g: em(x, y, e, a, i.g) } : { ...i, pts: i.pts.map(([u, v]) => [x + (u * Math.cos(a) - v * Math.sin(a)) * e, y + (u * Math.sin(a) + v * Math.cos(a)) * e]) });
export const g = (...l) => ({ g: l.flat(9) });
export const longe = (...l) => ({ g: l.flat(9), longe: 1 });

function trilha(i) {
  const q = new Path2D(), P = i.pts, m = i.m || 0;
  if (!m) { P.forEach(([x, y], k) => k ? q.lineTo(x, y) : q.moveTo(x, y)); }
  else P.forEach((b, k) => {
    const a = P[(k - 1 + P.length) % P.length], c = P[(k + 1) % P.length], e = (u, v) => [u[0] + (v[0] - u[0]) * m, u[1] + (v[1] - u[1]) * m], s = e(b, a), f = e(b, c);
    k ? q.lineTo(...s) : q.moveTo(...s); q.quadraticCurveTo(...b, ...f);
  });
  q.closePath(); return q;
}
const tela = (n) => { const c = document.createElement('canvas'); c.width = c.height = n; return c; };
let hachura;
export function desenha(lista, n = 512) {
  const fim = tela(n), x = fim.getContext('2d'), k = n / LADO, A = tela(n), a = A.getContext('2d'), B = tela(n), b = B.getContext('2d');
  if (!hachura) { hachura = tela(16); const h = hachura.getContext('2d'); h.strokeStyle = '#000'; h.lineWidth = 2; for (const d of [-16, 0, 16]) { h.beginPath(); h.moveTo(d, 16); h.lineTo(d + 16, 0); h.stroke(); } }
  // o que passa da folha encolhe por igual, com o pé sempre no mesmo chão; fim.f diz quanto encolheu
  let x0 = 400, x1 = 0, y0 = 400; (function mede(l) { for (const i of l) i.g ? mede(i.g) : Array.isArray(i) ? mede(i) : i.pts.forEach(([u, v]) => { x0 = Math.min(x0, u); x1 = Math.max(x1, u); y0 = Math.min(y0, v); }); })(lista);
  const f = Math.min(1, 384 / (x1 - x0), 364 / (372 - y0)), meio = (x0 + x1) / 2; fim.f = f; fim.caixa = [200 - (x1 - x0) * f / 2, 380 - (372 - y0) * f, (x1 - x0) * f, (372 - y0) * f + 6];
  const ajuste = (l) => l.flat(9).map((i) => i.g ? { ...i, g: ajuste(i.g) } : { ...i, pts: i.pts.map(([u, v]) => [200 + (u - meio) * f, 380 - (372 - v) * f]) }); lista = ajuste(lista);
  for (const q of [x, a, b]) { q.scale(k, k); q.lineJoin = 'miter'; q.miterLimit = 3; }
  for (const gr of lista.flat(9)) {
    const itens = (gr.g ? gr.g : [gr]).flat(9).map((i) => ({ ...i, q: trilha(i) })), corpo = itens.filter((i) => !i.liso);
    x.strokeStyle = '#120d10'; x.lineWidth = 9;
    for (const i of corpo) x.stroke(i.q);
    for (const i of corpo) { x.fillStyle = i.c; x.fill(i.q); x.lineWidth = 1.6; if (i.fio !== 0) { x.globalAlpha = 0.55; x.stroke(i.q); x.globalAlpha = 1; } }
    if (corpo.length) {
      const passe = (dx, dy, cor, alfa, modo, padrao) => { // crescente: a mancha menos ela mesma deslocada
        a.clearRect(0, 0, LADO, LADO); a.fillStyle = cor; for (const i of corpo) a.fill(i.q);
        a.globalCompositeOperation = 'destination-out'; a.translate(dx, dy); for (const i of corpo) a.fill(i.q); a.translate(-dx, -dy);
        if (padrao) { a.globalCompositeOperation = 'source-in'; a.fillStyle = a.createPattern(hachura, 'repeat'); a.fillRect(0, 0, LADO, LADO); }
        a.globalCompositeOperation = 'source-over';
        x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = alfa; x.globalCompositeOperation = modo; x.drawImage(A, 0, 0); x.restore();
      };
      for (const i of corpo) { // sombra própria de cada peça, para dar faces
        x.save(); x.clip(i.q); x.fillStyle = 'rgba(24,8,34,.34)'; const s = new Path2D(); s.rect(-50, -50, 500, 500); const mv = new Path2D(); mv.addPath(i.q, new DOMMatrix([1, 0, 0, 1, -6, -9])); s.addPath(mv); x.fill(s, 'evenodd'); x.restore();
      }
      passe(-15, -19, '#180822', 0.42, 'source-atop'); passe(-24, -30, '#000', 0.26, 'source-atop', 1); passe(4, 5, '#fff3cf', 0.5, 'source-atop');
      if (gr.longe) { b.clearRect(0, 0, LADO, LADO); b.fillStyle = '#150a20'; for (const i of corpo) b.fill(i.q); x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 0.48; x.drawImage(B, 0, 0); x.restore(); }
    }
    for (const i of itens) if (i.liso) { x.save(); if (i.luz) { x.shadowColor = i.c; x.shadowBlur = 14 * k; x.fillStyle = i.c; x.fill(i.q); x.shadowBlur = 5 * k; } x.fillStyle = i.c; x.fill(i.q); x.restore(); }
  }
  return fim;
}
