// Modelos 3D feitos só de formas simples: é assim que ficariam dentro do jogo.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
const rd = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
rd.shadowMap.enabled = true; rd.shadowMap.type = THREE.PCFShadowMap; rd.toneMapping = THREE.NeutralToneMapping; rd.toneMappingExposure = 1.02;
const env = new THREE.PMREMGenerator(rd).fromScene(new RoomEnvironment(), .04).texture;
let low = false;
const mat = (c, o = {}) => low ? new THREE.MeshStandardMaterial({ color: c, roughness: .85, flatShading: true, ...o }) : new THREE.MeshPhysicalMaterial({ color: c, roughness: .42, clearcoat: .75, clearcoatRoughness: .18, ...o });
const M = (g, geo, c, p = [0, 0, 0], s = [1, 1, 1], r = [0, 0, 0], o) => { const m = new THREE.Mesh(geo, mat(c, o)); m.position.set(...p); m.scale.set(...(Array.isArray(s) ? s : [s, s, s])); m.rotation.set(...r); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
const S = (d = 2) => low ? new THREE.IcosahedronGeometry(1, d) : new THREE.SphereGeometry(1, 48, 32);
const Co = () => new THREE.ConeGeometry(1, 1, low ? 5 : 32), Cy = (a = 1, b = 1, n) => new THREE.CylinderGeometry(a, b, 1, n || (low ? 9 : 40));
const Bx = (w, h, d, r = .07) => low ? new THREE.BoxGeometry(w, h, d) : new RoundedBoxGeometry(w, h, d, 4, r);
const To = (r, t, arc = Math.PI * 2) => new THREE.TorusGeometry(r, t, low ? 5 : 16, low ? 9 : 48, arc);
const INK = 0x1d1230;
const olho = (g, x, y, z, r = .2, ry = 0) => { const e = new THREE.Group(); e.position.set(x, y, z); e.rotation.y = ry; const l = low; low = false;
  M(e, S(), 0xffffff, [0, 0, 0], [r, r * 1.15, r * .5]); M(e, S(), INK, [0, -.01, r * .3], [r * .62, r * .74, r * .34]); M(e, S(), 0xffffff, [r * .22, r * .3, r * .6], [r * .2, r * .22, r * .1]); low = l; g.add(e); };
const sorriso = (g, y, z, r = .2, t = .03) => M(g, To(r, t, Math.PI * .8), INK, [0, y, z], 1, [0, 0, Math.PI * 1.1]);

export const bonecos = {
  cordino() { const g = new THREE.Group(), O = 0xff7a1a, T = 0x0f9c8c, C = 0xffe2a0;
    M(g, S(), O, [0, .92, 0], [.62, .68, .58]); M(g, S(), C, [0, .9, .16], [.45, .54, .47]);
    M(g, S(), O, [0, 1.95, 0], [.84, .72, .78]); M(g, S(), O, [0, 1.76, .52], [.62, .4, .5]);
    olho(g, -.36, 2.13, .66, .23, -.25); olho(g, .36, 2.13, .66, .23, .25); sorriso(g, 1.78, .98, .27, .032);
    for (const x of [-1, 1]) { M(g, S(1), INK, [x * .13, 1.96, .98], [.04, .05, .03]); M(g, S(), O, [x * .36, .2, .14], [.3, .2, .42]); M(g, S(), O, [x * .62, 1.12, .24], [.14, .15, .3], [0, x * .5, 0]); M(g, Co(), 0xffffff, [x * .2, 1.6, 1.0], [.05, .13, .05], [Math.PI, 0, 0]); }
    [[2.72, .1, .1], [2.62, -.38, -.5], [2.25, -.76, -1], [1.8, -.8, -1.45]].forEach(([y, z, r]) => M(g, Co(), T, [0, y, z], [.2, .44, .2], [r, 0, 0]));
    M(g, S(), O, [0, .55, -.55], [.36, .33, .5]); M(g, S(), O, [0, .5, -1.0], [.22, .21, .42], [.25, 0, 0]); M(g, S(), O, [0, .68, -1.38], [.13, .14, .28], [.7, 0, 0]);
    const k = new THREE.Group(), au = { metalness: .55, roughness: .3 }; M(k, Cy(), 0xf5b81c, [0, 0, 0], [.07, .7, .07], [Math.PI / 2, 0, 0], au); M(k, To(.21, .085), 0xf5b81c, [0, .24, -.45], 1, [0, Math.PI / 2, 0], au); M(k, To(.21, .085), 0xf5b81c, [0, -.24, -.45], 1, [0, Math.PI / 2, 0], au); k.position.set(0, 1.2, -.85); g.add(k); return g; },
  remendo() { const g = new THREE.Group(), L = 0xa88be6, P = 0xf9b9cc;
    M(g, S(), L, [0, .85, 0], [.55, .62, .5]); M(g, S(), 0xf0e6ff, [0, .82, .14], [.38, .46, .4]); M(g, S(), L, [0, 1.85, 0], [.8, .66, .68]);
    M(g, S(), L, [-.36, 2.85, 0], [.2, .7, .14], [0, 0, .12]); M(g, S(), P, [-.36, 2.85, .09], [.12, .55, .08], [0, 0, .12]); M(g, S(), L, [.42, 2.62, 0], [.2, .42, .14], [0, 0, -.25]); M(g, S(), L, [.74, 2.72, .12], [.19, .4, .14], [.2, 0, -2.3]);
    olho(g, -.3, 1.94, .6, .2, -.2); M(g, Cy(), 0xe23f2b, [.32, 1.94, .62], [.2, .07, .2], [Math.PI / 2 - .05, 0, -.3]); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) M(g, S(1), INK, [.33 + a * .06, 1.94 + b * .06, .665], .026);
    M(g, S(), 0xe23f2b, [0, 1.76, .68], [.1, .07, .06]); sorriso(g, 1.66, .64, .13, .026);
    for (const x of [-1, 1]) { M(g, S(), L, [x * .3, .18, .14], [.27, .18, .4]); M(g, S(), L, [x * .62, .98, .1], [.15, .36, .16], [0, 0, x * .7]); } M(g, S(), L, [0, .6, -.55], .22); return g; },
  blocao() { const g = new THREE.Group(), r = 0xdf3525, b = 0x2272d8, y = 0xfbb917, v = 0x2b9d49;
    M(g, Bx(1.5, .95, .8), v, [0, 1.05, 0]); M(g, Bx(1.1, .85, .8), r, [0, 2.0, 0]);
    for (const x of [-.32, 0, .32]) for (const z of [-.18, .18]) M(g, Cy(), r, [x, 2.48, z], [.12, .13, .12]);
    for (const x of [-1, 1]) { M(g, Bx(.5, .58, .62), b, [x * .4, .29, .04]); M(g, Bx(.4, .8, .5), y, [x * 1.02, 1.12, .06], 1, [0, 0, x * .16]); M(g, Bx(.52, .42, .6), r, [x * 1.12, .62, .1]); M(g, Cy(), v, [x * .58, 1.56, 0], [.12, .12, .12]); M(g, Bx(.34, .08, .08, .03), INK, [x * .24, 2.3, .42], 1, [0, 0, x * .3]); }
    olho(g, -.24, 2.08, .4, .16); olho(g, .24, 2.08, .4, .16); M(g, Bx(.6, .14, .06, .02), 0xffffff, [0, 1.75, .41]); M(g, Cy(), y, [0, 1.06, .41], [.24, .05, .24], [Math.PI / 2, 0, 0]); return g; },
  latinha() { const g = new THREE.Group(), c = 0x4fb3d9, r = 0xe5483b, m = { metalness: .45, roughness: .32 };
    M(g, Bx(1.1, 1, .8), c, [0, 1, 0], 1, [0, 0, 0], m); M(g, Bx(1.25, .85, .9), c, [0, 2.05, 0], 1, [0, 0, 0], m); M(g, Cy(), 0x9aa7b8, [0, 1.56, 0], [.25, .2, .25]); M(g, Cy(), 0x9aa7b8, [0, 2.65, 0], [.04, .4, .04]); M(g, S(), r, [0, 2.9, 0], .13);
    for (const x of [-1, 1]) { M(g, Cy(), 0xffd23e, [x * .29, 2.12, .45], [.21, .1, .21], [Math.PI / 2, 0, 0]); M(g, Cy(), INK, [x * .29, 2.12, .5], [.11, .06, .11], [Math.PI / 2, 0, 0]); M(g, Cy(), r, [x * .68, 2.05, 0], [.17, .14, .17], [0, 0, Math.PI / 2]); M(g, Cy(), 0x9aa7b8, [x * .72, 1.1, .1], [.1, .6, .1], [0, 0, x * .45]); M(g, S(), r, [x * .88, .78, .16], .2); M(g, Bx(.38, .5, .55), r, [x * .32, .25, .08]); }
    M(g, Bx(.62, .13, .05, .02), INK, [0, 1.8, .45]); for (const [x, k] of [[-.26, 0xffd23e], [0, r], [.26, 0xffffff]]) M(g, S(), k, [x, 1.12, .42], .085); return g; },
  piao() { const g = new THREE.Group(); const L = new THREE.LatheGeometry([[0, 0], [.07, .05], [.12, .3], [.75, 1.0], [.98, 1.4], [.86, 1.72], [.4, 1.98], [.13, 2.04], [.12, 2.5], [0, 2.52]].map(a => new THREE.Vector2(...a)), low ? 12 : 64);
    M(g, L, 0x8a35d6, [0, 0, 0], 1, [0, 0, .1]); const t = new THREE.Group(); t.rotation.z = .1; g.add(t); M(t, To(.93, .075), 0xffcf24, [0, 1.38, 0], 1, [Math.PI / 2, 0, 0]); M(t, To(.62, .06), 0x33d1b0, [0, .86, 0], 1, [Math.PI / 2, 0, 0]); M(t, S(), 0xffcf24, [0, 2.6, 0], .2);
    olho(t, -.3, 1.62, .82, .19, -.25); olho(t, .3, 1.62, .82, .19, .25); for (const x of [-1, 1]) M(t, Bx(.36, .09, .08, .03), INK, [x * .3, 1.88, .78], 1, [0, 0, x * .35]); sorriso(t, 1.22, .93, .16, .03); return g; },
  patorata() { const g = new THREE.Group(), y = 0xffcb1f, o = 0xff7318;
    M(g, S(), y, [0, .72, -.1], [.82, .68, .98]); M(g, Co(), y, [0, 1.05, -1.02], [.32, .6, .3], [-.8, 0, 0]); M(g, S(), y, [0, 1.75, .25], .66); M(g, S(), o, [0, 1.62, .88], [.32, .1, .3]); M(g, S(), o, [0, 1.52, .84], [.24, .07, .22]);
    olho(g, .28, 1.92, .78, .17, .25); M(g, Cy(), INK, [-.28, 1.92, .81], [.2, .07, .2], [Math.PI / 2 - .1, 0, .3]); M(g, To(.665, .03), INK, [0, 1.97, .24], 1, [Math.PI / 2 - .05, .16, 0]);
    M(g, Cy(.62, .8), 0x22305c, [0, 2.36, .2], [.72, .34, .72]); M(g, Cy(), 0x22305c, [0, 2.2, .2], [.86, .09, .86]); M(g, S(), 0xffffff, [0, 2.38, .7], [.13, .13, .06]); for (const x of [-1, 1]) { M(g, S(), y, [x * .78, .82, -.1], [.18, .36, .6], [0, 0, x * .25]); M(g, S(), o, [x * .35, .09, .4], [.3, .09, .4]); } return g; },
};

function palco(luz = 1) { const s = new THREE.Scene(); s.environment = env; s.environmentIntensity = low ? .4 : .5; const d = new THREE.DirectionalLight(0xfff1dc, 2.3 * luz); d.position.set(4, 8, 6); d.castShadow = true; d.shadow.mapSize.set(2048, 2048); d.shadow.radius = 5; d.shadow.bias = -.0004; d.shadow.normalBias = .03; const c = d.shadow.camera; c.left = c.bottom = -13; c.right = c.top = 13; s.add(d); s.sol = d; return s; }
function foto(s, cam, w, h, tipo = 'image/png') { rd.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); rd.render(s, cam); return rd.domElement.toDataURL(tipo, .93); }
export function retrato(nome, { baixo = false, giro = .55, zoom = 1, alvo = 1.45, w = 800, h = 800, silhueta } = {}) {
  low = baixo; const s = palco(); const c = s.sol.shadow.camera; c.left = c.bottom = -4; c.right = c.top = 4; const b = bonecos[nome](); b.rotation.y = giro; s.add(b);
  if (silhueta) b.traverse(m => { if (m.isMesh) m.material = new THREE.MeshBasicMaterial({ color: silhueta }); });
  else { const ch = new THREE.Mesh(new THREE.CircleGeometry(3, 48), new THREE.ShadowMaterial({ opacity: .28 })); ch.rotation.x = -Math.PI / 2; ch.receiveShadow = true; s.add(ch); }
  const cam = new THREE.PerspectiveCamera(26, 1, .1, 50); cam.position.set(0, alvo + .85, 7.9); cam.lookAt(0, alvo, 0); cam.zoom = zoom; return foto(s, cam, w, h);
}
const lapis = (g, x, z, c, h = 1.5) => { M(g, Cy(1, 1, 6), c, [x, h / 2, z], [.13, h, .13]); M(g, Cy(0, 1, 6), 0xf3d3a0, [x, h + .16, z], [.13, .32, .13]); M(g, Cy(0, 1, 6), c, [x, h + .265, z], [.047, .115, .047]); };
function assoalho(s, cor = 0xc98a52) { for (let i = -14; i < 14; i++) M(s, new THREE.BoxGeometry(1.94, .2, 60), new THREE.Color(cor).offsetHSL(0, 0, ((i * 7919) % 5) * .012 - .02).getHex(), [i * 2, -.12, 0], 1, [0, 0, 0], { roughness: .6, clearcoat: .15 }); }
function casa(s, x, z, cor, livro, ry = 0, k = 1) { const g = new THREE.Group(); const w = 2.1, h = 1.5;
  for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) M(g, Bx(w / 3 - .02, h / 3 - .015, 1.7, .04), new THREE.Color(cor).offsetHSL(((i + j) % 2) * .02, 0, ((i + j) % 2) * .07).getHex(), [(i - 1) * w / 3, h / 6 + j * h / 3, 0]);
  const a = .72, L = 1.75; for (const q of [-1, 1]) { M(g, Bx(L, .09, 2.3, .03), livro, [q * Math.cos(a) * L / 2, h + 1.06 - Math.sin(a) * L / 2, 0], 1, [0, 0, -q * a]); M(g, Bx(L - .14, .15, 2.14, .02), 0xfff6df, [q * Math.cos(a) * (L / 2 - .02), h + .93 - Math.sin(a) * L / 2, 0], 1, [0, 0, -q * a]); }
  M(g, Cy(), livro, [0, h + 1.05, 0], [.1, 2.3, .1], [Math.PI / 2, 0, 0]);
  const tri = new THREE.Shape([new THREE.Vector2(-1, h), new THREE.Vector2(1, h), new THREE.Vector2(0, h + .85)]); M(g, new THREE.ExtrudeGeometry(tri, { depth: 1.6, bevelEnabled: false }), cor, [0, 0, -.8]);
  M(g, Bx(.52, .88, .1), 0x6b3f22, [-.45, .44, .87]); M(g, S(), 0xffcf24, [-.28, .44, .94], .05); M(g, Bx(.56, .5, .08), 0xffffff, [.5, .85, .87]); M(g, Bx(.44, .38, .08), 0xffe58a, [.5, .85, .89], 1, [0, 0, 0], { emissive: 0xffc94d, emissiveIntensity: .5 }); g.position.set(x, 0, z); g.rotation.y = ry; g.scale.setScalar(k); s.add(g); return g; }
const arvore = (s, x, z, k = 1, c = 0x35a463) => { const g = new THREE.Group(); M(g, Cy(), 0xc98a52, [0, .35, 0], [.13, .7, .13]); [[.95, .72], [1.45, .56], [1.9, .38]].forEach(([y, r], i) => M(g, S(), new THREE.Color(c).offsetHSL(0, 0, i * .04).getHex(), [0, y, 0], [r, r * .62, r])); g.position.set(x, 0, z); g.scale.setScalar(k); s.add(g); };
const por = (s, n, x, z, ry, k) => { const b = bonecos[n](); b.position.set(x, .06, z); b.rotation.y = ry; b.scale.setScalar(k); s.add(b); return b; };

export function cidade(w, h) { low = false; const s = palco(); s.background = new THREE.Color(0xf5c98b); s.fog = new THREE.Fog(0xf5c98b, 24, 44); assoalho(s);
  const t = (c, x, z, a, b, y) => M(s, new RoundedBoxGeometry(a, .1, b, 3, .05), c, [x, y, z], 1, [0, 0, 0], { roughness: 1, clearcoat: 0 });
  t(0x3f9e6b, 0, 0, 17, 12.4, .0); t(0x63bd7e, 0, 0, 16.4, 11.8, .015); t(0x56617a, 0, 1.6, 16.4, 2, .03); t(0x56617a, 1.2, -2.6, 2, 6.6, .028);
  for (let i = -7; i <= 7; i++) if (i !== 1) t(0xffe9a8, i * 1.12, 1.6, .55, .13, .05); for (let i = 0; i < 4; i++) t(0xffe9a8, 1.2, -5.2 + i * 1.3, .13, .6, .05);
  casa(s, -5.2, -1.6, 0xf26a4b, 0x2a57b8, .12); casa(s, -1.7, -2.3, 0xffc23d, 0xc92f4c, 0); casa(s, 4.3, -1.8, 0x5cb8e6, 0x7a3fc2, -.1); casa(s, 7, -3.4, 0xf58fb4, 0x188f7d, -.3, .95); casa(s, -3.4, -5, 0x9a7be0, 0xe88a1a, .1, .9); casa(s, 4.2, -5.2, 0x7bc96a, 0xc92f4c, 0, .9);
  arvore(s, -7.3, -.1, .95); arvore(s, -3.5, -.5, .75, 0x57b24a); arvore(s, 2.7, -3.4, .8); arvore(s, 6.3, -.2, .8, 0x57b24a); arvore(s, -6.9, 4.7, .95); arvore(s, 7.2, 4.4, 1);
  [0xe8432f, 0xfbc02d, 0x2f7de1, 0x35ab53, 0xf0592a, 0x8a35d6].forEach((c, i) => { lapis(s, -4.9 + i * .52, 5.2, c, .75 + (i % 2) * .15); if (i < 4) lapis(s, .9 + i * .52, 5.2, c, .75 + (i % 2) * .15); });
  M(s, Cy(), 0xffffff, [4.9, .22, 3.7], [.95, .34, .95]); M(s, Cy(), 0x3fc4ec, [4.9, .38, 3.7], [.8, .06, .8]); M(s, S(), 0xffcb1f, [4.9, .56, 3.7], [.22, .16, .28]); M(s, S(), 0xffcb1f, [4.9, .76, 3.8], .15);
  [[-1.6, 3.1], [-.9, 3.3], [-.2, 3.2]].forEach(([x, z]) => M(s, Cy(), 0xffc21a, [x + 3.4, .38, z - 1.7], [.2, .06, .2], [Math.PI / 2, 0, .4], { metalness: .5, roughness: .25 }));
  por(s, 'cordino', 0, 2.0, .75, .62); por(s, 'remendo', -3.1, 3.2, .9, .52); por(s, 'latinha', 5.9, 1.4, -.8, .55); por(s, 'piao', -5.7, 1.9, .6, .48);
  const cam = new THREE.PerspectiveCamera(30, 1, .1, 90); cam.position.set(1.2, 10.2, 17.2); cam.lookAt(.2, .35, .1); const img = foto(s, cam, w, h, 'image/jpeg'); const pj = (x, y, z) => { const v = new THREE.Vector3(x, y, z).project(cam); return [50 + v.x * 50, 50 - v.y * 50]; };
  return { img, alerta: pj(5.9, 1.9, 1.4), fala: pj(-3.1, 2, 3.2) }; }
export function batalha(w, h) { low = false; const s = palco(.95); s.background = new THREE.Color(0x3d3f8f); s.fog = new THREE.Fog(0x3d3f8f, 17, 34); assoalho(s, 0xb87443);
  [[5.9, 0xe8432f], [5.2, 0xfff0cf], [4.5, 0x2f9fd0], [2.0, 0xfff0cf], [1.5, 0xfbc02d]].forEach(([r, c], i) => M(s, Cy(1, 1, 72), c, [0, .0 + i * .018, 0], [r, .06, r * .72], [0, 0, 0], { roughness: 1, clearcoat: 0 }));
  [[-7, -5, 0xf26a4b, 1.7], [-5.1, -5.6, 0xfbc02d, 1.5], [-6.1, -5.3, 0x35ab53, 1.4, 1.7], [6.8, -5.2, 0x5cb8e6, 1.8], [5, -5.9, 0xf58fb4, 1.4]].forEach(([x, z, c, k, y = 0], i) => M(s, Bx(k, k, k, .12), c, [x, y + k / 2, z], 1, [0, i * .5, 0]));
  [0xe8432f, 0x2f7de1, 0xfbc02d, 0x35ab53, 0x8a35d6].forEach((c, i) => lapis(s, -2.2 + i * 1.1, -5.6, c, 2.2 + (i * 7 % 3) * .4));
  por(s, 'blocao', -1.15, -2.3, .5, .74); por(s, 'remendo', -4.1, .2, .95, .76); por(s, 'cordino', -2.05, 1.9, 1.05, .88);
  por(s, 'latinha', 1.15, -2.3, -.5, .74); por(s, 'patorata', 4.1, .2, -.95, .76); por(s, 'piao', 2.05, 1.9, -.8, .84);
  const cam = new THREE.PerspectiveCamera(30, 1, .1, 60); cam.position.set(0, 4.6, 13.4); cam.lookAt(0, .75, 0); return foto(s, cam, w, h, 'image/jpeg'); }
