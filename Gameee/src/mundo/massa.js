// Junta muitas peças talhadas numa malha só, com contorno de tinta. Poucas chamadas de desenho, mapa leve no celular.
import * as T from 'three';
export const dg = new T.DataTexture(new Uint8Array([105, 105, 105, 255, 180, 180, 180, 255, 255, 255, 255, 255]), 3, 1); dg.needsUpdate = true; dg.minFilter = dg.magFilter = T.NearestFilter;
const C = new T.Color(), V = new T.Vector3(), MX = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler();
let s = 3; export const ao = () => (s = (s * 16807) % 2147483647) / 2147483647; // acaso sempre igual
export class Massa {
  constructor(tinta = 0.045) { this.p = []; this.n = []; this.c = []; this.o = []; this.tinta = tinta; }
  poe(geo, cor, x = 0, y = 0, z = 0, { rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1, tinta = this.tinta, varia = 0.05 } = {}) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone(); MX.compose(V.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), new T.Vector3(sx, sy, sz)); g.applyMatrix4(MX); g.computeVertexNormals();
    const P = g.attributes.position.array, N = g.attributes.normal.array, m = new Map(), k = (i) => `${P[i].toFixed(3)},${P[i + 1].toFixed(3)},${P[i + 2].toFixed(3)}`;
    for (let i = 0; i < P.length; i += 3) { const q = k(i), a = m.get(q) || [0, 0, 0]; a[0] += N[i]; a[1] += N[i + 1]; a[2] += N[i + 2]; m.set(q, a); }
    for (let i = 0; i < P.length; i += 9) {
      C.set(cor); const f = 1 + (ao() - 0.5) * 2 * varia; C.multiplyScalar(f);
      for (let j = 0; j < 9; j += 3) { this.p.push(P[i + j], P[i + j + 1], P[i + j + 2]); this.n.push(N[i + j], N[i + j + 1], N[i + j + 2]); this.c.push(C.r, C.g, C.b); }
      if (tinta) for (const j of [0, 6, 3]) { const a = m.get(k(i + j)), L = Math.hypot(...a) || 1; this.o.push(P[i + j] + a[0] / L * tinta * 1.5, P[i + j + 1] + a[1] / L * tinta * 1.5, P[i + j + 2] + a[2] / L * tinta * 1.5); }
    }
    return this;
  }
  caixa(cor, x, y, z, w, h, d, o) { return this.poe(new T.BoxGeometry(w, h, d), cor, x, y + h / 2, z, o); }
  cil(cor, x, y, z, r1, r2, h, n = 7, o) { return this.poe(new T.CylinderGeometry(r2, r1, h, n), cor, x, y + h / 2, z, o); }
  duasAguas(cor, x, y, z, w, h, d, o) { const a = w / 2, b = d / 2, v = [[-a, 0, b], [a, 0, b], [a, 0, -b], [-a, 0, -b], [-a, h, 0], [a, h, 0]], f = [[0, 1, 5], [0, 5, 4], [2, 3, 4], [2, 4, 5], [3, 0, 4], [1, 2, 5], [0, 3, 2], [0, 2, 1]]; const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(f.flat().flatMap((i) => v[i]), 3)); return this.poe(g, cor, x, y, z, o); }
  rocha(cor, x, y, z, r, o = {}) { const g = new T.IcosahedronGeometry(r, o.det ?? 1), P = g.attributes.position, m = new Map(); for (let i = 0; i < P.count; i++) { V.fromBufferAttribute(P, i); const k = V.toArray().map((q) => q.toFixed(2)).join(); if (!m.has(k)) m.set(k, 0.78 + ao() * 0.4); V.multiplyScalar(m.get(k)); P.setXYZ(i, V.x, V.y, V.z); } return this.poe(g, cor, x, y, z, o); }
  malha({ sombra = true, mat } = {}) {
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3));
    const r = new T.Group(), m = new T.Mesh(g, mat || new T.MeshToonMaterial({ vertexColors: true, gradientMap: dg })); m.castShadow = m.receiveShadow = sombra; r.add(m); r.corpo = m;
    if (this.o.length) { const k = new T.BufferGeometry(); k.setAttribute('position', new T.Float32BufferAttribute(this.o, 3)); r.add(new T.Mesh(k, new T.MeshBasicMaterial({ color: 0x120d10 }))); }
    return r;
  }
}
// pessoa pequena, sem rosto: o chapéu e a gola escondem. Devolve grupo com andar(t, v)
export function pessoa(cor, chapeu = 'capuz', heroi = 0) {
  const G = new T.Group(), M = () => new Massa(0.028), pele = '#6e4630', escuro = '#1d171c';
  const c = M(); c.poe(new T.CylinderGeometry(0.2, 0.36, 0.72, 6), cor, 0, 0.78, 0); c.poe(new T.CylinderGeometry(0.25, 0.3, 0.14, 6), escuro, 0, 1.1, 0); c.caixa('#c9a03a', 0, 0.62, 0.3, 0.13, 0.09, 0.05);
  c.poe(new T.BoxGeometry(0.34, 0.32, 0.32), pele, 0, 1.3, 0.01); c.caixa(escuro, 0, 1.12, 0.12, 0.38, 0.14, 0.2);
  if (chapeu === 'capuz') { c.poe(new T.ConeGeometry(0.34, 0.62, 6), cor, 0, 1.47, -0.06, { rx: -0.22 }); c.caixa(escuro, 0, 1.2, 0.16, 0.3, 0.2, 0.06); }
  if (chapeu === 'palha') { c.cil('#c9a552', 0, 1.42, 0, 0.5, 0.42, 0.07, 9); c.cil('#b08c3c', 0, 1.48, 0, 0.25, 0.19, 0.2, 7); }
  if (chapeu === 'bone') { c.cil(cor, 0, 1.42, -0.01, 0.25, 0.2, 0.17, 7); c.caixa(escuro, 0, 1.41, 0.26, 0.32, 0.05, 0.26); }
  if (chapeu === 'lenco') { c.rocha(cor, 0, 1.42, -0.04, 0.27, { sy: 0.8 }); c.poe(new T.ConeGeometry(0.12, 0.3, 4), cor, 0, 1.3, -0.3, { rx: -2.3 }); }
  if (chapeu === 'capacete') { c.cil('#d08f1a', 0, 1.4, 0, 0.31, 0.2, 0.24, 8); c.caixa('#efe4c4', 0, 1.5, 0.25, 0.13, 0.11, 0.08); }
  if (heroi) { c.caixa('#4a2f22', 0, 0.66, -0.34, 0.42, 0.5, 0.24); c.caixa('#c9a03a', 0, 0.84, -0.47, 0.2, 0.08, 0.04); c.caixa('#8c2f22', 0, 1.06, 0.02, 0.5, 0.13, 0.46); }
  G.add(c.malha()); const par = (x, y, f) => { const m = M(); f(m); const g = m.malha(); g.position.set(x, y, 0); G.add(g); return g; };
  const pe = (x) => par(x, 0.46, (m) => { m.caixa('#2b2630', 0, -0.36, 0, 0.16, 0.36, 0.17); m.caixa(escuro, 0, -0.46, 0.05, 0.18, 0.12, 0.3); }), br = (x) => par(x, 1.02, (m) => { m.poe(new T.CylinderGeometry(0.075, 0.1, 0.42, 5), cor, 0, -0.2, 0); m.caixa(pele, 0, -0.5, 0, 0.12, 0.12, 0.12); });
  const p1 = pe(-0.12), p2 = pe(0.12), b1 = br(-0.3), b2 = br(0.3); b1.rotation.z = -0.16; b2.rotation.z = 0.16;
  G.andar = (t, v) => { const a = Math.sin(t * 11) * 0.85 * v; p1.rotation.x = a; p2.rotation.x = -a; b1.rotation.x = -a * 0.8; b2.rotation.x = a * 0.8; G.children[0].position.y = Math.abs(Math.cos(t * 11)) * 0.05 * v + Math.sin(t * 1.7 + G.id) * 0.008; };
  return G;
}
