"""Família Cristal: Miolo, Garimpo, Jazida. python nucleo.py <saida.json> <1|2|3>
O que liga as três: a pedra rosa com cinco olhos de losango, os cristais nascendo por trás, os braços de ferro dourado e branco e a ponta única embaixo: primeiro uma broca pequena, depois uma grande, por fim o próprio cristal."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pecas import *
arq, F = sys.argv[1], int(sys.argv[2])
RO, R2, CL, RD, P1, P2, P3, OU, OU2, BR, NE, MA = '#c83c84', '#ea66ae', '#ffc4ea', '#8c2664', '#8d87a6', '#6b6588', '#aaa4c2', '#dc9c30', '#a86c1c', '#dedce6', '#24202e', '#5a3d5e'
def miolo(c, r, osso):
    pedra(c, r, RO, osso, (1, 1.12, .95), 11, bev=.02 * r, tremor=.02, det=2, cor2=R2)
    for a, e, k in [(0, .56, .15), (-.42, .3, .24), (.42, .3, .24), (-.27, -.02, .13), (.27, -.02, .13)]:
        n = Vector((math.sin(a) * math.cos(e), math.sin(e), math.cos(a) * math.cos(e))); p = Vector(c) + Vector((n.x * r * .95, n.y * r * 1.06, n.z * r * .9)); L = lambda q: [(0, -q), (q * .72, 0), (0, q), (-q * .72, 0)]; rot = (-e * .8, a, 0)
        placa(L(k * 1.45 * r), .13 * r, RD, osso, tuple(p), rot, bev=0); placa(L(k * r), .2 * r, CL, 'olho', tuple(p), rot, bev=0, tipo='luz')
def raios(c, l, osso, z=-.35):
    """Cristais que nascem de dentro da pedra: (ângulo a partir de cima, começo, comprimento, grossura)"""
    for i, (a, i0, L, r) in enumerate(l): u = Vector((math.sin(a), math.cos(a), z)).normalized(); cristal(tuple(Vector(c) + u * i0), tuple(Vector(c) + u * (i0 + L)), r, [[CL, R2, RO], [R2, RO, RD], [RO, CL, R2]][i % 3], osso, i)
def broca(a, b, r, nm, c1=OU, c2=MA, voltas=7):
    """Cone listrado que gira no próprio eixo"""
    d = Vector(b) - Vector(a); PIVO[nm] = [tuple(a), tuple(d.normalized())]; s = []
    for i in range(voltas): t = i / voltas; u = (i + .92) / voltas; s += [(*v(a, t, d), r * (1.04 - t) + .02 * r, r * (1.04 - t) + .02 * r), (*v(a, u, d), r * (1.0 - u) + .03 * r, r * (1.0 - u) + .03 * r)]
    tora(s, c1, nm, lados=8, bev=0, tremor=0, frente=(0, 0, 1) if abs(d.normalized().z) < .8 else (0, 1, 0), pinta=lambda k, i: [c1, c2][(k // 2) % 2], topo=c1)
def braco(b, O, E, W, r): cil(lerp(O, E, -.12), lerp(O, E, .12), r * 1.35, NE, b + '.0', lados=8, bev=.1 * r); gomo(O, E, r * 1.05, OU, b + '.0', OU2); junta(E, r * 1.05, r * 2.4, b + '.1', NE, BR); gomo(E, W, r, BR, b + '.1', '#a8a6ba', r * .95)
def punho(W, T, r, osso, seed=5):
    """Pedra grande com os nós de pedra pequena enterrados nela"""
    c = lerp(W, T, .52); d = (Vector(T) - Vector(W)).normalized(); cil(tuple(Vector(W) - d * r * .1), tuple(Vector(W) + d * r * .4), r * .5, NE, osso, lados=8, bev=.04 * r); pedra(c, r, P1, osso, (1.05, 1.0, 1), seed, bev=.05 * r, tremor=.07, cor2=P3)
    for i, (x, z) in enumerate([(-.62, .5), (0, .72), (.62, .5), (-.4, -.35), (.4, -.35)]): pedra((c[0] + x * r, c[1] - r * .66, c[2] + z * r), r * .4, [P2, P1][i % 2], osso, (1, .9, 1), seed + i, bev=.03 * r, tremor=.06)
if F == 1:
    c = (0, 3.35, .1); miolo(c, .98, 'b0'); raios(c, [(0, .5, 2.0, .24), (-.5, .5, 1.5, .2), (.5, .5, 1.65, .21), (-1.0, .5, 1.05, .16), (1.0, .5, 1.1, .16)], 'b0')
    for i, a in enumerate([-.75, -.25, .25, .75]): pedra((c[0] + math.sin(a) * .86, c[1] + math.cos(a) * .88, c[2] - .42), .3, [P1, P2][i % 2], 'b0', seed=i, bev=.02, tremor=.08, cor2=P3)
    cil((0, 2.62, .1), (0, 2.32, .1), .5, OU, 'b0', lados=10, bev=.04); broca((0, 2.36, .1), (0, .25, .1), .44, 'gira:0')
    braco('B0', (-.8, 3.35, .05), (-1.95, 3.35, .08), (-2.2, 2.2, .14), .25); punho((-2.2, 2.25, .14), (-2.26, .75, .2), .76, 'B0.2'); cristal((-2.6, 1.6, .1), (-3.35, 2.35, 0), .17, [CL, R2, RO], 'B0.2'); braco('B1', (.8, 3.35, .05), (1.95, 3.35, .08), (2.2, 2.2, .14), .25); punho((2.2, 2.25, .14), (2.26, .75, .2), .76, 'B1.2', 9); cristal((2.6, 1.6, .1), (3.35, 2.35, 0), .17, [CL, R2, RO], 'B1.2')
elif F == 2:
    c = (0, 5.3, .1); miolo(c, 1.75, 'b0'); raios(c, [(0, .9, 3.0, .38), (-.62, .9, 2.3, .32), (.62, .9, 2.5, .34), (-1.25, .9, 1.9, .27), (1.25, .9, 2.0, .28)], 'b0')
    for i in range(9): a = -1.72 + i * .43; pedra((c[0] + math.sin(a) * 1.58, c[1] + math.cos(a) * 1.68, c[2] - .72 - .12 * (i % 2)), .66 + .08 * (i % 3), [P1, P2, P1][i % 3], 'b0', seed=i, bev=.04, tremor=.08, cor2=P3)
    cil((0, 4.0, .1), (0, 3.62, .1), 1.85, OU, 'b0', lados=12, bev=.08); cil((0, 3.7, .1), (0, 3.4, .1), 1.4, OU2, 'b0', lados=12, bev=.06); [cil((math.sin(a) * 1.7, 3.81, .1 + math.cos(a) * 1.7), (math.sin(a) * 1.96, 3.81, .1 + math.cos(a) * 1.96), .13, NE, 'b0', lados=6, bev=0) for a in [i * math.tau / 10 for i in range(10)]]; broca((0, 3.5, .1), (0, .15, .1), 1.15, 'gira:0')
    braco('B0', (-1.75, 5.1, .05), (-3.35, 4.85, .1), (-3.75, 3.25, .2), .46); punho((-3.75, 3.3, .2), (-3.85, 1.15, .3), 1.12, 'B0.2'); cristal((-4.4, 2.5, .15), (-5.4, 3.4, 0), .26, [CL, R2, RO], 'B0.2'); braco('B1', (1.75, 5.1, .05), (3.35, 4.85, .1), (3.75, 3.25, .2), .46); cil((3.74, 3.35, .2), (3.78, 2.6, .23), .84, OU, 'B1.2', lados=10, bev=.07); broca((3.77, 2.75, .23), (3.88, .55, .32), .74, 'gira:1', OU, NE, 6)
else:
    c = (0, 9.6, .2); miolo(c, 2.2, 'b0'); raios(c, [(0, 1.1, 5.6, .72), (-.5, 1.1, 4.0, .5), (.5, 1.1, 4.0, .5), (-.98, 1.1, 4.7, .62), (.98, 1.1, 4.7, .62), (-1.5, 1.1, 3.3, .44), (1.5, 1.1, 3.3, .44), (-1.98, 1.1, 2.5, .36), (1.98, 1.1, 2.5, .36)], 'b0')
    tora([(0, 8.4, .1, 1.1, 1.0), (0, 7.4, .1, 1.35, 1.2), (0, 4.2, .1, 1.5, 1.3), (0, 3.2, .1, 1.35, 1.2), (0, .2, .1, .06, .06)], RO, 'b0', lados=6, bev=.06, seed=2, tremor=.03, gira=math.pi / 6, frente=(0, 0, 1), pinta=lambda k, i: [R2, RO, RD, RD, RO, RO][(i + k) % 6]); y = 6.3
    aro((0, y, .1), 2.75, .2, OU, 'b0', (0, 1, 0), 14); [cil((math.sin(a) * .8, y, .1 + math.cos(a) * .8), (math.sin(a) * 2.75, y, .1 + math.cos(a) * 2.75), .13, OU2, 'b0', lados=6, bev=.02) for a in (.79, 2.36, 3.93, 5.5)]; [pedra((math.sin(a) * 2.75, y, .1 + math.cos(a) * 2.75), .42, [P1, P2][i % 2], 'b0', seed=i, bev=.03, tremor=.07, cor2=P3) for i, a in enumerate([i * math.tau / 8 + .39 for i in range(8)])]
    for i, s in enumerate((-1, 1)):
        braco(f'B{i}', (s * 1.9, 9.0, .1), (s * 4.1, 8.9, .15), (s * 4.85, 6.9, .25), .46); W = (s * 4.87, 6.6, .26); tora([(W[0], W[1] - .75, W[2], .62, .62), (W[0], W[1] + .3, W[2], .92, .92)], OU, f'B{i}.2', lados=10, bev=.07, tremor=0, pinta=lambda k, j: OU2 if j in (4, 5, 6) else OU); cil((W[0], W[1] + .2, W[2]), (W[0], W[1] + .5, W[2]), 1.02, BR, f'B{i}.2', lados=10, bev=.07)
        cristal((W[0], W[1], W[2]), (s * 5.2, 1.4, .4), .72, [R2, CL, RO], f'B{i}.2', 3); cristal((s * 5.3, 6.5, .2), (s * 6.0, 9.0, 0), .36, [CL, R2, RO], f'B{i}.2', 4); cristal((s * 4.6, 6.2, .5), (s * 4.45, 3.1, .85), .36, [RO, R2, CL], f'B{i}.2', 5)
salva(arq)
