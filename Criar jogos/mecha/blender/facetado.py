"""Passa um esboço de esboco/zits2.py para o traço facetado do jogo: mesmas medidas, corpo talhado em faces, manchas coladas na pele.
python facetado.py saida.json <bicho>     (depois: ver.mjs e folha.py, como nas outras famílias)"""
import sys, os; D = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [D, D + '/../esboco']
from kit import _obj, salva, _base; import kit, math, numpy as np
from mathutils import Vector; from mathutils.bvhtree import BVHTree
import esboco, zits2
def folha9(b, d, L, w, n=(0, 0, 1), t=.05, m=.4): b, d = np.array(b, float), esboco.uni(d); s = esboco.uni(np.cross(d, n)); e = b + d * L; return [(9, [*b, *(b + d * L * m + s * w), *e, *(b + d * L * m - s * w), t], [(b, w), (e, .05)])]
zits2.folha = folha9; N = np.linalg.norm
def sd(q, p):
    """Distância de pontos p (n, 3) até uma forma"""
    t, v = q[0], np.array(q[1][:15], float)
    if t == 0:
        a, b, r1, r2 = v[:3], v[3:6], v[6], v[7]; ba = b - a; h = np.clip(((p - a) @ ba) / (ba @ ba + 1e-9), 0, 1); return N(p - a - h[:, None] * ba, axis=1) - (r1 + (r2 - r1) * h)
    if t == 1: M = v[6:15].reshape(3, 3); l = (p - v[:3]) @ M.T; r = v[3:6]; k0 = N(l / r, axis=1); k1 = N(l / r ** 2, axis=1) + 1e-9; return np.where(k0 < 1e-3, -min(r), k0 * (k0 - 1) / k1)
    if t == 3: d = p - v[:3]; h = d @ v[3:6]; r = N(d - h[:, None] * v[3:6], axis=1) - v[6]; return np.hypot(r, h) - v[7]
    if t == 4: a, b = v[:3], v[3:6]; ba = b - a; L = N(ba); y = (p - a) @ ba / L; x = N(p - a - (y / L)[:, None] * ba, axis=1) - v[6]; w = np.abs(y - L / 2) - L / 2; return np.maximum(x, w)
    if t == 5: M = v[6:15].reshape(3, 3); l = np.abs((p - v[:3]) @ M.T) - v[3:6]; return l.max(1)
    return np.full(len(p), 9.)
def smin(a, b, k): h = np.maximum(k - np.abs(a - b), 0) / max(k, 1e-6); return np.minimum(a, b) - h * h * k * .25
def massa(l, k, menos=(), km=.1):
    def f(p):
        p = np.atleast_2d(p); d = sd(l[0], p)
        for q in l[1:]: d = smin(d, sd(q, p), k)
        if menos:
            c = sd(menos[0], p)
            for q in menos[1:]: c = smin(c, sd(q, p), k * .5)
            d = -smin(-d, c, km)
        return d
    return f
def grad(f, p): e = .01; p = np.atleast_2d(p); g = np.stack([f(p + e * np.eye(3)[i]) - f(p - e * np.eye(3)[i]) for i in range(3)], 1); return g / (N(g, axis=1)[:, None] + 1e-9)
def cola(f, p, n=6):
    p = np.atleast_2d(p).astype(float)
    for _ in range(n): p = p - (f(p) * .9)[:, None] * grad(f, p)
    return p
hx = lambda c: [int(c[i:i + 2], 16) for i in (1, 3, 5)]
def tom(c, k): return '#%02x%02x%02x' % tuple(int(max(0, min(255, x + (255 - x) * k if k > 0 else x * (1 + k)))) for x in hx(c))
class Talha(esboco.Bicho):
    """Mesmos comandos do esboço, mas guarda tudo para talhar no fim"""
    def __init__(s, nome, tipo): super().__init__(nome, tipo); s.P, s.T = [], []
    def parte(s, l, k=.3, sim=0, tom=None, funde=0, menos=(), km=.12): s.nid += 1; s.P.append((s.nid, l, k, sim, tom, list(menos), km)); return s.nid
    def pinta(s, l, tom=None, sim=0, so=0): s.nid += 1; s.T.append((s.nid, l, sim, tom, so)); return s.nid
esp = lambda p: np.array(p) * (-1, 1, 1)
class Peca:
    def __init__(s, cor, faixas, semente, luz): s.malha = []; s.cor, s.fx, s.R, s.luz = cor, faixas, np.random.default_rng(semente), luz
    def faz(s, vs, fs, bev, lado, pinta=True, anel=None):
        vs = np.array(vs, float); vs = vs if lado > 0 else esp(vs); vs[:, 1] = np.maximum(vs[:, 1], 0); cs = []; m = vs.mean(0); s.malha.append((vs, fs))
        for j, f in enumerate(fs):
            q = vs[f]; c = q.mean(0); n = np.cross(q[1] - q[0], q[2] - q[0]); n = n / (N(n) + 1e-9); n = n if n @ (c - m) > 0 else -n; co = s.cor
            for l, sim, t in s.fx if pinta else ():
                cc = anel[j] if anel is not None and l[0][0] == 4 else c; cc = np.array((abs(cc[0]), cc[1], cc[2])) if sim else cc
                if min(sd(x, cc[None])[0] for x in l) < 0: co = t
            a = .16 if n[1] > .5 else -.2 if n[1] < -.4 else 0; a += s.R.choice((0, 0, 0, .06, -.07)); cs.append(tom(co, a) if not s.luz else co)
        _obj([Vector(x) for x in vs], [list(map(int, f)) for f in fs], cs, 'b0', bev, 'luz' if s.luz else 'pele')
def tampa(n, L): return [list(range(L))[::-1], [(n - 1) * L + i for i in range(L)]] + [[k * L + i, k * L + (i + 1) % L, (k + 1) * L + (i + 1) % L, (k + 1) * L + i] for k in range(n - 1) for i in range(L)]
def corrente(P, l, lado, fino):
    """Ossos em fila viram um tubo talhado só"""
    pts = [(np.array(l[0][1][:3]), l[0][1][6])] + [(np.array(q[1][3:6]), q[1][7]) for q in l]
    if P.fx and len(pts) < 20: pts = [(pts[i][0] + (pts[i + 1][0] - pts[i][0]) * q, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * q) for i in range(len(pts) - 1) for q in (0, .5)] + [pts[-1]]
    elif len(pts) > 6 and not fino and not P.fx: pts = pts[::2] + ([pts[-1]] if len(pts) % 2 == 0 else [])
    R = max(r for _, r in pts); L = 10 if R > .8 else 8 if R > .4 else 6 if R > .16 else 5; d0, d1 = esboco.uni(pts[1][0] - pts[0][0]), esboco.uni(pts[-1][0] - pts[-2][0]); r0, r1 = pts[0][1], pts[-1][1]; S = list(pts)
    if r0 > .1: S = [(pts[0][0] - d0 * r0 * .8, r0 * .58)] + S
    if r1 > .1: S = S + [(pts[-1][0] + d1 * r1 * .8, r1 * .58)]
    vs = []; X = None
    for k, (p, r) in enumerate(S):
        d = esboco.uni(S[min(len(S) - 1, k + 1)][0] - S[max(0, k - 1)][0]); X = np.cross(d, (0, 0, 1) if abs(d[2]) < .8 else (0, 1, 0)) if X is None else X - d * (X @ d); X = esboco.uni(X); Y = np.cross(d, X); vs += [p + (X * math.cos(a) + Y * math.sin(a)) * r * 1.04 for a in [(i + .5) * math.tau / L for i in range(L)]]
    e = [p * ((1, 1, 1) if lado > 0 else (-1, 1, 1)) for p, _ in S]; P.faz(vs, tampa(len(S), L), min(.06, .09 * R) if R > .16 else 0, lado, True, [e[0], e[-1]] + [(e[k] + e[k + 1]) / 2 for k in range(len(S) - 1) for _ in range(L)])
def talho(P, l, k, menos, km, lado):
    """Massa de ovos: fatias em volta de um eixo, cada uma encostada na forma lisa"""
    f = massa(l, k, menos, km); C = [np.array(q[1][:3]) if q[0] == 1 else (np.array(q[1][:3]) + np.array(q[1][3:6])) / 2 for q in l]; o = np.mean(C, 0)
    if menos: a = np.array((0., 1, 0)); o = C[0] if len(l) == 1 else o
    elif len(l) > 1: i, j = max(((i, j) for i in range(len(C)) for j in range(i)), key=lambda x: N(C[x[0]] - C[x[1]])); e = [np.array(l[x][1][3:6]) if l[x][0] == 0 else C[x] for x in (i, j)]; a = esboco.uni(e[1] - e[0]); o = (C[i] + C[j]) / 2
    else: v = np.array(l[0][1]); r = v[3:6]; j = 1 if r.max() < r.min() * 1.25 else int(r.argmax()); a = v[6 + 3 * j:9 + 3 * j]
    s = np.linspace(-8, 8, 1601); den = f(o + s[:, None] * a) < 0; i0 = np.argmin(np.abs(s) + 99 * ~den); lo = i0; hi = i0
    while lo > 0 and den[lo - 1]: lo -= 1
    while hi < 1600 and den[hi + 1]: hi += 1
    A, B = s[lo], s[hi]; g = max(max(q[1][3:6]) if q[0] == 1 else q[1][6] for q in l); K = 10 if g > 1.7 else 8 if g > 1 else 6 if g > .45 else 5; L = 14 if g > 1.7 else 12 if g > 1 else 9 if g > .45 else 7
    X = np.cross(a, (0, 0, 1) if abs(a[2]) < .8 else (0, 1, 0)); X = esboco.uni(X); Y = np.cross(a, X); vs = []
    for h in [(1 - math.cos(math.pi * (i + .3) / (K - .4))) / 2 for i in range(K)]:
        for i in range(L):
            t = (i + .5) * math.tau / L; d = X * math.cos(t) + Y * math.sin(t); p = o + a * (A + (B - A) * h); r = 0
            for _ in range(24): z = -f(p + d * r)[0]; r += z * .9
            vs.append(p + d * max(r, .02) * (1 + P.R.uniform(-.012, .012)))
    P.faz(vs, tampa(K, L), min(.07, .035 * g) if g > .3 else 0, lado)
def solido(P, q, lado):
    t, v = q[0], np.array(q[1], float)
    if t == 2:
        a, b, c = v[:3], v[3:6], v[6:9]; n = esboco.uni(np.cross(b - a, c - a)); P.faz([a + n * v[9], b + n * v[9], c + n * v[10], a - n * v[9], b - n * v[9], c - n * v[10]], [[0, 1, 2], [5, 4, 3], [0, 3, 4, 1], [1, 4, 5, 2], [2, 5, 3, 0]], 0, lado)
    if t == 9:
        p = [v[i:i + 3] for i in (0, 3, 6, 9)]; n = esboco.uni(np.cross(p[1] - p[0], p[3] - p[0])) * v[12] * 1.3; P.faz([x + n for x in p] + [x - n for x in p], [[0, 1, 2, 3], [7, 6, 5, 4]] + [[i, i + 4, (i + 1) % 4 + 4, (i + 1) % 4] for i in range(4)], .02, lado)
    if t == 3:
        e = v[3:6]; X = esboco.uni(np.cross(e, (0, 0, 1) if abs(e[2]) < .8 else (0, 1, 0))); Y = np.cross(e, X); n, m = (16, 6) if v[6] > .8 else (10, 5); vs = [v[:3] + (X * math.cos(a) + Y * math.sin(a)) * (v[6] + math.cos(b) * v[7]) + e * math.sin(b) * v[7] for a in [(i + .5) * math.tau / n for i in range(n)] for b in [(j + .5) * math.tau / m for j in range(m)]]
        P.faz(vs, [[i * m + j, ((i + 1) % n) * m + j, ((i + 1) % n) * m + (j + 1) % m, i * m + (j + 1) % m] for i in range(n) for j in range(m)], 0, lado)
    if t == 4:
        a, b, r = v[:3], v[3:6], v[6]; d = esboco.uni(b - a); X = esboco.uni(np.cross(d, (0, 0, 1) if abs(d[2]) < .8 else (0, 1, 0))); Y = np.cross(d, X); L = 14 if r > 1.2 else 10 if r > .25 else 7; P.faz([p + (X * math.cos(t) + Y * math.sin(t)) * r for p in (a, b) for t in [(i + .5) * math.tau / L for i in range(L)]], tampa(2, L), min(.06, .1 * r), lado)
    if t == 5: M = v[6:15].reshape(3, 3); P.faz([v[:3] + (M.T @ (np.array(s) * v[3:6])) for s in ((-1, -1, -1), (1, -1, -1), (1, 1, -1), (-1, 1, -1), (-1, -1, 1), (1, -1, 1), (1, 1, 1), (-1, 1, 1))], [[3, 2, 1, 0], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]], .12 * min(v[3:6]), lado)
def monta(P, l, k, menos, km, lado, fino=0):
    if any(q[0] == 1 for q in l) and k >= .3 and 1 < len(l) <= 4 and all(q[0] < 2 for q in l) or (len(l) == 1 and l[0][0] == 1): return talho(P, l, k, menos, km, lado)
    fila = []
    for q in l + [None]:
        if fila and (q is None or q[0] != 0 or N(np.array(q[1][:3]) - np.array(fila[-1][1][3:6])) > 1e-6): corrente(P, fila, lado, fino); fila = []
        if q is None: break
        if q[0] == 0: fila.append(q)
        elif q[0] == 1: talho(P, [q], 0, menos, km, lado)
        else: solido(P, q, lado)
def mancha(P, f, q, lado, alto, arv):
    """Mancha: contorno achado andando na pele até sair do ovo que a define"""
    v = np.array(q[1], float); M = v[6:15].reshape(3, 3); R = np.random.default_rng(3); p = R.normal(size=(500, 3)); p = p / N(p, axis=1)[:, None] * R.uniform(0, 1, (500, 1)) ** .33; p = v[:3] + (p * v[3:6]) @ M; p = p[np.abs(f(p)) < .5 * max(v[3:6])]
    if not len(p): return
    p = cola(f, p); p = p[(sd(q, p) < -.0) & (np.abs(f(p)) < .02)]
    if len(p) < 3: return
    c = cola(f, p.mean(0))[0]; n = grad(f, c)[0]; X = esboco.uni(np.cross(n, (0, 1, 0) if abs(n[1]) < .8 else (0, 0, 1))); Y = np.cross(n, X); g = max(v[3:6]); L = 16 if g > .9 else 12 if g > .3 else 7; W = []
    for i in range(L):
        t = (i + .5) * math.tau / L; d = X * math.cos(t) + Y * math.sin(t); tr = [c]; x = c; s = g / 14
        for _ in range(60):
            m = grad(f, x)[0]; d = esboco.uni(d - m * (d @ m)); y = cola(f, x + d * s, 3)[0]
            if sd(q, y[None])[0] > 0: break
            x = y; tr.append(x)
        W.append(tr)
    K = 5 if g > .9 else 3 if g > .3 else 2; vs = []; 
    def sobe(x, h):
        g = grad(f, x)[0]; e = esp if lado < 0 else (lambda z: z); a = arv.ray_cast(Vector(e(x + g * .5)), Vector(-e(g)), 1.1)[0]; return (e(np.array(a)) if a else x) + g * h
    for j in range(1, K + 1): vs += [sobe(tr[min(len(tr) - 1, round((len(tr) - 1) * j / K))], alto) for tr in W]
    vs += [sobe(tr[-1], -.12) for tr in W]; n1 = K + 1; vs += [sobe(c, alto)]; z = len(vs) - 1
    fs = [[z, i, (i + 1) % L] for i in range(L)] + [[k * L + i, (k + 1) * L + i, (k + 1) * L + (i + 1) % L, k * L + (i + 1) % L] for k in range(n1 - 1) for i in range(L)]
    P.faz(vs, fs, 0, lado, False)
def constroi(nome, luzes=()):
    zits2.Bicho = Talha; b = zits2.TODOS[nome](); dono = {i: i for i, *_ in b.P}
    for i, l, sim, t, so in b.T: dono[i] = dono.get(so, 0)
    prof = {i: 0 for i, *_ in b.P}
    for n, (i, l, k, sim, cor, menos, km) in enumerate(b.P):
        T = [t for t in b.T if dono[t[0]] == i]; fx = [(t[1], t[2], t[3]) for t in T if all(q[0] in (3, 4) or (q[0] == 1 and max(q[1][3:6]) > 2.5 and l[0][0] != 0 and min(q[1][3:6]) < .6) for q in t[1])]; feitos = [t for t in T if any(t[1] is x[0] for x in fx)]; f = massa(l, k, menos, km)
        arv = {}
        for lado in ((1, -1) if sim else (1,)):
            K = Peca(cor, fx, n * 7 + 1, cor in luzes); monta(K, l, k, menos, km, lado); V, F = [], []
            for a, c in K.malha: F += [[int(i) + len(V) for i in x] for x in c]; V += [Vector(x) for x in a]
            arv[lado] = BVHTree.FromPolygons(V, F)
        for t in T:
            if any(t is x for x in feitos): continue
            prof[t[0]] = prof.get(t[4], 0) + 1; h = .03 * prof[t[0]] + .03
            for lado in ((1, -1) if t[2] or sim else (1,)):
                Q = Peca(t[3], (), t[0], t[3] in luzes); r = [q for q in t[1] if q[0] != 1]; [mancha(Q, f, q, lado, h, arv.get(lado, arv[1])) for q in t[1] if q[0] == 1]
                if r: monta(Q, r, 0, (), .1, lado, 1)
    return b
LUZ = dict(toupeira=('#fffbb0', '#27c4ff'), chaleira=('#ffb000',), cacto=('#ff7a1a',), guaxinim=('#40e0c0', '#ffc71f'), morsa=('#ff5a2a',), gamba=('#7bea1e', '#d6ff6a'))
if __name__ == '__main__': constroi(sys.argv[2], LUZ.get(sys.argv[2], ())); salva(sys.argv[1])
