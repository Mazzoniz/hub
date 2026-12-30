"""Bicho de pele contínua no traço de tinta: formas fundidas num corpo só, manchas, olhos e riscos desenhados na própria pele.
B = Pele(); B.massa([formas], cor, k, sim, menos, km, cel, fuso, pintas=[(campo, cor), ...]); B.salva(arq). y para cima, z para a frente; sim=1 espelha em x.
Receita de bicho com cara de curio: silhueta de animal de verdade, cabeça grande, olho em amêndoa cortado pela sobrancelha, uma ideia só (o elemento faz parte do corpo)."""
import sys, os, json, math; D = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [D, D + '/../esboco']
import numpy as np; from numpy.linalg import norm as N
from esboco import osso, ovo, aro, cil, caixa, tubo, uni
from facetado import sd, smin
A = lambda *v: np.array(v, float)
TINTA = '#17131f'
def curva(pts, n=8):
    """Tubo afinando que passa pelos pontos (x, y, z, raio)"""
    return tubo(pts, n)
def tufo(a, d, L, r, cai=(0, 0, 0), n=5):
    """Mecha de pelo: nasce em a, vai para d e termina em ponta"""
    a, d, c = A(*a), uni(A(*d)), A(*cai); P = [a + d * L * t + c * t * t * L for t in np.linspace(0, 1, n)]; R = [r * (1 - t ** 1.6) + .012 for t in np.linspace(0, 1, n)]
    return [osso(tuple(P[i]), tuple(P[i + 1]), R[i], R[i + 1]) for i in range(n - 1)]
class Olho:
    """Olho desenhado na pele: amêndoa cortada pela pálpebra brava. c ponto, n para onde olha, r tamanho, bravo inclinação da pálpebra"""
    def __init__(s, c, n, r, iris, bravo=.5, corte=.25, branco='#ffffff', olha=(.12, -.05), alto=.8, fenda=0, pupila=TINTA, borda=.13):
        s.c, s.n = A(*c), uni(A(*n)); s.X = uni(np.cross((0, 1, 0), s.n)); s.Y = np.cross(s.n, s.X); s.r = r; s.k = (iris, bravo, corte, branco, olha, alto, fenda, pupila, borda)
    def pintas(s):
        iris, bravo, corte, branco, olha, alto, fenda, pupila, borda = s.k
        def uv(p): q = p - s.c; return (q @ s.X) / s.r, (q @ s.Y) / s.r, np.where(np.abs(q @ s.n) > s.r * 1.6, 9., -9.)
        def forma(g):
            def f(p): u, v, z = uv(p); e = np.hypot(u, v / alto) - 1 - g; t = (v - bravo * u - corte) / math.hypot(1, bravo) - g * 1.7; return np.maximum(np.maximum(e, t), z) * s.r
            return f
        dentro = forma(0); o = A(*olha)
        def disco(du, dv, a, b): return lambda p: np.maximum(dentro(p), (lambda u, v, z: (np.hypot((u - o[0] - du) / a, (v - o[1] - dv) / b) - 1) * min(a, b))(*uv(p)) * s.r)
        L = [(forma(borda), TINTA), (dentro, branco), (disco(0, 0, .62, .62), TINTA), (disco(0, 0, .54, .54), iris)]
        return L + [(disco(0, 0, .13 if fenda else .27, .5 if fenda else .27), pupila), (disco(-.2, .17, .13, .13), '#ffffff')]
class risco:
    """Linha de tinta sobre a pele: os pontos são encostados na superfície; afina nas pontas (inteira=1: grossura igual)"""
    def __init__(s, pts, w, inteira=0): s.p, s.w, s.i = np.array(pts, float), w, inteira
    def formas(s, f):
        u = np.linspace(0, len(s.p) - 1, 6 * (len(s.p) - 1) + 1); P = np.stack([np.interp(u, range(len(s.p)), s.p[:, i]) for i in range(3)], 1)
        for _ in range(12): P = P - (f(P) * .8)[:, None] * grad(f, P)
        n = len(P) - 1; R = [s.w * (1 if s.i else .3 + .7 * math.sin(math.pi * i / n)) for i in range(n + 1)]; return [osso(tuple(P[i]), tuple(P[i + 1]), R[i], R[i + 1]) for i in range(n)]
def dois(l):
    """As formas e as suas espelhadas"""
    r = []
    for q in l:
        v = np.array(q[1], float); v[0] *= -1
        if q[0] in (0, 3, 4): v[3] *= -1
        elif q[0] in (1, 5): M = v[6:15].reshape(3, 3); M[:, 0] *= -1; v[6:15] = M.reshape(-1)
        r.append((q[0], v.tolist()) + tuple(q[2:]))
    return list(l) + r
def gira(rx=0, ry=0, rz=0):
    a, b, c = [math.radians(x) for x in (rx, ry, rz)]; X = np.array([[1, 0, 0], [0, math.cos(a), -math.sin(a)], [0, math.sin(a), math.cos(a)]]); Y = np.array([[math.cos(b), 0, math.sin(b)], [0, 1, 0], [-math.sin(b), 0, math.cos(b)]]); Z = np.array([[math.cos(c), -math.sin(c), 0], [math.sin(c), math.cos(c), 0], [0, 0, 1]]); return Y @ X @ Z
def campo(l, k=0, menos=(), km=.1):
    if callable(l): return l
    def f(p):
        d = None
        for q in l: e = sd(q, p); d = e if d is None else smin(d, e, k) if k else np.minimum(d, e)
        if menos:
            c = None
            for q in menos: e = sd(q, p); c = e if c is None else np.minimum(c, e)
            d = -smin(-d, c, km)
        return d
    return f
def caixa_de(l):
    lo, hi = [], []
    for q in l:
        t, v = q[0], np.array(q[1][:15], float)
        if t in (0, 4): r = max(v[6], v[7] if t == 0 else v[6]); lo.append(np.minimum(v[:3], v[3:6]) - r); hi.append(np.maximum(v[:3], v[3:6]) + r)
        elif t == 3: lo.append(v[:3] - v[6] - v[7]); hi.append(v[:3] + v[6] + v[7])
        else: r = N(v[3:6]) if t == 5 else max(v[3:6]); lo.append(v[:3] - r); hi.append(v[:3] + r)
    return np.min(lo, 0), np.max(hi, 0)
def malha(f, lo, hi, c):
    """Rede de superfície: só olha os blocos perto da pele"""
    lo = lo - 2 * c; n = np.ceil((hi - lo) / c).astype(int) + 3; b = 6; m = np.ceil(n / b).astype(int); g = np.stack(np.meshgrid(*[np.arange(x) for x in m], indexing='ij'), -1).reshape(-1, 3)
    d = np.concatenate([f(lo + (q * b + b / 2) * c) for q in np.array_split(g, max(1, len(g) // 40000))]); g = g[np.abs(d) < b * c * 2]
    V = np.full(m * b + 1, 9., np.float32); o = np.stack(np.meshgrid(*[np.arange(b + 1)] * 3, indexing='ij'), -1).reshape(-1, 3)
    I = (g[:, None] * b + o[None]).reshape(-1, 3); I = np.unique(I[:, 0] * 10 ** 8 + I[:, 1] * 10 ** 4 + I[:, 2]); I = np.stack([I // 10 ** 8, I // 10 ** 4 % 10 ** 4, I % 10 ** 4], 1); val = np.concatenate([f(lo + q * c) for q in np.array_split(I, max(1, len(I) // 60000))]); V[tuple(I.T)] = val
    S = V < 0; ar = [((0, 0, 0), e) for e in np.eye(3, dtype=int)]; cel = {}; cs = []; T = []
    K = np.zeros(np.array(S.shape) - 1, bool); C8 = [(i, j, k) for i in (0, 1) for j in (0, 1) for k in (0, 1)]; sh = K.shape; soma = sum(S[i:i + sh[0], j:j + sh[1], k:k + sh[2]].astype(np.int8) for i, j, k in C8); K = (soma > 0) & (soma < 8); Q = np.argwhere(K); ix = np.full(sh, -1, np.int64); ix[tuple(Q.T)] = np.arange(len(Q))
    acc = np.zeros((len(Q), 3)); cnt = np.zeros(len(Q))
    for a in C8:
        for e in np.eye(3, dtype=int):
            b2 = tuple(np.array(a) + e)
            if max(b2) > 1: continue
            va, vb = V[tuple((Q + a).T)], V[tuple((Q + b2).T)]; x = (va < 0) != (vb < 0); t = np.where(x, va / np.where(x, va - vb, 1), 0); acc += np.where(x[:, None], np.array(a) + e * t[:, None], 0); cnt += x
    P = lo + (Q + acc / cnt[:, None]) * c
    for ax in range(3):
        e = np.eye(3, dtype=int)[ax]; u, w = np.eye(3, dtype=int)[(ax + 1) % 3], np.eye(3, dtype=int)[(ax + 2) % 3]; s0 = S[tuple(slice(0, S.shape[i] - e[i]) for i in range(3))]; s1 = S[tuple(slice(e[i], None) for i in range(3))]; E = np.argwhere(s0 != s1); E = E[(E[:, (ax + 1) % 3] > 0) & (E[:, (ax + 2) % 3] > 0)]; inv = s0[tuple(E.T)]
        q = [ix[tuple((E - x).T)] for x in (0 * u, u, u + w, w)]; ok = np.min(q, 0) >= 0; q = np.stack(q, 1)[ok]; inv = inv[ok]; q[~inv] = q[~inv][:, ::-1]; T += [q[:, [0, 1, 2]], q[:, [0, 2, 3]]]
    return P, np.concatenate(T)
def talha(P, T, faces, passo):
    """Pele lisa vira poucas faces grandes (o talhe dos Zits), cada uma repartida em pedaços pequenos para a pintura sair limpa. Devolve pontos, triângulos e a normal de cada um"""
    import bpy
    me = bpy.data.meshes.new('t'); me.from_pydata(P.tolist(), [], T.tolist()); me.update(); o = bpy.data.objects.new('t', me); bpy.context.collection.objects.link(o); m = o.modifiers.new('d', 'DECIMATE'); m.ratio = min(1, faces / len(T)); m.use_collapse_triangulate = True
    e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); Q = np.array([v.co[:] for v in e.vertices]); F = np.array([p.vertices[:] for p in e.polygons]); bpy.data.objects.remove(o)
    a, b, c = Q[F[:, 0]], Q[F[:, 1]], Q[F[:, 2]]; n = np.cross(b - a, c - a); L = N(n, axis=1); ok = L > 1e-7; a, b, c, n = a[ok], b[ok], c[ok], n[ok] / L[ok][:, None]; V = np.stack([a, b, c], 1)
    while True:
        l = np.stack([N(V[:, i] - V[:, (i + 1) % 3], axis=1) for i in range(3)], 1); g = l.max(1) > passo
        if not g.any(): break
        i = l[g].argmax(1); r = np.arange(g.sum()); W = V[g]; x, y, z = W[r, i], W[r, (i + 1) % 3], W[r, (i + 2) % 3]; k = (x + y) / 2; V = np.concatenate([V[~g], np.stack([x, k, z], 1), np.stack([k, y, z], 1)]); n = np.concatenate([n[~g], n[g], n[g]])
    return V.reshape(-1, 3), np.arange(len(V) * 3).reshape(-1, 3), n
def grad(f, p, e=.012): g = np.stack([f(p + e * np.eye(3)[i]) - f(p - e * np.eye(3)[i]) for i in range(3)], 1); return g / (N(g, axis=1)[:, None] + 1e-9)
def corta(P, T, C, h, cor):
    """Pinta de cor onde h < 0, cortando os triângulos bem na borda"""
    a = h[T] < 0; s = a.sum(1); C = C.copy(); C[s == 3] = cor; mix = (s == 1) | (s == 2)
    if not mix.any(): return P, T, C
    M, mc, am, sm = T[mix], C[mix], a[mix], s[mix]; so = np.where(sm == 1, am.argmax(1), (~am).argmax(1)); r = np.arange(len(M)); i, j, k = M[r, so], M[r, (so + 1) % 3], M[r, (so + 2) % 3]
    def meio(x, y): t = np.clip(h[x] / (h[x] - h[y]), .02, .98); return P[x] + (P[y] - P[x]) * t[:, None]
    n = len(P); u = n + r; w = n + len(M) + r; P = np.concatenate([P, meio(i, j), meio(i, k)]); um = sm == 1; ci = np.where(um, cor, mc); co = np.where(um, mc, cor)
    return P, np.concatenate([T[~mix], np.stack([i, u, w], 1), np.stack([u, j, k], 1), np.stack([u, k, w], 1)]), np.concatenate([C[~mix], ci, co, co])
def chao(p): p[:, 1] = np.maximum(p[:, 1], 0); return p
class Pele:
    def __init__(s): s.out = []; s.quadro()
    def quadro(s, c=(0, 0, 0), R=None, k=1): s.q = (A(*c), np.eye(3) if R is None else R, k)  # tudo o que vier depois nasce neste lugar, giro e tamanho
    def massa(s, l, cor, k=.3, sim=0, menos=(), km=.12, cel=.085, fuso=0, pintas=(), tipo='pele', faces=0):
        """fuso=1: as formas valem para os dois lados e saem numa pele só. sim=1: duas peças espelhadas. faces=400: talha a pele em mais ou menos 400 faces grandes"""
        g = campo(l, k, menos, km); f = (lambda p: g(p * A(0, 1, 1) + np.abs(p) * A(1, 0, 0))) if fuso else g; lo, hi = caixa_de(l)
        if fuso: m = max(abs(lo[0]), abs(hi[0])); lo[0], hi[0] = -m, m
        P, T = malha(f, lo - .1, hi + .1, cel); cores = [cor]; C = np.zeros(len(T), int)
        for _ in range(2): P = P - np.clip(f(P), -cel, cel)[:, None] * grad(f, P)
        nf = None
        if faces: P, T, nf = talha(P, T, faces, cel * 1.6); C = np.zeros(len(T), int)
        for q, c in pintas:
            if isinstance(q, Olho): lista = q.pintas()
            else: lista = [(campo(q.formas(g) if isinstance(q, risco) else q, 0 if isinstance(q, risco) else .15), c)]
            for h, c2 in lista:
                if c2 not in cores: cores.append(c2)
                X = np.abs(P) * A(1, 0, 0) + P * A(0, 1, 1) if fuso else P; P, T, C = corta(P, T, C, h(X), cores.index(c2))
        if faces: G = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]])
        c0, R0, k0 = s.q
        if faces: ok = N(G, axis=1) > 1e-10; T, C, G = T[ok], C[ok], G[ok]; P = P[T].reshape(-1, 3); n = np.repeat(G / N(G, axis=1)[:, None], 3, 0); T = np.arange(len(P)).reshape(-1, 3)
        else: n = grad(f, P)
        ok = N(np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]), axis=1) > 1e-9; T, C = T[ok], C[ok]
        for lado in ((1, -1) if sim else (1,)): e = A(lado, 1, 1); t = T if lado > 0 else T[:, ::-1]; s.out.append(dict(pivo=None, osso='b0', liso=1, tipo=tipo, P=np.round(chao((P * e) @ R0.T * k0 + c0)[t].reshape(-1), 3).tolist(), N=np.round(((n * e) @ R0.T)[t].reshape(-1), 3).tolist(), cores=cores, C=C.tolist()))
    def facetas(s, vs, fs, cor, sim=0, tipo='pele', cores=None):
        """Peça de faces retas: gelo, pedra, metal"""
        vs = np.array(vs, float); m = vs.mean(0)
        for lado in ((1, -1) if sim else (1,)):
            P, No, C = [], [], []; pal = cores or [cor]
            for j, f in enumerate(fs):
                q = (vs[f] * A(lado, 1, 1)) @ s.q[1].T * s.q[2] + s.q[0]; n = uni(np.cross(q[1] - q[0], q[2] - q[0]))
                if n @ (q.mean(0) - ((m * A(lado, 1, 1)) @ s.q[1].T * s.q[2] + s.q[0])) < 0: q = q[::-1]; n = -n
                for i in range(1, len(q) - 1): P += [*q[0], *q[i], *q[i + 1]]; No += [*n] * 3; C.append(j % len(pal))
            s.out.append(dict(pivo=None, osso='b0', tipo=tipo, P=np.round(P, 3).tolist(), N=np.round(No, 2).tolist(), cores=pal, C=C))
    def cristal(s, a, d, L, r, cores, sim=0, lados=6, gira=.3, cintura=.62, base=.7, tipo='pele'):
        a, d = A(*a), uni(A(*d)); X = uni(np.cross(d, (0, 0, 1) if abs(d[2]) < .8 else (0, 1, 0))); Y = np.cross(d, X); an = [gira + i * math.tau / lados for i in range(lados)]
        vs = [a + (X * math.cos(t) + Y * math.sin(t)) * r * base for t in an] + [a + d * L * cintura * (1 + .09 * (-1) ** i) + (X * math.cos(t) + Y * math.sin(t)) * r for i, t in enumerate(an)] + [a + d * L + X * r * .12]; n = lados
        s.facetas(vs, [list(range(n))] + [[i, (i + 1) % n, n + (i + 1) % n] for i in range(n)] + [[i, n + (i + 1) % n, n + i] for i in range(n)] + [[n + i, n + (i + 1) % n, 2 * n] for i in range(n)], None, sim, tipo, cores)
    def prisma(s, c, n, r, h, cores, lados=6, gira=0, sim=0, ponta=.82):
        """Chapa de faces retas virada para n: fivela, rebite, placa"""
        c, n = A(*c), uni(A(*n)); X = uni(np.cross((0, 1, 0) if abs(n[1]) < .9 else (0, 0, 1), n)); Y = np.cross(n, X); an = [gira + i * math.tau / lados for i in range(lados)]; L = lados
        an = [[c + n * z + (X * math.cos(t) + Y * math.sin(t)) * q for t in an] for z, q in ((-h, r), (h * .4, r), (h, r * ponta))]; vs = sum(an, []); s.facetas(vs, [list(range(L)), list(range(2 * L, 3 * L))] + [[k * L + i, k * L + (i + 1) % L, (k + 1) * L + (i + 1) % L, (k + 1) * L + i] for k in (0, 1) for i in range(L)], cores[0], sim, cores=cores)
    def salva(s, arq): json.dump(s.out, open(arq, 'w'), separators=(',', ':')); print(arq, 'triângulos', sum(len(x.get('C', ())) for x in s.out), 'peças', len(s.out))
