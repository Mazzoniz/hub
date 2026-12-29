"""Família Sucata: Estufa, Sucateiro, Usina. python brasa.py <saida.json> <1|2|3>
O que liga as três: a grelha acesa com a viga amarela em cima, a tampa vermelha com chaminé, a cinta creme e as botas pretas; os braços vão de nenhum a dois e depois a quatro."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pecas import *
arq, F = sys.argv[1], int(sys.argv[2])
S, S2, D, G, OR, OR2, CR, YE, BO, CI, FO = '#2f4a8c', '#4468b4', '#1c2a58', '#58cdf0', '#d8502f', '#a83a28', '#e8dcb0', '#e8a830', '#2c2e36', '#9aa2b4', '#8af0ff'
def azul(seed): R = random.Random(seed); T = {}; return lambda k, i: T.setdefault((k, i), G if R.random() < .16 else [S2, S, S, D, D, S, S2, S2][i % 8])
def cano(pts, osso, seed, lados=8): return tora(pts, S, osso, lados=lados, bev=min(p[3] for p in pts) * .16, seed=seed, tremor=.03, frente=(0, 0, 1), gira=math.pi / lados, pinta=azul(seed))
def grelha(c, w, h, q, osso):
    x, y, z = c; e = h * .13; caixa((x, y, z - .3 * h), (w, h, h * .6), BO, osso, bev=.04 * h); caixa((x, y, z + .01 * h), (w - e * 1.6, h - e * 1.6, h * .06), '#38a8e0', osso, bev=0, tipo='luz'); caixa((x, y - h * .16, z + .03 * h), (w - e * 2.4, h * .32, h * .06), FO, osso, bev=0, tipo='luz')
    for s in (-1, 1): caixa((x, y + s * (h - e) / 2, z + .08 * h), (w, e, h * .22), BO, osso, bev=.02 * h); caixa((x + s * (w - e) / 2, y, z + .08 * h), (e, h, h * .22), BO, osso, bev=.02 * h)
    for i in range(q): caixa((x + (i - (q - 1) / 2) * (w - e) / q, y, z + .08 * h), (h * .08, h - e, h * .1), CI, osso, bev=0)
def viga(c, w, k, osso): caixa(c, (w, .3 * k, .55 * k), YE, osso, bev=.05 * k)
def tampa(c, d, osso): caixa(c, d, OR, osso, bev=.16 * d[1], cor_lado=OR); caixa((c[0], c[1] - d[1] * .36, c[2]), (d[0] * 1.02, d[1] * .16, d[2] * 1.03), OR2, osso, bev=.03 * d[1])
def chamine(p, h, r, osso): cil(p, (p[0], p[1] + h, p[2]), r, BO, osso, lados=9, bev=.05 * r, r2=r * .9); cil((p[0], p[1] + h * .1, p[2]), (p[0], p[1] + h * .22, p[2]), r * 1.12, '#454853', osso, lados=9, bev=.05 * r); cil((p[0], p[1] + h * .94, p[2]), (p[0], p[1] + h * 1.1, p[2]), r * 1.3, YE, osso, lados=9, bev=.08 * r, topo='#5a3a18')
def perna(b, q, j, pe, r, seed):
    cano([(*q, r * 1.15, r * 1.1), (*lerp(q, j, .5), r * 1.1, r * 1.05), (*lerp(q, j, 1.08), r * .92, r * .92)], b + '.0', seed); cano([(*lerp(q, j, .84), r * .84, r * .84), (*lerp(j, pe, .4), r * .98, r * .98), (*lerp(j, pe, .8), r * .9, r * .9)], b + '.1', seed + 1)
    bloco((pe[0], r * 1.35, pe[2] + r * .1), (pe[0], 0, pe[2] + r * .3), r * 2.05, r * 2.2, BO, b + '.2', bev=.18 * r, w2=r * 2.5, d2=r * 3.1); caixa((pe[0], r * .13, pe[2] + r * .3), (r * 2.62, r * .26, r * 3.2), '#17181d', b + '.2', bev=.05 * r)
def braco(b, O, E, W, r, seed): cano([(*O, r * 1.3, r * 1.25), (*lerp(O, E, .5), r * 1.15, r * 1.1), (*E, r * .95, r * .95)], b + '.0', seed); junta(E, r * 1.05, r * 2.3, b + '.1', BO, CI); cano([(*lerp(E, W, .02), r * .88, r * .88), (*lerp(E, W, .45), r * 1.12, r * 1.08), (*lerp(E, W, 1.08), r * .92, r * .92)], b + '.1', seed + 1)
def punho(W, T, w, osso, dedos=3):
    """Bloco vermelho com os dedos de ferro saindo de dentro dele"""
    d = (Vector(T) - Vector(W)); P = lambda t, x=0, z=0: (W[0] + d[0] * t + x, W[1] + d[1] * t, W[2] + d[2] * t + z); bloco(P(0), P(.72), w, w * .95, OR, osso, bev=.09 * w); bloco(P(-.06), P(.12), w * .8, w * .76, CR, osso, bev=.04 * w)
    for i in range(dedos): x = (i - (dedos - 1) / 2) * w * .9 / dedos; bloco(P(.5, x, w * .08), P(1.0, x, w * .1), w * .76 / dedos, w * .66, CI, osso, bev=.05 * w)
def garra(W, T, r, osso):
    """Chave de boca de uma peça só"""
    d = Vector(T) - Vector(W); L = d.length; a = math.atan2(d[0], -d[1]); q = [(-.5, 0), (.5, 0), (.72, -.3), (1.25, -.5), (1.35, -.8), (.72, -1.08), (.42, -.66), (0, -.52), (-.42, -.66), (-.72, -1.08), (-1.35, -.8), (-1.25, -.5), (-.72, -.3)]
    cil(tuple(Vector(W) - d * .1), tuple(Vector(W) + d * .16), r * 1.12, BO, osso, lados=9, bev=.08 * r); placa([(x * r * 1.05, y * L) for x, y in q], r * .8, CI, osso, W, (-math.asin(max(-1, min(1, d[2] / L))), 0, a), bev=.08 * r, cor_lado='#6d7488', fino=.94)
def volante(c, r, osso, eixo): aro(c, r, r * .17, OR, osso, eixo, 10); e = Vector(eixo); c = Vector(c); cil(tuple(c - e * r * .8), tuple(c + e * r * .12), r * .26, OR2, osso, lados=6, bev=0); X, Z, _ = kit._base(e); [cil(tuple(c - q * r), tuple(c + q * r), r * .1, OR2, osso, lados=4, bev=0) for q in (X, Z)]
if F == 1:
    caixa((0, 2.0, 0), (1.95, 1.8, 1.5), S, 'b0', bev=.12, cor_lado=S2); caixa((0, 1.42, 0), (2.35, .5, 1.9), CR, 'b0', bev=.1); grelha((-.12, 2.18, .84), 1.45, .92, 4, 'b0'); viga((-.12, 2.7, .86), 1.75, .8, 'b0'); tampa((0, 3.15, 0), (2.4, .95, 1.95), 'c')
    tubo([(.68, 3.4, -.35), (.68, 3.95, -.35), (.8, 4.18, -.35), (1.1, 4.3, -.35)], .2, BO, 'c', 8); cil((1.0, 4.27, -.35), (1.22, 4.34, -.35), .29, YE, 'c', lados=8, bev=.03, topo='#5a3a18'); volante((1.22, 2.15, .05), .42, 'b0', (1, 0, 0))
    for i, s in enumerate((-1, 1)): perna(f'P{i}', (s * .58, 1.4, 0), (s * .62, .85, 0), (s * .64, 0, 0), .31, 20 + 3 * i)
elif F == 2:
    cano([(0, 2.9, 0, .95, .8), (0, 3.5, 0, 1.35, 1.05), (0, 4.6, 0, 1.6, 1.15), (0, 6.2, 0, 1.95, 1.2), (0, 6.7, 0, 1.7, 1.1)], 'b0', 3); caixa((0, 3.45, 0), (2.9, .62, 2.3), CR, 'b0', bev=.12); grelha((0, 5.0, 1.22), 2.7, 1.7, 5, 'b0'); viga((0, 6.02, 1.25), 3.2, 1.35, 'b0')
    tampa((0, 6.95, 0), (4.3, 1.45, 2.8), 'c'); chamine((1.15, 7.4, -.3), 1.75, .42, 'c'); volante((-1.0, 7.0, 1.52), .42, 'c', (0, 0, 1))
    for i, s in enumerate((-1, 1)): perna(f'P{i}', (s * .85, 3.4, 0), (s * 1.08, 1.95, .02), (s * 1.12, 0, 0), .5, 20 + 3 * i)
    braco('B0', (-1.75, 5.7, 0), (-3.1, 4.75, .05), (-3.3, 2.75, .15), .46, 40); bloco((-1.75, 6.2, 0), (-2.95, 5.35, .02), 1.25, 1.5, CR, 'B0.0', bev=.12); punho((-3.32, 2.85, .15), (-3.38, .75, .25), 1.75, 'B0.2')
    braco('B1', (1.75, 5.7, 0), (3.0, 5.0, .05), (3.2, 3.0, .15), .42, 50); bloco((3.03, 4.55, .06), (3.18, 3.05, .14), 1.15, 1.15, CR, 'B1.1', bev=.12, w2=.95, d2=.95); garra((3.2, 3.0, .15), (3.28, .95, .25), .58, 'B1.2')
else:
    cano([(0, 4.4, 0, 1.6, 1.3), (0, 5.2, 0, 2.2, 1.6), (0, 7.0, 0, 2.5, 1.8), (0, 9.4, 0, 3.0, 1.9), (0, 10.2, 0, 2.6, 1.7)], 'b0', 3); caixa((0, 5.2, 0), (4.5, .95, 3.6), CR, 'b0', bev=.18); grelha((0, 7.5, 1.92), 4.2, 2.6, 6, 'b0'); viga((0, 9.05, 1.95), 5.0, 2.1, 'b0')
    tampa((0, 10.6, 0), (6.6, 2.1, 4.2), 'c'); caixa((0, 11.85, -.1), (4.4, .75, 2.9), CR, 'c', bev=.15); chamine((-2.35, 11.4, -.4), 2.1, .62, 'c'); chamine((2.35, 11.4, -.4), 2.9, .7, 'c'); volante((0, 10.75, 2.28), .62, 'c', (0, 0, 1))
    for i, s in enumerate((-1, 1)):
        perna(f'P{i}', (s * 1.4, 5.0, 0), (s * 1.85, 2.85, .05), (s * 1.92, 0, 0), .82, 20 + 3 * i); caixa((s * 1.86, 2.95, .35), (2.1, 1.25, 1.9), [OR, CR][i], f'P{i}.1', bev=.17)
        braco(f'B{i}', (s * 2.3, 7.4, .1), (s * 4.15, 6.0, .2), (s * 4.55, 3.7, .35), .62, 40 + 5 * i); braco(f'B{i + 2}', (s * 2.7, 9.5, -.1), (s * 5.1, 9.75, 0), (s * 5.75, 12.4, .15), .7, 60 + 5 * i); bloco((s * 2.9, 9.75, -.05), (s * 4.65, 9.95, 0), 1.9, 2.2, [CR, OR][i], f'B{i + 2}.0', bev=.18, frente=(0, 0, 1)); tubo([(s * 2.2, 9.0, -.9), (s * 3.4, 8.7, -.9), (s * 3.5, 7.4, -.8), (s * 2.3, 6.9, -.8)], .2, YE, 'b0')
    garra((-4.55, 3.75, .35), (-4.7, 1.2, .5), .82, 'B0.2'); punho((-5.72, 12.2, .14), (-5.95, 15.1, .3), 2.3, 'B2.2')
    cil((4.56, 3.9, .35), (4.62, 2.9, .4), .72, BO, 'B1.2', lados=9, bev=.08); cil((4.63, 2.35, -.75), (4.63, 2.35, 1.55), 1.25, YE, 'B1.2', lados=12, bev=.1, topo='#c98420', base='#c98420'); cil((4.63, 2.35, 1.4), (4.63, 2.35, 1.72), .6, BO, 'B1.2', lados=10, bev=.05)
    c = Vector((6.0, 14.0, .25)); cil((5.72, 12.2, .14), (5.9, 13.2, .2), .85, BO, 'B3.2', lados=9, bev=.08); pedra(tuple(c), 1.45, '#54487e', 'B3.2', seed=4, bev=.03, tremor=0, det=2); tora([(*(c + Vector((0, .1, 0))), 1.5, 1.5), (*(c + Vector((0, .75, 0))), 1.3, 1.3), (*(c + Vector((0, 1.25, 0))), .85, .85), (*(c + Vector((0, 1.5, 0))), .3, .3)], '#c8ccd6', 'B3.2', lados=12, bev=.03, tremor=0); cil(tuple(c + Vector((0, -.2, 0))), tuple(c + Vector((0, .2, 0))), 1.68, OR, 'B3.2', lados=12, bev=.05)
    for e, n, f in [(0, 6, .3), (.75, 4, 0), (-.7, 4, .6)]:
        for i in range(n): a = i * math.tau / n + f; u = Vector((math.sin(a) * math.cos(e), math.sin(e), math.cos(a) * math.cos(e))); tora([(*(c + u * 1.25), .3, .3), (*(c + u * 2.15), .03, .03)], YE, 'B3.2', lados=5, bev=0, tremor=0)
    tora([(*(c + Vector((0, 1.35, 0))), .3, .3), (*(c + Vector((0, 2.25, 0))), .03, .03)], YE, 'B3.2', lados=5, bev=0, tremor=0)
salva(arq)
