"""Família Luz 2: Mecha, Lampadário, Vitral. python vitral.py <saida.json> <1|2|3>
O que liga as três: a máscara branca oval com o risco aceso, o corpo roxo de aros dourados e o vidro colorido: primeiro uma crista pequena nas costas, depois as frestas do casulo, por fim as oito pétalas abertas."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pecas import *
arq, F = sys.argv[1], int(sys.argv[2])
S, S2, D, OU, OU2, BR, BR2, NE, LA, MR, MR2 = '#6040b4', '#8262dc', '#3a2478', '#e0a434', '#a8741e', '#f6f0e4', '#cfc6d4', '#241c3a', '#ff9a2c', '#6e4c3c', '#4e3428'; VI = ['#40d8d8', '#a088ff', '#f0588c', '#ff9a3c', '#40d8d8', '#ffd050']
def pele(pts, osso, seed=1, f=(0, 0, 1)): return tora(pts, S, osso, lados=10, bev=.07 * max(p[3] for p in pts), seed=seed, tremor=.025, frente=f, gira=math.pi / 10, pinta=lambda k, i: [S2, S, S, D, D, D, D, S, S, S2][i])
def aro_(c, d, r, osso, h=.1, luz=0):
    e = Vector(d).normalized(); c = Vector(c); cil(tuple(c - e * h * r), tuple(c + e * h * r), r, OU, osso, lados=11, bev=.05 * r)
def mascara(c, d, r, osso):
    """Oval lisa com aro dourado; d é para onde ela olha"""
    d = Vector(d).normalized(); X = Vector((0, 1, 0)).cross(d).normalized(); Y = d.cross(X); q = 14; c = Vector(c); P = lambda k, w, z: [c + X * math.sin(i * math.tau / q) * r * k * w + Y * math.cos(i * math.tau / q) * r * 1.42 * k * w + d * r * z for i in range(q)]
    def casca_(l, cor, cl, b): n = len(l); vs = [p for s in l for p in P(*s)]; fs = [list(range(q))[::-1], [(n - 1) * q + i for i in range(q)]] + [[k * q + i, k * q + (i + 1) % q, (k + 1) * q + (i + 1) % q, (k + 1) * q + i] for k in range(n - 1) for i in range(q)]; kit._obj(vs, fs, [cor, cor] + [cl if (k == 0 or i in (5, 6, 7, 8)) else cor for k in range(n - 1) for i in range(q)], osso, b, 'pele')
    casca_([(1.0, 1.06, -.35), (1.0, 1.06, .12)], OU, OU2, .05 * r); casca_([(1, .97, -.1), (1, .96, .3), (1, .72, .52), (1, .3, .6)], BR, BR2, .03 * r); L = lambda w, h, z: [tuple(c + X * x * r + Y * (y + .12) * r + d * z * r) for x, y in ((-w, -h), (w, -h), (w, h), (-w, h))]
    for w, h, z0, z1, cor, t, o in [(.13, .74, .2, .625, NE, 'pele', osso), (.07, .66, .3, .67, LA, 'luz', 'olho')]: vs = [Vector(p) for p in L(w, h, z0) + L(w, h, z1)]; kit._obj(vs, [[3, 2, 1, 0], [4, 5, 6, 7]] + [[i, (i + 1) % 4, 4 + (i + 1) % 4, 4 + i] for i in range(4)], [cor] * 6, o, 0, t)
def petala(o, u, n, L, W, osso, seed=0, olho=1):
    """Pétala de vitral: moldura dourada, seis vidros em leque e a vigia no meio. o = base, u = para onde cresce, n = frente"""
    u, n = Vector(u).normalized(), Vector(n).normalized(); X = u.cross(n).normalized(); o = Vector(o); P = lambda x, y, z=0: o + X * x * W + u * y * L + n * z * W; pts = [(0, 0), (.42, .22), (.5, .62), (0, 1.0), (-.5, .62), (-.42, .22)]; c = (0, .5)
    for i in range(6): a, b = pts[i], pts[(i + 1) % 6]; tri = [a, b, c]; vs = [P(x, y, z) for z in (-.035, .035) for x, y in tri]; kit._obj(vs, [[2, 1, 0], [3, 4, 5], [0, 1, 4, 3], [1, 2, 5, 4], [2, 0, 3, 5]], [VI[(i + seed) % 6]] * 5, osso, 0, 'luz')
    r = .05 * W; [cil(tuple(P(*pts[i])), tuple(P(*pts[(i + 1) % 6])), r, OU, osso, lados=5, bev=0) for i in range(6)]; [cil(tuple(P(*pts[i])), tuple(P(*c)), r * .7, OU2, osso, lados=4, bev=0) for i in range(6)]; [pedra(tuple(P(*pts[i])), r * 1.7, BR, osso, seed=i, bev=0, tremor=0) for i in range(1, 6)]
    if olho: [cil(tuple(P(0, .5, -z)), tuple(P(0, .5, z)), k * W, cor, osso, lados=10, bev=0, tipo=t) for k, z, cor, t in ((.27, .08, OU, 'pele'), (.215, .11, NE, 'pele'), (.11, .14, '#6cffe6', 'luz'))]
if F == 1:
    pele([(0, .72, -.35, .62, .6), (0, .95, .15, .82, .8), (0, 1.5, .75, .74, .74), (0, 2.1, 1.1, .64, .64)], 'b0', 2, (0, -.4, 1)); pele([(0, 1.8, .95, .62, .62), (0, 2.6, 1.25, .66, .62), (0, 3.2, 1.35, .5, .5)], 'c', 3); mascara((0, 2.85, 1.78), (0, .12, 1), .68, 'c'); aro_((0, 1.5, .72), (0, .6, .7), .86, 'b0')
    Q = [(0, .95, -.1), (0, 1.12, -1.15), (0, .95, -2.2), (0, .72, -3.1)]; R = [.8, .76, .64, .46]
    for i in range(3):
        a, b, o = Vector(Q[i]), Vector(Q[i + 1]), f'R0.{i}'; m = (a + b) / 2; pele([(*(a + (b - a) * -.1), R[i] * .72, R[i] * .72), (*(a + (b - a) * .25), R[i] * 1.0, R[i] * 1.0), (*(a + (b - a) * .7), R[i] * .98, R[i] * .98), (*(b + (b - a) * .08), R[i + 1] * .74, R[i + 1] * .74)], o, 5 + i, (0, 1, 0)); aro_(tuple(a + (b - a) * .02), tuple(b - a), R[i] * .95, o)
        petala((m.x, m.y + R[i] * .8, m.z), (0, 1, -.35), (1, 0, 0), 1.35 - .25 * i, 1.0 - .18 * i, o, i, 1); [tora([(s * R[i] * .7, m.y - R[i] * .45, m.z, .13, .13), (s * R[i] * 1.15, .02, m.z + .1, .03, .03)], NE, o, lados=5, bev=0, tremor=0) for s in (-1, 1)]
    for s in (-1, 1): tora([(s * .5, .6, .35, .14, .14), (s * .85, .02, .6, .03, .03)], NE, 'b0', lados=5, bev=0, tremor=0)
elif F == 2:
    bloco((2.7, 0, -.4), (2.7, 10.2, -.4), .62, .62, MR, 'b0', bev=.07, pinta=lambda k, i: [MR, MR2, MR2, MR][i]); bloco((2.7, 0, -.4), (2.7, .5, -.4), 1.3, 1.3, MR2, 'b0', bev=.1, w2=.95, d2=.95); tora([(*p, .27, .3) for p in [(2.75, 9.9, -.4), (2.3, 10.75, -.3), (1.4, 11.2, -.15), (.4, 11.15, 0), (-.5, 10.75, 0)]], MR, 'b0', lados=6, bev=.05, tremor=0); cil((2.7, 7.6, -.4), (1.7, 10.95, -.2), .14, MR2, 'b0', lados=5, bev=.02); cil((0, 9.3, 0), (0, 11.1, 0), .09, BR2, 'c', lados=6, bev=0)
    H = [(9.55, .3), (9.0, .75), (8.0, 1.35), (6.4, 1.72), (4.8, 1.72), (3.4, 1.3), (2.2, .5), (1.3, .05)]; tora([(0, y, 0, r * .86, r * .86) for y, r in H], LA, 'c', lados=8, bev=0, tremor=0, tipo='luz'); cil((0, 9.2, 0), (0, 9.75, 0), .72, OU, 'c', lados=9, bev=.06, r2=.4)
    prof = lambda y: next(H[i][1] + (H[i + 1][1] - H[i][1]) * (H[i][0] - y) / (H[i][0] - H[i + 1][0]) for i in range(len(H) - 1) if H[i][0] >= y >= H[i + 1][0])
    for j, (y1, y0) in enumerate([(9.25, 7.75), (7.95, 6.3), (6.5, 4.75), (4.95, 3.25), (3.45, 1.9)]):
        for i in range(7):
            a = (i + .5 * (j % 2)) * math.tau / 7; r1, r0 = prof(y1) * .9, prof(y0) * 1.1 + .06; dd = .16 + .1 * (j > 2); u, t = Vector((math.sin(a), 0, math.cos(a))), Vector((math.cos(a), 0, -math.sin(a))); w = lambda r: r * math.tan(math.pi / 7) * .9
            if j == 1 and i == 0: continue
            vs = [u * (r1 - dd) + t * w(r1) * -1 + Vector((0, y1, 0)), u * (r1 - dd) + t * w(r1) + Vector((0, y1, 0)), u * (r0 - dd) + t * w(r0) + Vector((0, y0, 0)), u * (r0 - dd) - t * w(r0) + Vector((0, y0, 0))]; vs += [p + u * (dd + .04) for p in vs]; cor = [[S, OU, S2], [OU, BR, OU], [BR, S, S2], [S, S2, D], [OU, S, OU]][j][i % 3]; kit._obj(vs, [[3, 2, 1, 0], [4, 5, 6, 7]] + [[k, (k + 1) % 4, 4 + (k + 1) % 4, 4 + k] for k in range(4)], [cor] * 2 + [{OU: OU2, BR: BR2}.get(cor, D)] * 4, 'c', .05, 'pele')
    mascara((0, 6.95, 1.62), (0, .08, 1), .82, 'c'); cil((0, 2.35, 0), (0, 1.15, 0), .5, OU, 'c', lados=7, bev=.03, r2=.04)
    for i in range(6): a = i * math.tau / 6 + .5; u = Vector((math.sin(a), 0, math.cos(a))); petala(tuple(u * 1.45 + Vector((0, 4.9, 0))), tuple(u * .35 + Vector((0, 1, 0))), tuple(u), 1.7, 1.15, 'c', i, 0) if abs(math.sin(a / 2)) > .3 else None
else:
    C = (0, 7.6, -.35); pele([(0, 4.7, -.1, .66, .64), (0, 5.6, 0, .82, .78), (0, 7.0, .05, .95, .88), (0, 8.2, .1, .9, .84), (0, 8.9, .15, .55, .55)], 'b0', 2); aro_((0, 6.1, .02), (0, 1, 0), 1.0, 'b0'); aro_((0, 8.15, .1), (0, 1, 0), 1.02, 'b0'); cil((0, 7.35, .7), (0, 7.35, 1.08), .42, OU, 'b0', lados=10, bev=.05); cil((0, 7.35, .9), (0, 7.35, 1.14), .29, LA, 'b0', lados=10, bev=0, tipo='luz')
    pele([(0, 8.5, .15, .52, .52), (0, 9.5, .25, .78, .74), (0, 10.5, .3, .62, .6), (0, 10.9, .3, .3, .3)], 'c', 3); mascara((0, 9.9, .82), (0, .05, 1), 1.02, 'c'); T = [(0, 4.9, -.1), (0, 3.4, -.1), (0, 1.9, -.05), (0, .1, .15)]; R = [.74, .66, .5, .06]
    for i in range(3): pele([(*lerp(T[i], T[i + 1], -.12), R[i] * .97, R[i] * .97), (*T[i + 1], R[i + 1], R[i + 1])], f'R0.{i}', 6 + i); aro_(T[i], [T[i + 1][k] - T[max(0, i - 1)][k] for k in range(3)], R[i] * 1.13, f'R0.{i}')
    aro(C, 1.75, .17, OU, 'b0', (0, 0, 1), 16); [cil((C[0], C[1], C[2]), (math.sin(a) * 1.75, C[1] + math.cos(a) * 1.75, C[2]), .12, OU2, 'b0', lados=5, bev=0) for a in [(i + .5) * math.tau / 8 for i in range(8)]]
    for i in range(8): a = (i + .5) * math.tau / 8; u = Vector((math.sin(a), math.cos(a), 0)); nm = f'rosa:{i}'; e = Vector((0, 0, 1)).cross(u); PIVO[nm] = [C, tuple(e)]; g = i % 2; petala(tuple(Vector(C) + u * 1.6 + Vector((0, 0, -.12 * g))), tuple(u + Vector((0, 0, -.12))), (0, 0, 1), [4.6, 3.7][g], [3.0, 2.4][g], nm, i)
    for i, s in enumerate((-1, 1)): b = f'B{i}'; O, E, W, H_ = (s * .8, 7.9, .2), (s * 1.75, 6.5, .35), (s * 1.85, 4.9, .5), (s * 1.8, 4.0, .55); pedra(O, .33, NE, b + '.0', seed=3, bev=.03, tremor=.03); gomo(O, E, .26, OU, b + '.0', OU2); junta(E, .29, .66, b + '.1', NE, OU); gomo(E, W, .25, BR, b + '.1', BR2, .22); mao_lascas(W, tuple(Vector(H_) - Vector(W)), .24, b + '.2', 1.0, lambda k, i: NE, 3, ponta='#4a3a78')
salva(arq)
