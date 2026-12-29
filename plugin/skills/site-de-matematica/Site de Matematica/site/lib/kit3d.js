// Ferramentas de desenho 3D, trazidas do Cardápio Digital do hub (modelos.js).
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

const folha = (cor = '#2f7d2a', cor2 = '#57a83c') => molda(new T.PlaneGeometry(.34, .5, 8, 12).rotateX(-PI / 2), v => { const t = v.z / .25; v.x *= Math.sqrt(Math.max(0, 1 - t * t)) * (t > 0 ? 1 : .85); v.y = -v.x * v.x * 1.6 + Math.sin(t * 2) * .05 + .05; return tom(cor, cor2, Math.abs(v.x) * 6); });
const pizza = () => {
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
      if (0) poe(cogs, caixa(.26, .05, .16, .06), mC, .82, i % 2 ? -.22 : .2, .2);
      massa.push(fat); dirs.push([Math.sin(am), Math.cos(am)]);
      ps.push({ obj: fat, dir: [Math.sin(am), Math.cos(am)] });
    }
    return ps;
  };
window.KIT = { T, PI, V, fbm, molda, tom, torno, tornoReto, caixa, tela, grao, mat, pint, M, G, copias, pizza, zera: () => { sem = 7; } };
}
// Estúdio 3D: luz, câmera e o "palco" que acompanha a rolagem.
{
const T = THREE;
window.criaEstudio = canvas => {
  const r = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.setClearColor(0, 0); r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = .92;
  r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
  // estúdio fotográfico: painéis de luz que aparecem no brilho dos produtos
  const est = new T.Scene(), sala = new T.Mesh(new T.BoxGeometry(20, 14, 20), new T.MeshBasicMaterial({ color: '#5e5750', side: T.BackSide })); est.add(sala);
  const painel = (w, h, f, x, y, z) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(f, f, f * .97), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); est.add(m); };
  painel(9, 5, 5.5, 0, 6.5, 2); painel(3, 8, 5, -8, 1.5, 4); painel(2, 8, 4, 8.5, 1, 1); painel(8, 2, 3, 0, 1, -9);
  const chao = new T.Mesh(new T.PlaneGeometry(20, 20).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#5b5149' })); chao.position.y = -4; est.add(chao);
  const pm = new T.PMREMGenerator(r), amb = pm.fromScene(est, .03).texture; pm.dispose();
  const cena = new T.Scene(); cena.environment = amb;
  const cam = new T.PerspectiveCamera(24, 1, .1, 80); cam.position.z = 16;
  const sol = new T.DirectionalLight('#fff3e0', 1.75); sol.position.set(-3.2, 7.5, 5); sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); sol.shadow.bias = -.0006; sol.shadow.normalBias = .025; sol.shadow.radius = 5;
  Object.assign(sol.shadow.camera, { left: -4, right: 4, top: 6.5, bottom: -6.5, near: .5, far: 24 }); cena.add(sol, sol.target);
  const contra = new T.DirectionalLight('#ffe2c4', 1.1); contra.position.set(4, 3, -5); cena.add(contra);
  const est3 = { r, cena, cam, sol, amb, W: 1, H: 1, un: 1 };
  est3.mede = (W, H, dpr) => { r.setPixelRatio(dpr); r.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); est3.W = W; est3.H = H; est3.un = 2 * cam.position.z * Math.tan(cam.fov * Math.PI / 360) / H; };
  return est3;
};
}
