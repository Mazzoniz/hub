// Constrói o corpo do Invernal (Gume 3) com as mesmas medidas do desenho aprovado e prende cada ponto num osso.
// Uso: node corpo.mjs   ->  grava corpo.bin e corpo.json (precisa de `three` instalado em ../mecha/node_modules)
import fs from 'fs';
import * as THREE from 'three';
import { peca, cx, cil, pr, junta, semente } from '../mecha/robo.js';
import { grp, lim } from '../mecha/turma.js';
import { massa, cadeia, cap, par, pe, brilho, chapa } from '../mecha/vivos.js';
const lado = Math.PI / 2, L2 = [-1, 1], V = p => new THREE.Vector3(...p);
const COR = { arm: '#e39a2f', arm2: '#ece8dc', osso: '#1d2244', aco: '#3d4a8c', aco2: '#dff4fa', luz: '#58f0ff', gelo: '#9fe9ff' };
const S = '#4d63b4', C = '#dcecf6', D = '#28336b', LZ = '#7df0ff';
export const OSSOS = []; const osso = (nome, pos, extra) => { OSSOS.push({ nome, pos, ...extra }); return OSSOS.length - 1; };
const cena = new THREE.Group(), no = o => { const g = new THREE.Group(); g.userData.osso = o; cena.add(g); return g; };
const Q = osso('quadril', [0, 7, 0]), P = osso('peito', [0, 8.6, 0]), H = osso('cabeca', [0, 11.0, .4]);
const J = {}; for (const s of L2) { const k = s < 0 ? 'D' : 'E';
  J['f' + k] = [[s * .8, 6.9, .2], [s * 2.3, 4.6, 1.6], [s * 2.1, .1, 1.0]]; J['t' + k] = [[s * .7, 6.9, -.4], [s * 1.9, 4.8, -2.0], [s * 1.9, .1, -2.2]]; J['b' + k] = [[s * 1.6, 10, 0], [s * 3.8, 8.6, .2], [s * 3.6, 5.8, 2.4]]; }
const B = {}; for (const k in J) { B[k] = [osso(k + '1', J[k][0]), osso(k + '2', J[k][1])]; if (k[0] === 'b') B[k].push(osso(k + '3', J[k][2])); }
semente(42);
// pele lisa: tronco, quatro pernas de lança e braços
const pinta = (p, u, c) => c === S ? u.y > .74 ? C : Math.sin(p[1] * 3 + p[0] * 2) > .82 ? D : c : c;
const tronco = [cap([0, 7, 0], [0, 9, 0], 1.0, 1.7, S), cap([0, 9, 0], [0, 11, .4], 1.7, .6, S)], prim = [];
for (const k in J) { const r = { f: [.8, .44, .1], t: [.75, .4, .1], b: [.85, .5] }[k[0]]; cadeia(J[k].slice(0, r.length), r, S).forEach((c, i) => prim.push({ ...c, k, i })); }
const pele = no(-1); massa(pele, [...tronco, ...prim], { k: .4, n: 150, pinta }); pele.userData.pele = 1;
// manto: 30 lascas de gelo, cada uma solta num osso próprio
const lasca = (y, r, q, l, inc) => { for (let i = 0; i < q; i++) { const a = i / q * 6.283, L = l * (.8 + (i * 7 % 5) * .1), p = [Math.sin(a) * r, y, Math.cos(a) * r * .8], e = new THREE.Euler(-inc, 0, 0), dir = V([0, -1, 0]).applyEuler(e).applyAxisAngle(V([0, 1, 0]), a), o = osso('lasca', p, { mola: 'manto', dir: dir.toArray(), l: L });
  const s = grp(no(o), p, [0, a, 0]); pe(s, pr([[-.2 * L, 0], [.2 * L, 0], [.24 * L, -L * .45], [.02, -L], [-.24 * L, -L * .5]], .1 * L, .03), ['#6fd6ff', '#d8f8ff', '#3fa6e0'][i % 3], [0, 0, 0], [-inc, 0, 0], false).userData.gelo = 1; } };
lasca(10.0, 1.8, 17, 4.6, -.3); lasca(10.6, 1.4, 13, 3.0, -.7);
// leque nas costas
for (let i = 0; i < 9; i++) { const a = (i - 4) * .3, L = 3.6 - Math.abs(i - 4) * .35, p = [Math.sin(a) * 1.0, 10.9, -.7], dir = V([0, 1, 0]).applyEuler(new THREE.Euler(-.25, 0, -a)), o = osso('leque', p, { mola: 'leque', dir: dir.toArray(), l: L }); peca(grp(no(o), p, [-.25, 0, -a]), pr([[-.3, 0], [.3, 0], [.36, 1.4], [0, L], [-.36, 1.4]], .2, .04), i % 2 ? 'arm' : 'aco2'); }
// rosto
{ const h = grp(no(H), [0, 11.9, .9], [0, 0, 0], [1.25, 1.25, 1.25]);
  pe(h, pr([[0, -1.9], [.55, -.9], [.8, .3], [.5, 1.3], [0, 1.7], [-.5, 1.3], [-.8, .3], [-.55, -.9]], .7, .12), C, [0, 0, 0], [0, 0, 0], false); pe(h, pr([[0, -1.7], [.4, -.8], [.5, .1], [0, .35], [-.5, .1], [-.4, -.8]], .3, .06), S, [0, 0, .32], [0, 0, 0], false);
  pe(h, pr([[-.42, -.7], [.42, -.7], [.6, .2], [.4, 1.0], [-.4, 1.0], [-.6, .2]], .5, .14), D, [0, 0, -.45], [0, 0, 0], false);
  const r = .42; L2.forEach(s => { const o = grp(h, [s * .95 * r, .45, .42], [0, s * .25, s * .4], [r, r, r]); chapa(o, [[-.75 * s, -.4], [-.5 * s, .35], [.7 * s, .5], [.85 * s, -.1], [.2 * s, -.5]], .3, '#1a1420'); brilho(o, pr([[-.55, -.2], [-.3, .08], [.55, .2], [.6, -.05], [.1, -.25]].map(([a, b]) => [a * s, b])[s > 0 ? 'reverse' : 'slice'](), .2, .02), LZ, [0, 0, .12]); chapa(o, [[-.95 * s, .05], [-.7 * s, .55], [.9 * s, .85], [1.05 * s, .3]], .55, D, [0, 0, .12]); });
  for (let i = 0; i < 3; i++) peca(h, cx(.5 - i * .1, .07, .1, .01), 'osso', [0, -.45 - i * .28, .5]); peca(no(H), cil(.42, .6, .9, 16), 'osso', [0, 11.0, .45], [.15, 0, 0], true); }
// cristal do peito
{ const g = no(P); pe(g, pr([[0, -1.05], [.8, 0], [0, 1.05], [-.8, 0]], .3, .06), D, [0, 9.1, 1.62], [0, 0, 0], false); brilho(g, new THREE.OctahedronGeometry(.55), LZ, [0, 9.1, 1.8]).userData.cristal = 1; }
for (const s of L2) { const k = s < 0 ? 'D' : 'E';
  junta(no(B['f' + k][1]), J['f' + k][1], .5, 1.0); junta(no(B['t' + k][1]), J['t' + k][1], .45, .9);
  for (const l of ['f', 't']) { const g = no(B[l + k][1]), [, a, b] = J[l + k].map(V), d = b.clone().sub(a); for (const [t, r] of [[.42, .33], [.5, .3]]) { const m = peca(g, cil(r, r * .95, .14, 16), 'arm', a.clone().addScaledVector(d, t).toArray(), [0, 0, 0], true); m.quaternion.setFromUnitVectors(V([0, -1, 0]), d.clone().normalize()); } }
  const g = no(B['b' + k][1]), [, e, w] = J['b' + k]; junta(g, e, .55, 1.2); lim(g, e, w, { w: [.9, 1.3, .8], d: 1, r: .25 }); peca(g, cx(.4, .9, .3, .06), 'luz', [s * 3.95, 7.2, 1.75], [-.66, 0, 0]);
  const m = grp(no(B['b' + k][2]), w, [-.6, s * .25, 0]); peca(m, cil(.5, .5, 1.0, 18), 'osso', [0, .15, 0], [0, 0, lado], true); peca(m, cx(.6, .5, 1.6, .1), 'arm2', [0, -.35, 0]);
  // lâmina: dorso de aço escuro, fio de gelo claro na frente e canaleta acesa
  const perfil = [[-.6, -.3], [.6, -.3], [.95, -2.4], [.2, -6], [-.3, -2.4]], l = grp(m, [0, 0, 0], [0, lado, 0]); peca(l, pr(perfil, .26, .06), 'aco');
  peca(l, pr([[-.72, -.5], [-.46, -.5], [-.1, -2.4], [.24, -5.7], [.16, -6.15], [-.52, -2.4]], .16, .05), 'gelo').userData.gelo = 1; peca(l, pr([[.28, -.8], [.42, -.8], [.56, -2.5], [.26, -4.5], [.36, -2.5]], .3, .02), 'luz'); }
// junta tudo numa malha só
cena.updateMatrixWorld(true); const pos = [], nor = [], liso = [], cor = [], mat = [], oi = [], ow = [], idx = [], v = new THREE.Vector3(), nm = new THREE.Matrix3(), c = new THREE.Color(), ss = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const segd = (o, p) => { const a = V(o.a), d = V(o.b).sub(a), L = d.length(), t = Math.min(1, Math.max(0, p.clone().sub(a).dot(d) / L / L)); return [p.distanceTo(a.clone().addScaledVector(d, t)) - (o.ra + (o.rb - o.ra) * t), p.clone().sub(a).dot(d) / L, L]; };
function pesos(p) { const w = {}, poe = (b, x) => { if (x > .001) w[b] = (w[b] ?? 0) + x; }; let dT = Math.min(...tronco.map(o => segd(o, p)[0])), mel = null, dL = 9; for (const o of prim) { const r = segd(o, p); if (r[0] < dL) { dL = r[0]; mel = [o, r]; } }
  let limb = ss(-.45, .45, dT - dL); if (limb > 0) { const [o, [, al, L]] = mel, [b1, b2] = B[o.k]; let q; if (o.i === 0) { q = .5 * ss(L - .35, L, al); limb *= ss(-.2, 1.1, al); } else q = .5 + .5 * ss(0, .35, al); poe(b1, limb * (1 - q)); poe(b2, limb * q); }
  const t = ss(7.2, 9.0, p.y); poe(Q, (1 - limb) * (1 - t)); poe(P, (1 - limb) * t); const e = Object.entries(w).sort((a, b) => b[1] - a[1]).slice(0, 4), T = e.reduce((s, x) => s + x[1], 0); return [0, 1, 2, 3].map(i => e[i] ? [+e[i][0], e[i][1] / T] : [0, 0]); }
cena.traverse(m => { if (!m.isMesh) return; let n = m; while (n.userData.osso === undefined) n = n.parent; const b = n.userData.osso, g = m.geometry, A = g.attributes.position, N = g.attributes.normal, K = g.attributes.color, base = pos.length / 3, t = m.userData.tipo; nm.getNormalMatrix(m.matrixWorld); const vira = m.matrixWorld.determinant() < 0; c.set(m.userData.cor ?? COR[t] ?? '#888');
  const luz = t === 'luz' ? (m.userData.cristal ? 1 : .8) : 0, metal = { arm: .6, arm2: .3, aco: 1, aco2: .5, osso: .35 }[t] ?? 0, gelo = m.userData.gelo ? 1 : 0, soma = {}, ch = [];
  for (let i = 0; i < A.count; i++) { v.fromBufferAttribute(A, i).applyMatrix4(m.matrixWorld); pos.push(v.x, v.y, v.z); const kk = v.toArray().map(x => x.toFixed(3)).join(); ch.push(kk); if (b < 0) { const w = pesos(v.clone()); oi.push(...w.map(x => x[0])); ow.push(...w.map(x => x[1])); } else { oi.push(b, 0, 0, 0); ow.push(1, 0, 0, 0); }
    v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); nor.push(v.x, v.y, v.z); const s = soma[kk] ??= []; if (!s.some(q => q.dot(v) > .98)) s.push(v.clone()); if (K) cor.push(K.getX(i), K.getY(i), K.getZ(i)); else cor.push(c.r, c.g, c.b); mat.push(luz, metal, gelo, t === 'arm' ? 1 : 0); }
  for (const k of ch) { const q = soma[k].reduce((a, x) => a.add(x), new THREE.Vector3()).normalize(); liso.push(q.x, q.y, q.z); }
  const I = g.index ? g.index.array : [...Array(A.count).keys()]; for (let i = 0; i < I.length; i += 3) idx.push(base + I[i], base + I[i + (vira ? 2 : 1)], base + I[i + (vira ? 1 : 2)]); });
const nv = pos.length / 3, partes = [], camp = []; const poe = (nome, arr, item) => { const q = Buffer.from(arr.buffer); camp.push({ nome, tipo: arr.constructor.name, off: partes.reduce((s, b) => s + b.length, 0), n: arr.length, item }); partes.push(q, Buffer.alloc((4 - q.length % 4) % 4)); };
const i8 = a => Int8Array.from(a, x => Math.round(x * 127)), u8 = a => Uint8Array.from(a, x => Math.round(Math.min(1, x) * 255));
poe('position', Int16Array.from(pos, x => Math.round(x * 2000)), 3); poe('normal', i8(nor), 3); poe('liso', i8(liso), 3); poe('color', u8(cor.map(Math.sqrt)), 3); poe('mat', u8(mat), 4); poe('skinIndex', Uint8Array.from(oi), 4); poe('skinWeight', u8(ow), 4); poe('index', Uint32Array.from(idx), 1);
const D0 = import.meta.dirname; fs.writeFileSync(D0 + '/corpo.bin', Buffer.concat(partes)); fs.writeFileSync(D0 + '/corpo.json', JSON.stringify({ camp, ossos: OSSOS, J, B })); console.log(nv, 'pontos', idx.length / 3, 'triângulos', OSSOS.length, 'ossos', Buffer.concat(partes).length, 'bytes');
