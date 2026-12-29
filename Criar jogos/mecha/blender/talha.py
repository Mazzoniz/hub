"""Família Terra: Lasca, Talhado, Chapada. python talha.py <saida.json> <1|2|3>
O que liga as três: camadas de pedra, chapéu de mesa em degraus, três olhos na fresta, dentes quadrados com um faltando, nós de pedra na mão e o braço de máquina."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pecas import *
arq, F = sys.argv[1], int(sys.argv[2])
A, B, D, A2, LZ, DT, AZ, CR, OS = '#c4603c', '#eab068', '#7e3a38', '#a84c34', '#ffd23e', '#f4dcb0', '#3f7f86', '#e8dcc8', '#2f3238'
EST = [A, B, A, D, A2, A, B, D]; f = [.42, .5, .95][F - 1]
R = lambda pts, osso, seed, h=1, **k: rocha(pts, osso, EST, f, h=f * h, seed=seed, sombra=D, bev=.03 + .02 * F, **k)
def mesa(p, r, q, osso, seed, e=1, h=.36):
    y = p[1] - .3 * r; s = []
    for i in range(q): s += [(p[0], y, p[2], r, r * e), (p[0], y + r * h * (1.25 if i % 2 else .95), p[2], r * .94, r * .94 * e)]; y += r * h * (1.25 if i % 2 else .95); r *= .84
    tora(s, A, osso, lados=8, bev=.025 + .02 * F, seed=seed, tremor=.05, eixo=(0, 1, 0), frente=(0, 0, 1), gira=.39, pinta=lambda k, i: [B, A, D, A][k // 2 % 4] if k % 2 == 0 else A2, topo=B)
def cara(o, k, osso, luz=False, inc=0):
    P = lambda x, y, z: v(o, k, (x, y, z)); C = lambda c, d, cor, **q: caixa(P(*c), [a * k for a in d], cor, osso, bev=q.pop('bev', .05) * k, **q)
    C((0, 1.22, -.35), (1.75, .52, 1.0), PR, bev=.02); C((0, 1.55, -.05), (2.1, .34, 1.1), D, rot=(.1, 0, 0), bev=.08); C((.08, .93, -.12), (1.7, .2, .9), A2, bev=.06)
    for x, w in [(-.52, .36), (.02, .3), (.5, .38)]: caixa(P(x, 1.23, .14), (w * k, .24 * k, .12 * k), LZ, 'olho', bev=0, tipo='luz')
    C((0, 0, -.35), (1.9, 1.12, 1.0), PR, bev=.06)
    for i in range(5):
        x = (i - 2) * .35; C((x, .27, .12), (.32, .42, .3), DT, bev=.04)
        if i != 3: C((x, -.24, .1), (.32, .42 if i % 2 else .36, .3), DT, bev=.04)
    if luz: caixa(P(0, .02, .16), (1.7 * k, .09 * k, .1 * k), '#ff8a3a', osso, bev=0, tipo='luz')
def punho_pedra(w, t, r, q, osso, seed):
    d = [t[i] - w[i] for i in range(3)]; R([(*lerp(w, t, -.15), r * .85, r * .8), (*lerp(w, t, .45), r * 1.12, r * 1.0), (*lerp(w, t, .85), r * .95, r * .85)], osso, seed, .8)
    for i in range(q): x = (i - (q - 1) / 2) / (q / 2); c = lerp(w, t, .8 - .12 * abs(x)); pedra((c[0] + x * r * .92, c[1], c[2] + r * (.62 - .3 * abs(x))), r * .5, [D, B, A][i % 3], osso, (1, 1, 1), seed + i, bev=.03 * F, tremor=.08)
def maquina(o, k, m, dedos, anel=False, luz=False):
    """Braço de máquina: ombro, haste, cotovelo, antebraço e o punho-caixa. Devolve cotovelo, pulso e ponta"""
    S = o; E = v(o, k, (1.45, -.25, .05)); W = v(o, k, (1.6, -2.05, .12)); H = (W[0], W[1] - .78 * m, W[2] + .08 * m); T = (W[0], W[1] - 1.75 * m, W[2] + .1 * m)
    pedra(S, .85 * k, AZ, 'B1.0', (1, 1, 1), 5, bev=.05 * k, tremor=.02); tora([(*S, .62 * k, .66 * k), (*lerp(S, E, .6), .6 * k, .62 * k), (*E, .42 * k, .46 * k)], AZ, 'B1.0', lados=6, bev=.08 * k, tremor=0, frente=(0, 0, 1))
    if anel: c = lerp(S, E, .22); cil(lerp(S, E, .1), lerp(S, E, .3), .92 * k, CR, 'B1.0', lados=10, bev=.08 * k)
    junta(E, .52 * k, 1.35 * k, 'B1.1', OS, AC); tora([(*lerp(E, W, .02), .44 * k, .42 * k), (*lerp(E, W, .4), .66 * k, .6 * k), (*lerp(E, W, 1.08), .5 * k, .48 * k)], CR, 'B1.1', lados=6, bev=.09 * k, tremor=0, frente=(0, 0, 1))
    caixa(H, (2.05 * m, 1.5 * m, 1.9 * m), AZ, 'B1.2', bev=.16 * m); caixa((H[0], H[1] + .56 * m, H[2]), (2.2 * m, .34 * m, 2.05 * m), CR, 'B1.2', bev=.08 * m)
    for i in range(dedos): w = 1.95 / dedos; x = (i - (dedos - 1) / 2) * w; caixa((H[0] + x * m, H[1] - .55 * m, H[2] + .78 * m), (w * .82 * m, 1.05 * m, .75 * m), '#8d92a6', 'B1.2', (-.1, 0, 0), bev=.1 * m, fino=.88)
    if luz: cil((H[0], H[1] + .1 * m, H[2] + .8 * m), (H[0], H[1] + .1 * m, H[2] + 1.08 * m), .3 * m, LZ, 'B1.2', lados=10, bev=0, tipo='luz')
    return S, E, W, T
def perna(b, q, j, pe, r, seed):
    """O pé alarga saindo da canela, com a ponta para a frente"""
    R([(*q, r * 1.05, r * 1.0), (*lerp(q, j, .6), r * 1.05, r * 1.0), (*j, r * .84, r * .84)], b + '.0', seed); t = lerp(j, pe, .55)
    R([(*lerp(q, j, .86), r * .72, r * .74), (*lerp(j, pe, .3), r * .8, r * .8), (*lerp(j, pe, .7), r * .74, r * .74)], b + '.1', seed + 1)
    R([(*t, r * .86, r * .84), (*lerp(j, pe, .8), r * .98, r * 1.02), (pe[0], pe[1], pe[2] + r * .12, r * 1.08, r * 1.2)], b + '.2', seed + 2, .7, eixo=(0, -1, 0))
if F == 1:
    R([(-.25, 1.75, 0, .7, .62), (-.35, 2.3, 0, .95, .8), (-.25, 3.0, 0, 1.12, .95), (0, 3.75, -.05, 1.05, .88), (.15, 4.3, -.08, .85, .75)], 'b1', 3, eixo=(.12, 1, 0))
    mesa((.2, 4.35, -.08), .85, 3, 'c', 7); cara((-.2, 2.72, .85), .56, 'b1')
    perna('P0', (-.62, 2.05, .05), (-.85, 1.1, .12), (-.9, 0, .1), .44, 20); perna('P1', (.3, 2.05, -.1), (.5, 1.1, -.12), (.6, 0, -.15), .44, 30)
    R([(-.8, 3.35, 0, .55, .52), (-1.6, 3.4, .02, .5, .48), (-2.15, 3.65, .05, .42, .4)], 'B0.0', 40); R([(-2.0, 3.5, .04, .4, .4), (-2.25, 4.1, .08, .46, .44), (-2.3, 4.7, .1, .38, .36)], 'B0.1', 43); punho_pedra((-2.3, 4.65, .1), (-2.32, 5.55, .12), .44, 3, 'B0.2', 46)
    maquina((.95, 3.6, -.02), .85, .92, 3)
elif F == 2:
    R([(0, 2.35, 0, 1.1, .95), (0, 3.0, 0, 1.45, 1.2), (0, 4.0, 0, 1.75, 1.4), (0, 5.2, 0, 2.05, 1.6), (0, 6.1, -.1, 1.6, 1.3)], 'b1', 3, lados=11)
    mesa((0, 6.2, -.2), 1.5, 5, 'c', 7); cara((0, 4.05, 1.38), .88, 'b1')
    for s in (-1, 1): pedra((s * 1.65, 5.85, -.35), .85, D if s < 0 else A2, 'b1', (1, .9, 1), 11 + s, bev=.06)
    caixa((0, 2.95, 1.0), (.95, .72, .7), CR, 'b0', bev=.08); cil((0, 2.75, 0), (0, 3.12, 0), 1.52, AZ, 'b0', lados=11, bev=.06, gira=.285)
    for i, (x, z) in enumerate([(-.95, .3), (.95, .3), (0, -.95)]): perna(f'P{i}', (x * .85, 2.85, z * .8), (x * 1.25, 1.55, z * 1.2), (x * 1.4, 0, z * 1.35), .72, 20 + 10 * i)
    R([(-1.35, 5.3, 0, .92, .85), (-2.1, 5.05, .02, .88, .82), (-2.8, 4.1, .05, .66, .64)], 'B0.0', 50); R([(-2.68, 4.35, .05, .62, .6), (-2.9, 3.6, .1, .8, .76), (-3.0, 2.7, .18, .66, .62)], 'B0.1', 53); punho_pedra((-3.0, 2.8, .18), (-3.05, 1.55, .25), .78, 3, 'B0.2', 56)
    maquina((1.75, 5.3, 0), 1.12, 1.15, 3)
else:
    R([(0, 4.5, 0, 2.7, 2.2), (0, 5.4, 0, 3.5, 2.8), (0, 6.8, 0, 4.3, 3.2), (-.1, 8.2, -.1, 4.7, 3.3), (-.2, 9.5, -.3, 3.7, 2.8)], 'b1', 3, lados=13)
    mesa((-.1, 9.7, -.5), 3.1, 7, 'c', 7, .85, .3); mesa((-3.5, 9.1, -.3), 1.75, 4, 'b1', 9, .9); mesa((-1.9, 9.6, 1.3), .95, 3, 'b1', 12, .9)
    cara((-.1, 6.35, 3.1), 1.75, 'b1', luz=True)
    for i, s in enumerate((-1, 1)): perna(f'P{i}', (s * 2.0, 5.1, .1), (s * 2.65, 2.8, .25), (s * 2.8, 0, .3), 1.55, 20 + 10 * i)
    R([(-3.2, 8.3, 0, 1.75, 1.6), (-4.6, 7.9, .05, 1.75, 1.6), (-6.0, 6.2, .1, 1.3, 1.25)], 'B0.0', 50); R([(-5.75, 6.6, .1, 1.2, 1.18), (-6.25, 5.1, .2, 1.6, 1.5), (-6.45, 3.5, .35, 1.3, 1.25)], 'B0.1', 53); punho_pedra((-6.45, 3.7, .33), (-6.55, 1.3, .5), 1.55, 4, 'B0.2', 56)
    maquina((4.0, 8.5, 0), 2.15, 2.2, 4, True, True)
salva(arq)
