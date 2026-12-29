"""Família Luz: Brasa, Lampião, Facho. python facho.py <saida.json> <1|2|3>
O que liga as três: a cabeça de lampião com dois riscos, a capa de tiras, o corpo roxo fino e as mãos de três pontas; a luz extra vai de nenhuma a uma e depois a duas."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pecas import *
arq, F = sys.argv[1], int(sys.argv[2])
S, S2, D, FO, FO2, ME, TE, C1, C2, C3, OU = '#4a3a7a', '#6a58a8', '#2a2250', '#ffb03a', '#fff0b0', '#4a5a6a', '#c85a3a', '#b88a4a', '#8a5a3c', '#d8a860', '#e8c070'
pano = lambda k, i: [S2, S, D, S, S2, S, D][(i + k) % 7] if i % 2 else S
def membro(pts, osso, seed, lados=7, bev=None): return tora(pts, S, osso, lados=lados, bev=bev or min(p[3] for p in pts) * .16, seed=seed, tremor=.03, frente=(0, 0, 1), gira=math.pi / lados, pinta=lambda k, i: [S2, S, S, D, D, S, S2][i % 7], eixo=None)
def braco(b, O, E, W, T, r, seed):
    membro([(*O, r * 1.45, r * 1.4), (*lerp(O, E, .3), r * 1.25, r * 1.2), (*E, r * .92, r * .92)], b + '.0', seed); junta(E, r * 1.02, r * 2.35, b + '.1', D, S2)
    membro([(*lerp(E, W, .02), r * .86, r * .86), (*lerp(E, W, .4), r * 1.2, r * 1.12), (*lerp(E, W, 1.03), r * .86, r * .84)], b + '.1', seed + 1); d = [T[i] - W[i] for i in range(3)]
    cil(lerp(W, T, -.16), lerp(W, T, .06), r * 1.12, OU, b + '.2', lados=7, bev=.1 * r); mao_lascas(W, d, r * 1.12, b + '.2', math.dist(W, T), lambda k, i: S2 if i % 2 else S, 3, ponta=OU)
def perna(b, q, j, pe, r, seed):
    membro([(*q, r * 1.25, r * 1.25), (*lerp(q, j, .5), r * 1.12, r * 1.12), (*j, r * .86, r * .86)], b + '.0', seed); membro([(*lerp(q, j, .88), r * .74, r * .74), (*lerp(j, pe, .35), r * .98, r * .98), (*lerp(j, pe, .85), r * .72, r * .72)], b + '.1', seed + 1); t = lerp(j, pe, .68)
    # pé: uma peça só que sai da canela e avança
    tora([(*t, r * .84, r * .84), (*lerp(j, pe, .82), r * 1.0, r * 1.12), (pe[0], pe[1] + r * .3, pe[2] + r * .42, r * 1.12, r * 1.6), (pe[0], pe[1], pe[2] + r * .48, r * 1.16, r * 1.72)], S, b + '.2', lados=7, bev=.1 * r, seed=seed + 2, tremor=.02, eixo=(0, -1, 0), frente=(0, 0, 1), pinta=lambda k, i: D if k == 2 else [S2, S, S, D, D, S, S2][i])
def lanterna(p, r, h, osso):
    P = lambda x, y, z: (p[0] + x, p[1] + y, p[2] + z); g = math.pi / 6
    cil(P(0, -h * .46, 0), P(0, h * .46, 0), r * .8, FO, osso, lados=6, bev=0, gira=g, tipo='luz'); caixa(P(0, -.02 * h, r * .66), (r * .74, h * .72, r * .12), FO2, osso, bev=0, tipo='luz')
    for s in (-1, 1): placa([(-.075 * r, -.26 * r), (.1 * r, -.3 * r), (.12 * r, .22 * r), (0, .34 * r), (-.11 * r, .2 * r)], r * .12, '#2a0f14', 'olho', P(s * .19 * r, h * .03 + s * .03 * r, r * .7), bev=0)
    for i in range(6): a = i * math.tau / 6 + g; q = (math.sin(a) * r * .96, math.cos(a) * r * .96); cil(P(q[0], -h * .5, q[1]), P(q[0], h * .5, q[1]), r * .1, ME, osso, lados=4, bev=.02 * r)
    for a, b, q in [(-.62, -.44, 1.16), (.44, .58, 1.16)]: cil(P(0, a * h, 0), P(0, b * h, 0), r * q, ME, osso, lados=6, bev=.05 * r, gira=g)
    tora([(*P(0, h * .54, 0), r * 1.32, r * 1.32), (*P(0, h * .62, 0), r * 1.28, r * 1.28), (*P(0, h * .95, 0), r * .42, r * .42), (*P(0, h * 1.02, 0), r * .3, r * .3)], TE, osso, lados=6, bev=.05 * r, tremor=0, gira=g, eixo=(0, 1, 0), frente=(0, 0, 1), pinta=lambda k, i: [TE, '#b04a30'][i % 2], topo=ME)
    tubo([P(math.sin(a) * r * .2, h * 1.0 + r * .16 - math.cos(a) * r * .2, 0) for a in [i * math.tau / 8 for i in range(9)]], r * .065, ME, osso)
def capa(c, r, q, l, ab, cores, n0, seed=1):
    """Tiras de pano com a barra rasgada. Cada uma balança sozinha, presa pela ponta de cima embaixo da gola"""
    Rn = random.Random(seed)
    for i in range(q):
        a = (i + .5) / q * math.tau; L = l * (.84 + .16 * Rn.random()); w = r * 3.75 / q; o = (c[0] + math.sin(a) * r, c[1], c[2] + math.cos(a) * r * .88); nm = f'solto:{n0 + i}'; PIVO[nm] = [o, (0, 1, 0)]
        placa([(-w * .85, .1 * l), (w * .85, .1 * l), (w * 1.35, -L * .8), (w * .75, -L * .9), (w * .3, -L), (-w * .3, -L * .84), (-w * .75, -L * .97), (-w * 1.3, -L * .82)], r * .11, cores[i % len(cores)], nm, o, (-ab - .05 * (i % 2), a, 0), bev=.015 * r)
def gola(c, r, osso, seed=2): tora([(c[0], c[1] - r * .2, c[2], r * 1.25, r * 1.12), (c[0], c[1] + r * .12, c[2], r * 1.12, r * 1.0), (c[0], c[1] + r * .42, c[2], r * .66, r * .62)], C2, osso, lados=9, bev=.05 * r, seed=seed, tremor=.05, eixo=(0, 1, 0), frente=(0, 0, 1), pinta=lambda k, i: [C2, C1, D][i % 3])
def lampada(p, r, osso, gancho, braco):
    tubo(gancho + [(p[0], p[1] + r * 1.5, p[2])], r * .13, '#b8c0d0', braco); P = lambda y: (p[0], p[1] + y * r, p[2]); cil(P(.55), P(1.65), r * .92, ME, osso, lados=6, bev=.06 * r, r2=r * .24); cil(P(-.95), P(-.62), r * .72, ME, osso, lados=6, bev=.06 * r, r2=r * .85); cil(P(-.7), P(.62), r * .55, FO, osso, lados=6, bev=0, tipo='luz')
    for i in range(4): a = i * math.tau / 4; cil((p[0] + math.sin(a) * r * .7, p[1] - .7 * r, p[2] + math.cos(a) * r * .7), (p[0] + math.sin(a) * r * .7, p[1] + .65 * r, p[2] + math.cos(a) * r * .7), r * .07, ME, osso, lados=4, bev=0)
def haste(b, O, E, W, r):
    junta(O, r * 1.05, r * 2.2, b + '.0', ME, AC); tora([(*lerp(O, E, .05), r * .7, r * .7), (*lerp(O, E, .5), r * .98, r * .9), (*E, r * .66, r * .66)], ME, b + '.0', lados=6, bev=.12 * r, tremor=0); junta(E, r * .95, r * 2.1, b + '.1', FE, AC); tora([(*lerp(E, W, .04), r * .62, r * .62), (*lerp(E, W, .5), r * .92, r * .86), (*W, r * .55, r * .55)], TE, b + '.1', lados=6, bev=.12 * r, tremor=0)
if F == 1:
    tora([(0, 1.55, 0, .3, .28), (0, 1.85, 0, .5, .42), (0, 2.5, 0, .52, .44), (0, 3.05, .02, .42, .36), (0, 3.45, .08, .26, .26)], S, 'b0', lados=7, bev=.05, seed=2, tremor=.03, pinta=pano, eixo=(0, 1, 0), frente=(0, 0, 1))
    for i, s in enumerate((-1, 1)): perna(f'P{i}', (s * .3, 1.75, 0), (s * .36, 1.0, .06), (s * .4, 0, .02), .24, 20 + 5 * i); braco(f'B{i}', (s * .42, 2.88, 0), (s * .98, 2.2, .03), (s * 1.1, 1.38, .1), (s * 1.12, .72, .14), .2, 40 + 5 * i)
    capa((0, 3.0, .02), .5, 8, 1.45, .26, [C1, C2, C1, C3], 0); gola((0, 3.06, .02), .52, 'b0'); lanterna((0, 4.05, .1), .74, 1.1, 'c')
elif F == 2:
    tora([(0, 3.3, 0, .45, .4), (0, 3.7, 0, .74, .62), (0, 4.9, .02, .8, .66), (0, 5.9, .04, .66, .56), (0, 6.5, .1, .36, .36)], S, 'b1', lados=7, bev=.07, seed=2, tremor=.03, pinta=pano, eixo=(0, 1, 0), frente=(0, 0, 1))
    for i, s in enumerate((-1, 1)): perna(f'P{i}', (s * .44, 3.6, 0), (s * .56, 2.0, .12), (s * .62, 0, .04), .36, 20 + 5 * i)
    braco('B0', (-.7, 5.6, 0), (-1.6, 4.4, .05), (-1.82, 2.85, .16), (-1.88, 1.6, .24), .31, 40); haste('B1', (.85, 5.55, 0), (2.05, 5.05, .1), (2.45, 6.5, .22), .36)
    capa((0, 5.75, .03), .8, 10, 2.75, .24, [C1, C2, C1, C3], 0); capa((0, 6.0, .04), .78, 9, 1.35, .4, [C2, D, C1], 10, 2); gola((0, 6.02, .04), .78, 'b1'); lanterna((0, 7.4, .16), 1.08, 1.6, 'c'); lampada((3.15, 5.35, .3), .66, 'S0', [(2.4, 6.35, .2), (2.62, 7.0, .25), (3.0, 7.05, .3)], 'B1.1')
else:
    tora([(0, 5.3, 0, .8, .7), (0, 6.0, 0, 1.2, 1.0), (0, 8.0, .02, 1.4, 1.15), (0, 9.6, .08, 1.15, .95), (0, 10.4, .2, .6, .6)], S, 'b1', lados=8, bev=.1, seed=2, tremor=.03, pinta=pano, eixo=(0, 1, 0), frente=(0, 0, 1))
    for i, s in enumerate((-1, 1)):
        perna(f'P{i}', (s * .75, 5.8, 0), (s * .98, 3.2, .2), (s * 1.08, 0, .06), .6, 20 + 5 * i); braco(f'B{i}', (s * 1.25, 9.2, 0), (s * 3.05, 7.6, .08), (s * 3.5, 5.0, .28), (s * 3.62, 2.9, .42), .52, 40 + 5 * i)
        haste(f'B{i + 2}', (s * 1.15, 10.0, -.6), (s * 3.0, 11.6, -.7), (s * 5.0, 12.5, -.3), .42); lampada((s * 5.75, 10.4, -.2), .98, f'S{i}', [(s * 4.85, 12.45, -.33), (s * 5.35, 13.0, -.25), (s * 5.75, 12.7, -.2)], f'B{i + 2}.1')
    capa((0, 9.25, .06), 1.5, 13, 4.9, .27, [C1, C2, C1, C3], 0); capa((0, 9.75, .08), 1.4, 11, 2.4, .4, [C2, D, C1], 13, 2); gola((0, 9.8, .08), 1.4, 'b1'); lanterna((0, 12.0, .3), 1.72, 2.5, 'c'); cil((0, 8.3, 1.2), (0, 8.3, 2.0), .55, ME, 'b1', lados=8, bev=.06); cil((0, 8.3, 1.9), (0, 8.3, 2.1), .38, FO, 'b1', lados=8, bev=0, tipo='luz')
salva(arq)
