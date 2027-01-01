// Caminho no mapa (A*), andando também na diagonal sem cortar quina.
export function caminho(sol, W, H, a, b) {
  const I = (x, z) => z * W + x; let [ax, az] = a.map(Math.floor), [bx, bz] = b.map(Math.floor);
  const livre = (x, z) => x >= 0 && z >= 0 && x < W && z < H && !sol[I(x, z)];
  if (!livre(bx, bz)) { let m = null, d = 1e9; for (let z = bz - 6; z <= bz + 6; z++) for (let x = bx - 6; x <= bx + 6; x++) if (livre(x, z)) { const e = Math.hypot(x + 0.5 - b[0], z + 0.5 - b[1]) + Math.hypot(x - ax, z - az) * 0.01; if (e < d) { d = e; m = [x, z]; } } if (!m) return null; [bx, bz] = m; b = [bx + 0.5, bz + 0.5]; }
  const g = new Float32Array(W * H).fill(1e9), de = new Int32Array(W * H).fill(-1), feito = new Uint8Array(W * H), h = [], ini = I(ax, az), fim = I(bx, bz);
  const H2 = (i) => { const x = Math.abs(i % W - bx), z = Math.abs(Math.floor(i / W) - bz); return Math.max(x, z) + 0.414 * Math.min(x, z); };
  const poe = (i, f) => { let k = h.length; h.push([f, i]); while (k && h[(k - 1) >> 1][0] > h[k][0]) { const q = (k - 1) >> 1; [h[q], h[k]] = [h[k], h[q]]; k = q; } };
  const tira = () => { const r = h[0], u = h.pop(); if (h.length) { h[0] = u; let k = 0; for (;;) { let c = 2 * k + 1; if (c >= h.length) break; if (c + 1 < h.length && h[c + 1][0] < h[c][0]) c++; if (h[k][0] <= h[c][0]) break; [h[k], h[c]] = [h[c], h[k]]; k = c; } } return r[1]; };
  g[ini] = 0; poe(ini, H2(ini));
  while (h.length) {
    const i = tira(); if (i === fim) break; if (feito[i]) continue; feito[i] = 1; const x = i % W, z = Math.floor(i / W);
    for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dz || !livre(x + dx, z + dz) || (dx && dz && (!livre(x + dx, z) || !livre(x, z + dz)))) continue; const j = I(x + dx, z + dz), n = g[i] + (dx && dz ? 1.414 : 1); if (n < g[j]) { g[j] = n; de[j] = i; poe(j, n + H2(j)); } }
  }
  if (ini !== fim && de[fim] < 0) return null;
  const r = []; for (let i = fim; i !== ini && i >= 0; i = de[i]) r.push([i % W + 0.5, Math.floor(i / W) + 0.5]); r.reverse(); if (r.length) r[r.length - 1] = [...b]; else r.push([...b]);
  const reto = (p, q) => { const n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) * 5); for (let k = 0; k <= n; k++) { const x = p[0] + (q[0] - p[0]) * k / n, z = p[1] + (q[1] - p[1]) * k / n; for (const [u, v] of [[-.3, -.3], [.3, -.3], [-.3, .3], [.3, .3]]) if (!livre(Math.floor(x + u), Math.floor(z + v))) return false; } return true; };
  const s = []; let o = a, k = 0; while (k < r.length) { let j = r.length - 1; while (j > k && !reto(o, r[j])) j--; s.push(r[j]); o = r[j]; k = j + 1; } return s;
}
