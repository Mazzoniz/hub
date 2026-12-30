"""Família Água 2: Boia, Alçapão, Abissal. python fundo.py <saida.json> <1|2|3>
O que liga as três: a isca acesa na vara, a boca escura cheia de dentes e sem olhos, o corpo roxo de barriga creme, os aros dourados e as nadadeiras verde-água. O corpo estica a cada forma e a boca abre mais."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pecas import *
arq, F = sys.argv[1], int(sys.argv[2])
S, S2, D, CR, CR2, OU, OU2, TE, TE2, RS, RS2, BO, DT, NE, FO = '#8c3a6c', '#b05590', '#561f46', '#ecd8a6', '#c8ae78', '#e0a030', '#a86c1c', '#3cd0b2', '#1f8c80', '#d85a84', '#a03a60', '#2a0c1c', '#fff2d2', '#22202c', '#5cf6e4'
def pele(pts, osso, seed=1, f=(0, 0, 1), barriga=1, topo=None, base=None): return tora(pts, S, osso, lados=12, bev=.05 * max(p[3] for p in pts), seed=seed, tremor=.025, frente=f, gira=math.pi / 12, topo=topo, base=base, pinta=lambda k, i: (CR if i in (0, 10, 11) else CR2 if i in (1, 9) else S if i in (2, 8) else D if i in (3, 4) else S2 if i == 6 else S) if barriga else [S2, S, S, D, D, S, S, S, S2, S2, S, S2][i])
def aroo(c, d, r, osso, h=.13): e = Vector(d).normalized() * h * r; cil(tuple(Vector(c) - e), tuple(Vector(c) + e), r, OU, osso, lados=12, bev=.04 * r)
def nada(o, d, w, L, osso, f, cor=TE):
    d = Vector(d).normalized(); X, Z, _ = kit._base(d, f); M = Matrix((X, d, Z)).transposed(); q = [(-.3 * w, -.12 * L), (.3 * w, -.12 * L), (.5 * w, .5 * L), (0, L), (-.5 * w, .5 * L)]; e = .09 * w; vs = [Vector(o) + M @ Vector((x, y, s * e)) for s in (-1, 1) for x, y in q]; fs = [[4, 3, 2, 1, 0], [5, 6, 7, 8, 9]] + [[i, (i + 1) % 5, 5 + (i + 1) % 5, 5 + i] for i in range(5)]; kit._obj(vs, fs, [cor] * 2 + [TE2] * 5, osso, .03 * w, 'pele')
def leque(o, d, up, k, osso, abre=(-.62, 0, .62), f=(1, 0, 0)):
    d, up = Vector(d).normalized(), Vector(up).normalized()
    for a in abre: nada(o, d * math.cos(a) + up * math.sin(a), .75 * k, (1.7 if a else 1.35) * k, osso, f)
def isca(P, r, osso, k):
    """Vara preta por gomos (cada um no seu osso) com a lanterna dourada na ponta"""
    for i in range(len(P) - 1): tubo([lerp(P[i], P[i + 1], -.1 if i else -.25), lerp(P[i], P[i + 1], .5), lerp(P[i], P[i + 1], 1.05)], r * (1 - .12 * i), NE, f'{osso}.{i}', 7)
    x, y, z = P[-1]; o = f'{osso}.{len(P) - 2}'; Y = lambda h: (x, y - h * k, z); cil(Y(-.12), Y(.25), .24 * k, OU, o, lados=8, bev=.03 * k, r2=.42 * k); tora([(*Y(.2), .36 * k, .36 * k), (*Y(.55), .54 * k, .54 * k), (*Y(.95), .4 * k, .4 * k), (*Y(1.25), .14 * k, .14 * k)], FO, o, lados=8, bev=0, tremor=0, tipo='luz'); cil(Y(.5), Y(.66), .62 * k, OU, o, lados=8, bev=.04 * k); cil(Y(1.12), Y(1.36), .22 * k, OU, o, lados=7, bev=.03 * k)
def espinho(c, n, r, L, osso): n = Vector(n).normalized(); tora([(*(Vector(c) - n * L * .3), r, r), (*(Vector(c) + n * L), r * .08, r * .08)], NE, osso, lados=5, bev=0, tremor=0)
if F == 1:
    c = Vector((0, 2.1, 0)); R = 1.35; f = lambda h: (0, c.y + h * R, 0, R * math.sqrt(1.001 - h * h), R * math.sqrt(1.001 - h * h)); T = [f(h) for h in (-.97, -.75, -.4, 0, .4, .75, .97)]; tora(T, S, 'b0', lados=12, bev=.04, seed=2, tremor=.02, eixo=(0, 1, 0), frente=(0, 0, 1), pinta=lambda k, i: (CR if i % 3 else CR2) if k < 3 else [S2, S, S][i % 3], base=CR2, topo=S2); aroo(tuple(c), (0, 1, 0), 1.42, 'b0', .09)
    n = Vector((0, .1, 1)).normalized(); p = lambda k: tuple(c + Vector((0, .1, 0)) + n * k); cil(p(1.0), p(1.42), .66, RS, 'b0', lados=12, bev=.07); cil(p(1.2), p(1.46), .5, BO, 'b0', lados=12, bev=0)
    for i in range(9): a = i * math.tau / 9; u = Vector((math.sin(a), math.cos(a), 0)); q = Vector(p(1.4)); dente(tuple(q + u * .52), tuple(q + u * .2 + n * .12), .1, DT, 'b0')
    G = random.Random(5)
    for a, e in [(.9, .75), (-.9, .75), (2.3, .8), (-2.3, .8), (1.35, .3), (-1.35, .3), (2.5, .2), (-2.5, .2), (.95, -.55), (-.95, -.55), (2.4, -.6), (-2.4, -.6), (3.14, .5)]: u = Vector((math.sin(a) * math.cos(e), math.sin(e), math.cos(a) * math.cos(e))); espinho(c + u * R * .97, u, .12, .42, 'b0')
    leque((0, 2.1, -1.2), (0, 0, -1), (0, 1, 0), .8, 'b0'); [nada((s * 1.2, 1.95, -.1), (s, -.25, -.3), .55, .95, 'b0', (0, 1, 0)) for s in (-1, 1)]; isca([(0, 3.35, .1), (0, 4.3, .5), (0, 4.35, 1.35), (0, 3.75, 1.85)], .1, 'R0', .5)
elif F == 2:
    f = (0, -1, 0); pele([(0, 4.35, 2.05, 1.62, 1.35), (0, 4.4, 1.5, 1.78, 1.55), (0, 4.4, .3, 1.98, 1.85), (0, 4.2, -1.1, 1.7, 1.65), (0, 4.0, -2.1, 1.2, 1.2)][::-1], 'b0', 2, f, 1, BO); aroo((0, 4.33, -.75), (0, -.12, -1), 1.9, 'b0', .1); tora([(0, 4.35, 1.8, 1.8, 1.55), (0, 4.35, 2.0, 1.74, 1.47)], OU, 'b0', lados=12, bev=.05, tremor=0, frente=(0, -1, 0), gira=math.pi / 12); pele([(0, 4.1, -1.9, 1.24, 1.24), (0, 3.95, -3.4, .72, .76)], 'R0.0', 3, f); aroo((0, 3.97, -3.2), (0, -.1, -1), .84, 'R0.0'); pele([(0, 3.97, -3.2, .72, .74), (0, 4.0, -4.6, .3, .34)], 'R0.1', 4, f); leque((0, 4.0, -4.5), (0, 0, -1), (0, 1, 0), 1.35, 'R0.1')
    for i in range(9): a = (i - 4) * .31; u = Vector((math.sin(a) * 1.5, math.cos(a) * 1.22, 0)); q = Vector((0, 4.35, 2.05)); dente(tuple(q + u * .97), tuple(q + u * .74 + Vector((0, -.42 - .12 * (i % 2), .22))), .17, DT, 'b0')
    PIVO['queixo:0'] = [(0, 3.35, -.3), (1, 0, 0)]; J = 'queixo:0'; tora([(0, 2.72, -.5, 2.0, .36), (0, 2.62, 1.2, 2.35, .42), (0, 2.75, 2.6, 1.9, .42), (0, 2.85, 2.95, 1.55, .34)], OU, J, lados=4, bev=.08, tremor=0, gira=math.pi / 4, eixo=(0, 0, 1), frente=(0, -1, 0), pinta=lambda k, i: OU2 if i == 0 else OU, topo=OU); caixa((0, 2.98, 1.15), (2.55, .14, 3.1), BO, J, bev=.03)
    for s in (-1, 1): junta((s * 1.85, 3.25, -.3), .5, .5, 'b0', NE, '#a8adbe', (1, 0, 0)); bloco((s * 1.72, 3.3, -.3), (s * 1.62, 2.7, .2), .28, .7, OU2, J, bev=.05, frente=(0, 0, 1)); [dente((s * (1.42 - .1 * i), 2.95, .7 + i * .7), (s * (1.32 - .1 * i), 3.6 + .1 * (i % 2), .75 + i * .72), .16, DT, J) for i in range(3)]; nada((s * 1.75, 3.9, -.4), (s, -.25, -.45), 1.0, 1.9, 'b0', (0, 1, 0))
    for i in range(5): x = (i - 2) * .5; dente((x, 2.95, 2.78 - .1 * abs(x)), (x, 3.62 + .12 * (i % 2), 2.92 - .1 * abs(x)), .16, DT, J)
    for i, z in enumerate((.9, .1, -.7, -1.5)): nada((0, 6.05 - .16 * i * i * .55, z), (0, 1, -.55), .62, 1.25 - .12 * i, 'b0', (1, 0, 0))
    isca([(0, 5.9, .9), (0, 7.4, 1.6), (0, 7.5, 3.1), (0, 6.4, 4.0)], .17, 'R1', .85)
else:
    T = [(.2, 1.9, -3.4), (0, 4.4, -1.5), (0, 7.9, -1.3), (0, 9.9, .8), (0, 9.8, 3.0)]; R = [1.35, 1.6, 1.75, 1.8, 1.75]
    for i in range(4):
        d = Vector(T[i + 1]) - Vector(T[i]); f = (0, -d.z, d.y); o = f'b{i}'; pele([(*lerp(T[i], T[i + 1], -.16), R[i] * .96, R[i] * .96), (*lerp(T[i], T[i + 1], .5), (R[i] + R[i + 1]) * .53, (R[i] + R[i + 1]) * .53), (*T[i + 1], R[i + 1] * .97, R[i + 1] * .97)], o, 3 + i, f)
        if i: e = Vector(T[i + 1]) - Vector(T[i - 1]); aroo(T[i], tuple(e), R[i] * 1.13, o)
    aroo(T[0], tuple(Vector(T[1]) - Vector(T[0])), 1.5, 'b0'); Q = [(.2, 1.9, -3.4), (2.0, 1.15, -4.4), (3.9, 1.9, -4.6), (4.9, 4.1, -4.4), (5.1, 6.6, -4.5)]; r = [1.32, 1.18, .98, .74, .42]
    for i in range(4):
        d = Vector(Q[i + 1]) - Vector(Q[i]); pele([(*lerp(Q[i], Q[i + 1], -.18), r[i] * .97, r[i] * .97), (*lerp(Q[i], Q[i + 1], .5), (r[i] + r[i + 1]) * .52, (r[i] + r[i + 1]) * .52), (*Q[i + 1], r[i + 1], r[i + 1])], f'R0.{i}', 9 + i, (0, 0, 1), 0)
        if i: aroo(Q[i], tuple(Vector(Q[i + 1]) - Vector(Q[i - 1])), r[i] * 1.13, f'R0.{i}')
    leque(Q[4], (.05, 1, 0), (1, 0, 0), 1.6, 'R0.3', (-.8, -.27, .27, .8), (0, 0, 1))
    for y, z, k, o in [(6.0, -1.4, 1.5, 'b1'), (4.7, -1.45, 1.15, 'b1'), (8.4, -.9, 1.2, 'b2')]: [nada((s * 1.5, y, z), (s, .12 * q, -.15), 1.0 * k, 1.8 * k, o, (0, 0, 1)) for s in (-1, 1) for q in ((-3, 2) if k > 1.3 else (0,))]
    for y, z, o in [(5.4, -3.0, 'b1'), (7.2, -3.0, 'b1'), (9.4, -2.1, 'b2'), (10.9, -.5, 'b2'), (11.6, 1.3, 'b3')]: nada((0, y, z), (0, y - 6.5, z - 1.5) if o != 'b1' else (0, .25, -1), 1.0, 1.6, o, (1, 0, 0))
    H = Vector((0, 9.75, 3.3)); cil(tuple(H - Vector((0, 0, .6))), tuple(H + Vector((0, 0, .7))), 1.95, OU, 'c', lados=12, bev=.1); cil(tuple(H), tuple(H + Vector((0, 0, .85))), 1.6, BO, 'c', lados=12, bev=.1); cil(tuple(H + Vector((0, 0, .6))), tuple(H + Vector((0, 0, 1.0))), .55, FO, 'c', lados=10, bev=0, tipo='luz')
    for i in range(4):
        a = i * math.tau / 4 + math.pi / 4; u = Vector((math.sin(a), math.cos(a), 0)); z = Vector((0, 0, 1)); q = H + u * 1.4 + z * .45; t = z.cross(u); nm = f'queixo:{i}'; PIVO[nm] = [tuple(q), tuple(t)]; d = (z * math.cos(.55) + u * math.sin(.55)).normalized(); n = d.cross(t); n = n if n.dot(u) > 0 else -n
        P = lambda w, l, h: q + t * w + d * l + n * h; perfil = [(-1.1, -.2), (1.1, -.2), (1.12, 1.7), (.55, 3.5), (0, 4.2), (-.55, 3.5), (-1.12, 1.7)]; m = len(perfil)
        for k, h0, h1, c1, c2 in [(1, -.12, .34, RS, RS2), (.76, -.26, .0, CR, CR2)]: vs = [P(w * k, l * (k if l > 0 else 1) + .1, h) for h in (h0, h1) for w, l in perfil]; kit._obj(vs, [list(range(m))[::-1], [m + j for j in range(m)]] + [[j, (j + 1) % m, m + (j + 1) % m, m + j] for j in range(m)], [c1, c1] + [c2] * m, nm, .06, 'pele')
        cil(tuple(q - t * 1.0), tuple(q + t * 1.0), .38, NE, nm, lados=9, bev=.04, topo='#a8adbe', base='#a8adbe')
        for j in range(4):
            for s in (-1, 1): w = s * (.92, .93, .72, .46)[j]; l = .7 + j * .85; dente(tuple(P(w, l, 0)), tuple(P(w * .82, l + .12, -.85)), .17, DT, nm)
    isca([(0, 11.2, 2.2), (0, 14.0, 3.4), (0, 14.1, 6.0), (0, 12.4, 7.6)], .27, 'R1', 1.35)
salva(arq)
