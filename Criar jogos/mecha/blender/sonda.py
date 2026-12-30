"""Família Água: Mergulho, Sonda, Fossa. python sonda.py <saida.json> <1|2|3>
O que liga as três: o capacete de mergulho com três vigias acesas, as pétalas coral com botão de luz e os aros dourados. O primeiro é só o capacete; depois ganha corpo, cauda de hélice e braços com a mesma pétala na mão."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pecas import *
arq, F = sys.argv[1], int(sys.argv[2])
S, S2, D, EL, EL2, OU, OU2, CO, CO2, CO3, FO, BR, NE = '#22648f', '#3a8cbc', '#153a58', '#1f4c6c', '#2c6488', '#e0a030', '#a86c1c', '#d84c5a', '#f27c82', '#94304a', '#54f2d4', '#dcd8e2', '#17202c'
def pele(pts, osso, seed=1, lados=10): return tora(pts, S, osso, lados=lados, bev=.08 * max(p[3] for p in pts), seed=seed, tremor=.03, frente=(0, 0, 1), gira=math.pi / lados, pinta=lambda k, i: [S2, S, S, D, D, D, D, S, S, S2][i % 10])
def cinta(c, r, osso, rz=None, h=.16, eixo=(0, 1, 0), cor=OU): e = Vector(eixo).normalized() * h * r; c = Vector(c); tora([(*(c - e), r, rz or r), (*(c + e), r, rz or r)], cor, osso, lados=12, bev=.06 * r, tremor=0, frente=(0, 0, 1))
def vigia(c, n, r, osso, tipo='olho'):
    c, n = Vector(c), Vector(n).normalized(); p = lambda k: tuple(c + n * r * k); cil(p(-.5), p(.22), r, OU, osso, lados=10, bev=.1 * r); cil(p(0), p(.27), r * .72, NE, osso, lados=10, bev=0); cil(p(.1), p(.34), r * .55, FO, tipo, lados=10, bev=0, tipo='luz')
    if tipo == 'olho': cil(p(-.05), p(.42), r * .2, NE, tipo, lados=6, bev=0)
def capacete(c, r, osso, cano=0):
    s = [(c[0], c[1] - .55 * r, c[2], .96 * r, .96 * r), (c[0], c[1] - .1 * r, c[2], 1.0 * r, 1.0 * r), (c[0], c[1] + .35 * r, c[2], .88 * r, .88 * r), (c[0], c[1] + .68 * r, c[2], .6 * r, .6 * r), (c[0], c[1] + .84 * r, c[2], .3 * r, .3 * r)]
    tora(s, EL, osso, lados=12, bev=.03 * r, tremor=0, gira=math.pi / 12, frente=(0, 0, 1), pinta=lambda k, i: EL2 if i in (0, 1, 2, 11) else EL if i in (3, 10, 9) else D); y = lambda k: (c[0], c[1] + k * r, c[2])
    cil(y(-.72), y(-.46), 1.16 * r, OU, osso, lados=12, bev=.07 * r); cil(y(-.8), y(-.7), 1.02 * r, OU2, osso, lados=12, bev=.02 * r); cil(y(.66), y(.9), .56 * r, OU, osso, lados=10, bev=.05 * r, r2=.38 * r); cil(y(.8), y(1.28), .17 * r, BR, osso, lados=7, bev=.03 * r, r2=.14 * r)
    for a in (.98, -.98, 2.2, -2.2): tubo([tuple(casca(s, c[1] + h * r, a)[0] - casca(s, c[1] + h * r, a)[1] * .05 * r) for h in (-.5, -.1, .35, .67)], .07 * r, OU, osso, 5)
    for q in (-1, 1): cil((c[0] + q * .85 * r, c[1] - .08 * r, c[2]), (c[0] + q * 1.2 * r, c[1] - .08 * r, c[2]), .3 * r, BR, osso, lados=9, bev=.06 * r, r2=.25 * r)
    for a, h, k in ((0, .3, .27), (-.5, -.04, .25), (.5, -.04, .25)): p, n = casca(s, c[1] + h * r, a); vigia(p, n, k * r, osso)
    if cano: tubo([(c[0] + .5 * r, c[1] + .1 * r, c[2] - .75 * r), (c[0] + .95 * r, c[1] + .1 * r, c[2] - 1.15 * r), (c[0] + 1.05 * r, c[1] - .5 * r, c[2] - 1.2 * r), (c[0] + .7 * r, c[1] - 1.1 * r, c[2] - .8 * r)], .13 * r, NE, osso, 7)
def saia(c, r, q, L, ab, n0, solta=True, rz=None):
    for i in range(q):
        a = (i + .5) / q * math.tau; o = (c[0] + math.sin(a) * r, c[1], c[2] + math.cos(a) * (rz or r)); nm = f'solto:{n0 + i}' if solta else 'b0'
        if solta: PIVO[nm] = [o, (0, 1, 0)]
        w = r * 5.0 / q; l = L * (1 if i % 2 else .82); petala(o, a, ab, w, l, .12 * w, [CO, CO2, CO][i % 3], nm, CO3)
        if i % 2: m = Vector((0, -l * .55, .06 * w)); m = Matrix.Rotation(a, 3, 'Y') @ Matrix.Rotation(-ab, 3, 'X') @ m; p = Vector(o) + m; n = Matrix.Rotation(a, 3, 'Y') @ Matrix.Rotation(-ab, 3, 'X') @ Vector((0, 0, 1)); cil(tuple(p - n * .1 * w), tuple(p + n * .06 * w), .14 * w, FO, nm, lados=7, bev=0, tipo='luz')
def mao(W, T, r, osso):
    """Leque de quatro pétalas recortado numa peça só, com o cubo escuro do pulso por cima"""
    d = Vector(T) - Vector(W); L = d.length; p = [(-.5, .1), (.5, .1), (1.05, -.3), (1.5, -.86), (.86, -.62), (.62, -1.06), (.2, -.66), (-.2, -1.1), (-.5, -.64), (-1.2, -1.0), (-.98, -.42)]
    placa([(x * r, y * L) for x, y in p], r * .5, CO, osso, W, vira(d), bev=.08 * r, cor_lado=CO3, fino=.93); placa([(x * r * .55, y * L * .66) for x, y in p], r * .62, CO2, osso, W, vira(d), bev=.04 * r, cor_lado=CO, fino=.9)
def braco(b, O, E, W, T, r, seed):
    pele([(*O, r * 1.25, r * 1.2), (*lerp(O, E, .5), r * 1.12, r * 1.08), (*E, r * .92, r * .92)], b + '.0', seed); junta(E, r * .98, r * 2.2, b + '.1', D, S2); pele([(*lerp(E, W, .03), r * .84, r * .84), (*lerp(E, W, .45), r * 1.12, r * 1.08), (*lerp(E, W, 1.04), r * .86, r * .86)], b + '.1', seed + 1)
    d = [W[i] - E[i] for i in range(3)]; cinta(lerp(E, W, .72), r * 1.2, b + '.1', eixo=d, h=.14); cinta(lerp(E, W, .93), r * 1.12, b + '.1', eixo=d, h=.12, cor=BR); mao(lerp(W, T, -.04), T, r * 1.05, b + '.2')
def cauda(P, R, osso, seed):
    """Cada gomo da cauda é preso no seu osso e um aro dourado tapa a emenda"""
    for i in range(len(P) - 1): pele([(*lerp(P[i], P[i + 1], -.12), R[i] * .98, R[i] * .98), (*lerp(P[i], P[i + 1], .5), (R[i] + R[i + 1]) / 2 * 1.04, (R[i] + R[i + 1]) / 2 * 1.04), (*P[i + 1], R[i + 1], R[i + 1])], f'{osso}.{i}', seed + i); d = [P[i + 1][k] - P[max(0, i - 1)][k] for k in range(3)]; cinta(P[i], R[i] * 1.12, f'{osso}.{i}', eixo=d, h=.12)
    e = (Vector(P[-1]) - Vector(P[-2])).normalized(); c = Vector(P[-1]); r = R[-1]; PIVO['gira:0'] = [tuple(c), tuple(e)]; cil(tuple(c - e * r * .5), tuple(c + e * r * .9), r * 1.15, OU, 'gira:0', lados=8, bev=.1 * r, r2=r * .8); X, Z, _ = kit._base(e)
    for i in range(3):
        a = i * math.tau / 3; u = X * math.sin(a) + Z * math.cos(a); t = e.cross(u); q = c + e * r * .3; tora([(*(q + u * r * .5), r * .4, r * .16), (*(q + u * r * 1.9 + t * r * .1), r * .72, r * .14), (*(q + u * r * 3.0), r * .4, r * .1)], BR, 'gira:0', lados=4, bev=.05 * r, tremor=0, gira=math.pi / 4, frente=tuple(e + t * .5))
if F == 1:
    pele([(0, .55, 0, .5, .5), (0, .85, 0, .95, .95), (0, 1.35, 0, 1.15, 1.15)], 'b0', 2); saia((0, 1.12, 0), 1.18, 9, 1.35, 1.0, 0, False); capacete((0, 2.1, 0), 1.35, 'b0')
elif F == 2:
    pele([(0, 4.1, 0, .88, .85), (0, 4.9, 0, 1.02, .95), (0, 5.8, .02, 1.12, 1.0), (0, 6.5, .06, .85, .8)], 'b0', 2); cinta((0, 4.75, 0), 1.12, 'b0', 1.05, .11); saia((0, 6.3, .06), 1.0, 9, 1.65, .42, 0); capacete((0, 7.3, .1), 1.32, 'c')
    for i, s in enumerate((-1, 1)): braco(f'B{i}', (s * 1.02, 5.65, .02), (s * 2.0, 4.85, .06), (s * 2.35, 3.45, .16), (s * 2.55, 1.85, .24), .37, 40 + 5 * i)
    cauda([(0, 4.3, 0), (0, 3.2, -.12), (.06, 2.2, -.36), (.06, 1.35, -.75), (0, .7, -1.25)], [.92, .78, .62, .46, .32], 'R0', 60)
else:
    pele([(0, 4.7, 0, 1.55, 1.3), (0, 5.9, 0, 1.9, 1.5), (0, 7.8, 0, 2.6, 1.95), (0, 9.3, .02, 2.75, 1.9), (0, 10.3, .1, 1.7, 1.4)], 'b0', 2, 12); cinta((0, 6.0, 0), 2.15, 'b0', 1.72, .11); saia((0, 5.7, 0), 1.85, 11, 1.9, .3, 0, True, 1.45); saia((0, 10.35, .1), 1.4, 9, 1.75, .85, 11, True, 1.05); capacete((0, 12.1, .2), 2.05, 'c', 1); vigia((0, 8.05, 1.78), (0, .05, 1), 1.12, 'b0', 'b0')
    for i in range(8): a = i * math.tau / 8 + .4; cil((math.sin(a) * .95, 8.05 + math.cos(a) * .95, 1.9), (math.sin(a) * .95, 8.05 + math.cos(a) * .95, 2.12), .1, NE, 'b0', lados=5, bev=0)
    for i, s in enumerate((-1, 1)): braco(f'B{i}', (s * 2.3, 8.95, 0), (s * 4.45, 7.3, .1), (s * 4.95, 4.75, .3), (s * 5.2, 2.15, .45), .84, 40 + 5 * i)
    cauda([(0, 5.0, 0), (0, 3.2, -.12), (.15, 1.5, -.45), (.2, .0, -1.0), (.1, -1.3, -1.7)], [1.5, 1.25, 1.0, .74, .5], 'R0', 60)
salva(arq)
