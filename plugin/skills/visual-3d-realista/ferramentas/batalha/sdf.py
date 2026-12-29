"""Escultura por formula: formas simples fundidas umas nas outras, viradas em malha leve."""
import numpy as np
from skimage.measure import marching_cubes
class Grade:
    def __init__(g, lo, hi, p):
        g.lo, g.hi, g.p = np.array(lo, np.float32), np.array(hi, np.float32), p; e = [np.arange(a, b, p, dtype=np.float32) for a, b in zip(lo, hi)]
        g.X, g.Y, g.Z = np.meshgrid(*e, indexing='ij'); g.d = np.full(g.X.shape, 9., np.float32)
    def _reg(g, lo, hi):
        a = np.clip(((np.array(lo) - g.lo) / g.p).astype(int), 0, None); b = np.clip(((np.array(hi) - g.lo) / g.p).astype(int) + 2, 0, g.X.shape); return tuple(slice(i, max(i, j)) for i, j in zip(a, b))
    def _junta(g, s, n, k, op):
        a = g.d[s]
        if op == '+': h = np.clip(k - np.abs(a - n), 0, None) / k; g.d[s] = np.minimum(a, n) - h * h * k * .25
        else: n = -n; h = np.clip(k - np.abs(a - n), 0, None) / k; g.d[s] = np.maximum(a, n) + h * h * k * .25
    def elip(g, c, r, k=.05, op='+', eixo=None):
        c, r = np.array(c), np.array(r); m = r.max() + k * 1.5 + .03; s = g._reg(c - m, c + m); x, y, z = g.X[s] - c[0], g.Y[s] - c[1], g.Z[s] - c[2]
        if eixo is not None: R = np.array(eixo, np.float32); x, y, z = [R[i, 0] * x + R[i, 1] * y + R[i, 2] * z for i in range(3)]
        a = np.sqrt((x / r[0]) ** 2 + (y / r[1]) ** 2 + (z / r[2]) ** 2); b = np.sqrt((x / r[0] ** 2) ** 2 + (y / r[1] ** 2) ** 2 + (z / r[2] ** 2) ** 2) + 1e-9; g._junta(s, (a * (a - 1) / b).astype(np.float32), k, op)
    def caps(g, a, b, ra, rb, k=.05, op='+'):
        a, b = np.array(a, float), np.array(b, float); m = max(ra, rb) + k * 1.5 + .03; s = g._reg(np.minimum(a, b) - m, np.maximum(a, b) + m); v = b - a; x, y, z = g.X[s] - a[0], g.Y[s] - a[1], g.Z[s] - a[2]
        t = np.clip((x * v[0] + y * v[1] + z * v[2]) / (v @ v), 0, 1); g._junta(s, (np.sqrt((x - t * v[0]) ** 2 + (y - t * v[1]) ** 2 + (z - t * v[2]) ** 2) - ra - (rb - ra) * t).astype(np.float32), k, op)
    def caixa(g, c, r, ch=.02, k=.01, op='+', R=None):
        c, r = np.array(c, float), np.array(r, float); m = np.linalg.norm(r) + k * 1.5 + .03; s = g._reg(c - m, c + m); P = [g.X[s] - c[0], g.Y[s] - c[1], g.Z[s] - c[2]]
        if R is not None: P = [R[i][0] * P[0] + R[i][1] * P[1] + R[i][2] * P[2] for i in range(3)]
        q = [np.abs(p) - e for p, e in zip(P, r)]; d = np.maximum(np.maximum(q[0], q[1]), q[2])
        for i, j in ((0, 1), (1, 2), (0, 2)): d = np.maximum(d, (q[i] + q[j] + ch) * .7071)
        g._junta(s, d.astype(np.float32), k, op)
    def malha(g, tris, d=None):
        d = g.d if d is None else d; d = d.copy(); d[0], d[-1], d[:, 0], d[:, -1], d[:, :, 0], d[:, :, -1] = (1,) * 6
        v, f, _, _ = marching_cubes(d, 0, spacing=(g.p,) * 3); v = v + g.lo; return enxuga(v, f, tris)
def fora(v, f):
    a, b, c = v[f[:, 0]], v[f[:, 1]], v[f[:, 2]]; return f if (np.cross(b - a, c - a) * (a - v.mean(0))).sum() > 0 else f[:, ::-1]
def enxuga(v, f, tris):
    f = fora(v, f)
    if len(f) <= tris: return v.astype(np.float32), f
    import bpy
    me = bpy.data.meshes.new('t'); me.from_pydata(v.tolist(), [], f.tolist()); o = bpy.data.objects.new('t', me); bpy.context.scene.collection.objects.link(o); m = o.modifiers.new('d', 'DECIMATE'); m.ratio = tris / len(f)
    e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); e.calc_loop_triangles(); V = np.empty(len(e.vertices) * 3, np.float32); e.vertices.foreach_get('co', V); F = np.empty(len(e.loop_triangles) * 3, np.int32); e.loop_triangles.foreach_get('vertices', F); bpy.data.objects.remove(o); return V.reshape(-1, 3), F.reshape(-1, 3)
def cone(base, ponta, r, n=8, curva=(0, 0, 0), m=5):
    """garra ou dente curvo"""
    b, p, cv = np.array(base, float), np.array(ponta, float), np.array(curva, float); e = p - b; u = np.cross(e, (.3, .9, .2)); u /= np.linalg.norm(u); w = np.cross(e, u); w /= np.linalg.norm(w); V, F = [], []
    for i in range(m + 1):
        t = i / m; c = b + e * t + cv * 4 * t * (1 - t); q = r * (1 - t) ** .8 + .0008
        for j in range(n): a = j * 6.28318 / n; V.append(c + q * (np.cos(a) * u + np.sin(a) * w))
    for i in range(m):
        for j in range(n): a, b_, c, d = i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j; F += [(a, b_, c), (a, c, d)]
    return np.array(V, np.float32), fora(np.array(V), np.array(F))
def junta(L):
    V, F, k = [], [], 0
    for v, f in L: V.append(v); F.append(np.asarray(f) + k); k += len(v)
    return np.concatenate(V).astype(np.float32), np.concatenate(F)
