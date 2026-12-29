"""Família Veneno 2: Pote, Transbordo, Enchente. python caldo.py <saida.json> <1|2|3>
O que liga as três: a gosma verde de muitos olhos de pálpebra pesada, saindo de uma panela laranja com hastes creme e pés de máquina. A gosma cresce, a panela vira só um cinto."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pecas import *
arq, F = sys.argv[1], int(sys.argv[2])
V, V2, VD, AM, OR, OR2, CR, BO, CI, BR, RO, PU = '#86cc36', '#a8e44a', '#569a2c', '#dcf080', '#dc6428', '#a84420', '#e8dcb8', '#26262e', '#a4a8b4', '#f6f0e2', '#d8489a', '#2a0f24'
def gosma(pts, osso, seed=1, lados=10, topo=V2): return tora(pts, V, osso, lados=lados, bev=.1 * max(p[3] for p in pts), seed=seed, tremor=.035, frente=(0, 0, 1), gira=math.pi / lados, topo=topo, pinta=lambda k, i: [V2, V, V, V, VD, VD, V, V, V, V2][i % 10])
def domo(x, y, z, r, h, osso, seed, dx=0, base=.86): s = [(x, y, z, r * base, r * base), (x + dx * .35, y + h * .35, z, r, r), (x + dx * .7, y + h * .68, z, r * .9, r * .9), (x + dx * .92, y + h * .9, z, r * .62, r * .62), (x + dx, y + h, z, r * .28, r * .28)]; gosma(s, osso, seed); return s
def olho(c, r, n, osso, cai=.0):
    """Bola inteira enterrada na gosma, com íris rosa e uma pálpebra da cor da pele que cobre a metade de cima"""
    c, n = Vector(c), Vector(n).normalized(); p = lambda k: tuple(c + n * r * k); pedra(tuple(c), r, BR, 'olho', (1, 1, 1), 3, bev=0, tremor=0, det=2); cil(p(.7), p(1.02), r * .56, RO, 'olho', lados=9, bev=.02 * r); cil(p(.3), p(1.09), r * .28, PU, 'olho', lados=7, bev=0)
    u = (Vector((0, 1, 0)) + n * cai).normalized(); q = 1.2; tora([(*(c + u * r * h), r * math.sqrt(q * q - h * h), r * math.sqrt(q * q - h * h)) for h in (.1, .35, .62, .88, 1.1)], VD, osso, lados=10, bev=.03 * r, tremor=.02, eixo=tuple(u), topo=V, pinta=lambda k, i: VD if k < 1 else V)
def olhos(secs, osso, l):
    for y, a, r in l: c, n = casca(secs, y, a); olho(c - n * r * .3, r, (n[0], n[1] * .4 - .08, n[2]), osso)
def pintas(secs, osso, l):
    for i, (y, a, r) in enumerate(l): c, n = casca(secs, y, a); mancha(c - n * r * .1, r, n, AM, V2, osso, i + 2)
def pingo(a, R, y, l, r, osso, seed=1):
    """Escorre por cima da borda: nasce dentro da gosma e termina em gota"""
    P = lambda k, y: (math.sin(a) * R * k, y, math.cos(a) * R * k); gosma([(*P(.72, y + r * .7), r * .9, r * .8), (*P(1.02, y + r * .45), r, r * .8), (*P(1.1, y - l * .3), r * .8, r * .7), (*P(1.1, y - l * .72), r * 1.0, r * .95), (*P(1.09, y - l * .92), r * .8, r * .78), (*P(1.09, y - l), r * .35, r * .35)], osso, seed, 8)
def disco(y0, y1, r, cor, osso, r2=None): cil((0, y0, 0), (0, y1, 0), r, cor, osso, lados=12, bev=.03 * r, r2=r2, topo=OR2 if cor == OR else cor)
def hastes(y0, y1, R, r, osso, l):
    for a in l: x, z = math.sin(a) * R, math.cos(a) * R; cil((x, y0, z), (x, y1, z), r, CR, osso, lados=6, bev=.15 * r)
def braco(b, pts, r, seed):
    """Gosma que escorre do corpo e termina numa ponta gorda: afina no cotovelo e engrossa no fim"""
    O, E, T = pts; gosma([(*O, r * 1.35, r * 1.25), (*lerp(O, E, .45), r * 1.12, r * 1.05), (*lerp(O, E, .85), r * .98, r * .95), (*lerp(O, E, 1.12), r * .7, r * .7)], b + '.0', seed); d = lambda t: lerp(E, T, t)
    s = [(*v(E, .25, [O[i] - E[i] for i in range(3)]), r * .72, r * .72), (*d(.02), r * .97, r * .95), (*d(.4), r * .96, r * .94), (*d(.75), r * 1.14, r * 1.1), (*d(1.0), r * .95, r * .92), (*d(1.12), r * .45, r * .45)]; gosma(s, b + '.1', seed + 1); return s
def perna(b, q, j, pe, r, seed):
    bloco(q, j, r * 1.9, r * 1.8, OR, b + '.0', bev=.16 * r, w2=r * 1.5, d2=r * 1.5); junta(j, r * .98, r * 2.3, b + '.1', BO, CI); bloco(lerp(j, pe, .08), lerp(j, pe, .8), r * 1.75, r * 1.7, CR, b + '.1', bev=.18 * r, w2=r * 1.25, d2=r * 1.25)
    bloco((pe[0], r * .95, pe[2]), (pe[0], 0, pe[2] + r * .3), r * 1.7, r * 1.7, OR, b + '.2', bev=.12 * r, w2=r * 2.3, d2=r * 2.7)
    for i in (-1, 0, 1): cil((pe[0] + i * r * .7, r * .3, pe[2] + r * 1.2), (pe[0] + i * r * .7, r * .28, pe[2] + r * 1.85), r * .27, CI, b + '.2', lados=7, bev=.05 * r)
if F == 1:
    disco(.72, 1.02, 1.0, OR, 'b0', 1.18); disco(2.18, 2.38, 1.2, OR, 'b0'); hastes(.95, 2.25, 1.08, .085, 'b0', [.55, -.75, 2.1, -2.3, 1.45]); t = [(0, .9, 0, .82, .82), (0, 1.3, 0, .98, .98), (0, 1.9, 0, 1.0, 1.0), (0, 2.5, 0, .82, .82)]; gosma(t, 'b0', 2); h = domo(.05, 2.2, .02, .9, 1.5, 'c', 4, .12)
    olhos(h, 'c', [(2.98, .15, .36)]); olhos(t, 'b0', [(1.6, -.32, .24)]); pintas(t, 'b0', [(1.7, .25, .2), (1.4, 2.4, .26), (1.75, 3.6, .2)]); pintas(h, 'c', [(3.1, 1.6, .16), (3.0, 3.2, .24)]); pingo(-1.25, 1.12, 2.34, .75, .17, 'b0', 3)
    for i, (sx, sz) in enumerate([(a, b) for a in (-1, 1) for b in (-1, 1)]): bloco((sx * .62, .9, sz * .55), (sx * 1.12, 0, sz * .95), .34, .34, BO, f'P{i}.0', bev=.04, w2=.3, d2=.3)
elif F == 2:
    disco(2.15, 3.05, 1.15, OR, 'b0', 1.8); disco(3.05, 3.35, 2.0, OR, 'b0'); caixa((0, 2.35, 0), (2.4, .7, 1.5), OR2, 'b0', bev=.1); hastes(3.2, 4.5, 1.78, .12, 'b0', [1.0, 2.3, -2.2]); cil((1.5, 4.4, .96), (1.5, 4.62, .96), .17, OR, 'b0', lados=6, bev=.02)
    t = [(0, 3.0, 0, 1.55, 1.5), (0, 3.7, 0, 1.75, 1.65), (0, 4.5, 0, 1.62, 1.5), (.05, 4.95, 0, 1.2, 1.05), (.05, 5.15, 0, .7, .6)]; gosma(t, 'b1', 2); h = domo(-.75, 4.4, .05, 1.15, 2.4, 'c', 4, -.2); l = domo(.95, 4.2, .02, .82, 1.85, 'S0', 6, .15)
    olhos(h, 'c', [(5.9, .0, .5)]); olhos(l, 'S0', [(5.45, .3, .34)]); olhos(t, 'b1', [(4.25, .22, .42), (3.75, -.55, .22)]); pintas(t, 'b1', [(3.8, .75, .3), (4.2, 2.5, .4), (3.8, 3.7, .32), (4.5, -.55, .26)]); pintas(h, 'c', [(5.6, 1.1, .24), (5.7, 3.3, .38)])
    b = braco('B0', [(-1.3, 4.25, .05), (-2.75, 3.95, .15), (-3.05, 2.35, .35)], .55, 8); mancha((-3.05, 2.9, .82), .22, (0, .1, 1), AM, V2, 'B0.1')
    for a, q, r in [(-.45, 1.15, .24), (.6, 1.35, .27), (2.7, 1.0, .24)]: pingo(a, 1.9, 3.35, q, r, 'b0', int(a * 9) + 20)
    tubo([(1.2, 4.9, -.4), (2.1, 5.3, -.65), (2.9, 4.8, -.75), (3.0, 3.8, -.75), (2.4, 2.95, -.6), (1.2, 2.6, -.4)], .17, BO, 'b1', 7)
    for i, s in enumerate((-1, 1)): perna(f'P{i}', (s * .95, 2.5, 0), (s * 1.75, 1.85, .05), (s * 1.8, 0, .05), .45, 20 + i)
else:
    disco(3.5, 4.6, 2.2, OR, 'b0', 3.0); disco(4.6, 5.05, 3.75, CR, 'b0'); caixa((0, 3.9, 0), (4.4, 1.2, 3.4), OR2, 'b0', bev=.15); hastes(4.9, 7.6, 3.45, .2, 'b0', [1.05, -1.15, 2.3, -2.3])
    for a in (1.05, -1.15): cil((math.sin(a) * 3.45, 7.4, math.cos(a) * 3.45), (math.sin(a) * 3.45, 7.8, math.cos(a) * 3.45), .3, OR, 'b0', lados=6, bev=.04)
    t = [(0, 4.6, 0, 3.0, 2.8), (0, 5.8, 0, 3.3, 3.05), (0, 7.3, 0, 3.2, 2.9), (0, 8.35, 0, 2.6, 2.2), (.1, 8.8, 0, 1.5, 1.2)]; gosma(t, 'b1', 2, 12); h = domo(-1.5, 7.9, .1, 2.05, 4.3, 'c', 4, -.35); l = domo(1.55, 8.0, .05, 1.65, 4.2, 'S0', 6, .2)
    olhos(h, 'c', [(10.6, .0, .92)]); olhos(l, 'S0', [(11.0, .25, .6)]); olhos(t, 'b1', [(7.4, -.05, .8), (6.3, -.55, .42), (7.9, .85, .5), (6.2, .5, .32)]); pintas(t, 'b1', [(6.9, .55, .5), (5.9, -.05, .42), (7.2, -.7, .4), (7.4, 2.6, .8), (6.2, 3.6, .7), (5.8, 1.6, .5)]); pintas(h, 'c', [(10.0, 1.0, .45), (10.4, 3.3, .7)]); pintas(l, 'S0', [(10.6, 2.9, .6)])
    c, n = casca(l, 9.75, .05); mancha(c + n * .02, .5, n, PU, VD, 'S0', 3)
    b = braco('B0', [(-2.7, 7.4, .1), (-5.3, 7.3, .25), (-5.95, 4.3, .55)], 1.05, 8); olho((-6.0, 4.55, 1.35), .48, (-.05, -.05, 1), 'B0.1'); mancha((-5.55, 6.5, 1.32), .4, (0, .1, 1), AM, V2, 'B0.1')
    b = braco('B1', [(2.7, 6.9, .1), (5.2, 6.3, .25), (6.0, 9.3, .4)], .92, 12); olho((6.0, 9.35, 1.1), .46, (.05, -.05, 1), 'B1.1'); mancha((5.5, 7.6, 1.15), .34, (0, .1, 1), AM, V2, 'B1.1')
    for a, q, r in [(-.62, 2.5, .48), (-.1, 1.7, .4), (.42, 2.3, .46), (2.7, 1.9, .45), (-2.6, 1.6, .4)]: pingo(a, 3.55, 5.05, q, r, 'b0', int(a * 9) + 30)
    tubo([(2.2, 10.4, -.8), (3.6, 11.0, -1.3), (4.9, 9.8, -1.5), (5.1, 7.4, -1.5), (4.3, 5.4, -1.4), (2.4, 4.3, -1.0)], .32, BO, 'b1', 7)
    for i, (s, z) in enumerate([(a, b) for a in (-1, 1) for b in (1, -1)]): perna(f'P{i}', (s * 2.0, 4.0, z * 1.1), (s * 3.75, 3.35, z * 1.75), (s * 3.85, 0, z * 1.85), .78, 20 + i)
salva(arq)
