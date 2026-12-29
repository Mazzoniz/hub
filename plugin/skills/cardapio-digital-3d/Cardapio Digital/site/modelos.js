// Produtos em 3D desenhados por código. Cada modelo é uma lista de partes;
// uma parte pode sumir (tirar), aparecer (extra) ou se afastar (ver por dentro).
{
const T = THREE, PI = Math.PI, V = (x, y, z) => new T.Vector3(x, y, z);
let sem = 7; const rnd = () => (sem = (sem * 16807) % 2147483647) / 2147483647, entre = (a, b) => a + (b - a) * rnd();
const hash = (x, y, z) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1274126177); h = Math.imul(h ^ (h >>> 13), 1103515245); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
const suave = t => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;
function ruido(x, y, z) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), u = suave(x - i), v = suave(y - j), w = suave(z - k);
  const l = (dj, dk) => mix(hash(i, j + dj, k + dk), hash(i + 1, j + dj, k + dk), u);
  return mix(mix(l(0, 0), l(1, 0), v), mix(l(0, 1), l(1, 1), v), w) * 2 - 1;
}
const fbm = (x, y, z, n = 3) => { let s = 0, a = .55; while (n--) { s += a * ruido(x, y, z); x *= 2.07; y *= 2.07; z *= 2.07; a *= .5; } return s; };

/* ---------- geometria ---------- */
// normais médias por posição, para não aparecer emenda
function normais(g) {
  g.computeVertexNormals();
  const p = g.attributes.position, n = g.attributes.normal, m = new Map();
  for (let i = 0; i < p.count; i++) {
    const k = Math.round(p.getX(i) * 2e3) + ',' + Math.round(p.getY(i) * 2e3) + ',' + Math.round(p.getZ(i) * 2e3);
    const e = m.get(k) || [0, 0, 0, []]; e[0] += n.getX(i); e[1] += n.getY(i); e[2] += n.getZ(i); e[3].push(i); m.set(k, e);
  }
  for (const [x, y, z, l] of m.values()) if (l.length > 1) { const q = Math.hypot(x, y, z) || 1; for (const i of l) n.setXYZ(i, x / q, y / q, z / q); }
  return g;
}
const C = new T.Color();
// muda cada vértice; fn devolve cor opcional
function molda(g, fn) {
  const p = g.attributes.position, v = V(), c = []; let pinta = false;
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const r = fn(v, i); p.setXYZ(i, v.x, v.y, v.z); if (r) { pinta = true; C.set(r); } else C.set('#fff'); c.push(C.r, C.g, C.b); }
  if (pinta) g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
  return normais(g);
}
const cA = new T.Color(), cB = new T.Color();
const tom = (a, b, t) => cA.set(a).lerp(cB.set(b), Math.min(1, Math.max(0, t))).clone();
function torno(pts, seg = 72, n = 40) {
  const c = new T.SplineCurve(pts.map(p => new T.Vector2(...p))).getPoints(n); c.forEach(p => p.x = Math.max(0, p.x));
  return new T.LatheGeometry(c, seg);
}
const tornoReto = (pts, seg = 72) => new T.LatheGeometry(pts.map(p => new T.Vector2(...p)), seg);
const disco = (r, h, b = .06, seg = 64) => tornoReto([[0, 0], [r * .5, 0], [r - b, 0], [r - b * .3, b * .3], [r, b], [r, h - b], [r - b * .3, h - b * .3], [r - b, h], [r * .75, h], [r * .5, h], [r * .25, h], [0, h]], seg);
const tubo = (pts, r, seg = 80, fecha = false) => new T.TubeGeometry(new T.CatmullRomCurve3(pts, fecha), seg, r, 10, fecha);
function caixa(w, h, d, r = .03) { // caixa de cantos redondos
  const s = new T.Shape(), x = w / 2 - r, y = d / 2 - r;
  s.absarc(x, y, r, 0, PI / 2); s.absarc(-x, y, r, PI / 2, PI); s.absarc(-x, -y, r, PI, PI * 1.5); s.absarc(x, -y, r, PI * 1.5, PI * 2);
  const g = new T.ExtrudeGeometry(s, { depth: h - r, bevelSize: r * .5, bevelThickness: r * .5, bevelSegments: 2, curveSegments: 4 });
  return g.translate(0, 0, -(h - r) / 2).rotateX(PI / 2);
}

/* ---------- texturas e materiais ---------- */
function tela(w, h, fn, rep) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
  if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...rep); } return t;
}
let graoC;
function grao(rx, ry) { // relevo fino, compartilhado
  graoC ||= (() => { const n = 128, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), d = x.createImageData(n, n);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = i / n * PI * 2, b = j / n * PI * 2, v = 128 + 120 * fbm(Math.cos(a) * 3 + 9, Math.sin(a) * 3 + Math.cos(b) * 3, Math.sin(b) * 3 + 5, 4); d.data.set([v, v, v, 255], (j * n + i) * 4); }
    x.putImageData(d, 0, 0); return c; })();
  const t = new T.CanvasTexture(graoC); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); return t;
}
const mat = (cor, o = {}) => new ('clearcoat' in o ? T.MeshPhysicalMaterial : T.MeshStandardMaterial)({ color: cor, roughness: .6, ...o });
const pint = (o = {}) => mat('#fff', { vertexColors: true, ...o });
const vidro = () => new T.MeshPhysicalMaterial({ color: '#fff', roughness: .04, metalness: 0, transparent: true, opacity: .2, envMapIntensity: 2.2, depthWrite: false, clearcoat: 1, side: T.DoubleSide });
function M(g, m, sombra = true) { const o = new T.Mesh(g, m); o.castShadow = sombra; o.receiveShadow = true; return o; }
const G = (...f) => { const g = new T.Group(); g.add(...f); return g; };
// muitas cópias da mesma peça num desenho só
function copias(g, m, n, fn) {
  const o = new T.InstancedMesh(g, m, n), d = new T.Object3D(), c = new T.Color(); o.castShadow = o.receiveShadow = true;
  for (let i = 0; i < n; i++) { d.position.set(0, 0, 0); d.rotation.set(0, 0, 0); d.scale.setScalar(1); const k = fn(d, i); d.updateMatrix(); o.setMatrixAt(i, d.matrix); if (k) o.setColorAt(i, c.set(k)); }
  return o;
}
const doLista = l => l[Math.floor(rnd() * l.length)];

/* ---------- ingredientes ---------- */
const paoTopo = (gerg = true) => {
  const perfil = [[0, .02], [.6, 0], [.93, .02], [1.04, .13], [1.03, .3], [.88, .5], [.6, .65], [.3, .72], [0, .74]];
  const g = molda(torno(perfil, 80, 48), v => {
    const n = fbm(v.x * 1.3, v.y * 1.3, v.z * 1.3); v.multiplyScalar(1 + n * .025);
    return v.y < .035 ? '#f3d9a4' : tom(tom('#f0c882', '#cd7a26', (v.y - .05) / .16), '#a9551a', (v.y - .3) / .5 + n * .35);
  });
  const f = [M(g, pint({ roughness: .38, clearcoat: .55, clearcoatRoughness: .35, bumpMap: grao(6, 3), bumpScale: .4 }))];
  if (gerg) {
    const r = new T.Raycaster(), alvo = new T.Mesh(g, new T.MeshBasicMaterial({ side: T.DoubleSide }));
    f.push(copias(new T.SphereGeometry(.036, 8, 6).scale(.62, .4, 1), mat('#fff', { roughness: .5 }), 120, d => {
      const a = rnd() * PI * 2, q = Math.sqrt(rnd()) * .86; r.set(V(Math.cos(a) * q, 2, Math.sin(a) * q), V(0, -1, 0));
      const h = r.intersectObject(alvo)[0]; if (h) { d.position.copy(h.point); d.quaternion.setFromUnitVectors(V(0, 1, 0), h.face.normal.y < 0 ? h.face.normal.clone().negate() : h.face.normal); d.rotateY(rnd() * PI); }
      return doLista(['#fbeecb', '#f6e0ae', '#fff5dc']);
    }));
  }
  return G(...f);
};
const paoBase = () => M(molda(torno([[0, 0], [.7, 0], [.94, .03], [1.03, .14], [1.0, .25], [.9, .29], [.5, .3], [0, .3]], 80, 36), v => {
  const n = fbm(v.x * 1.5, v.y, v.z * 1.5); v.multiplyScalar(1 + n * .02); return v.y > .275 ? '#f5dcaa' : tom('#b5651f', '#dc9a4a', v.y / .28 + n * .3);
}), pint({ roughness: .5, clearcoat: .25, clearcoatRoughness: .5, bumpMap: grao(6, 2), bumpScale: .4 }));
const carne = (r = 1.04) => M(molda(torno([[0, 0], [.6, 0], [.92, .02], [1, .1], [.96, .19], [.6, .22], [0, .21]].map(([x, y]) => [x * r, y]), 110, 44), v => {
  const a = Math.atan2(v.z, v.x), b = fbm(Math.cos(a) * 2.6, 3, Math.sin(a) * 2.6), n = fbm(v.x * 7, v.y * 7, v.z * 7, 3), q = Math.hypot(v.x, v.z);
  const k = 1 + (q > .5 ? b * .07 : 0) + n * .025; v.x *= k; v.z *= k; v.y += n * .035;
  return tom('#5b2d17', n > 0 ? '#8a4a26' : '#2b1209', Math.abs(n) * 1.9);
}), pint({ roughness: .52, clearcoat: .35, clearcoatRoughness: .45, bumpMap: grao(9, 4), bumpScale: 1.6 }));
const frangoFrito = () => M(molda(torno([[0, 0], [.6, -.01], [.95, .03], [1.08, .16], [1, .31], [.6, .36], [0, .35]], 150, 66), v => {
  const a = Math.atan2(v.z, v.x), b = fbm(Math.cos(a) * 1.8, 8, Math.sin(a) * 1.8), n = fbm(v.x * 5.5 + 3, v.y * 6, v.z * 5.5, 4), c = Math.abs(fbm(v.x * 9, v.y * 9, v.z * 9 + 4, 2));
  const k = 1 + b * .13 + n * .08; v.x *= k; v.z *= k; v.y += n * .11 + c * .06;
  return tom(tom('#9c4a10', '#dd8c2c', n * 1.3 + .55), '#f6bf62', c * 1.7 - .25);
}), pint({ roughness: .72, bumpMap: grao(14, 6), bumpScale: 2.2 }));
const queijo = (giro = .4, cor = '#ff9a00') => {
  const g = new T.BoxGeometry(1.86, .045, 1.86, 34, 1, 34);
  const o = M(molda(g, v => { const q = Math.hypot(v.x, v.z), d = Math.max(0, q - .92); v.y -= d * d * 1.5 + d * .55; const k = 1 - d * .28; v.x *= k; v.z *= k; v.y += fbm(v.x * 2, 1, v.z * 2) * .012; }), mat(cor, { roughness: .34, clearcoat: .4, clearcoatRoughness: .3 }));
  o.rotation.y = giro; return G(o);
};
const alface = (tomC = 0) => {
  const f = [];
  for (let k = 0; k < 2; k++) {
    const g = new T.RingGeometry(.02, 1.16, 180, 14).rotateX(-PI / 2), fase = k * 2 + tomC;
    f.push(M(molda(g, v => {
      const a = Math.atan2(v.z, v.x), q = Math.hypot(v.x, v.z), b = Math.max(0, (q - .62) / .54), w = fbm(Math.cos(a) * 3 + fase, 2, Math.sin(a) * 3, 2);
      v.y = Math.sin(a * 13 + fase * 3 + w * 5) * .085 * b + Math.sin(a * 29 + w * 6) * .035 * b * b - b * b * .1 + k * .05; const r = 1 + w * .1 * b; v.x *= r; v.z *= r;
      return tom('#a8d250', tom('#6fb52e', '#3f8f1f', w + .4), b * 1.1 + .05);
    }), pint({ side: T.DoubleSide, roughness: .45, clearcoat: .25, clearcoatRoughness: .4 })));
  }
  return G(...f);
};
let texTomate;
const tomate = () => {
  texTomate ||= tela(256, 256, (x, w) => {
    x.fillStyle = '#d92a1a'; x.fillRect(0, 0, w, w); x.translate(128, 128); x.fillStyle = '#ec5138'; x.beginPath(); x.arc(0, 0, 112, 0, 7); x.fill();
    for (let i = 0; i < 6; i++) { x.save(); x.rotate(i * PI / 3); x.fillStyle = '#c9301d'; x.beginPath(); x.ellipse(64, 0, 35, 27, 0, 0, 7); x.fill(); x.fillStyle = '#f6cf7a'; for (let j = 0; j < 7; j++) { x.beginPath(); x.ellipse(44 + (j % 4) * 13, (j % 2 ? 11 : -11) + (j % 3) * 3, 5, 3, j, 0, 7); x.fill(); } x.restore(); }
    x.fillStyle = '#f58a6c'; x.beginPath(); x.arc(0, 0, 19, 0, 7); x.fill();
  });
  const lado = mat('#cf2415', { roughness: .25, clearcoat: .8 }), face = mat('#fff', { map: texTomate, roughness: .22, clearcoat: .7, clearcoatRoughness: .2 });
  return G(...[0, 1, 2].map(i => { const o = M(new T.CylinderGeometry(.53, .53, .09, 48), [lado, face, face]); const a = i * 2.09 + .4; o.position.set(Math.cos(a) * .5, .045 + i * .012, Math.sin(a) * .5); o.rotation.set(.03 * (i - 1), i, .03); return o; }));
};
const cebola = () => G(...[[.42, .3, .1], [.36, -.45, .25], [.46, .05, -.5], [.26, .3, .1], [.22, -.45, .25], [.3, .05, -.5]].map(([r, x, z], i) => { const o = M(new T.TorusGeometry(r, .036, 10, 48).scale(1, 1, 1.5), mat(i % 2 ? '#f4dff0' : '#a8407f', { roughness: .25, clearcoat: .5 })); o.rotation.x = PI / 2; o.position.set(x, .05 + (i % 3) * .014, z); return o; }));
const picles = () => G(...[0, 1, 2, 3].map(i => {
  const g = molda(new T.CylinderGeometry(.27, .27, .06, 48, 1), v => { const a = Math.atan2(v.z, v.x), q = Math.hypot(v.x, v.z); if (q > .1) { const k = 1 + Math.sin(a * 14) * .025; v.x *= k; v.z *= k; } return q > .1 ? '#5f7d1c' : '#c3cc62'; });
  const o = M(g, pint({ roughness: .25, clearcoat: .7 })), a = i * PI / 2 + .6; o.position.set(Math.cos(a) * .56, .035, Math.sin(a) * .56); o.rotation.x = .04; return o; }));
const molho = (cor = '#f08a3c') => M(molda(torno([[0, 0], [.6, 0], [.84, .01], [.9, .04], [.82, .07], [0, .075]], 90, 20), v => {
  const a = Math.atan2(v.z, v.x), k = 1 + fbm(Math.cos(a) * 2.4, 1, Math.sin(a) * 2.4) * .16; v.x *= k; v.z *= k; const q = Math.hypot(v.x, v.z); if (q > .9) v.y -= (q - .9) * .9;
}), mat(cor, { roughness: .2, clearcoat: .8, clearcoatRoughness: .15 }));
const bacon = () => {
  const tx = tela(256, 64, (x, w, h) => { const c = ['#a8341f', '#f0b48e', '#8f2817', '#c4482c', '#f5c6a2', '#97301b']; c.forEach((k, i) => { x.fillStyle = k; x.beginPath(); x.moveTo(0, h); for (let a = 0; a <= w; a += 8) x.lineTo(a, i * 11 + Math.sin(a / 26 + i) * 4); x.lineTo(w, h); x.fill(); }); });
  return G(...[0, 1, 2].map(i => { const g = molda(new T.BoxGeometry(2.36, .035, .44, 70, 1, 6), v => { v.y += Math.sin(v.x * 7.5 + i * 2) * .055 + Math.sin(v.z * 7 + i) * .02; const d = Math.max(0, Math.abs(v.x) - .95); v.y -= d * d * 1.6; });
    const o = M(g, mat('#fff', { map: tx, roughness: .35, clearcoat: .6, clearcoatRoughness: .25 })); o.position.set(0, .08 + i * .02, (i - 1) * .44); o.rotation.y = (i - 1) * .16; return o; }));
};
const ovo = () => {
  const c = M(molda(torno([[0, 0], [.7, 0], [.95, .015], [1, .035], [.9, .06], [0, .08]], 90, 20), v => { const a = Math.atan2(v.z, v.x), b = fbm(Math.cos(a) * 1.7 + 4, 5, Math.sin(a) * 1.7), k = 1 + b * .26, q = Math.hypot(v.x, v.z); v.x *= k; v.z *= k; const r = Math.hypot(v.x, v.z); if (r > .95) v.y -= (r - .95) * .5; return tom('#fffdf5', '#d99a4e', (q - .9) * 6); }), pint({ roughness: .25, clearcoat: .6 }));
  const g = M(new T.SphereGeometry(.34, 32, 16, 0, PI * 2, 0, PI / 2).scale(1, .55, 1), mat('#ffae0d', { roughness: .15, clearcoat: 1 })); g.position.set(.12, .07, .1); return G(c, g);
};
const folha = (cor = '#2f7d2a', cor2 = '#57a83c') => molda(new T.PlaneGeometry(.34, .5, 8, 12).rotateX(-PI / 2), v => { const t = v.z / .25; v.x *= Math.sqrt(Math.max(0, 1 - t * t)) * (t > 0 ? 1 : .85); v.y = -v.x * v.x * 1.6 + Math.sin(t * 2) * .05 + .05; return tom(cor, cor2, Math.abs(v.x) * 6); });
const CONF = ['#ff4d6d', '#ffd23f', '#38b6ff', '#7bd389', '#ffffff', '#ff8c42'];
const morangoMeio = () => {
  const p = torno([[0, -.3], [.12, -.22], [.24, 0], [.25, .13], [.14, .22], [0, .22]], 30, 20), o = M(p, mat('#e0162b', { roughness: .25, clearcoat: .8 }));
  const s = copias(new T.SphereGeometry(.016, 6, 5), mat('#f7d56a'), 34, (d, i) => { const y = -.2 + (i % 6) * .066, a = i * 2.4, r = Math.min(.25, .1 + (y + .25) * .62) - Math.max(0, y - .1) * .5; d.position.set(Math.cos(a) * r, y, Math.sin(a) * r); d.scale.y = 1.5; });
  const f = M(new T.ConeGeometry(.17, .07, 6), mat('#3f9b34')); f.position.y = .24; return G(o, s, f);
};

/* ---------- montagem ---------- */
// h = altura na pilha; sem h = peça solta em pos; ex = para onde vai ao abrir
const P = (id, nome, obj, o = {}) => ({ id, nome, obj, h: 0, pos: [0, 0, 0], ex: [0, 0, 0], ...o });
const copo = (rb, rt, h) => M(tornoReto([[0, 0], [rb * .8, 0], [rb, .05], [rt, h], [rt + .03, h + .02], [rt - .02, h + .02], [rb - .05, .12], [0, .12]], 64), vidro(), false);
const canudo = (c1, c2, h) => { const tx = tela(32, 64, (x, w, a) => { x.fillStyle = c1; x.fillRect(0, 0, w, a); x.fillStyle = c2; for (let i = -2; i < 3; i++) { x.beginPath(); x.moveTo(0, i * 32); x.lineTo(w, i * 32 + 32); x.lineTo(w, i * 32 + 48); x.lineTo(0, i * 32 + 16); x.fill(); } }, [1, 9]); return M(new T.CylinderGeometry(.06, .06, h, 16, 1, true), mat('#fff', { map: tx, side: T.DoubleSide, roughness: .35 })); };

const MODELOS = {
  burger: () => ({ inclina: .2, partes: [
    P('base', 'Pão brioche', paoBase(), { h: .25 }), P('molho', 'Molho da casa', molho(), { h: .04 }),
    P('alface', 'Alface fresca', alface(), { h: .11 }), P('tomate', 'Tomate', tomate(), { h: .1 }),
    P('carne', 'Carne 90 g', carne(), { h: .21 }), P('queijo', 'Queijo', queijo(.5), { h: .035 }),
    P('carne2', 'Carne 90 g', carne(1.01), { h: .21 }), P('queijo2', 'Queijo', queijo(1.25), { h: .035 }),
    P('carne3', 'Mais carne', carne(1.02), { h: .22, off: true }), P('bacon', 'Bacon', bacon(), { h: .11, off: true }),
    P('ovo', 'Ovo frito', ovo(), { h: .1, off: true }), P('picles', 'Picles', picles(), { h: .05 }),
    P('cebola', 'Cebola roxa', cebola(), { h: .03 }), P('topo', 'Pão com gergelim', paoTopo(), { h: .74 }) ] }),
  frango: () => ({ inclina: .2, partes: [
    P('base', 'Pão brioche', paoBase(), { h: .25 }), P('molho', 'Maionese da casa', molho('#fbeec6'), { h: .02 }),
    P('picles', 'Picles', picles(), { h: .05 }), P('frango', 'Sobrecoxa empanada', frangoFrito(), { h: .35 }),
    P('queijo', 'Queijo', queijo(.6, '#ffab12'), { h: .035 }), P('bacon', 'Bacon', bacon(), { h: .11, off: true }),
    P('tomate', 'Tomate', tomate(), { h: .1, off: true }), P('alface', 'Alface fresca', alface(3), { h: .12 }),
    P('topo', 'Pão brioche', paoTopo(false), { h: .74 }) ] }),
  pizza: () => {
    const R = 1.5, ps = [], massa = [], queijos = [], peps = [], olivas = [], folhas = [], cogs = [], dirs = [];
    const tQ = tela(512, 512, (x, w) => { x.fillStyle = '#f2b544'; x.fillRect(0, 0, w, w); for (let i = 0; i < 260; i++) { const g = x.createRadialGradient(0, 0, 0, 0, 0, 1), r = entre(8, 46); g.addColorStop(0, doLista(['#ffe9a8cc', '#fff0c0bb', '#e07a24aa', '#d9541faa', '#c9731e88'])); g.addColorStop(1, '#f2b54400'); x.save(); x.translate(rnd() * w, rnd() * w); x.scale(r, r * entre(.6, 1)); x.fillStyle = g; x.fillRect(-1, -1, 2, 2); x.restore(); } });
    const mBorda = pint({ roughness: .65, bumpMap: grao(4, 4), bumpScale: 1 }), mQ = mat('#fff', { map: tQ, roughness: .3, clearcoat: .45, clearcoatRoughness: .3 });
    const mP = pint({ roughness: .32, clearcoat: .5, side: T.DoubleSide }), mO = mat('#2b2430', { roughness: .25, clearcoat: .6 }), mF = pint({ side: T.DoubleSide, roughness: .45 }), mC = mat('#e9d6b6', { roughness: .6 });
    const gPep = molda(torno([[0, 0], [.13, .005], [.19, .05], [.215, .09], [.2, .085], [.12, .035], [0, .03]], 36, 24), v => tom('#b5301b', '#64100a', Math.hypot(v.x, v.z) * 5.5 - .55 + fbm(v.x * 14, v.y * 9, v.z * 14, 2) * .7));
    const n = 8, L = PI * 2 / n, gap = .005;
    for (let i = 0; i < n; i++) {
      const fat = new T.Group(), a0 = i * L + gap, a1 = (i + 1) * L - gap, am = (a0 + a1) / 2;
      // base + borda: malha polar com perfil fechado
      const perf = [[.02, .02], [1.18, .02], [1.36, 0], [1.5, .07], [1.53, .17], [1.47, .27], [1.36, .29], [1.27, .22], [1.22, .12], [.02, .12]];
      const c = new T.SplineCurve(perf.map(p => new T.Vector2(...p))).getPoints(46), g = new T.LatheGeometry(c, 16, a0, a1 - a0);
      fat.add(M(molda(g, v => { const f = fbm(v.x * 2.2, v.y * 2.2 + 3, v.z * 2.2), q = Math.hypot(v.x, v.z); if (q > 1.2) { v.y *= 1 + f * .3; const k = 1 + f * .035; v.x *= k; v.z *= k; } return tom(tom('#e8b068', '#c67a2e', v.y * 3 + f * .7), '#5a2a10', f * 2.2 - .75); }), Object.assign(mBorda, { side: T.DoubleSide })));
      const gq = new T.RingGeometry(.02, 1.3, 14, 22, PI / 2 - a1, a1 - a0).rotateX(PI / 2).scale(1, 1, 1);
      { const uv = gq.attributes.uv, p = gq.attributes.position; for (let k = 0; k < p.count; k++) uv.setXY(k, p.getX(k) / 3 + .5, p.getZ(k) / 3 + .5); }
      const mq = Object.assign(mQ, { side: T.DoubleSide });
      fat.add(M(molda(gq, v => { const q = Math.hypot(v.x, v.z); const f = fbm(v.x * 3, 2, v.z * 3), k = 1 + (q > 1.1 ? f * .08 : 0); v.x *= k; v.z *= k; v.y = .15 + f * .035 + (q > 1.24 ? -.03 : 0); }), mq));
      const pt = (r, da, y) => V(Math.sin(am + da) * r, y, Math.cos(am + da) * r);
      const poe = (l, g, m, r, da, y, rx = 0) => { const o = M(g, m); o.position.copy(pt(r, da, y)); o.rotation.set(rx + entre(-.08, .08), rnd() * 6, entre(-.08, .08)); fat.add(o); l.push(o); };
      poe(peps, gPep, mP, i % 2 ? 1.05 : .98, .17, .155); if (i % 2) poe(peps, gPep, mP, .6, .02, .155); else { poe(peps, gPep, mP, .88, -.22, .155); poe(folhas, folha(), mF, .52, 0, .17); }
      poe(olivas, new T.TorusGeometry(.068, .034, 8, 20).rotateX(PI / 2), mO, i % 2 ? .98 : .72, i % 2 ? -.2 : .2, .19);
      if (i % 3 == 0) poe(folhas, folha(), mF, 1.13, -.03, .2);
      poe(cogs, caixa(.26, .05, .16, .06), mC, .82, i % 2 ? -.22 : .2, .2); poe(cogs, caixa(.24, .05, .15, .06), mC, 1.16, -.02, .21);
      massa.push(fat); dirs.push([Math.sin(am), Math.cos(am)]);
      ps.push(P('fatia' + i, i == 6 ? 'Longa fermentação' : i == 1 ? 'Muçarela' : '', fat, { ex: [Math.sin(am) * .42, 0, Math.cos(am) * .42], sempre: true }));
    }
    const grupo = (id, nome, l, off) => P(id, nome, new T.Group(), { sub: l, off });
    return { inclina: .92, altura: 2.9, meio: .1, larg: 3.1, partes: [...ps, grupo('pep', '', peps), grupo('azeitona', '', olivas), grupo('manjericao', '', folhas), grupo('cogumelo', '', cogs, true)] };
  },
  fritas: () => {
    const tx = tela(512, 256, (x, w, h) => { x.fillStyle = '#e5281b'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff4dc'; for (let i = 0; i < 16; i += 2) x.fillRect(i * 32, 0, 32, h); });
    // caixa: paredes que abrem para cima, frente mais baixa em curva
    const parede = (dentro) => molda(new T.CylinderGeometry(1, 1, 1, 96, 14, true), v => {
      const a = Math.atan2(v.z, v.x), t = v.y + .5, e = 5, ca = Math.cos(a), sa = Math.sin(a), q = 1 / Math.pow(Math.abs(ca) ** e + Math.abs(sa) ** e, 1 / e), topo = 1.35 - .42 * Math.max(0, sa) ** 2 * (1 - ca * ca) + .2 * Math.max(0, -sa);
      const s = .72 + t * .26 - (dentro ? .025 : 0); v.set(ca * q * s, t * topo, sa * q * (s * .56));
    });
    const fora = M(parede(0), mat('#fff', { map: tx, roughness: .55, side: T.FrontSide })), den = M(parede(1), mat('#fff6e4', { roughness: .8, side: T.BackSide }));
    const fundo = M(new T.BoxGeometry(1.3, .03, .74), mat('#fff6e4')); fundo.position.y = .02;
    const gB = molda(caixa(.17, 1.45, .17, .035), v => { v.x += fbm(v.x * 4, v.y * 2, v.z * 4) * .03; v.z += fbm(v.x * 4 + 7, v.y * 2, v.z * 4) * .03; return tom('#ffd766', '#d58a1c', Math.abs(v.y) * 1.9 - .95 + fbm(v.x * 9, v.y * 4, v.z * 9) * .5); });
    const camada = (n, z, y, cor) => copias(gB, pint({ roughness: .5, bumpMap: grao(2, 2), bumpScale: .5 }), n, (d, i) => { const u = n > 1 ? i / (n - 1) * 2 - 1 : 0; const a = -u * .2 + entre(-.05, .05), b = z * .3 + entre(-.04, .04), k = entre(.86, 1.12) * y, t = 1.45 * k / 2; d.rotation.set(b, 0, a); d.position.set(u * .5, .08, z * .8).add(V(0, t, 0).applyEuler(d.rotation)); d.scale.y = k; return doLista(['#fff', '#fff3d8', '#ffe9bd']); });
    const ched = M(molda(new T.SphereGeometry(1, 60, 30, 0, PI * 2, 0, PI / 1.7), v => { const a = Math.atan2(v.z, v.x), f = fbm(v.x * 2.4, v.y * 2, v.z * 2.4), pinga = Math.max(0, Math.sin(a * 7 + f * 3)); v.x *= .76 + f * .1; v.z *= .5 + f * .1; v.y = v.y * .3 + f * .16 - (v.y < .3 ? pinga * .34 : 0); }), mat('#ffa311', { roughness: .18, clearcoat: .9, clearcoatRoughness: .15, side: T.DoubleSide }));
    const bits = copias(caixa(.11, .07, .1, .02), mat('#fff', { roughness: .4, clearcoat: .5 }), 34, d => { const a = rnd() * 7, q = Math.sqrt(rnd()); d.position.set(Math.cos(a) * q * .62, .3 - q * q * .14 + entre(0, .06), Math.sin(a) * q * .36); d.rotation.set(rnd() * 6, rnd() * 6, 0); return doLista(['#a5321d', '#c9563a', '#e79a78', '#7f2314']); });
    return { inclina: .2, altura: 2.5, meio: 1.15, larg: 2, exAlt: 4.1, partes: [
      P('caixa', 'Caixa de papel', G(fora, den, fundo), { ex: [0, -.45, 0], sempre: true }), P('b1', '', camada(9, -.3, 1.2), { ex: [0, .7, -.5], sempre: true }), P('b2', 'Frita duas vezes', camada(9, -.1, 1.12), { ex: [0, .5, -.12], sempre: true }),
      P('b3', '', camada(9, .1, 1.0), { ex: [0, .3, .2], sempre: true }), P('b4', '', camada(8, .28, .84), { ex: [0, .12, .5], sempre: true }),
      P('cheddar', 'Cheddar cremoso', ched, { pos: [0, 1.75, .02], ex: [0, 1.05, 0], off: true }), P('baconbits', 'Bacon em cubos', bits, { pos: [0, 1.76, .02], ex: [0, 1.35, 0], off: true }) ] };
  },
  dog: () => {
    const curva = (x) => x * x * .045;
    const pao = lado => M(molda(new T.CapsuleGeometry(.5, 2.5, 20, 44).rotateZ(PI / 2), v => { const n = fbm(v.x * 1.4, v.y * 1.4, v.z * 1.4 + lado); v.y *= .78; v.z = v.z * .62; if (v.z * lado < 0) v.z *= .35; v.z += lado * .42; v.y += curva(v.x); v.multiplyScalar(1 + n * .025); const q = Math.max(0, v.y); return v.z * lado < .36 && v.y > -.1 ? '#f8e2b2' : tom('#eab769', '#b9661f', q * 1.7 + n * .4 + .25); }), pint({ roughness: .42, clearcoat: .4, clearcoatRoughness: .4, roughnessMap: null }));
    const fundo = M(molda(new T.CapsuleGeometry(.4, 2.4, 12, 32).rotateZ(PI / 2), v => { v.y = v.y * .4 - .22 + curva(v.x); return '#d9964a'; }), pint());
    const sals = () => M(molda(new T.CapsuleGeometry(.235, 3.0, 20, 40).rotateZ(PI / 2), v => { v.y += curva(v.x); return tom('#b3401f', '#d8663a', fbm(v.x * 3, v.y * 3, v.z * 3) + .4); }), pint({ roughness: .22, clearcoat: .9, clearcoatRoughness: .18 }));
    const zig = (cor, f, amp, y) => { const p = []; for (let i = 0; i <= 60; i++) { const x = -1.5 + i * .05; p.push(V(x, y + curva(x) - Math.abs(Math.sin(i * f)) * .03, Math.sin(i * f + (amp < 0 ? PI : 0)) * Math.abs(amp))); } const g = tubo(p, .058, 240); return M(g, mat(cor, { roughness: .16, clearcoat: 1, clearcoatRoughness: .1 })); };
    const milho = copias(new T.SphereGeometry(.075, 12, 10), mat('#fff', { roughness: .3, clearcoat: .6 }), 74, (d, i) => { const x = entre(-1.5, 1.5), z = entre(-.33, .33); d.position.set(x, .3 + curva(x) - Math.abs(z) * .15 + entre(0, .06), z); d.rotation.set(rnd() * 6, rnd() * 6, 0); if (i % 3) d.scale.set(1, .8, .75); return i % 3 ? '#ffce2e' : '#6fae3a'; });
    const palha = copias(caixa(.026, .5, .026, .008), mat('#fff', { roughness: .55 }), 260, d => { const x = entre(-1.45, 1.45), z = entre(-.32, .32); d.position.set(x, .43 + curva(x) - z * z * .9 + entre(0, .15), z); d.rotation.set(PI / 2 + entre(-.5, .5), entre(-3, 3), entre(-3, 3)); d.scale.y = entre(.5, 1.05); return doLista(['#ffd873', '#f3b83f', '#ffe7a3', '#e09c2a']); });
    return { inclina: .72, altura: 1.7, meio: .1, larg: 3.7, exAlt: 3.3, giroIni: -.3, partes: [
      P('pao1', 'Pão macio', pao(1), { pos: [0, 0, 0], ex: [0, -.5, .55], sempre: true }), P('pao2', '', pao(-1), { ex: [0, -.5, -.45], sempre: true }), P('pao3', '', fundo, { ex: [0, -.65, 0], sempre: true }),
      P('salsicha', 'Salsicha grande', sals(), { pos: [0, .12, 0], ex: [0, -.05, 0] }), P('salsicha2', 'Mais uma salsicha', sals(), { pos: [0, .34, .02], ex: [0, .1, 0], off: true, sobe: .22 }),
      P('milho', 'Milho e ervilha', milho, { ex: [0, .32, 0] }), P('palha', 'Batata palha', palha, { ex: [0, .68, 0] }),
      P('ketchup', 'Ketchup', zig('#cf1410', .55, .2, .66), { ex: [0, 1.05, 0] }), P('mostarda', 'Mostarda', zig('#ffc400', .55, -.2, .69), { ex: [0, 1.38, 0] }) ] };
  },
  shake: () => {
    const liq = mat('#f7a3b8', { roughness: .35, clearcoat: .3 }), l = M(tornoReto([[0, .13], [.43, .13], [.66, 1.72], [.5, 1.78], [0, 1.8]], 64), liq);
    const calda = mat('#c2183c', { roughness: .15, clearcoat: 1, side: T.DoubleSide }), fio = [];
    for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2, h = entre(.35, 1), p = []; for (let k = 0; k <= 8; k++) { const y = 1.74 - k / 8 * h, r = .435 + (y - .13) * .145; p.push(V(Math.cos(a + Math.sin(k * .5 + i) * .06) * r, y, Math.sin(a + Math.sin(k * .5 + i) * .06) * r)); } fio.push(M(tubo(p, entre(.022, .042), 24), calda, false)); }
    const esp = []; for (let i = 0; i <= 150; i++) { const t = i / 150, a = t * PI * 2 * 3.6, r = .5 * (1 - t) ** .8 + .01; esp.push(V(Math.cos(a) * r, t * .78, Math.sin(a) * r)); }
    const chant = M((() => { const c = new T.CatmullRomCurve3(esp), g = new T.TubeGeometry(c, 260, 1, 20), p = g.attributes.position, v = V(), o = V(); for (let i = 0; i <= 260; i++) { c.getPointAt(i / 260, o); const e = .2 * (1 - i / 260 * .72) * Math.min(1, i / 14 + .3); for (let j = 0; j <= 20; j++) { const k = i * 21 + j; v.fromBufferAttribute(p, k).sub(o).multiplyScalar(e * (1 + .16 * Math.sin(j / 20 * PI * 2 * 5))).add(o); p.setXYZ(k, v.x, v.y, v.z); } } return normais(g); })(), mat('#fffaf0', { roughness: .5, clearcoat: .2 }));
    const meio = M(new T.ConeGeometry(.5, .7, 24).translate(0, .3, 0), mat('#fffaf0'));
    const cer = G(M(new T.SphereGeometry(.17, 32, 24).scale(1, .92, 1), mat('#c4001f', { roughness: .08, clearcoat: 1 })), M(tubo([V(0, .13, 0), V(.04, .34, 0), V(.16, .52, .03)], .013, 16), mat('#6d7a22')));
    const gran = copias(new T.CapsuleGeometry(.017, .07, 4, 8), mat('#fff', { roughness: .3 }), 90, d => { const t = rnd() * .8, a = rnd() * 7, r = .62 * (1 - t) ** .8 + .05; d.position.set(Math.cos(a) * r, t * .78 + .08, Math.sin(a) * r); d.rotation.set(rnd() * 6, rnd() * 6, 0); return doLista(CONF); });
    const can = canudo('#fff', '#e5213c', 2.5); can.rotation.z = -.2; 
    return { inclina: .2, altura: 3.35, meio: 1.55, larg: 1.7, exAlt: 4.7, cor: c => liq.color.set(c), partes: [
      P('liquido', 'Batido na hora', G(l), { sempre: true }), P('calda', '', G(...fio)), P('canudo', '', can, { pos: [.36, 1.95, -.2], ex: [.55, .5, 0] }), P('chantili', 'Chantili', G(chant, meio), { pos: [0, 1.86, 0], ex: [0, .45, 0], h2: .74 }),
      P('granulado', 'Granulado', gran, { pos: [0, 1.86, 0], ex: [0, .75, 0], off: true }), P('cereja', 'Cereja', cer, { pos: [0, 2.74, 0], ex: [0, .95, 0], cai: ['chantili', .72] }), P('copo', 'Copo 400 ml', copo(.5, .74, 1.9), { sempre: true, ex: [0, -.35, 0], vidro: true }) ] };
  },
  acai: () => {
    const tig = M(molda(tornoReto([[0, 0], [.45, 0], [.5, .04], [.85, .25], [1.15, .6], [1.27, .98], [1.25, 1.02], [1.2, .98], [1.07, .62], [.8, .33], [0, .2]], 80), v => { const f = fbm(v.x * 5, v.y * 14, v.z * 5), d = Math.hypot(v.x, v.z); return tom('#5b321a', '#9a6233', f + .35); }), pint({ roughness: .5, bumpMap: grao(8, 5), bumpScale: 1.6 }));
    const mass = M(molda(torno([[1.17, .74], [1.1, .92], [.85, 1.05], [.45, 1.15], [0, 1.18]].reverse(), 90, 40), v => { const a = Math.atan2(v.z, v.x), q = Math.hypot(v.x, v.z); v.y += Math.sin(q * 11 + a) * .025 + fbm(v.x * 2.5, 1, v.z * 2.5) * .06; return tom('#3c0f3f', '#6a2168', fbm(v.x * 4, v.y * 4, v.z * 4) + .4); }), pint({ roughness: .28, clearcoat: .6, clearcoatRoughness: .3, side: T.DoubleSide }));
    const tB = tela(128, 128, (x) => { x.fillStyle = '#f8e6a6'; x.fillRect(0, 0, 128, 128); x.translate(64, 64); x.fillStyle = '#fdf2c9'; x.beginPath(); x.arc(0, 0, 50, 0, 7); x.fill(); x.fillStyle = '#ecd183'; for (let i = 0; i < 3; i++) { x.rotate(PI * 2 / 3); x.beginPath(); x.ellipse(16, 0, 15, 8, 0, 0, 7); x.fill(); } x.fillStyle = '#6b5130'; for (let i = 0; i < 9; i++) { x.rotate(PI * 2 / 9); x.beginPath(); x.ellipse(20, 0, 3.5, 1.8, 0, 0, 7); x.fill(); } });
    const mb = [mat('#f3dc93'), mat('#fff', { map: tB, roughness: .4, clearcoat: .3 }), mat('#fff', { map: tB })], gb = new T.CylinderGeometry(.25, .25, .1, 32);
    const ban = G(...[0, 1, 2, 3, 4, 5, 6].map(i => { const o = M(gb, mb), a = 2.5 + i * .3; o.position.set(Math.cos(a) * .82, 1.1 + (i % 2) * .03, Math.sin(a) * .82); o.rotation.set(-Math.sin(a) * -.32, i, Math.cos(a) * -.32 + .1); return o; }));
    const mor = G(...[0, 1, 2, 3, 4].map(i => { const o = morangoMeio(), a = -.95 + i * .43; o.position.set(Math.cos(a) * .76, 1.2 + (i % 2) * .05, Math.sin(a) * .76); o.rotation.set(1.1 * Math.sin(a) + .2, i * 2, -1.15 * Math.cos(a)); return o; }));
    const gra = G(copias(molda(new T.IcosahedronGeometry(.07, 1), v => { v.multiplyScalar(1 + fbm(v.x * 20, v.y * 20, v.z * 20) * .4); }), mat('#fff', { roughness: .75 }), 170, d => { const a = entre(.75, 2.35), q = Math.sqrt(rnd()) * 1.02; d.position.set(Math.cos(a) * q, 1.22 - q * q * .17 + entre(-.02, .07), Math.sin(a) * q); d.rotation.set(rnd() * 6, rnd() * 6, 0); d.scale.set(entre(.6, 1.2), entre(.4, .9), entre(.7, 1.4)); return doLista(['#c98a3d', '#e3b063', '#a5672a', '#f0cc8b', '#7b4419']); }));
    const pc = []; for (let i = 0; i <= 90; i++) { const t = i / 90, x = (t * 2 - 1) * .95; pc.push(V(x, 1.31 - x * x * .13, Math.sin(i * .62) * .72 * Math.sqrt(1 - x * x * .8))); }
    return { inclina: .62, altura: 1.9, meio: .72, larg: 2.7, exAlt: 3.4, giroIni: .1, partes: [
      P('tigela', 'Tigela de coco', tig, { ex: [0, -.5, 0], sempre: true }), P('massa', 'Açaí puro', mass, { ex: [0, .1, 0], sempre: true }), P('banana', 'Banana', ban, { ex: [-.12, .62, 0] }),
      P('granola', 'Granola', gra, { ex: [0, .85, .15] }), P('morangos', 'Morango', mor, { ex: [.15, 1.0, 0] }), P('condensado', 'Leite condensado', M(tubo(pc, .032, 300), mat('#fff3d6', { roughness: .1, clearcoat: 1 })), { ex: [0, 1.35, 0], off: true }) ] };
  },
  donut: () => {
    const R = 1, r = .52, ondula = (v, k) => v;
    const m = M(molda(new T.TorusGeometry(R, r, 40, 110).rotateX(PI / 2), v => { v.y *= .82; const f = fbm(v.x * 1.4, v.y, v.z * 1.4); v.multiplyScalar(1 + f * .025); return tom(tom('#c77a30', '#e5a354', f + .4), '#f8dfae', 1 - Math.abs(v.y + .02) * 9); }), pint({ roughness: .6, bumpMap: grao(12, 5), bumpScale: .6 }));
    const g = new T.TorusGeometry(R, r + .035, 44, 180).rotateX(PI / 2), cob = mat('#ff6fa5', { roughness: .13, clearcoat: 1, clearcoatRoughness: .08 });
    const c = M(molda(g, v => { const a = Math.atan2(v.z, v.x), q = Math.hypot(v.x, v.z) - R, w = fbm(Math.cos(a) * 3.2, q > 0 ? 1 : 6, Math.sin(a) * 3.2, 2), lim = -.02 + w * .32 - Math.max(0, Math.sin(a * 9 + w * 6)) * .1; v.y *= .84; if (v.y < lim) { const k = .86, d = lim - v.y; v.y = lim + Math.min(.1, d * .3); v.x = Math.cos(a) * (R + q * k * Math.max(.4, 1 - d)); v.z = Math.sin(a) * (R + q * k * Math.max(.4, 1 - d)); } }), cob);
    const gr = copias(new T.CapsuleGeometry(.024, .12, 4, 8), mat('#fff', { roughness: .25, clearcoat: .5 }), 170, d => { const a = rnd() * PI * 2, b = entre(.3, PI - .3), q = r + .045; const n = V(Math.cos(a) * Math.cos(b), Math.sin(b) , Math.sin(a) * Math.cos(b)); d.position.set(Math.cos(a) * (R + Math.cos(b) * q), Math.sin(b) * q * .84, Math.sin(a) * (R + Math.cos(b) * q)); d.quaternion.setFromUnitVectors(V(0, 0, 1), n.normalize()); d.rotateZ(rnd() * 6); return doLista(CONF); });
    return { inclina: .85, altura: 2.9, meio: 0, larg: 3.1, exAlt: 3.6, cor: k => cob.color.set(k), partes: [ P('massa', 'Massa fofinha', m, { ex: [0, -.55, 0], sempre: true }), P('cob', 'Cobertura brilhante', c, { ex: [0, .35, 0], sempre: true }), P('granulado', 'Granulado', gr, { ex: [0, .85, 0] }) ] };
  },
  limonada: () => {
    const liq = new T.MeshPhysicalMaterial({ color: '#c4dc3a', roughness: .1, transparent: true, opacity: .72, clearcoat: 1, depthWrite: false });
    const l = M(tornoReto([[0, .13], [.47, .13], [.62, 1.6], [0, 1.6]], 64), liq, false);
    const tL = tela(256, 256, x => { x.fillStyle = '#5fae22'; x.fillRect(0, 0, 256, 256); x.translate(128, 128); x.fillStyle = '#f7fbd8'; x.beginPath(); x.arc(0, 0, 116, 0, 7); x.fill(); for (let i = 0; i < 9; i++) { x.save(); x.rotate(i * PI * 2 / 9); x.fillStyle = '#b8dc4c'; x.beginPath(); x.moveTo(12, 0); x.lineTo(92, -30); x.quadraticCurveTo(112, 0, 92, 30); x.fill(); x.strokeStyle = '#dff08f'; x.lineWidth = 3; for (let j = -1; j < 2; j++) { x.beginPath(); x.moveTo(34, j * 4); x.lineTo(90, j * 17); x.stroke(); } x.restore(); } });
    const ml = [mat('#5aa81f', { roughness: .35 }), mat('#fff', { map: tL, roughness: .2, clearcoat: .8 }), mat('#fff', { map: tL, roughness: .2, clearcoat: .8 })], rod = r => M(new T.CylinderGeometry(r, r, .07, 40), ml);
    const l1 = rod(.36); l1.position.set(.1, .75, .32); l1.rotation.set(1.35, .3, 0); const l2 = rod(.34); l2.position.set(-.2, 1.2, .3); l2.rotation.set(1.5, -.5, .3); const l3 = rod(.44); l3.rotation.set(PI / 2, 0, 0);
    const gel = G(...[[.12, 1.55, .1], [-.25, 1.5, -.1], [.18, 1.42, -.28], [-.1, 1.05, -.2], [.2, .95, -.1], [-.15, .55, .1], [.15, .4, -.15], [-.08, 1.68, .22]].map(([x, y, z], i) => { const o = M(caixa(.34, .34, .34, .07), new T.MeshPhysicalMaterial({ color: '#f4fdff', roughness: .08, transparent: true, opacity: .5, clearcoat: 1, envMapIntensity: 2, depthWrite: false }), false); o.position.set(x, y, z); o.rotation.set(i, i * 2, i * .7); return o; }));
    const hor = G(...[0, 1, 2, 3, 4, 5].map(i => { const o = M(folha('#2d8a35', '#6cc04a'), pint({ side: T.DoubleSide, roughness: .4 })); o.rotation.set(-.75, i * 1.05, 0, 'YXZ'); o.position.set(Math.sin(i * 1.05) * .13, (i % 2) * .08, Math.cos(i * 1.05) * .13); return o; }));
    const can = canudo('#fff', '#2f9e44', 2.5); can.rotation.z = .22;
    return { inclina: .2, altura: 3.0, meio: 1.4, larg: 1.8, exAlt: 3.9, partes: [ P('rodelas', 'Limão na hora', G(l1, l2), { ex: [0, .1, 0] }), P('gelo', 'Bastante gelo', gel, { ex: [0, .55, 0] }), P('liquido', '', l, { sempre: true, vidro: true }), P('canudo', '', can, { pos: [-.3, 1.75, -.15], ex: [-.35, .55, 0] }),
      P('borda', '', l3, { pos: [.62, 1.78, .12], ex: [.35, .35, 0] }), P('hortela', 'Hortelã', hor, { pos: [0, 1.78, .1], ex: [0, .95, 0] }), P('copo', 'Copo 400 ml', copo(.54, .7, 1.8), { sempre: true, ex: [0, -.3, 0], vidro: true }) ] };
  },
  lata: (p) => {
    const rot = document.createElement('canvas'); rot.width = 1024; rot.height = 640; const tx = new T.CanvasTexture(rot); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8;
    const pinta = (c, nome) => { const x = rot.getContext('2d'); x.fillStyle = c; x.fillRect(0, 0, 1024, 640); x.fillStyle = '#00000030'; x.beginPath(); x.moveTo(0, 640); for (let i = 0; i <= 1024; i += 8) x.lineTo(i, 470 + Math.sin(i / 512 * PI * 2) * 60); x.lineTo(1024, 640); x.fill(); x.fillStyle = '#fff'; x.beginPath(); for (let i = 0; i <= 1024; i += 8) x.lineTo(i, 470 + Math.sin(i / 512 * PI * 2) * 60); for (let i = 1024; i >= 0; i -= 8) x.lineTo(i, 494 + Math.sin(i / 512 * PI * 2 + .25) * 62); x.fill(); x.textAlign = 'center'; x.textBaseline = 'middle'; for (const o of [0, 512]) { x.save(); x.translate(o + 256, 265); x.rotate(-.12); x.fillStyle = '#fff'; let t = 190; const n = (nome || 'Refri').replace('Cola zero', 'Zero'); do x.font = `${t}px "Bagel Fat One", sans-serif`; while (x.measureText(n).width > 390 && (t -= 4)); x.fillText(n, 0, 0); x.font = '600 30px "Instrument Sans", sans-serif'; x.fillText('350 ml', 0, 112); x.restore(); } tx.needsUpdate = true; };
    pinta('#b3121d', 'Cola');
    const metal = mat('#dfe3e8', { metalness: 1, roughness: .22 }), corpo = M(tornoReto([[.6, .1], [.66, .2], ...Array.from({ length: 16 }, (_, i) => [.66, .2 + (i + 1) * .1094]), [.6, 2.07]], 90), mat('#fff', { map: tx, metalness: .45, roughness: .27, clearcoat: .6, clearcoatRoughness: .15 }));
    const base = M(tornoReto([[0, .06], [.42, .06], [.48, 0], [.54, .02], [.6, .1]], 72), metal), topo = M(tornoReto([[.6, 2.07], [.555, 2.15], [.57, 2.19], [.54, 2.2], [.51, 2.13], [0, 2.13]], 72), metal);
    const an = M(new T.TorusGeometry(.12, .026, 10, 30).scale(1, 1.35, .6).rotateX(PI / 2), metal); an.position.set(0, 2.17, .1); const reb = M(new T.CylinderGeometry(.05, .05, .05, 16), metal); reb.position.set(0, 2.16, -.04);
    const gg = new T.SphereGeometry(.03, 10, 8), mg = new T.MeshPhysicalMaterial({ color: '#fff', roughness: .02, transparent: true, opacity: .5, clearcoat: 1, envMapIntensity: 2.4, depthWrite: false });
    const got = copias(gg, mg, 260, d => { const a = rnd() * 7, y = entre(.2, 1.95), s = entre(.3, 1.25) * (rnd() > .85 ? 1.5 : 1); d.position.set(Math.cos(a) * .662, y, Math.sin(a) * .662); d.scale.set(s, s * entre(1, 1.6), s); }); got.castShadow = false;
    return { inclina: .22, altura: 2.55, meio: 1.1, larg: 1.6, exAlt: 3.1, giroIni: -1.35, cor: (c, n) => pinta(c, n), partes: [ P('lata', '', G(corpo, base), { sempre: true, ex: [0, -.15, 0] }), P('topo', 'Lacrada', G(topo, an, reb), { ex: [0, .45, 0], sempre: true }), P('gotas', 'Bem gelada', got, { ex: [0, -.15, 0], vidro: true, sempre: true }) ] };
  },
  foto: (p) => {
    const m = new T.MeshBasicMaterial({ color: '#fff', transparent: true, alphaTest: .04, side: T.DoubleSide, toneMapped: false }), s = new T.PlaneGeometry(2.5, 2.5), o = new T.Mesh(s, m);
    if (p.foto) new T.TextureLoader().load(p.foto, t => { t.colorSpace = T.SRGBColorSpace; m.map = t; m.needsUpdate = true; const r = t.image.width / t.image.height; o.scale.set(r > 1 ? 1 : r, r > 1 ? 1 / r : 1, 1); window.dispatchEvent(new Event('foto-pronta')); });
    else m.opacity = 0;
    return { inclina: 0, altura: 2.6, meio: 0, larg: 2.6, plano: true, partes: [P('foto', '', G(o), { sempre: true })] };
  }
};
window.KIT = { T, PI, V, rnd, entre, fbm, molda, normais, tom, torno, tornoReto, disco, tubo, caixa, tela, grao, mat, pint, vidro, M, G, copias, doLista, folha, morangoMeio, P, copo, canudo, MODELOS, CONF };
window.NOMES_MODELOS = { burger: 'Hambúrguer', frango: 'Sanduíche de frango', dog: 'Cachorro-quente', pizza: 'Pizza', fritas: 'Batata frita', shake: 'Milk-shake', acai: 'Açaí', donut: 'Rosquinha', limonada: 'Copo de suco', lata: 'Lata' };

// Monta um produto pronto para animar
window.criaModelo = p => {
  sem = 7; const m = (MODELOS[p.foto ? 'foto' : p.modelo] || MODELOS.foto)(p), raiz = new T.Group(), giro = new T.Group(), corpo = new T.Group(); raiz.add(giro); giro.add(corpo);
  m.pilha = m.partes.some(q => q.h);
  for (const q of m.partes) { q.v = q.off ? 0 : 1; q.alvo = q.v; q.vel = 0; corpo.add(q.obj); if (q.vidro) q.obj.traverse(o => o.renderOrder = 3); if (q.sub) q.sub.forEach(o => o.userData.s = o.scale.x); }
  if (m.pilha) m.larg ||= 2.35;
  const chao = new T.Mesh(new T.CircleGeometry(4, 40).rotateX(-PI / 2), new T.ShadowMaterial({ opacity: .26, depthWrite: false })); chao.receiveShadow = true; giro.parent.add(chao);
  for (const q of m.partes) { q.obj.position.set(0, 0, 0); const b = new T.Box3().setFromObject(q.obj); q.c = b.isEmpty() ? V(0, 0, 0) : b.getCenter(V(0, 0, 0)); q.w = b.isEmpty() ? 0 : (b.max.x - b.min.x) / 2; }
  Object.assign(m, { raiz, giro, corpo, chao, abre: 0, sel: {} });
  m.pos = (dt) => {
    let y = 0; const e = m.abre, por = Object.fromEntries(m.partes.map(q => [q.id, q])), n = m.partes.filter(q => q.h && q.alvo).length;
    for (const q of m.partes) {
      if (dt) { q.vel += ((q.alvo - q.v) * 190 - q.vel * 19) * dt; q.v += q.vel * dt; } else { q.v = q.alvo; q.vel = 0; }
      const v = Math.max(0, q.v), o = q.obj, fora = 1 - Math.min(1, v); o.visible = v > .02;
      if (q.sub) { for (const s of q.sub) { s.visible = v > .02; s.scale.setScalar(Math.max(.001, v)); } continue; }
      if (q.h) { o.position.set(fora * 1.9, y + fora * .5, 0); y += q.h * v + e * (m.vao || .22) * Math.min(1, v); }
      else { let cai = 0; if (q.cai) cai = (1 - Math.min(1, por[q.cai[0]].v)) * q.cai[1]; o.position.set(q.pos[0] + q.ex[0] * e + fora * 1.4, q.pos[1] + q.ex[1] * e + fora * .5 - cai, q.pos[2] + q.ex[2] * e); }
      o.scale.setScalar(Math.max(.001, Math.min(1.06, v)));
    }
    m.topo = m.pilha ? y : m.altura; const meio = m.pilha ? y / 2 : m.meio + (m.exAlt ? (m.exAlt - m.altura) * .22 * e : 0);
    corpo.position.y = -meio; chao.position.y = -meio - .01 + (m.pilha ? 0 : e * Math.min(0, ...m.partes.map(q => q.ex[1])) ) + (p.foto ? 0 : p.modelo == 'donut' ? -.44 : p.modelo == 'dog' ? -.4 : m.piso || 0); chao.visible = !m.plano;
    m.alt = m.pilha ? y + .25 : mix(m.altura, m.exAlt || m.altura, e); m.largo = m.larg * (1 + e * (p.modelo == 'pizza' ? .28 : 0));
  };
  // aplica as escolhas do cliente
  m.aplica = sel => {
    for (const q of m.partes) { q.alvo = q.off ? 0 : 1; if (sel?.tirar?.includes(q.id)) q.alvo = 0; if (sel?.extras?.[q.id]) q.alvo = 1; }
    const c = p.escolha?.itens.find(i => i.id == (sel?.escolha || p.escolha.itens[0].id)); if (c?.cor && m.cor && m.corAtual != c.id) { m.corAtual = c.id; m.cor(c.cor, c.nome); }
  };
  m.aplica(null); m.pos(0); return m;
};
}
