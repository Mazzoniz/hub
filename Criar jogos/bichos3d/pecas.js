// Peças para montar bichos 3D facetados: tudo vira triângulo com cor própria, sem imagem externa.
import * as THREE from 'three';
const ESCURO = 0x35333a; // peças de encaixe
const V = (a) => new THREE.Vector3(a[0], a[1], a[2]);

export class Bicho {
  constructor(semente = 7) { this.s = semente; this.partes = {}; this.usar('corpo', [0, 0, 0]); this.m = [new THREE.Matrix4()]; }
  rnd() { this.s = (this.s * 16807) % 2147483647; return this.s / 2147483647; }
  // Cada parte gira em torno do seu pivô na animação.
  usar(nome, pivo) { this.p = this.partes[nome] ??= { pivo: pivo || [0, 0, 0], pos: [], cor: [], chapa: [], luz: [] }; return this; }
  tri(a, b, c, cor, o = {}) {
    const M = this.m[this.m.length - 1], esp = M.determinant() < 0;
    const p = [a, b, c].map((v) => v.clone().applyMatrix4(M)); if (esp) p.reverse();
    const n = p[1].clone().sub(p[0]).cross(p[2].clone().sub(p[0])); if (n.length() < 1e-7) return;
    const k = new THREE.Color(cor), h = {}; k.getHSL(h);
    k.setHSL(h.h + (this.rnd() - .5) * .012, h.s, THREE.MathUtils.clamp(h.l * (1 + (this.rnd() - .5) * (o.var ?? .05)), 0, 1));
    if (o.luz && o.var !== 0) k.multiplyScalar(.74 + .3 * (n.normalize().y * .5 + .5)); // bolha e brasa com volume
    const alvo = o.luz ? this.p.luz : this.p.pos;
    p.forEach((v) => { alvo.push(v.x, v.y, v.z); if (!o.luz) { this.p.cor.push(k.r, k.g, k.b); this.p.chapa.push(o.chapa ? 1 : 0); } else this.p.luzCor = [...(this.p.luzCor || []), k.r, k.g, k.b]; });
  }
  quad(a, b, c, d, cor, o) { // mesma cor nos dois triângulos
    const s = this.s; this.tri(a, b, c, cor, o); this.s = s; this.tri(a, c, d, cor, o); this.rnd(); }
  // Aplica posição, rotação e escala ao que for desenhado dentro de fn.
  em(pos, rot, esc, fn) {
    const e = typeof esc === 'number' ? [esc, esc, esc] : esc || [1, 1, 1], r = rot || [0, 0, 0];
    const M = new THREE.Matrix4().compose(V(pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r, 'YXZ')), V(e));
    this.m.push(this.m[this.m.length - 1].clone().multiply(M)); fn(); this.m.pop(); return this;
  }
  dois(fn) { fn(1); this.em([0, 0, 0], null, [-1, 1, 1], () => fn(-1)); return this; } // espelha
  // Tubo liso: pts = [x, y, z, largura, altura]. o.fino = não alisa. o.juntas = índices de pts que ganham anel de robô (o.neon = cor da luz)
  tubo(pts, cor, o = {}) {
    const base = o.lados || 8, liso = !o.fino && base >= 5, m = liso ? 4 : 1, gr = Math.max(...pts.map((p) => Math.max(p[3], p[4] ?? p[3]))), n = !liso ? base : gr < .1 ? 8 : gr < .22 ? 12 : gr < .5 ? 18 : 28, lado = V(o.lado || [1, 0, 0]);
    const N = pts.length, P0 = pts.map((p) => [p[0], p[1], p[2], p[3], p[4] ?? p[3]]), P = [];
    for (let i = 0; i < N; i++) { P.push(P0[i]); // ponto do meio pela curva que passa em todos
      if (liso && i < N - 1) { const a = P0[Math.max(0, i - 1)], b = P0[i], c = P0[i + 1], d = P0[Math.min(N - 1, i + 2)]; for (let h = 1; h < m; h++) { const t = h / m, t2 = t * t, t3 = t2 * t;
        P.push(b.map((_, k) => { let v = .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3); if (k > 2) v = Math.min(Math.max(v, Math.min(b[k], c[k]) * .97, .004), Math.max(b[k], c[k]) * 1.06); return v; })); } } }
    const C = P.map(V), eixo = (i) => { const t = C[Math.min(i + 1, C.length - 1)].clone().sub(C[Math.max(i - 1, 0)]).normalize(), r = lado.clone().addScaledVector(t, -lado.dot(t)).normalize(); return [t, r, t.clone().cross(r)]; };
    const anel = (c, r, u, rx, ry) => Array.from({ length: n }, (_, k) => { const g = (k + (o.giro ?? .5)) / n * Math.PI * 2; return c.clone().addScaledVector(r, Math.cos(g) * rx).addScaledVector(u, Math.sin(g) * ry); });
    const R = P.map((p, i) => { const [, r, u] = eixo(i); return anel(C[i], r, u, p[3], p[4]); });
    const ultimo = R.length - 1; let ini = [R[0], C[0]], fim = [R[ultimo], C[ultimo]]; const bocas = []; // pontas em cúpula, não em corte reto
    if (liso && !o.reto) [[0, -1], [ultimo, 1]].forEach(([i, dir]) => { const p = P[i], al = Math.min(p[3], p[4]) * .5; if (al < .02) return; const [t, r, u] = eixo(i); let A = R[i]; for (const g of [.4, .8, 1.2]) { const B = anel(C[i].clone().addScaledVector(t, dir * Math.sin(g) * al), r, u, p[3] * Math.cos(g), p[4] * Math.cos(g)); bocas.push([A, B, dir, i]); A = B; } const f = [A, C[i].clone().addScaledVector(t, dir * al)]; dir < 0 ? ini = f : fim = f; });
    const q = (i, k) => typeof cor === 'function' ? cor(Math.floor(i / m), Math.sin((k + .5 + (o.giro ?? .5)) / n * Math.PI * 2), Math.floor(k * base / n)) : cor;
    const casca = (A, B, c, oo) => { for (let k = 0; k < n; k++) { const l = (k + 1) % n; this.quad(A[k], A[l], B[l], B[k], c(k), oo); } };
    for (let i = 0; i < R.length - 1; i++) casca(R[i], R[i + 1], (k) => q(i, k), { ...o, chapa: liso });
    bocas.forEach(([A, B, dir, i]) => dir > 0 ? casca(A, B, (k) => q(i - 1, k), o) : casca(B, A, (k) => q(0, k), o));
    for (let k = 0; k < n; k++) { const l = (k + 1) % n; this.tri(ini[1], ini[0][l], ini[0][k], q(0, k), o); this.tri(fim[1], fim[0][k], fim[0][l], q(ultimo - 1, k), o); }
    (o.juntas || []).forEach((j) => { const i = j * m, [t, r, u] = eixo(i), p = P[i], f = o.folga ?? .035, L = o.larg ?? .05;
      const a = (d, k) => anel(C[i].clone().addScaledVector(t, d), r, u, p[3] + k, p[4] + k), T = [a(-L, -.03), a(-L * .8, f), a(-L * .28, f), a(L * .28, f), a(L * .8, f), a(L, -.03)];
      for (let k = 0; k < 5; k++) casca(T[k], T[k + 1], () => (k === 2 ? o.neon : ESCURO), k === 2 ? { luz: 1, var: 0 } : { var: 0 }); });
    return this;
  }
  // Articulação: disco escuro com aro de luz, virado para o lado (+x) ou para o.rot
  disco(pos, r, cor, neon, o = {}) {
    return this.em(pos, o.rot || [0, 0, 0], r, () => {
      const c = (x0, x1, a, b, k, oo) => this.tubo([[x0, 0, 0, a], [x1, 0, 0, b]], k, { lados: 16, fino: 1, lado: [0, 0, 1], var: 0, ...oo });
      c(-.5, .2, 1, 1, ESCURO); c(.2, .3, 1, .86, ESCURO); c(.2, .32, .74, .74, neon, { luz: 1 }); c(.2, .4, .56, .46, cor);
    });
  }
  // Risco de luz entre dois pontos, na direção n
  risco(a, b, n, neon, l = .03) {
    const A = V(a), B = V(b), t = B.clone().sub(A).normalize(), nn = V(n).normalize(), u = t.clone().cross(nn).normalize();
    const f = (w, h, c, o) => { const e = (Q) => [Q.clone().addScaledVector(u, w).addScaledVector(nn, h), Q.clone().addScaledVector(u, -w).addScaledVector(nn, h), Q.clone().addScaledVector(u, -w).addScaledVector(nn, -.08), Q.clone().addScaledVector(u, w).addScaledVector(nn, -.08)], X = e(A), Y = e(B); for (let k = 0; k < 4; k++) this.quad(X[k], Y[k], Y[(k + 1) % 4], X[(k + 1) % 4], c, o); this.quad(X[3], X[2], X[1], X[0], c, o); this.quad(Y[0], Y[1], Y[2], Y[3], c, o); };
    f(l * 2, .02, ESCURO, { var: 0 }); f(l, .035, neon, { luz: 1, var: 0 }); return this;
  }
  ponta(a, b, r, cor, o = {}) { // espinho, garra, presa; o.meio curva
    const m = o.meio || [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], h = o.chato || 1;
    return this.tubo([[...a, r, r * h], [...m, r * .68, r * .68 * h], [...b, .004, .004]], cor, { lados: 5, solto: 0, ...o });
  }
  // Bloco de cantos bem redondos; topo = escala da parte de cima; corte = raio
  bloco(pos, tam, cor, o = {}) {
    const [w, h, d] = tam.map((v) => v / 2), c = Math.min(w, h, d) * (o.raio ?? .85), [tx, tz] = o.topo || [1, 1], D = [w, h, d];
    const passo = [-1, -.8, -.45, .45, .8, 1], P = (e, u, v, sg) => { const q = [0, 0, 0]; q[e] = sg; q[(e + 1) % 3] = u; q[(e + 2) % 3] = v;
      const x = q.map((k, i) => k * D[i]), n = x.map((k, i) => Math.max(-D[i] + c, Math.min(D[i] - c, k))), f = new THREE.Vector3(...x.map((k, i) => (k - n[i]) || 0)).normalize().multiplyScalar(c).add(new THREE.Vector3(...n));
      const t = (f.y / h + 1) / 2; f.x *= 1 + (tx - 1) * t; f.z *= 1 + (tz - 1) * t; return f; };
    return this.em(pos, o.rot, 1, () => { for (let e = 0; e < 3; e++) for (const sg of [1, -1]) for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) {
      const a = [P(e, passo[i], passo[j], sg), P(e, passo[i + 1], passo[j], sg), P(e, passo[i + 1], passo[j + 1], sg), P(e, passo[i], passo[j + 1], sg)]; if (sg < 0) a.reverse(); this.quad(...a, cor, o); } });
  }
  // Placa: contorno 2D [x,y] com espessura e fio chanfrado (lâmina, pena, escudo)
  placa(pts, esp, cor, o = {}) {
    if (THREE.ShapeUtils.area(pts.map((p) => new THREE.Vector2(...p))) < 0) pts = [...pts].reverse();
    { // arredonda o contorno, mas ponta aguda (lâmina, garra) continua afiada
      const N = pts.length; pts = pts.flatMap((p, i) => { const a = pts[(i + N - 1) % N], b = pts[(i + 1) % N], u = [a[0] - p[0], a[1] - p[1]], v = [b[0] - p[0], b[1] - p[1]], U = Math.hypot(...u), W = Math.hypot(...v);
        if ((u[0] * v[0] + u[1] * v[1]) / (U * W) > .2) return [p];
        const c = o.canto ?? .38, A = [p[0] + u[0] * c, p[1] + u[1] * c], B = [p[0] + v[0] * c, p[1] + v[1] * c]; return [0, .25, .5, .75, 1].map((t) => [0, 1].map((k) => A[k] * (1 - t) ** 2 + p[k] * 2 * t * (1 - t) + B[k] * t * t)); }); }
    const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length, cy = pts.reduce((s, p) => s + p[1], 0) / pts.length, f = o.fio ?? .72;
    return this.em(o.pos || [0, 0, 0], o.rot, o.esc || 1, () => {
      const F = (z, k) => pts.map(([x, y]) => new THREE.Vector3(cx + (x - cx) * k, cy + (y - cy) * k, z)), n = pts.length, e2 = esp / 2, L = [[0, 1], [.38, 1 - (1 - f) * .12], [.72, 1 - (1 - f) * .42], [1, f]], fr = L.map(([z, k]) => F(z * e2, k)), tr = L.map(([z, k]) => F(-z * e2, k)), A = fr[3], B = tr[3];
      for (let q = 0; q < 3; q++) for (let i = 0; i < n; i++) { const l = (i + 1) % n; this.quad(fr[q][i], fr[q][l], fr[q + 1][l], fr[q + 1][i], o.borda ?? cor, o); this.quad(tr[q][l], tr[q][i], tr[q + 1][i], tr[q + 1][l], o.borda ?? cor, o); }
      THREE.ShapeUtils.triangulateShape(pts.map((p) => new THREE.Vector2(...p)), []).forEach(([a, b, c]) => { this.tri(A[a], A[b], A[c], cor, o); this.tri(B[a], B[c], B[b], cor, o); });
    });
  }
  pedra(pos, r, cor, o = {}) {
    const g = new THREE.IcosahedronGeometry(1, Math.max(2, o.det ?? 2)), a = g.attributes.position, m = {}, P = [];
    for (let i = 0; i < a.count; i++) { const k = [a.getX(i), a.getY(i), a.getZ(i)].map((v) => v.toFixed(3)).join(); m[k] ??= 1 + (this.rnd() - .5) * (o.solto ?? 0); P.push(new THREE.Vector3().fromBufferAttribute(a, i).multiplyScalar(m[k])); }
    return this.em(pos, o.rot, Array.isArray(r) ? r : [r, r, r], () => { for (let i = 0; i < P.length; i += 3) this.tri(P[i], P[i + 1], P[i + 2], typeof cor === 'function' ? cor(P[i]) : cor, o); });
  }
  aro(pos, R, r, cor, o = {}) { // argola facetada deitada (eixo y)
    const n = Math.max(24, (o.lados || 10) * 2), k = Math.max(8, o.gomos || 5); const P = (i, j) => { const a = i / n * 6.28319, b = j / k * 6.28319; return new THREE.Vector3(Math.cos(a) * (R + Math.cos(b) * r), Math.sin(b) * r * (o.alto || 1), Math.sin(a) * (R + Math.cos(b) * r)); };
    return this.em(pos, o.rot, o.esc || 1, () => { for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) this.quad(P(i, j), P(i, j + 1), P(i + 1, j + 1), P(i + 1, j), typeof cor === 'function' ? cor(i) : cor, o); });
  }
  pronto(simples) {
    const g = new THREE.Group(); g.partes = {};
    const base = simples ? new THREE.MeshLambertMaterial({ vertexColors: true }) : tintaVelha();
    const acesa = new THREE.MeshBasicMaterial({ vertexColors: true });
    for (const [nome, p] of Object.entries(this.partes)) {
      const G = new THREE.Group(); G.position.set(...p.pivo);
      [[p.pos, p.cor, base], [p.luz, p.luzCor, acesa]].forEach(([pos, cor, mat]) => { if (!pos.length) return;
        const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); b.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
        if (mat === base) b.setAttribute('chapa', new THREE.Float32BufferAttribute(p.chapa, 1)); b.setAttribute('orig', new THREE.Float32BufferAttribute(pos, 3)); b.translate(-p.pivo[0], -p.pivo[1], -p.pivo[2]); if (mat === base) normais(b); const m = new THREE.Mesh(b, mat); m.castShadow = m.receiveShadow = mat === base; G.add(m); });
      g.add(G); g.partes[nome] = G;
    }
    return g;
  }
}

// Alisa só onde a dobra é suave; quina forte continua quina
function normais(g, quina = .55) {
  const p = g.attributes.position, n = p.count, F = [], mapa = new Map(), N = new Float32Array(n * 3), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), ch = (i) => `${Math.round(p.getX(i) * 2e3)},${Math.round(p.getY(i) * 2e3)},${Math.round(p.getZ(i) * 2e3)}`, K = [];
  for (let i = 0; i < n; i += 3) { a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1).sub(a); c.fromBufferAttribute(p, i + 2).sub(a); const w = b.clone().cross(c), u = w.clone().normalize(); F.push([w, u]); for (let k = 0; k < 3; k++) { const h = K[i + k] = ch(i + k); mapa.has(h) ? mapa.get(h).push(i / 3) : mapa.set(h, [i / 3]); } }
  for (let i = 0; i < n; i++) { const u = F[(i / 3) | 0][1]; a.set(0, 0, 0); mapa.get(K[i]).forEach((f) => { if (F[f][1].dot(u) > quina) a.add(F[f][0]); }); if (a.lengthSq() < 1e-16) a.copy(u); a.normalize().toArray(N, i * 3); }
  g.setAttribute('normal', new THREE.BufferAttribute(N, 3));
}

// Pintura envelhecida: desbotada em cima, encardida embaixo, manchas de metal e emendas de chapa. Tudo por conta, sem imagem.
function tintaVelha() {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .66, metalness: .3 });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float chapa;attribute vec3 orig;varying float vC;varying vec3 vO;varying vec3 vNo;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvC=chapa;vO=orig;vNo=normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying float vC;varying vec3 vO;varying vec3 vNo;
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return n3(p)*.55+n3(p*2.1+7.)*.3+n3(p*4.7+3.)*.15;}
float gasto;`).replace('#include <color_fragment>', `#include <color_fragment>
{ vec3 c=diffuseColor.rgb; float a=fb(vO*2.2),b=fb(vO*5.+19.),d=fb(vO*8.5+41.),up=vNo.y*.5+.5;
  c*=mix(.8,1.16,a);                                                         // pinceladas largas
  c=mix(c,vec3(.62,.56,.44),smoothstep(.45,.75,a)*up*.3);                    // desbotado de sol
  c=mix(c,c*vec3(.42,.38,.35),smoothstep(.6,.28,b)*(1.-up*.6)*.6);         // encardido
  gasto=smoothstep(.655,.70,d)*step(.42,a); c=mix(c,mix(c*.55,vec3(.36,.29,.2),.55),gasto*.7);           // tinta que saiu, bronze por baixo
  if(vC>.5){ float z=(vO.z+.16*sin(vO.y*2.1+vO.x*1.3))/.8+.2,fz=floor(z),y=(vO.y+mod(fz,2.)*.4+.14*sin(vO.z*2.3))/.85; vec2 e=abs(fract(vec2(z,y))-.5); float w=max(fwidth(z),fwidth(y));
    float s=1.-smoothstep(.0,.014+w,.5-e.x); s=max(s,(1.-smoothstep(.0,.014+w,.5-e.y))*step(abs(vNo.y),.75));
    c*=mix(.9,1.08,h3(vec3(fz,floor(y),step(0.,vO.x)))); c=mix(c,c*.35,s*.8); }  // emendas das chapas
  c=mix(vec3(dot(c,vec3(.3,.55,.15))),c,.86);
  diffuseColor.rgb=c; }`).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.42,gasto);')
      .replace('#include <opaque_fragment>', 'float bd=pow(1.-saturate(dot(normalize(vViewPosition),normal)),3.);outgoingLight+=vec3(.95,.86,.68)*bd*.16;\n#include <opaque_fragment>');
  };
  return m;
}
