// Monstros em 3D: carrega m3d/<família>.bin (feito por mecha/exporta3d.mjs) e dá movimento de corpo a cada um.
import * as THREE from 'three';
const pedidos = {}, geos = {};
const abre = k => pedidos[k] ??= fetch(`m3d/${k}.bin`).then(r => { if (!r.ok) throw new Error(k); return r.arrayBuffer(); }).then(b => { const n = new DataView(b).getUint32(0, true), { formas } = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n)));
  formas.forEach((f, i) => { const p4 = x => (x + 3) & ~3, o = 4 + n + f.off, q = f.nv * 4, P = new Int16Array(b, o, q), C = new Uint8Array(b, o + q * 2, q), N = new Int8Array(b, o + q * 3, q), I = new (f.nv > 65535 ? Uint32Array : Uint16Array)(b, o + q * 4, f.ni), g = new THREE.BufferGeometry(), pos = new Float32Array(f.nv * 3), nor = new Float32Array(f.nv * 3), cor = new Float32Array(f.nv * 3), ext = new Float32Array(f.nv * 3);
    for (let v = 0; v < f.nv; v++) { for (let e = 0; e < 3; e++) { pos[v * 3 + e] = P[v * 4 + e] / 30000; nor[v * 3 + e] = N[v * 4 + e] / 127; cor[v * 3 + e] = (C[v * 4 + e] / 255) ** 2; } const m = P[v * 4 + 3]; ext[v * 3] = m & 2 ? 21 : 22; ext[v * 3 + 1] = m & 1 ? 1 : 0; }
    for (const [nm, a] of [['position', pos], ['normal', nor], ['color', cor], ['ext', ext]]) g.setAttribute(nm, new THREE.BufferAttribute(a, 3)); g.setIndex(new THREE.BufferAttribute(I, 1)); g.computeBoundingSphere(); g.boundingSphere.radius *= 1.6; geos[k + (i + 1)] = { g, dim: f.dim }; }); }).catch(e => { delete pedidos[k]; console.error('monstro não carregou:', k, e); });
export const prepara = ks => Promise.all([...new Set(ks)].map(abre));
// tam: tamanho do maior lado. O corpo aparece assim que o arquivo chega
export function monstro(J, k, f, tam = 2.4) { const g = new THREE.Group(), { m, d1, d2 } = J.matMonstro(), o = { g, k, f, d1, d2, tam, dim: [1, 1, 1], fase: Math.random() * 6, pronto: false, solta: () => { m.dispose(); g.removeFromParent(); } };
  const poe = () => { const q = geos[k + f]; if (!q) return; const c = new THREE.Mesh(q.g, m); c.userData.semSombra = 1; g.add(c); g.scale.setScalar(tam); o.dim = q.dim.map(x => x * tam); o.corpo = c; o.pronto = true; }; geos[k + f] ? poe() : abre(k).then(poe); return o; }
// jeito parado: respira e balança; cada um no seu ritmo
export function respira(o, t, forca = 1) { const a = t * 2.3 + o.fase; o.d1.set(Math.sin(a * .5) * .035 * forca, Math.sin(a * .7) * .03 * forca, 1 + Math.sin(a) * .03 * forca, Math.sin(a * .5 + 1) * .1 * forca); o.d2.x = Math.sin(a * .5) * .06 * forca; o.d2.y = Math.sin(a * .5 + .6) * .05 * forca; }
