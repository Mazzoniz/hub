"""Família Mata 2: Espia, Vigia, Atalaia. python vigia.py <saida.json> <1|2|3>
O que liga as três: a bola laranja com um olho amarelo enorme entre duas pálpebras creme, as pernas de máquina dobradas para cima e o mato que cresce nas costas: capim, depois arbusto, depois árvores."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pecas import *
arq, F = sys.argv[1], int(sys.argv[2])
OR, OR2, CR, CR2, NE, CI, AM, V1, V2, V3, MR, LI = '#dc6a2c', '#ac4c1e', '#eadba6', '#c4ae74', '#2a2c36', '#a8adbe', '#ffc82e', '#b4e444', '#66b03c', '#2f6a34', '#7a4a34', '#cfcadc'
def olhao(c, R, osso):
    P = lambda z: (c[0], c[1], c[2] + z * R); pedra(c, R, OR, osso, (1, 1, 1), 2, bev=0, tremor=0, det=2); cil(P(.3), P(.6), .85 * R, NE, osso, lados=12, bev=.05 * R); cil(P(.5), P(.72), .77 * R, LI, osso, lados=12, bev=.05 * R)
    for a, b, r, cor, t in [(.6, .81, .66, NE, 'pele'), (.6, .89, .52, AM, 'pele'), (.6, .95, .36, NE, 'pele'), (.6, 1.0, .22, AM, 'luz')]: cil(P(a), P(b), r * R, cor, 'olho', lados=12, bev=0, tipo=t)
    q = 1.13; F1 = lambda k, i: CR if i in (0, 1, 2, 9, 10, 11) else OR; F2 = lambda k, i: CR2 if i in (0, 1, 2, 9, 10, 11) else OR2; f = lambda l, s: [(c[0], c[1] + s * h * R, c[2] + (.06 * R), R * math.sqrt(q * q - h * h), R * math.sqrt(q * q - h * h)) for h in l]
    tora(f((.34, .6, .85, 1.06), 1), CR, osso, lados=12, bev=.02 * R, tremor=0, gira=math.pi / 12, eixo=(0, 1, 0), frente=(0, 0, 1), pinta=F1, topo=OR, base=CR2); tora(f((.62, .85, 1.06), -1)[::-1], CR, osso, lados=12, bev=.02 * R, tremor=0, gira=math.pi / 12, eixo=(0, 1, 0), frente=(0, 0, 1), pinta=F2, topo=CR2, base=OR2)
def perna(b, q, j, pe, r, lam):
    q, j, pe = map(Vector, (q, j, pe)); f = tuple((pe - j).cross(Vector((0, 1, 0)))) if abs((pe - j).normalized().y) < .99 else (0, 0, 1); e = tuple((j - q).cross(pe - j).normalized()); pedra(tuple(q), r * 1.35, NE, b + '.0', seed=3, bev=.05 * r, tremor=.03); gomo(tuple(q), tuple(j), r * 1.05, OR, b + '.0', OR2, frente=e); junta(tuple(j), r * 1.18, r * 2.5, b + '.1', NE, CI, e); [cil(tuple(j + Vector(e) * s * r * 1.2), tuple(j + Vector(e) * s * r * 1.42), r * .42, NE, b + '.1', lados=6, bev=0) for s in (-1, 1)]
    if lam: k = lerp(tuple(j), tuple(pe), .5); gomo(tuple(j), k, r, OR, b + '.1', OR2, r * .95, frente=e); cil(lerp(tuple(j), tuple(pe), .47), lerp(tuple(j), tuple(pe), .56), r * .72, CI, b + '.1', lados=8, bev=.08 * r); tora([(*lerp(tuple(j), tuple(pe), .54), r * .6, r * .6), (*lerp(tuple(j), tuple(pe), .66), r * .92, r * .82), (*pe, r * .16, r * .16)], NE, b + '.1', lados=6, bev=.06 * r, tremor=0, frente=e, pinta=lambda k, i: '#474b5a' if i in (0, 5) else NE)
    else: tora([(*lerp(tuple(j), tuple(pe), .02), r * .8, r * .8), (*lerp(tuple(j), tuple(pe), .3), r * 1.02, r * .98), (*lerp(tuple(j), tuple(pe), .72), r * .72, r * .7)], OR, b + '.1', lados=6, bev=.08 * r, tremor=0, frente=e, pinta=lambda k, i: OR2 if i in (2, 3) else OR); tora([(*lerp(tuple(j), tuple(pe), .68), r * .78, r * .76), (*pe, r * .26, r * .26)], NE, b + '.1', lados=6, bev=.05 * r, tremor=0, frente=e)
def garra(b, O, E, W, T, r):
    pedra(O, r * 1.3, NE, b + '.0', seed=3, bev=.05 * r, tremor=.03); gomo(O, E, r, OR, b + '.0', OR2); junta(E, r * 1.1, r * 2.3, b + '.1', NE, CI); gomo(E, W, r, OR, b + '.1', OR2, r * .9); cil(lerp(E, W, .9), lerp(W, T, .2), r * .8, NE, b + '.2', lados=8, bev=.08 * r); d = Vector(T) - Vector(W); L = d.length
    placa([(-.5 * r, 0), (.5 * r, 0), (1.15 * r, -.35 * L), (.95 * r, -.8 * L), (.2 * r, -1.06 * L), (.45 * r, -.6 * L), (0, -.36 * L), (-.45 * r, -.6 * L), (-.2 * r, -1.06 * L), (-.95 * r, -.8 * L), (-1.15 * r, -.35 * L)], r * .8, CI, b + '.2', W, vira(d), bev=.08 * r, cor_lado='#74798c', fino=.92)
def capim(c, R, osso, q, h, seed=1):
    """Folhas que nascem de dentro do casco, atrás das pálpebras"""
    G = random.Random(seed)
    for i in range(q): a = math.pi + (i / (q - 1) - .5) * 3.0; e = .95 + .35 * G.random(); n = Vector((math.sin(a) * math.cos(e), math.sin(e), math.cos(a) * math.cos(e))); p = Vector(c) + n * R * .85; u = (n + Vector((0, .6, 0))).normalized(); l = h * (.7 + .5 * G.random()); tora([(*p, h * .13, h * .05), (*(p + u * (l * .5 + R * .2)), h * .16, h * .05), (*(p + u * (l + R * .25) + n * h * .15), h * .02, h * .02)], [V2, V1, V3, V2][i % 4], osso, lados=4, bev=0, tremor=0, frente=(math.cos(a), 0, -math.sin(a)))
def arvore(p, h, r, osso, seed, cor=V2, cor2=V1): cil(p, (p[0], p[1] + h, p[2]), r * .22, MR, osso, lados=6, bev=.02 * r); pedra((p[0], p[1] + h + r * .55, p[2]), r, cor, osso, (1, .95, 1), seed, bev=.04 * r, tremor=.07, cor2=cor2); pedra((p[0] + r * .75, p[1] + h + r * .2, p[2] - r * .1), r * .55, V3 if cor == V2 else V2, osso, seed=seed + 1, bev=.03 * r, tremor=.07, cor2=cor)
def cipo(c, R, osso, l, r):
    for s, z, h in l: tubo([(c[0] + s * R * .55, c[1] + R * .85, c[2] + z * R), (c[0] + s * R * 1.0, c[1] + R * .78, c[2] + z * R), (c[0] + s * R * 1.24, c[1] + R * .2, c[2] + z * R), (c[0] + s * R * 1.22, c[1] - h * R, c[2] + z * R)], r, MR, osso, 6)
def raiz(c, R, osso, l, r):
    for x, z, h in l: y = math.sqrt(max(.05, 1 - x * x - z * z)) * R * .9; tubo([(c[0] + x * R, c[1] - y, c[2] + z * R), (c[0] + x * R * 1.05, c[1] - y - h * .5, c[2] + z * R * 1.05), (c[0] + x * R, c[1] - y - h, c[2] + z * R)], r, V2, osso, 5)
if F == 1:
    c, R = (0, 2.35, 0), 1.15; olhao(c, R, 'b0'); capim(c, R, 'b0', 9, .75); tubo([(.35, 3.2, -.4), (.4, 3.9, -.45), (.5, 4.45, -.45)], .055, NE, 'S0', 5); pedra((.5, 4.5, -.45), .14, AM, 'S0', seed=1, bev=0, tremor=0)
    for i, (s, z) in enumerate([(a, b) for a in (-1, 1) for b in (1, -1)]): perna(f'P{i}', (s * .85, 2.2, z * .55), (s * 1.95, 2.95, z * 1.1), (s * 2.5, 0, z * 1.6), .25, 0)
elif F == 2:
    c, R = (0, 4.6, 0), 1.75; olhao(c, R, 'b0'); capim(c, R, 'b0', 13, 1.5); arvore((.25, 6.0, -.7), .5, .62, 'b0', 3, V1, V1); pedra((-.65, 6.2, -.5), .55, V2, 'b0', seed=5, bev=.03, tremor=.08, cor2=V1); cipo(c, R, 'b0', [(-1, -.25, .3), (1, -.35, .5)], .11); raiz(c, R, 'b0', [(-.4, -.3, 1.1), (.15, -.45, 1.4), (.5, -.2, .9)], .07)
    for i, (s, z, k) in enumerate([(1, 1, .95), (-1, 1, 1.05), (1, -1, 1), (-1, -1, 1)]): perna(f'P{i}', (s * 1.4, 4.3, z * .8), (s * 3.5 * k, 6.1 + (i % 2) * .3, z * 1.75), (s * 4.5 * k, 0, z * 2.7), .4, 1)
    for i, s in enumerate((-1, 1)): garra(f'B{i}', (s * .95, 3.25, .55), (s * 1.75, 2.35, .7), (s * 1.35, 1.35, .85), (s * 1.15, .55, .95), .23)
else:
    c, R = (0, 7.0, 0), 2.6; olhao(c, R, 'b0'); capim(c, R, 'b0', 13, 1.2); arvore((-.2, 9.2, -.7), 2.3, 1.45, 'b0', 3); arvore((1.45, 8.9, -.8), 1.3, .95, 'b0', 6, V2, V1); arvore((-1.65, 8.7, -.8), .75, 1.0, 'b0', 9, V1, V1); cipo(c, R, 'b0', [(-1, -.2, .25), (1, -.3, .4), (-1, -.6, .1)], .18); raiz(c, R, 'b0', [(-.5, -.2, 1.6), (-.15, -.5, 2.3), (.25, -.4, 2.0), (.55, -.1, 1.4)], .1)
    for i, x in enumerate((-1.2, -.5, .3, 1.0)): pedra((x, 9.35 - .12 * abs(x), .55 - .2 * abs(x)), .55, CR, 'b0', seed=i, bev=.03, tremor=.12, cor2=CR)
    for i, (s, z, x, h) in enumerate([(s, *l) for s in (-1, 1) for l in ((1, 1.0, 9.6), (0, 1.14, 10.3), (-1, 1.04, 9.7))]): perna(f'P{i}', (s * 2.0, 6.7, z * 1.35), (s * 4.7 * x, h, z * 2.4), (s * 6.1 * x, 0, z * 3.7), .64, 1)
    for i, s in enumerate((-1, 1)): garra(f'B{i}', (s * 1.4, 5.0, .9), (s * 2.75, 3.75, 1.1), (s * 2.25, 2.2, 1.3), (s * 1.95, .95, 1.45), .4)
salva(arq)
