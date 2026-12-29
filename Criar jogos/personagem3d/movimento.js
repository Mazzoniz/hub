// Movimento do Invernal: cada pé pisa e fica preso no chão, braços e pernas se dobram sozinhos até o alvo (pose por alvo).
import * as THREE from 'three';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), A = a => new THREE.Vector3(...a), Y = V(0, 1, 0);
const { sin, cos, PI, min, max, abs, exp, hypot } = Math, lim = (x, a, b) => min(b, max(a, x)), sv = x => x * x * (3 - 2 * x);
// jeitos de ir de uma pose à outra
const EASE = { suave: sv, bate: x => x * x * x, solta: x => 1 - (1 - x) ** 3, reto: x => x };
// pose: h corpo, hr quadril, cr peito, nr cabeça, D/E pulso, d/e ponta da lâmina, Df/Ef fio da lâmina, giro, ar (pés no ar)
const BASE = { h: [0, 0, 0], hr: [0, 0, 0], cr: [0, 0, 0], nr: [0, 0, 0], D: [-3.6, 5.8, 2.4], d: [.14, -.82, .55], Df: [0, .55, .83], E: [3.6, 5.8, 2.4], e: [-.14, -.82, .55], Ef: [0, .55, .83], giro: [0], ar: [0] };
const CAMPOS = Object.keys(BASE), copia = p => Object.fromEntries(CAMPOS.map(k => [k, [...(p[k] ?? BASE[k])]]));
const mistura = (a, b, t, o = {}) => { for (const k of CAMPOS) o[k] = a[k].map((x, i) => x + (b[k][i] - x) * t); return o; };
const esp = ([x, y, z]) => [-x, y, z]; // espelha para o outro braço
const GUARDA = copia({ h: [0, -.7, 0], hr: [.06, -.12, 0], cr: [.14, -.12, 0], nr: [-.1, .2, 0], D: [-3.3, 6.6, 3.0], d: [.25, -.3, .92], Df: [.1, .95, .3], E: [3.3, 7.2, 2.6], e: [-.35, .35, .87], Ef: [-.2, .9, -.4] });

// cada golpe: instantes com a pose, avanço do corpo, rastro das lâminas e o que acontece no contato
export const GOLPES = {
  corte: { nome: 'Corte Frio', dur: 1.35, rastro: [[.27, .56, 'D']], impulso: [[.26, .46, 10]], bate: [[.4, 1]], poses: [
    [.28, 'solta', { h: [0, -.9, -.7], hr: [0, -.35, 0], cr: [-.16, -.7, -.1], nr: [.05, .85, 0], D: [-3.4, 12.2, -1.2], d: [-.3, .85, -.5], Df: [.2, .5, .85], E: [3.0, 6.8, 3.2], e: [-.5, .1, .86], Ef: [0, 1, 0] }],
    [.40, 'bate', { h: [0, -1.4, 1.2], hr: [.14, .25, 0], cr: [.34, .5, .1], nr: [-.25, -.4, 0], D: [-.6, 7.4, 5.4], d: [.3, -.1, .95], Df: [.45, -.88, 0], E: [4.0, 7.2, .6], e: [.4, -.2, .4], Ef: [0, .9, .4] }],
    [.54, 'solta', { h: [0, -1.5, 1.3], hr: [.14, .4, 0], cr: [.4, .85, .16], nr: [-.25, -.85, 0], D: [2.2, 5.6, 3.9], d: [.86, -.42, .1], Df: [.3, -.3, -.9], E: [4.4, 7.6, -.8], e: [.6, -.3, -.3], Ef: [.2, .8, .5] }],
    [.80, 'suave', { h: [0, -1.4, 1.1], hr: [.12, .38, 0], cr: [.36, .8, .14], nr: [-.2, -.8, 0], D: [2.1, 5.7, 3.8], d: [.88, -.4, .05], Df: [.3, -.3, -.9], E: [4.3, 7.4, -.6], e: [.6, -.35, -.2], Ef: [.2, .8, .5] }],
    [1.15, 'suave', 'guarda']] },
  dupla: { nome: 'Lâmina Dupla', dur: 1.85, rastro: [[.3, .56, 'DE'], [.88, 1.12, 'DE']], impulso: [[.28, .46, 9], [.86, 1.0, 8]], bate: [[.44, .8], [.96, 1.2]], poses: [
    [.32, 'solta', { h: [0, -.3, -.8], hr: [-.08, 0, 0], cr: [-.32, 0, 0], nr: [.2, 0, 0], D: [-4.3, 11.8, -.4], d: [-.5, .82, -.3], Df: [.3, .3, .9], E: [4.3, 11.8, -.4], e: [.5, .82, -.3], Ef: [-.3, .3, .9] }],
    [.44, 'bate', { h: [0, -1.3, 1.1], hr: [.15, 0, 0], cr: [.34, .08, 0], nr: [-.3, 0, 0], D: [.3, 6.6, 5.3], d: [.62, -.34, .7], Df: [.5, -.8, .1], E: [-.3, 7.6, 4.7], e: [-.62, -.3, .72], Ef: [-.5, -.8, .1] }],
    [.58, 'solta', { h: [0, -1.7, 1.0], hr: [.18, 0, 0], cr: [.42, 0, 0], nr: [-.36, 0, 0], D: [1.9, 5.9, 4.4], d: [.86, -.36, .36], Df: [.4, -.7, -.5], E: [-1.9, 7.1, 3.9], e: [-.86, -.32, .38], Ef: [-.4, -.7, -.5] }],
    [.84, 'suave', { h: [0, -2.1, .6], hr: [.2, 0, 0], cr: [.48, 0, 0], nr: [-.4, 0, 0], D: [2.0, 6.0, 4.0], d: [.94, -.2, .26], Df: [-.2, 0, .95], E: [-2.0, 7.2, 3.6], e: [-.94, -.16, .28], Ef: [.2, 0, .95] }],
    [.96, 'bate', { h: [0, -.8, 1.6], hr: [.05, 0, 0], cr: [-.05, 0, 0], nr: [-.05, 0, 0], D: [-3.9, 8.6, 4.2], d: [-.62, .1, .78], Df: [-.78, 0, -.6], E: [3.9, 9.2, 4.0], e: [.62, .16, .77], Ef: [.78, 0, -.6] }],
    [1.12, 'solta', { h: [0, -.6, 1.4], hr: [0, 0, 0], cr: [-.26, 0, 0], nr: [.12, 0, 0], D: [-5.6, 9.2, .6], d: [-.86, .3, -.4], Df: [-.4, 0, -.9], E: [5.6, 9.6, .4], e: [.86, .34, -.4], Ef: [.4, 0, -.9] }],
    [1.36, 'suave', { h: [0, -.7, 1.1], hr: [0, 0, 0], cr: [-.22, 0, 0], nr: [.1, 0, 0], D: [-5.5, 8.9, .7], d: [-.88, .2, -.38], Df: [-.4, 0, -.9], E: [5.5, 9.3, .5], e: [.88, .24, -.38], Ef: [.4, 0, -.9] }],
    [1.7, 'suave', 'guarda']] },
  vento: { nome: 'Vento Cortante', dur: 1.75, rastro: [[.36, .98, 'DE']], impulso: [[.36, .7, 4]], bate: [], onda: [[.60, 1.5], [.72, 0], [.96, .8]], poses: [
    [.34, 'solta', { h: [0, -2.0, 0], hr: [.1, -.5, 0], cr: [.25, -.9, 0], nr: [-.2, 1.1, 0], D: [-4.2, 7.6, -1.0], d: [-.7, .1, -.7], Df: [.7, 0, -.7], E: [-1.4, 7.8, 4.6], e: [-.9, .1, .3], Ef: [.2, 0, .95] }],
    [.50, 'solta', { h: [0, 2.0, .2], hr: [0, -.1, 0], cr: [0, -.2, 0], D: [-5.4, 9.4, .8], d: [-.97, .06, .2], Df: [.2, 0, 1], E: [5.4, 9.4, .8], e: [.97, .06, .2], Ef: [.2, 0, -1], giro: [1.9], ar: [1] }],
    [.80, 'reto', { h: [0, 2.2, .5], hr: [0, .1, 0], cr: [0, .2, 0], D: [-5.4, 9.2, 1.0], d: [-.97, 0, .2], Df: [.2, 0, 1], E: [5.4, 9.2, 1.0], e: [.97, 0, .2], Ef: [.2, 0, -1], giro: [5.7], ar: [1] }],
    [.96, 'bate', { h: [0, -1.9, .9], hr: [.2, .1, 0], cr: [.45, .3, 0], nr: [-.4, -.2, 0], D: [-.4, 7.2, 5.4], d: [.35, 0, .94], Df: [.4, -.9, 0], E: [4.6, 8.4, -.6], e: [.6, .4, -.6], Ef: [.3, .8, .3], giro: [2 * PI], ar: [0] }],
    [1.25, 'suave', { h: [0, -1.7, .7], hr: [.18, .1, 0], cr: [.4, .3, 0], nr: [-.36, -.2, 0], D: [.2, 6.9, 5.2], d: [.45, -.1, .9], Df: [.4, -.9, 0], E: [4.6, 8.0, -.4], e: [.6, .2, -.6], Ef: [.3, .8, .3], giro: [2 * PI] }],
    [1.6, 'suave', 'guarda']] },
  noite: { nome: 'Noite Invernal', dur: 4.1, rastro: [[1.95, 2.3, 'DE']], impulso: [[1.72, 2.2, 7]], bate: [], carga: [.25, 1.75], terra: 2.22, poses: [
    [.65, 'suave', { h: [0, .5, 0], hr: [-.04, 0, 0], cr: [-.3, 0, 0], nr: [-.3, 0, 0], D: [-1.5, 13.4, 1.5], d: [.3, .95, .12], Df: [.2, -.1, 1], E: [1.5, 13.4, .9], e: [-.3, .95, .06], Ef: [-.2, -.1, 1] }],
    [1.45, 'suave', { h: [0, .7, 0], hr: [-.06, 0, 0], cr: [-.36, 0, 0], nr: [-.34, 0, 0], D: [-1.3, 13.6, 1.5], d: [.36, .93, .12], Df: [.2, -.1, 1], E: [1.3, 13.6, .9], e: [-.36, .93, .06], Ef: [-.2, -.1, 1] }],
    [1.70, 'suave', { h: [0, -2.3, -.3], hr: [.15, 0, 0], cr: [.35, 0, 0], nr: [-.2, 0, 0], D: [-3.6, 7.4, -.6], d: [-.4, -.1, -.9], Df: [0, 1, 0], E: [3.6, 7.4, -.6], e: [.4, -.1, -.9], Ef: [0, 1, 0] }],
    [2.02, 'solta', { h: [0, 5.0, .4], hr: [-.2, 0, 0], cr: [-.5, 0, 0], nr: [.35, 0, 0], D: [-2.4, 13.2, -.6], d: [-.12, .8, -.58], Df: [0, .5, .8], E: [2.4, 13.2, -.6], e: [.12, .8, -.58], Ef: [0, .5, .8], ar: [1] }],
    [2.22, 'bate', { h: [0, -2.7, 1.0], hr: [.32, 0, 0], cr: [.62, 0, 0], nr: [-.6, 0, 0], D: [-1.6, 5.0, 5.6], d: [.06, -.8, .6], Df: [0, -.6, -.8], E: [1.6, 5.0, 5.6], e: [-.06, -.8, .6], Ef: [0, -.6, -.8], ar: [0] }],
    [3.1, 'suave', { h: [0, -2.6, .9], hr: [.32, 0, 0], cr: [.6, 0, 0], nr: [-.66, 0, 0], D: [-1.6, 5.0, 5.5], d: [.06, -.8, .6], Df: [0, -.6, -.8], E: [1.6, 5.0, 5.5], e: [-.06, -.8, .6], Ef: [0, -.6, -.8] }],
    [3.8, 'suave', 'guarda']] },
  esquiva: { nome: 'Esquivar', dur: .75, rastro: [], impulso: [[.05, .34, -26]], bate: [], poses: [
    [.12, 'solta', { h: [0, -2.4, .6], hr: [.28, .2, 0], cr: [.3, .3, 0], nr: [-.4, -.4, 0], D: [-3.6, 5.6, 3.6], d: [-.2, -.2, .95], Df: [0, .95, .2], E: [3.4, 6.2, 3.6], e: [-.3, .1, .95], Ef: [0, .95, -.1] }],
    [.36, 'suave', { h: [0, -2.2, .8], hr: [.24, .2, 0], cr: [.3, .3, 0], nr: [-.4, -.4, 0], D: [-3.6, 5.6, 3.6], d: [-.2, -.2, .95], Df: [0, .95, .2], E: [3.4, 6.2, 3.6], e: [-.3, .1, .95], Ef: [0, .95, -.1] }],
    [.65, 'suave', 'guarda']] },
};
const DEFESA = copia({ h: [0, -1.5, -.2], hr: [.1, 0, 0], cr: [.2, 0, 0], nr: [-.05, 0, 0], D: [-1.9, 6.6, 4.9], d: [.52, .84, .12], Df: [-.2, 0, 1], E: [1.9, 6.6, 4.3], e: [-.52, .84, .12], Ef: [.2, 0, 1] });

const q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), M1 = new THREE.Matrix4(), M2 = new THREE.Matrix4(), eul = new THREE.Euler();
const deEuler = ([x, y, z], q = new THREE.Quaternion()) => q.setFromEuler(eul.set(x, y, z, 'YXZ'));
// giro que leva (direção, apoio) de repouso para (direção, apoio) atuais
const base = (d, p, m) => { const y = d.clone().normalize(), z = p.clone().addScaledVector(y, -p.dot(y)); if (z.lengthSq() < 1e-6) z.set(0, 0, 1).addScaledVector(y, -y.z); z.normalize(); return m.makeBasis(V().crossVectors(y, z), y, z); };
const gira = (d0, p0, d, p) => { base(d0, p0, M1).transpose(); base(d, p, M2).multiply(M1); return new THREE.Quaternion().setFromRotationMatrix(M2); };

export function criaMovimento({ ossos, J, B }) {
  const m = { pos: V(), yaw: 0, vel: V(), alvoVel: V(), golpe: null, t: 0, defesa: 0, tempo: 0, eventos: [], pontas: { D: null, E: null }, carga: 0 };
  const n = ossos.length, rep = ossos.map(o => A(o.pos)), bp = rep.map(p => p.clone()), bq = rep.map(() => new THREE.Quaternion()); m.bp = bp; m.bq = bq;
  const memb = {}; for (const k in J) { const [a, b, c] = J[k].map(A), ac = c.clone().sub(a).normalize(), polo = b.clone().sub(a); polo.addScaledVector(ac, -polo.dot(ac)).normalize(); memb[k] = { a, b, c, l1: a.distanceTo(b), l2: b.distanceTo(c), d1: b.clone().sub(a).normalize(), d2: c.clone().sub(b).normalize(), polo, B: B[k] }; }
  const lam0 = {}; for (const s of [-1, 1]) { q1.setFromEuler(new THREE.Euler(-.6, s * .25, 0)); lam0[s] = [V(0, -1, 0).applyQuaternion(q1), V(0, 0, 1).applyQuaternion(q1)]; }
  // pés: par da diagonal anda junto
  const pes = [['fD', 0], ['tE', .04], ['fE', .5], ['tD', .54]].map(([k, fase]) => ({ k, fase, casa: V(memb[k].c.x * 1.18, .06, memb[k].c.z * 1.25), p: V(), de: V(), ate: V(), u: 1, dur: .3, anda: false, antes: 0 })); pes.forEach(f => f.p.copy(f.casa));
  const soltos = ossos.map((o, i) => o.mola && { i, ref: o.pos[1] > 8 ? 1 : 0, dir: A(o.dir), l: o.l, k: o.mola === 'leque' ? 260 : 60 + (i * 37 % 30), c: o.mola === 'leque' ? 9 : 4.6, tip: null, v: V() }).filter(Boolean);
  let atual = copia(BASE), saida = copia(BASE), de = null, relogio = 0, rel = 0, balX = 0, balZ = 0, velAnt = V(), cabY = 0, ybal = 0, vyb = 0, pesoG = 0, yawAnt = 0, curva = 0;
  m.faz = nome => { if (m.golpe && m.golpe !== 'esquiva' && m.t < GOLPES[m.golpe].dur * .72) return false; if (!GOLPES[nome]) return false; de = copia(saida); if (de.giro[0] > 6.2) de.giro[0] = 0; m.golpe = nome; m.t = 0; m.eventos.push({ tipo: 'golpe', nome }); return true; };
  // andar, correr e parado
  const locomocao = (v, dt) => { const a = lim(v / 4.2, 0, 1), c = lim((v - 6) / 7, 0, 1), T = v > .4 ? 1.02 - .56 * lim((v - 3) / 10, 0, 1) : 1; if (v > .4) relogio += dt / T; const f = relogio * 2 * PI, r = m.tempo * 1.7, par = 1 - a, o = {};
    const bob = a * (.16 + .34 * c) * sin(2 * f - .6), b = sin(r), bal = sin(f);
    o.h = [a * .16 * sin(f), -.12 * b * par - .25 * a - .75 * c + bob, .2 * c]; o.hr = [.05 * a + .2 * c, .07 * bal * a, .03 * a * sin(f)]; o.cr = [.03 * b * par + .07 * a + .32 * c, -.13 * bal * a, .015 * sin(r * .5) * par]; o.nr = [-.02 * b * par - .06 * a - .46 * c, .06 * bal * a + .22 * par * sin(r * .23) * sv(lim(sin(r * .23) * sin(r * .23) * 3 - 1, 0, 1)), 0];
    const br = (s, fz) => { const w = sin(f + fz), k = s < 0 ? 0 : 1.3; const P0 = [3.5, 5.9 + .1 * sin(r + k), 2.3 + .12 * sin(r * .5 + k)], P1 = [3.7, 5.9 + .15 * w, 1.7 + 1.35 * w], P2 = [4.3, 7.1 + .22 * w, -1.9 + .5 * w]; const d0 = [-.12 + .03 * sin(r + k), -.86, .5], d1 = [.05, -.86, .38 + .22 * w], d2 = [.3, -.22 + .06 * w, -.94], f0 = [0, .5, .85], f1 = [0, .5, .85], f2 = [.1, -.95, .25]; const mix = (x, y, z) => x.map((q, i) => { const g = q + (y[i] - q) * a; return g + (z[i] - g) * sv(c); }); const p = mix(P0, P1, P2), d = mix(d0, d1, d2), e = mix(f0, f1, f2); return s < 0 ? [esp(p), esp(d), esp(e)] : [p, d, e]; };
    // na corrida as lâminas vão para trás; passa pelo lado de fora para não atravessar a perna
    [o.D, o.d, o.Df] = br(-1, 0); [o.E, o.e, o.Ef] = br(1, PI); const meio = 4 * c * (1 - c); o.d[0] -= meio * .5; o.e[0] += meio * .5; o.giro = [0]; o.ar = [0]; return o; };
  const poseGolpe = (G, t) => { let a = de, ta = 0; for (const [tb, es, p] of G.poses) { const alvo = p === 'guarda' ? { ...GUARDA, giro: [a.giro[0]] } : p._c ??= copia(p); if (t <= tb) return mistura(a, alvo, EASE[es](lim((t - ta) / (tb - ta), 0, 1))); a = alvo; ta = tb; } return copia(a); };

  m.passo = dt => { m.tempo += dt; const ev = m.eventos, fy = V(sin(m.yaw), 0, cos(m.yaw)), G = m.golpe && GOLPES[m.golpe];
    // velocidade do corpo
    let alvo = m.alvoVel.clone(); if (G) { alvo.set(0, 0, 0); for (const [a, b, v] of G.impulso) if (m.t >= a && m.t < b) alvo.copy(fy).multiplyScalar(v); } else if (m.defesa > .5) alvo.multiplyScalar(.25);
    const seg = G ? 16 : alvo.lengthSq() > m.vel.lengthSq() ? 5 : 7; m.vel.lerp(alvo, 1 - exp(-seg * dt)); m.pos.addScaledVector(m.vel, dt); const R = hypot(m.pos.x, m.pos.z); if (R > 30) { m.pos.multiplyScalar(30 / R); }
    const v = m.vel.length(); if (!G && m.alvoVel.lengthSq() > .1) { let d = Math.atan2(m.alvoVel.x, m.alvoVel.z) - m.yaw; d = Math.atan2(sin(d), cos(d)); m.yaw += lim(d * 9, -7, 7) * dt; }
    curva += (lim((m.yaw - yawAnt) / dt, -7, 7) - curva) * (1 - exp(-8 * dt)); yawAnt = m.yaw;
    // pose: andar por baixo, defesa por cima, golpe por cima de tudo
    const loc = locomocao(G ? 0 : v, dt); mistura(loc, DEFESA, sv(m.defesa), loc);
    if (G) { const T = m.t, antes = T; m.t += dt; const p = poseGolpe(G, m.t); pesoG = 1 - sv(lim((m.t - (G.dur - .3)) / .3, 0, 1)); if (p.giro[0] > 6.28) p.giro[0] = 0; mistura(loc, p, pesoG, saida);
      const passou = x => antes < x && m.t >= x; for (const [t, f] of G.bate) if (passou(t)) ev.push({ tipo: 'bate', forca: f, nome: m.golpe }); for (const [t, h] of G.onda ?? []) if (passou(t)) ev.push({ tipo: 'onda', h }); if (G.terra && passou(G.terra)) ev.push({ tipo: 'terra' });
      m.carga = G.carga && m.t > G.carga[0] && m.t < G.carga[1] ? min(1, (m.t - G.carga[0]) / 1) : 0; m.rastro = {}; for (const [a, b, q] of G.rastro) if (m.t >= a && m.t <= b) for (const c of q) m.rastro[c] = 1; if (m.t >= G.dur) { m.golpe = null; m.carga = 0; m.rastro = {}; } }
    else { m.rastro = {}; saida = loc; }
    const P = saida, ar = P.ar[0];
    // inércia: inclina ao arrancar, frear e virar; o corpo afunda e volta
    const ac = m.vel.clone().sub(velAnt).divideScalar(dt); velAnt.copy(m.vel); const fr = ac.dot(fy); balX += (lim(fr * .008, -.2, .2) - balX) * (1 - exp(-9 * dt)); balZ += (lim(-curva * v * .0042, -.22, .22) - balZ) * (1 - exp(-7 * dt)); vyb += (-ybal * 190 - vyb * 15) * dt; ybal += vyb * dt;
    // corpo
    const qy = q1.setFromAxisAngle(Y, m.yaw + P.giro[0]).clone(), nm = V(P.h[0], 0, P.h[2]).applyQuaternion(qy); const qQ = qy.clone().multiply(deEuler([P.hr[0] + balX, P.hr[1], P.hr[2] + balZ])), pQ = V(m.pos.x + nm.x, 7 + P.h[1] + ybal, m.pos.z + nm.z); bp[0].copy(pQ); bq[0].copy(qQ);
    const qP = qQ.clone().multiply(deEuler([P.cr[0] + balX * .5, P.cr[1], P.cr[2] + balZ * .4], q2)), pP = V(0, 1.6, 0).applyQuaternion(qQ).add(pQ); bp[1].copy(pP); bq[1].copy(qP);
    const qH = qP.clone().multiply(deEuler([P.nr[0] - balX, P.nr[1], P.nr[2] - balZ * .8], q2)); bp[2].copy(rep[2]).sub(rep[1]).applyQuaternion(qP).add(pP); bq[2].slerp(qH, 1 - exp(-26 * dt));
    // pés
    const andando = v > .5 && !(m.golpe) && ar < .5, T = v > .4 ? 1.02 - .56 * lim((v - 3) / 10, 0, 1) : 1, duty = .62 - .2 * lim((v - 4) / 9, 0, 1), qyaw = q1.setFromAxisAngle(Y, m.yaw).clone(); let nAnda = pes.filter(f => f.anda).length;
    pes.forEach((f, i) => { const casa = f.casa.clone().applyQuaternion(qyaw).add(m.pos), nsoltos = ar > .4;
      if (nsoltos) { const c = f.casa.clone(); c.x *= .72; c.z *= .8; c.y = 1.5 + P.h[1] * .62 + (f.k[0] === 't' ? .5 : 0); c.applyQuaternion(qy).add(V(m.pos.x, 0, m.pos.z)); f.p.lerp(c, 1 - exp(-18 * dt)); f.anda = false; f.voou = true; return; }
      if (f.voou) { f.voou = false; f.anda = true; f.u = 0; f.dur = .11; f.de.copy(f.p); f.lev = 0; }
      const fa = (relogio + f.fase) % 1; if (andando && !f.anda && fa >= duty && f.antes < duty) { f.anda = true; f.u = 0; f.dur = (1 - duty) * T; f.de.copy(f.p); f.lev = .9 + .9 * lim((v - 4) / 9, 0, 1); f.marcha = true; } f.antes = fa;
      const erro = hypot(casa.x - f.p.x, casa.z - f.p.z); if (!f.anda && (!andando ? erro > .5 : erro > 3.4)) { const par = i ^ 1, ok = pes.every((g, j) => j === i || j === par || !g.anda); if (ok || erro > 2.2) { f.anda = true; f.u = 0; f.dur = erro > 1.5 ? .15 : .24; f.de.copy(f.p); f.lev = min(1.3, .5 + erro * .3); f.marcha = false; } }
      if (f.anda) { f.u += dt / f.dur; const falta = max(0, 1 - f.u) * f.dur; f.ate.copy(casa).addScaledVector(m.vel, falta + (f.marcha ? duty * T * .5 : .05)); const u = lim(f.u, 0, 1), e = sv(u); f.p.lerpVectors(f.de, f.ate, e); f.p.y = f.de.y + (.06 - f.de.y) * e + sin(PI * u) * f.lev; if (f.u >= 1) { f.anda = false; f.p.y = .06; const forca = lim(v / 13 + (f.dur < .12 ? 1 : 0), .15, 1.4); vyb -= forca * 1.6; ev.push({ tipo: 'pe', p: f.p.clone(), forca }); } } });
    // braços e pernas
    const dobra = (k, a, alvo, polo) => { const M = memb[k], d = alvo.clone().sub(a), L = M.l1 + M.l2, D = lim(d.length(), abs(M.l1 - M.l2) + .05, L * .995); d.normalize(); const x = (M.l1 * M.l1 - M.l2 * M.l2 + D * D) / (2 * D), h = Math.sqrt(max(0, M.l1 * M.l1 - x * x)), p = polo.clone().addScaledVector(d, -polo.dot(d)).normalize(), j = a.clone().addScaledVector(d, x).addScaledVector(p, h), fim = a.clone().addScaledVector(d, D); const [b1, b2, b3] = M.B; bp[b1].copy(a); bq[b1].copy(gira(M.d1, M.polo, j.clone().sub(a), p)); bp[b2].copy(j); bq[b2].copy(gira(M.d2, M.polo, fim.clone().sub(j), p)); return [fim, b3]; };
    for (const f of pes) { const M = memb[f.k], a = M.a.clone().sub(rep[0]).applyQuaternion(qQ).add(pQ); const alc = (M.l1 + M.l2) * .99, dd = a.distanceTo(f.p); const alvo = f.p; dobra(f.k, a, dd > alc ? a.clone().lerp(alvo, alc / dd) : alvo, M.polo.clone().add(V(0, .35, 0)).applyQuaternion(qy)); }
    for (const [k, s, w, d, e] of [['bD', -1, P.D, P.d, P.Df], ['bE', 1, P.E, P.e, P.Ef]]) { const M = memb[k], a = M.a.clone().sub(rep[1]).applyQuaternion(qP).add(pP), g = x => A(x).applyQuaternion(qy), alvo = g([w[0] + P.h[0], w[1] + ybal * .7, w[2] + P.h[2]]).add(V(m.pos.x, ar > 0 ? 0 : 0, m.pos.z));
      if (ar > 0 || P.h[1] > 1) alvo.y += max(0, P.h[1]) * (m.golpe === 'vento' ? 1 : .55) * 1; const polo = V(s * .9, -.35, -.75).applyQuaternion(qP), [fim, b3] = dobra(k, a, alvo, polo); const dir = g(d).normalize(); // a ponta nunca fura o chão, a não ser no golpe que crava
      if (m.golpe !== 'noite') { const y = fim.y + dir.y * 6.2; if (y < .25) { dir.y = (.25 - fim.y) / 6.2; const h = hypot(dir.x, dir.z) || 1, r = Math.sqrt(max(0, 1 - dir.y * dir.y)); dir.x *= r / h; dir.z *= r / h; } }
      bp[b3].copy(fim); bq[b3].copy(gira(lam0[s][0], lam0[s][1], dir, g(e))); m.pontas[k[1]] = [fim.clone().addScaledVector(dir, 2.2), fim.clone().addScaledVector(dir, 6.1)]; }
    // manto e leque: pontas soltas que chegam atrasadas
    for (const o of soltos) { const raiz = bp[o.i].copy(rep[o.i]).sub(rep[1]).applyQuaternion(qP).add(pP), d0 = o.dir.clone().applyQuaternion(qP), alvo = raiz.clone().addScaledVector(d0, o.l); if (!o.tip) o.tip = alvo.clone(); if (o.l > 0 && o.k < 100) { alvo.y -= .0; alvo.addScaledVector(V(sin(m.tempo * 1.3 + o.i), 0, cos(m.tempo * 1.1 + o.i * 2)), .06); }
      o.v.addScaledVector(alvo.clone().sub(o.tip), o.k * dt).multiplyScalar(exp(-o.c * dt)); o.tip.addScaledVector(o.v, dt); const d = o.tip.clone().sub(raiz).normalize(); const fora = V(d0.x, 0, d0.z).normalize(), lm = d0.dot(fora) - .22, x = d.dot(fora); if (o.k < 100 && x < lm) d.addScaledVector(fora, lm - x).normalize(); const an = d0.angleTo(d), mx = o.k > 100 ? .5 : .95; if (an > mx) d.lerpVectors(d0, d, mx / an).normalize(); o.tip.copy(raiz).addScaledVector(d, o.l); bq[o.i].copy(q2.setFromUnitVectors(d0, d)).multiply(qP); }
  };
  m.passo(1 / 120); return m; }
