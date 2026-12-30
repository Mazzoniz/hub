"""Família Cristal 2: Oco, Brecha, Goela. python goela.py <saida.json> <1|2|3>
O que liga as três: a boca redonda com aro de metal, dentes em roda e a brasa no fundo, a broca listrada, a pedra cinza com cristais laranja. O bicho rosa vai saindo de dentro da pedra."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pecas import *
arq, F = sys.argv[1], int(sys.argv[2])
S, S2, D, ME, ME2, BO, DT, FO, P1, P2, P3, AM, CZ, BR, LA, LA2, NE = '#dc5a78', '#f28aa0', '#a03454', '#466a94', '#2e4668', '#4c1220', '#fff0cc', '#ffb030', '#8d88a0', '#6a6582', '#aca6be', '#f4b82c', '#a9acbc', '#e0dfe8', '#f49a2c', '#ffd27a', '#22202c'
def carne(pts, osso, seed=1, f=(0, 0, 1)): return tora(pts, S, osso, lados=11, bev=.05 * max(p[3] for p in pts), seed=seed, tremor=.03, frente=f, gira=math.pi / 11, pinta=lambda k, i: [S2, S, S, D, D, D, D, S, S, S2, S2][i])
def anel(c, d, r, osso, cor=ME, h=.14, pinos=0):
    e = Vector(d).normalized(); c = Vector(c); cil(tuple(c - e * h * r), tuple(c + e * h * r), r, cor, osso, lados=11, bev=.05 * r); X, Z, _ = kit._base(e)
    for i in range(pinos): a = i * math.tau / pinos + .3; u = X * math.sin(a) + Z * math.cos(a); cil(tuple(c + u * r * .85), tuple(c + u * r * 1.08), r * .1, CZ, osso, lados=6, bev=0)
def boca(c, d, r, osso):
    c, e = Vector(c), Vector(d).normalized(); p = lambda k: tuple(c + e * r * k); X, Z, _ = kit._base(e, (0, 1, 0)); cil(p(-.45), p(.3), r, ME, osso, lados=12, bev=.07 * r); cil(p(0), p(.34), r * .8, BO, osso, lados=12, bev=0); cil(p(.1), p(.42), r * .36, FO, osso, lados=10, bev=0, tipo='luz')
    for i in range(10): a = i * math.tau / 10; u = X * math.sin(a) + Z * math.cos(a); dente(tuple(c + e * r * .32 + u * r * .84), tuple(c + e * r * .42 + u * r * .42), r * .115, DT, osso)
def broca(a, b, r, nm, luva=None, voltas=6):
    """Broca listrada que gira; a luva escura fica parada no osso do braço ou da cabeça"""
    d = Vector(b) - Vector(a); PIVO[nm] = [tuple(a), tuple(d.normalized())]; s = []
    if luva: cil(v(a, -.12, d), v(a, .1, d), r * 1.22, NE, luva, lados=10, bev=.08 * r)
    for i in range(voltas): t, u = i / voltas, (i + .92) / voltas; s += [(*v(a, t, d), r * (1.05 - t) + .02 * r, r * (1.05 - t) + .02 * r), (*v(a, u, d), r * (1.0 - u) + .04 * r, r * (1.0 - u) + .04 * r)]
    tora(s, AM, nm, lados=8, bev=0, tremor=0, frente=(0, 0, 1) if abs(d.normalized().z) < .8 else (0, 1, 0), pinta=lambda k, i: [AM, CZ][(k // 2) % 2])
def espeto(p, d, L, r, osso, seed=1): d = Vector(d).normalized(); cristal(tuple(Vector(p) - d * L * .3), tuple(Vector(p) + d * L), r, [LA, LA2, '#c86c18'], osso, seed, 5)
def pedras(l, osso):
    for i, (x, y, z, r) in enumerate(l): pedra((x, y, z), r, [P1, P2, P1][i % 3], osso, (1.1, .9, 1.05), 5 + i, bev=.04 * r, tremor=.08, cor2=P3)
def braco(b, O, E, W, T, r, n): pedra(O, r * 1.3, ME2, b + '.0', seed=3, bev=.05 * r, tremor=.03); gomo(O, E, r * 1.08, ME, b + '.0', ME2); junta(E, r * 1.12, r * 2.5, b + '.1', NE, CZ); gomo(E, W, r, BR, b + '.1', '#b0aec0', r * .92); broca(lerp(W, T, .0), T, r * 1.25, f'gira:{n}', b + '.2')
if F == 1:
    pedra((0, 1.8, -.1), 1.75, P1, 'b0', (1.02, .98, 1.12), 4, bev=.05, tremor=.05, det=2, cor2=P3); boca((0, 1.75, 1.72), (0, 0, 1), .92, 'b0'); broca((.1, 3.3, -.1), (.1, 4.75, -.1), .36, 'gira:0', 'b0')
    for i, (p, d, L) in enumerate([((1.0, 3.0, -.5), (.8, 1, -.3), .8), ((-1.0, 3.0, -.4), (-.8, 1, -.2), .7), ((.3, 2.9, -1.3), (.2, 1, -1), .85), ((-1.5, 2.2, -.9), (-1, .5, -.6), .6)]): espeto(p, d, L, .19, 'b0', i)
    pedras([(1.35, 2.5, .55, .42), (-1.4, 1.1, .5, .45), (1.2, .75, -.7, .5), (-.8, 2.9, -.9, .38), (-1.2, 2.5, .4, .3)], 'b0')
elif F == 2:
    pedra((1.7, 1.55, -3.2), 2.0, P1, 'b0', (1.1, .92, 1.05), 4, bev=.06, tremor=.05, det=2, cor2=P3); pedras([(.2, .5, -2.4, .6), (3.4, .6, -2.4, .7), (1.2, .45, -1.4, .5), (3.0, 2.6, -2.5, .5), (.4, 2.4, -3.6, .55), (-.5, .35, -1.6, .42)], 'b0'); [espeto(p, d, 1.2, .26, 'b0', i) for i, (p, d) in enumerate([((1.4, 3.2, -3.1), (-.2, 1, 0)), ((2.4, 3.1, -3.3), (.4, 1, -.1)), ((3.2, 2.5, -3.6), (1, .9, -.2)), ((1.8, 3.0, -4.2), (.1, 1, -.7))])]
    T = [(1.4, 1.1, -2.6), (.5, 1.2, -1.5), (0, 2.3, -.5), (0, 4.1, -.2), (0, 5.7, .5)]; R = [1.0, 1.02, 1.05, 1.08, 1.1]
    for i in range(4):
        d = Vector(T[i + 1]) - Vector(T[i]); carne([(*lerp(T[i], T[i + 1], -.2), R[i] * .95, R[i] * .95), (*lerp(T[i], T[i + 1], .5), R[i] * 1.05, R[i] * 1.05), (*T[i + 1], R[i + 1] * .97, R[i + 1] * .97)], f'b{i}', 3 + i, (0, -d.z, d.y) if i > 1 else (0, 1, 0))
        if i: anel(T[i], tuple(Vector(T[i + 1]) - Vector(T[i - 1])), R[i] * 1.13, f'b{i}', BR if i == 2 else ME, .13, 6)
    carne([(0, 5.35, .1, 1.05, 1.05), (0, 6.05, .75, 1.1, 1.1), (0, 6.25, 1.7, 1.08, 1.08)], 'c', 9, (0, -1, .5)); anel((0, 6.1, 1.0), (0, .35, 1), 1.24, 'c', ME, .11, 6); boca((0, 6.25, 2.0), (0, 0, 1), 1.28, 'c')
    for i, a in enumerate((0, 2.1, -2.1)): u = Vector((math.sin(a), math.cos(a), 0)); p = Vector((0, 6.25, 1.9)) + u * 1.32; bloco(tuple(p - u * .5), tuple(p + u * .1), .5, .6, NE, 'c', bev=.05); broca(tuple(p + Vector((0, 0, .1))), tuple(p + u * .35 + Vector((0, 0, 1.5))), .36, f'gira:{i}', 'c')
    for i, (y, z) in enumerate([(4.2, -1.2), (5.5, -.9), (6.7, -.1)]): espeto((0, y, z), (0, .5 + .25 * i, -1 + .3 * i), .95, .2, ['b2', 'b3', 'c'][i], i)
    for i, s in enumerate((-1, 1)): braco(f'B{i}', (s * .95, 3.9, -.1), (s * 2.3, 3.75, .1), (s * 2.6, 2.35, .3), (s * 2.75, .45, .5), .37, 3 + i)
else:
    T = [(0, .2, -.6), (0, 3.4, -1.0), (0, 7, -1.1), (0, 10.0, .1), (0, 11.0, 2.4)]; R = [2.5, 2.45, 2.4, 2.35, 2.3]; pedras([(math.sin(a) * 3.0, .85 + .25 * (i % 2), -.6 + math.cos(a) * 2.9, 1.35 + .2 * (i % 3)) for i, a in enumerate([i * math.tau / 9 for i in range(9)])] + [(math.sin(a) * 4.2, .45, -.6 + math.cos(a) * 3.9, .75) for a in (.4, 1.5, 2.6, 3.9, 5.2)], 'b0')
    for i in range(4):
        d = Vector(T[i + 1]) - Vector(T[i]); carne([(*lerp(T[i], T[i + 1], -.14), R[i] * .95, R[i] * .95), (*lerp(T[i], T[i + 1], .5), R[i] * 1.03, R[i] * 1.03), (*T[i + 1], R[i + 1] * .97, R[i + 1] * .97)], f'b{i}', 3 + i, (0, -d.z, d.y))
        if i: anel(T[i], tuple(Vector(T[i + 1]) - Vector(T[i - 1])), R[i] * 1.12, f'b{i}', BR if i == 1 else ME, .12, 8)
    anel((0, 5.2, -1.05), (0, 1, 0), 2.72, 'b1', BR, .1, 8); carne([(0, 10.7, 1.6, 2.2, 2.2), (0, 11.0, 3.0, 2.3, 2.3), (0, 10.8, 4.2, 2.25, 2.25)], 'c', 9, (0, -1, 0)); anel((0, 11.0, 2.9), (0, 0, 1), 2.58, 'c', ME, .1, 8); boca((0, 10.75, 4.7), (0, -.08, 1), 2.65, 'c')
    for i in range(5): a = i * math.tau / 5; u = Vector((math.sin(a), math.cos(a), 0)); p = Vector((0, 10.75, 4.4)) + u * 2.75; bloco(tuple(p - u * 1.0), tuple(p + u * .2), 1.0, 1.2, NE, 'c', bev=.1); broca(tuple(p + Vector((0, 0, .2))), tuple(p + u * .7 + Vector((0, 0, 3.0))), .72, f'gira:{i}', 'c')
    for i, (y, z, o) in enumerate([(4.4, -3.3, 'b1'), (6.4, -3.4, 'b1'), (8.6, -2.8, 'b2'), (10.4, -1.9, 'b2'), (12.1, -.6, 'b3'), (13.1, .9, 'b3'), (13.3, 2.4, 'c')]): espeto((0, y, z), (0, max(.3, y - 7.5), z - .8), 1.9, .42, o, i)
    for i, (s, y, z, x) in enumerate([(-1, 7.3, -1.4, 5.6), (1, 7.3, -1.4, 5.6), (-1, 4.7, .2, 4.7), (1, 4.7, .2, 4.7)]): braco(f'B{i}', (s * 2.1, y, z), (s * (x - .6), y - .1, z + .2), (s * x, y - 2.0, z + .5), (s * (x + .25), y - 4.45 - (.2 if y > 5 else 0), z + .8), .72, 5 + i)
salva(arq)
