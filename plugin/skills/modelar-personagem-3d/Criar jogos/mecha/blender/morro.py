"""Família Terra 2: Toco, Morro, Planalto. python morro.py <saida.json> <1|2|3>
O que liga as três: o casco de rocha em camadas laranja, o cinto creme, os olhos amarelos no escuro debaixo dele, as patas verdes com argola azul e o cacto; a cada forma empilha mais camadas e ganha canhões."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pecas import *
arq, F = sys.argv[1], int(sys.argv[2])
L1, L2, L3, VD, VD2, VD3, TE, TE2, CR, ES, AM, RX, RX2, NE, RS, PD = '#dc6a3a', '#f0b45c', '#a8443a', '#5aa04c', '#7cc060', '#35683a', '#4a8a94', '#2f626c', '#ece2c8', '#231620', '#ffd23c', '#4c3f70', '#6c5c98', '#292a34', '#e0609a', '#9a4a38'
def casco(y0, y1, r0, r1, n, osso, z=0, rz=.96):
    s = []
    for i in range(n): a, b = i / n, (i + 1) / n; f = lambda t: r0 + (r1 - r0) * t ** .85; s += [(0, y0 + (y1 - y0) * a, z, f(a), f(a) * rz), (0, y0 + (y1 - y0) * (b - .02), z, f(a + (b - a) * .55), f(a + (b - a) * .55) * rz)]
    tora(s, L1, osso, lados=11, bev=.035 * r0 / 2, seed=4, tremor=.025, eixo=(0, 1, 0), frente=(0, 0, 1), gira=math.pi / 11, pinta=lambda k, i: [L1, L2, L1, L3, L2, L1, L3][(k // 2) % 7] if k % 2 == 0 else L3, topo=L2)
def cinto(y, r, h, osso, rz=.96): tora([(0, y - h, 0, r, r * rz), (0, y + h, 0, r, r * rz)], CR, osso, lados=14, bev=h * .45, tremor=0, eixo=(0, 1, 0), frente=(0, 0, 1), pinta=lambda k, i: CR if i % 2 else '#d6caa8')
def cara(y, z, w, h, k, osso):
    """Escuro debaixo do casco com os dois olhos amarelos zangados"""
    caixa((0, y, z - .5 * k), (w, h, 1.0 * k), ES, osso, bev=.1 * h)
    for s in (-1, 1): p = [(-.42, .02), (.36, -.2), (.42, .1), (-.4, .3)] if s < 0 else [(.42, .02), (.4, .3), (-.42, .1), (-.36, -.2)]; placa([(x * k, q * k) for x, q in p], .1 * k, AM, 'olho', (s * .5 * k, y - .02 * k, z - .015 * k), bev=0, tipo='luz'); caixa((s * .42 * k, y + .02 * k, z + .03 * k), (.13 * k, .2 * k, .06 * k), '#7a2a18', 'olho', bev=0)
def pata(b, x, z, h, r, seed):
    """Pata grossa que abre no pé, com argola e três unhas de pedra"""
    a = math.atan2(x, z); Q, J, P = (x * .82, h * 1.12, z * .82), (x * 1.05, h * .55, z * 1.05), (x * 1.08, 0, z * 1.08); c = lambda k, i: [VD2, VD, VD, VD3, VD3, VD3, VD, VD2][i % 8]
    tora([(*Q, r * .95, r * .95), (*lerp(Q, J, .6), r * 1.02, r * 1.02), (*lerp(Q, J, 1.12), r * .96, r * .96)], VD, b + '.0', lados=8, bev=.1 * r, seed=seed, tremor=.04, frente=(0, 0, 1), pinta=c); tora([(*lerp(Q, J, .85), r * .9, r * .9), (*lerp(J, P, .4), r * 1.04, r * 1.04), (P[0], .02, P[2], r * 1.22, r * 1.22)], VD, b + '.1', lados=8, bev=.1 * r, seed=seed, tremor=.04, eixo=(0, -1, 0), frente=(0, 0, 1), pinta=c)
    cil((J[0], J[1] + .12 * r, J[2]), (J[0], J[1] + .5 * r, J[2]), r * 1.2, TE, b + '.0', lados=10, bev=.08 * r)
    for d in (-.62, 0, .62): e = (.35 * a if abs(a) < 1.6 else a) + d; pedra((P[0] + math.sin(e) * r * 1.12, r * .24, P[2] + math.cos(e) * r * 1.12), r * .34, PD, b + '.1', (1, .85, 1), seed + int(d * 9), bev=.03 * r, tremor=.07)
def cacto(p, h, r, osso, bracos=0, flor=1):
    x, y, z = p; c = lambda k, i: VD2 if i % 2 else VD; T = lambda s: tora(s, VD, osso, lados=8, bev=.08 * r, tremor=0, frente=(0, 0, 1), pinta=c); T([(x, y - .1 * h, z, r * .9, r * .9), (x, y + h * .5, z, r, r), (x, y + h * .88, z, r * .92, r * .92), (x, y + h, z, r * .45, r * .45)])
    for i in range(bracos): s = 1 - 2 * i; q = y + h * (.35 + .18 * i); T([(x, q, z, r * .55, r * .55), (x + s * r * 1.9, q, z, r * .58, r * .58)]); T([(x + s * r * 1.9, q - r * .5, z, r * .5, r * .5), (x + s * r * 1.9, q + h * .3, z, r * .6, r * .6), (x + s * r * 1.9, q + h * .4, z, r * .3, r * .3)])
    if flor: cristal((x, y + h * .95, z), (x, y + h + r * .75, z), r * .6, [RS, '#f49ac0'], osso, lados=6)
def canhao(a, b, r, osso):
    d = Vector(b) - Vector(a); P = lambda t: v(a, t, d); pedra(a, r * 1.45, NE, osso, (1, 1, 1), 3, bev=.06 * r, tremor=.02); tora([(*P(.05), r * 1.12, r * 1.12), (*P(.45), r, r), (*P(.86), r * .88, r * .88)], RX, osso, lados=10, bev=.05 * r, tremor=0, pinta=lambda k, i: RX2 if i in (0, 9) else RX)
    for t, k, c in [(.2, 1.24, NE), (.55, 1.1, NE)]: cil(P(t), P(t + .09), r * k, c, osso, lados=10, bev=.05 * r)
    cil(P(.8), P(1.0), r * 1.18, CR, osso, lados=10, bev=.07 * r); cil(P(.9), P(1.012), r * .74, '#15101a', osso, lados=10, bev=0)
if F == 1:
    cil((0, .5, 0), (0, 1.3, 0), 1.2, ES, 'b0', lados=11, bev=.08); cara(.86, 1.32, 1.6, .62, .82, 'b0'); cinto(1.3, 1.84, .11, 'b0'); casco(1.3, 2.75, 1.72, .85, 4, 'b1'); cacto((.08, 2.72, 0), 1.2, .27, 'c')
    for i, (x, z) in enumerate([(1.15, .7), (-1.15, .7), (0, -1.1)]): pata(f'P{i}', x, z, 1.2, .42, 20 + i)
elif F == 2:
    cil((0, .95, 0), (0, 2.4, 0), 2.1, ES, 'b0', lados=11, bev=.1); cara(1.62, 2.35, 2.9, 1.1, 1.45, 'b0'); cinto(2.35, 3.1, .18, 'b0'); casco(2.35, 5.25, 2.92, 1.35, 6, 'b1'); canhao((0, 5.3, 0), (0, 7.35, 2.1), .52, 'c'); cacto((1.35, 4.5, -.5), 1.85, .28, 'b1', 1); cacto((-1.45, 4.3, -.5), 1.1, .22, 'b1', 0)
    for s in (-1, 1): bloco((s * 2.2, 2.2, 1.85), (s * 2.0, 3.15, 1.65), .85, .4, TE, 'b0', bev=.07, frente=(s * .8, 0, 1))
    for i, (x, z) in enumerate([(-1.75, 1.5), (-1.75, -1.5), (1.75, 1.5), (1.75, -1.5)]): pata(f'P{i}', x, z, 2.2, .76, 20 + i)
else:
    cil((0, 1.4, 0), (0, 3.7, 0), 3.7, ES, 'b0', lados=11, bev=.15); cara(2.45, 4.2, 5.2, 1.9, 2.4, 'b0'); cinto(3.65, 5.35, .28, 'b0'); casco(3.65, 10.6, 5.05, 1.95, 9, 'b1'); tora([(0, 10.4, 0, 2.1, 2.0), (0, 11.0, 0, 1.75, 1.7)], NE, 'c', lados=11, bev=.08, tremor=0, eixo=(0, 1, 0), frente=(0, 0, 1))
    for i in range(8): a = i * math.tau / 8 + .39; caixa((math.sin(a) * 1.65, 11.25, math.cos(a) * 1.6), (.72, .85, .5), CR, 'c', (0, a, 0), bev=.08)
    canhao((0, 11.3, 0), (0, 14.3, 2.9), .85, 'c'); caixa((0, 4.75, 4.42), (4.6, .85, .9), ES, 'b1', bev=.08); caixa((0, 4.75, 4.86), (3.9, .36, .12), AM, 'b1', bev=0, tipo='luz'); caixa((0, 8.6, 2.72), (1.15, 1.0, .8), PD, 'b1', bev=.08); caixa((0, 8.6, 3.1), (.7, .58, .12), AM, 'b1', bev=0, tipo='luz')
    for i, s in enumerate((-1, 1)): canhao((s * 2.7, 7.4, 1.5), (s * 3.75, 9.0, 4.0), .66, f'S{i}'); cacto((s * 2.75, 7.0, -1.1), 3.0 - .5 * i, .5, 'b1', 1 + i); bloco((s * 3.7, 3.45, 3.25), (s * 3.4, 4.9, 2.95), 1.5, .6, TE, 'b0', bev=.1, frente=(s * .9, 0, 1)); bloco((s * 5.1, 3.4, 0), (s * 4.75, 4.8, 0), 1.6, .6, TE2, 'b0', bev=.1, frente=(s, 0, 0))
    for i, (x, z) in enumerate([(s * x, z) for s in (-1, 1) for x, z in ((3.2, 3.2), (4.15, 0), (3.2, -3.2))]): pata(f'P{i}', x, z, 3.4, 1.12, 20 + i)
salva(arq)
