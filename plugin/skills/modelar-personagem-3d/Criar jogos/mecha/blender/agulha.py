"""Família Gelo 2: Agulha, Andaime, Vendaval. python agulha.py <saida.json> <1|2|3>
O que liga as três: a máscara branca comprida com a fenda laranja acesa, os botões dourados do lado, o corpo azul e as mesmas placas de gelo: primeiro cobrem o corpo, depois viram saia, por fim as asas."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pecas import *
arq, F = sys.argv[1], int(sys.argv[2])
S, S2, D, CL, CZ, AZ, OU, OU2, NE, LA = '#2f58b0', '#4a7cd8', '#1f3870', '#f0f6ff', '#c2cce0', '#62ccf4', '#dc9c30', '#a4701e', '#22253e', '#ff6a3c'
def corpo(pts, osso, seed=1, lados=9, topo=None): return tora(pts, S, osso, lados=lados, bev=.07 * max(p[3] for p in pts), seed=seed, tremor=.03, frente=(0, 0, 1), gira=math.pi / lados, topo=topo, pinta=lambda k, i: [S2, S, S, D, D, D, S, S, S2][i % 9])
def mascara(a, b, w, osso):
    """Escudo de uma peça só, de a (testa) até b (bico), com a fenda por dentro"""
    d = Vector(b) - Vector(a); L = d.length; R = vira(d); f = Matrix.Rotation(R[1], 3, 'Y') @ Matrix.Rotation(R[0], 3, 'X') @ Vector((0, 0, 1)); P = lambda k: tuple(Vector(a) + f * w * k)
    placa([(-.4 * w, 0), (.4 * w, 0), (.62 * w, -.22 * L), (.34 * w, -.88 * L), (0, -L), (-.34 * w, -.88 * L), (-.62 * w, -.22 * L)], w * .62, CL, osso, a, R, bev=.06 * w, cor_lado=CZ, fino=.72)
    placa([(0, -.08 * L), (.19 * w, -.24 * L), (0, -.86 * L), (-.19 * w, -.24 * L)], w * .1, NE, osso, P(.3), R, bev=0); placa([(0, -.13 * L), (.1 * w, -.25 * L), (0, -.76 * L), (-.1 * w, -.25 * L)], w * .1, LA, 'olho', P(.36), R, bev=0, tipo='luz')
def botao(c, r, osso):
    for s in (-1, 1): cil((c[0] + s * c[3], c[1], c[2]), (c[0] + s * (c[3] + r * .75), c[1], c[2]), r, OU, osso, lados=9, bev=.12 * r); cil((c[0] + s * (c[3] + r * .5), c[1], c[2]), (c[0] + s * (c[3] + r * .9), c[1], c[2]), r * .45, OU2, osso, lados=7, bev=0)
def pena(o, d, w, L, cor, nm, f=(0, 0, 1), esp=.12):
    """Placa de gelo com ponta: mais larga perto do fim, afunda na raiz"""
    d = Vector(d).normalized(); X, Z, _ = kit._base(d, f); M = Matrix((X, d, Z)).transposed(); q = [(-.3 * w, -.08 * L), (.3 * w, -.08 * L), (.52 * w, .66 * L), (0, L), (-.52 * w, .66 * L)]; e = esp * w
    vs = [Vector(o) + M @ Vector((x, y, s * e)) for s in (-1, 1) for x, y in q]; n = 5; fs = [list(range(n))[::-1], [n + i for i in range(n)]] + [[i, (i + 1) % n, n + (i + 1) % n, n + i] for i in range(n)]; return kit._obj(vs, fs, [cor] * 2 + [CZ if cor == CL else D if cor == S else OU2 if cor == OU else S2] * n, nm, .03 * w, 'pele')
def saia(c, r, q, L, ab, n0, cores, w=None):
    for i in range(q): a = (i + .5) / q * math.tau; o = (c[0] + math.sin(a) * r, c[1], c[2] + math.cos(a) * r); nm = f'solto:{n0 + i}'; PIVO[nm] = [o, (0, 1, 0)]; pena(o, (math.sin(a) * math.sin(ab), -math.cos(ab), math.cos(a) * math.sin(ab)), w or r * 5.2 / q, L * (1 if i % 2 else .85), cores[i % len(cores)], nm, (math.sin(a), 0, math.cos(a)))
def crista(c, r, osso):
    for x, z, h in [(0, -.1, 1.5), (-.32, -.25, 1.05), (.32, -.25, 1.05)]: cristal((c[0] + x * r, c[1], c[2] + z * r), (c[0] + x * r * 2.3, c[1] + h * r, c[2] + z * r * 2.6), .2 * r, [AZ, CL, S2], osso, lados=5)
def aneis(l, osso, cor=OU):
    for c, r, d in l: e = Vector(d).normalized() * .16 * r; cil(tuple(Vector(c) - e), tuple(Vector(c) + e), r, cor, osso, lados=10, bev=.05 * r)
if F == 1:
    corpo([(0, 1.0, -.05, .42, .42), (0, 1.3, -.05, .82, .8), (0, 2.0, -.05, 1.02, 1.0), (0, 2.7, 0, .96, .95), (0, 3.2, .05, .66, .66), (0, 3.4, .05, .36, .36)], 'b0', 2); mascara((0, 3.35, .82), (0, 1.05, 1.28), .98, 'c'); corpo([(0, 2.8, .1, .6, .6), (0, 2.75, .75, .5, .62)], 'c', 3); botao((0, 2.85, .52, .58), .24, 'c'); crista((0, 3.2, -.05), .82, 'b0')
    saia((0, 2.75, -.05), .88, 9, 1.5, .3, 0, [AZ, S2, CL]); cil((0, 1.12, .08), (0, .8, .08), .42, OU, 'P0.0', lados=9, bev=.04, r2=.32); tora([(0, .95, .08, .24, .24), (0, .6, .08, .2, .2), (0, 0, .08, .03, .03)], NE, 'P0.1', lados=6, bev=.02, tremor=0)
elif F == 2:
    corpo([(0, 4.9, 0, .45, .45), (0, 5.4, 0, .85, .82), (0, 6.3, 0, 1.0, .95), (0, 7.1, .08, .82, .8), (0, 7.6, .12, .5, .5)], 'b0', 2); corpo([(0, 7.2, .1, .5, .5), (0, 8.7, .32, .4, .4)], 'b1', 3); corpo([(0, 8.5, .28, .38, .38), (0, 9.3, .55, .44, .44)], 'b2', 4); aneis([((0, 7.65, .15), .56, (0, 1, .15)), ((0, 8.15, .23), .52, (0, 1, .15))], 'b1'); aneis([((0, 8.68, .33), .5, (0, 1, .2))], 'b2')
    corpo([(0, 9.0, .35, .5, .5), (0, 9.5, .5, .74, .74), (0, 10.1, .6, .7, .7), (0, 10.5, .65, .42, .42)], 'c', 5); mascara((0, 10.65, 1.12), (0, 7.75, 1.75), 1.12, 'c'); botao((0, 9.95, .75, .62), .29, 'c'); crista((0, 10.35, .5), .95, 'c')
    saia((0, 6.95, .06), .8, 9, 2.7, .3, 0, [AZ, CL, S2]); saia((0, 7.2, .08), .66, 7, 1.35, .5, 9, [CL, OU, S2])
    for i in range(3):
        a = i / 3 * math.tau; X, Z = math.sin(a), math.cos(a); Q, J, P = (X * .6, 5.6, Z * .6), (X * 1.6, 4.25, Z * 1.6), (X * 1.95, 0, Z * 1.95); e = (Z, 0, -X); gomo(Q, J, .32, OU, f'P{i}.0', OU2, frente=e); junta(J, .34, .78, f'P{i}.1', NE, CZ, e); tora([(*lerp(J, P, .02), .22, .22), (*lerp(J, P, .15), .3, .3), (*lerp(J, P, .8), .2, .2), (*P, .1, .1)], NE, f'P{i}.1', lados=6, bev=.03, tremor=0, pinta=lambda k, j: '#3a4068' if j in (0, 5) else NE); aneis([(lerp(J, P, t), .32, [P[k] - J[k] for k in range(3)]) for t in (.42, .5)], f'P{i}.1')
else:
    corpo([(0, 4.9, -.1, .8, .75), (0, 5.6, 0, 1.25, 1.15), (0, 6.9, 0, 1.6, 1.4), (0, 7.8, .1, 1.35, 1.25), (0, 8.4, .2, .8, .8)], 'b0', 2); caixa((0, 6.45, 1.15), (2.0, 1.05, .8), OU, 'b0', bev=.12); caixa((0, 6.45, 1.5), (.6, .5, .3), OU2, 'b0', bev=.06)
    corpo([(0, 7.8, .2, .7, .7), (0, 8.5, .45, 1.05, 1.05), (0, 9.3, .6, 1.0, 1.0), (0, 9.9, .65, .6, .6)], 'c', 5); mascara((0, 10.05, 1.28), (0, 6.2, 2.15), 1.55, 'c'); botao((0, 9.1, .75, .88), .4, 'c'); crista((0, 9.7, .45), 1.35, 'c')
    T = [(0, 5.2, -.1), (0, 3.9, -.4), (0, 2.8, -.9), (0, 1.9, -1.6)]; R = [1.0, .8, .58, .34]
    for i in range(3): corpo([(*lerp(T[i], T[i + 1], -.12), R[i] * .96, R[i] * .96), (*T[i + 1], R[i + 1], R[i + 1])], f'R0.{i}', 6 + i); aneis([(T[i], R[i] * 1.12, [T[i + 1][k] - T[max(0, i - 1)][k] for k in range(3)])], f'R0.{i}', CL)
    cristal(tuple(lerp(T[2], T[3], .7)), (0, .9, -2.6), .34, [AZ, CL, S2], 'R0.2')
    for i, s in enumerate((-1, 1)):
        b = f'B{i}'; O, E, W = (s * 1.35, 7.3, -.1), (s * 4.3, 9.3, -.5), (s * 8.0, 8.5, -.35); pedra(O, .62, NE, b + '.0', seed=3, bev=.04, tremor=.03); gomo(O, E, .5, OU, b + '.0', OU2); junta(E, .56, 1.25, b + '.1', NE, CZ); gomo(E, W, .4, CL, b + '.1', CZ, .26)
        for j in range(5): t = .16 + j * .19; p = lerp(O, E, t); pena((p[0], p[1], p[2] - .1 - .05 * (j % 2)), (s * (.02 + .3 * t), -1, .0), .95, 3.0 + 1.5 * t, [S, CL, OU, S, CL][j], b + '.0', esp=.1)
        for j in range(8): t = .05 + j * .132; a = .34 + 1.02 * t; p = lerp(E, W, t); pena((p[0], p[1], p[2] - .1 - .05 * (j % 2)), (s * math.sin(a), -math.cos(a), 0), .98, 4.5 - 1.3 * t, [OU, S, CL][j % 3], b + '.1', esp=.1)
        for j in range(3): t = .3 + j * .27; p = lerp(O, E, t); pena((p[0], p[1], p[2] + .12), (s * .25, -1, .05), .8, 1.7, [AZ, S2, AZ][j], b + '.0', esp=.12)
        for j in range(5): t = .1 + j * .19; p = lerp(E, W, t); pena((p[0], p[1], p[2] + .1), (s * math.sin(.4 + .8 * t), -math.cos(.4 + .8 * t), .05), .82, 1.9 - .5 * t, [S2, AZ, CL][j % 3], b + '.1', esp=.12)
salva(arq)
