"""Família Veneno: Borra, Lodo, Atoleiro. python lodo.py <saida.json> <1|2|3>
O que liga as três: corpo de lama com manchas roxas, testa brava de lado, bocão, tubo de veneno nas costas, mangueira, braço grande à direita e pingos."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pecas import *
arq, F = sys.argv[1], int(sys.argv[2])
S, S2, B, D, R, LZ, DT, OR, CR, OS, BO, VD = '#6a8f3a', '#7da347', '#c9c25a', '#39552f', '#8a4a7a', '#d8ff5a', '#eee4b0', '#d8742e', '#e8c060', '#2c2a34', '#2a2430', '#8fc04a'
esc = [1, 1.9, 3.3][F - 1]
def lama(pts, osso, seed=1, lados=10, eixo=None, bev=.05, n=None, frente=(0, 0, 1), topo=None):
    """Bloco de lama: facetas largas, manchas roxas que seguem o corpo, barriga escura"""
    m = n or max(2, round(sum(math.dist(a[:3], b[:3]) for a, b in zip(pts, pts[1:])) / (.55 * esc))); Q = reamostra(pts, m)
    def cor(k, i):
        a, b = Q[k], Q[k + 1]; X, Z, d = kit._base(eixo or (Vector(b[:3]) - Vector(a[:3])), frente); t = (i + .5) / lados * math.tau + math.pi / lados; c = [(a[j] + b[j]) / 2 for j in range(5)]; N = X * math.sin(t) + Z * math.cos(t); p = Vector(c[:3]) + X * math.sin(t) * c[3] + Z * math.cos(t) * c[4]; q = [x / esc for x in p]
        return D if N.y < -.35 else S2 if (N.y > .3 or math.sin(q[0] * 2.1 + q[1] * 1.7 + seed) > .72) else S
    return tora(Q, S, osso, lados=lados, bev=bev * esc ** .5, seed=seed, tremor=.045, eixo=eixo, gira=math.pi / lados, frente=frente, pinta=cor, topo=topo or S2, base=D)
def manchas(l, osso):
    """Manchas roxas: rodelas talhadas, quase planas, meio enterradas na lama. (centro, raio, direção para fora)"""
    for i, (c, r, n) in enumerate(l):
        n = Vector(n).normalized(); c = Vector(c); g = random.Random(i + 3); h = r * .16; e = [(.8 + .4 * g.random()) for _ in range(8)]
        tora([(*(c - n * r * .5), r, r), (*(c + n * h * .4), r, r), (*(c + n * h), r * .8, r * .8)], R, osso, lados=8, bev=.02 * r, seed=i, tremor=.14, eixo=tuple(n), pinta=lambda k, j: '#6e3a62' if k == 0 else R, topo=R)
def olhar(o, k, osso):
    for s in (-1, 1):
        P = lambda x, y, z: v(o, k, (s * x, y, z)); placa([(s * a * k, b * k) for a, b in [(-.52, -.22), (.5, .2), (.46, -.2), (.05, -.34)]][::s], .5 * k, LZ, 'olho', P(.62, 0, -.2), bev=0, tipo='luz')
        placa([(s * a * k, b * k) for a, b in [(-.62, -.16), (-.55, .14), (.66, .66), (.78, .3)]][::s], .9 * k, D, osso, P(.62, .1, -.2), bev=.06 * k, fino=.9)
def boca(o, k, osso, larg, alt, nd, luz=False):
    P = lambda x, y, z: v(o, k, (x, y, z)); w, h = larg / 2, alt / 2; E = lambda l: [(a * k, b * k) for a, b in l]
    placa(E([(-w, h * .75), (-w * .55, h), (w * .55, h), (w, h * .75), (w * .72, -h * .8), (w * .3, -h), (-w * .3, -h), (-w * .72, -h * .8)]), 1.0 * k, PR, osso, P(0, 0, -.42), bev=.04 * k, cor_lado=D)
    placa(E([(-w * 1.06, h * .72), (-w * .58, h * 1.18), (w * .58, h * 1.18), (w * 1.06, h * .72), (w * .55, h * .82), (-w * .55, h * .82)]), .9 * k, D, osso, P(0, 0, -.32), bev=.05 * k)
    if luz: caixa(P(0, -.05 * alt, .08), (larg * .55 * k, alt * .2 * k, .14 * k), LZ, osso, bev=0, tipo='luz')
    for i in range(nd): x = (i - (nd - 1) / 2) * larg * .86 / nd; dente(P(x, h * .86, 0), P(x, h * (.32 if i % 2 else .12), .2), larg * .42 / nd * k, DT, osso)
    for i in range(nd - 2): x = (i - (nd - 3) / 2) * larg * .82 / nd; dente(P(x, -h * .9, 0), P(x * 1.02, -h * (.22 if i % 2 else .42), .2), larg * .42 / nd * k, DT, osso)
def tanque(p, r, h, inc, osso):
    d = Vector((math.sin(-inc), math.cos(inc), -.22)).normalized(); P = lambda t: tuple(Vector(p) + d * t * h); cil(P(-.45), P(.45), r * .84, LZ, osso, lados=10, bev=0, tipo='luz')
    for a, b in [(-.75, -.4), (.4, .56)]: cil(P(a), P(b), r, OR, osso, lados=10, bev=.12 * r)
    cil(P(.5), P(.68), r * .5, CR, osso, lados=8, bev=.08 * r); X, Z, _ = kit._base(d, (0, 0, 1))
    for i in range(5): a = i * math.tau / 5 + .3; q = (X * math.sin(a) + Z * math.cos(a)) * r * .88; cil(tuple(Vector(P(-.45)) + q), tuple(Vector(P(.45)) + q), r * .1, OS, osso, lados=4, bev=0)
def pingos(l, e, osso):
    for x, y, z in l: tora([(x, y + .15 * e, z - .1 * e, .1 * e, .1 * e), (x, y - .3 * e, z + .02 * e, .12 * e, .1 * e), (x, y - .8 * e, z + .02 * e, .15 * e, .13 * e), (x, y - 1.0 * e, z + .02 * e, .06 * e, .06 * e)], VD, osso, lados=6, bev=.02 * e, tremor=0)
def punho(w, t, r, q, osso, seed, garra=.5):
    lama([(*lerp(w, t, -.2), r * .85, r * .82), (*lerp(w, t, .3), r * 1.08, r * 1.0), (*lerp(w, t, .75), r * 1.05, r * .98), (*t, r * .72, r * .7)], osso, seed, lados=10)
    for i in range(q): x = (i - (q - 1) / 2) / (q / 2); c = lerp(w, t, .72); dente((c[0] + x * r * .78, c[1], c[2] + r * (.7 - .22 * abs(x))), (c[0] + x * r * .95, c[1] - r * garra, c[2] + r * (1.12 - .3 * abs(x))), r * .24, DT, osso, lados=5)
def perna(b, q, j, pe, r, seed, dedos=3):
    lama([(*q, r * 1.05, r * 1.05), (*lerp(q, j, .6), r * 1.08, r * 1.05), (*j, r * .95, r * .95)], b + '.0', seed); lama([(*lerp(q, j, .8), r * .85, r * .85), (*lerp(j, pe, .6), r * .92, r * .92)], b + '.1', seed + 1)
    lama([(*lerp(j, pe, .3), r * .9, r * .9), (*lerp(j, pe, .65), r * 1.05, r * 1.1), (pe[0], pe[1], pe[2] + r * .1, r * 1.15, r * 1.25)], b + '.2', seed + 2, eixo=(0, -1, 0))
    for i in range(dedos): x = (i - (dedos - 1) / 2) * 1.5 / dedos * (1.0 if dedos == 3 else 1.05) * 1.4; pedra((pe[0] + x * r * .95, r * .26, pe[2] + r * (1.1 - .3 * abs(x))), r * .36, D, b + '.2', (1, .8, 1.15), seed + i, bev=.05 * r, tremor=.05)
def ferro(S, E, W, T, k):
    """Braço de ferro com três ganchos"""
    pedra(S, .62 * k, OR, 'B0.0', (1, 1, 1), 5, bev=.05 * k, tremor=.02); tora([(*S, .5 * k, .55 * k), (*lerp(S, E, .6), .56 * k, .6 * k), (*E, .38 * k, .4 * k)], OR, 'B0.0', lados=6, bev=.08 * k, tremor=0); junta(E, .42 * k, 1.05 * k, 'B0.1', OS, AC)
    tora([(*lerp(E, W, .03), .36 * k, .36 * k), (*lerp(E, W, .45), .54 * k, .5 * k), (*lerp(E, W, 1.05), .4 * k, .4 * k)], CR, 'B0.1', lados=6, bev=.08 * k, tremor=0); cil(lerp(W, T, -.12), lerp(W, T, .2), .52 * k, OS, 'B0.2', lados=9, bev=.07 * k)
    for i in range(3):
        a = i * math.tau / 3 + .5; x, z = math.sin(a), math.cos(a); L = math.dist(W, T); P = lambda t, r: (W[0] + (T[0] - W[0]) * t + x * r * k, W[1] + (T[1] - W[1]) * t, W[2] + (T[2] - W[2]) * t + z * r * k); tora([(*P(.08, .22), .2 * k, .2 * k), (*P(.42, .62), .22 * k, .2 * k), (*P(.72, .58), .18 * k, .16 * k), (*P(1.02, .16), .04 * k, .04 * k)], '#8d92a6', 'B0.2', lados=5, bev=.03 * k, tremor=0, frente=(x, 0, z))
CORPO = {1: [(.5, .85, .75), (1.0, 1.25, 1.08), (1.8, 1.35, 1.12), (2.5, 1.12, .95), (3.0, .75, .7)], 2: [(1.2, 1.3, 1.15), (2.0, 1.95, 1.7), (3.2, 2.15, 1.85), (4.4, 1.95, 1.6), (5.2, 1.35, 1.2)], 3: [(2.4, 2.6, 2.2), (3.6, 3.6, 3.0), (5.6, 3.95, 3.2), (7.6, 3.7, 2.9), (9.0, 2.8, 2.3)]}[F]
def M(*l):
    """Mancha no tronco: osso, altura, volta em radianos (0 = frente), raio"""
    for osso, y, a, r, _ in l:
        k = max(i for i in range(len(CORPO) - 1) if CORPO[i][0] <= y); p, q = CORPO[k], CORPO[k + 1]; t = (y - p[0]) / (q[0] - p[0]); rx, rz = p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t; e = .95
        manchas([((math.sin(a) * rx * e, y, math.cos(a) * rz * e), r, (math.sin(a) / rx, -(q[1] - p[1]) / (q[0] - p[0]) / rx, math.cos(a) / rz))], osso)
if F == 1:
    lama([(0, .5, 0, .85, .75), (0, 1.0, 0, 1.25, 1.08), (0, 1.8, 0, 1.35, 1.12), (-.05, 2.5, 0, 1.12, .95), (-.15, 3.0, 0, .75, .7)], 'b0', 3, lados=12, eixo=(0, 1, 0))
    lama([(-.4, 2.3, .1, .8, .76), (-.48, 2.95, .14, .74, .72), (-.5, 3.45, .12, .48, .48)], 'c', 5, eixo=(0, 1, 0)); olhar((-.46, 2.98, .86), .44, 'c'); boca((0, 1.72, 1.12), .8, 'b0', 1.9, 1.05, 6)
    for i, s in enumerate((-1, 1)): perna(f'P{i}', (s * .68, 1.1, .02), (s * .85, .6, .06), (s * .92, 0, .1), .46, 20 + 7 * i)
    tanque((.62, 3.05, -.42), .4, .95, -.28, 'b0'); tubo([(.75, 2.6, -.42), (1.25, 2.95, -.2), (1.7, 2.5, .05), (1.72, 1.9, .1)], .09, BO, 'b0')
    lama([(-.8, 2.2, 0, .5, .48), (-1.35, 2.05, .02, .44, .42), (-1.68, 1.6, .04, .36, .36)], 'B0.0', 40); lama([(-1.6, 1.75, .04, .34, .34), (-1.8, 1.3, .08, .42, .4), (-1.88, .95, .12, .36, .35)], 'B0.1', 42); punho((-1.88, .98, .12), (-1.92, .42, .16), .38, 3, 'B0.2', 44)
    lama([(.7, 2.3, 0, .68, .64), (1.4, 2.2, .02, .64, .62), (1.88, 1.6, .05, .52, .52)], 'B1.0', 50); lama([(1.78, 1.78, .05, .5, .5), (2.0, 1.25, .1, .64, .6), (2.05, .9, .14, .56, .54)], 'B1.1', 52); punho((2.05, .95, .14), (2.1, .2, .2), .62, 4, 'B1.2', 54); pingos([(-.85, 2.0, .72)], .5, 'b0'); pingos([(1.45, 1.7, .52)], .5, 'B1.0')
    M(['b0', .95, .3, .24, 1.0], ['b0', 1.2, 2.5, .3, .8], ['b0', 1.9, 3.9, .34, .7]); manchas([((1.62, 2.1, .52), .24, (.2, .3, 1)), ((1.85, 1.95, -.4), .26, (.3, .4, -1))], 'B1.0'); manchas([((2.35, 1.2, .5), .2, (.5, 0, 1))], 'B1.1')
elif F == 2:
    lama([(0, 1.2, 0, 1.3, 1.15), (0, 2.0, 0, 1.95, 1.7), (0, 3.2, 0, 2.15, 1.85), (0, 4.4, 0, 1.95, 1.6), (.05, 5.2, -.1, 1.35, 1.2)], 'b0', 3, lados=12, eixo=(0, 1, 0))
    lama([(-.6, 4.2, .2, 1.25, 1.15), (-.72, 5.1, .28, 1.12, 1.08), (-.75, 5.85, .25, .72, .72)], 'c', 5, eixo=(0, 1, 0)); olhar((-.7, 5.15, 1.36), .66, 'c'); boca((0, 3.0, 1.84), 1.3, 'b0', 2.05, 1.15, 7, True)
    for i, s in enumerate((-1, 1)): perna(f'P{i}', (s * 1.1, 1.9, .02), (s * 1.4, 1.0, .1), (s * 1.52, 0, .15), .78, 20 + 7 * i)
    tanque((.75, 5.7, -.8), .68, 1.7, -.2, 'b0'); tanque((-.75, 5.7, -1.05), .52, 1.35, .2, 'b0'); tubo([(.95, 4.9, -.8), (1.9, 5.5, -.45), (2.9, 4.9, -.05), (3.05, 3.6, .05)], .15, BO, 'b0')
    ferro((-1.75, 4.0, 0), (-2.75, 3.25, .05), (-2.95, 1.95, .15), (-3.0, .55, .25), .98)
    lama([(1.1, 4.2, 0, 1.15, 1.08), (2.3, 4.15, .02, 1.1, 1.05), (3.2, 3.2, .08, .9, .88)], 'B1.0', 50); lama([(3.0, 3.5, .06, .85, .85), (3.4, 2.7, .14, 1.05, 1.0), (3.5, 1.9, .22, .95, .92)], 'B1.1', 52); cil((3.38, 2.85, .12), (3.48, 2.4, .17), 1.12, OR, 'B1.1', lados=10, bev=.1); punho((3.5, 2.0, .22), (3.55, .45, .32), 1.02, 4, 'B1.2', 54); pingos([(1.5, 3.7, 1.12), (-1.35, 4.2, 1.3)], 1.0, 'b0'); pingos([(2.4, 3.55, .92)], 1.0, 'B1.0')
    M(['b0', 1.9, .35, .42, 1.0], ['b0', 4.35, .62, .46, .9], ['b0', 3.6, 2.7, .55, .8], ['b0', 2.6, 3.8, .5, .7]); manchas([((2.65, 3.95, .86), .42, (.3, .5, 1)), ((2.6, 4.0, -.82), .45, (.3, .5, -1))], 'B1.0'); manchas([((3.95, 2.2, .85), .32, (.6, 0, 1))], 'B1.1')
else:
    lama([(0, 2.4, 0, 2.6, 2.2), (0, 3.6, 0, 3.6, 3.0), (0, 5.6, 0, 3.95, 3.2), (.1, 7.6, 0, 3.7, 2.9), (.4, 9.0, -.3, 2.8, 2.3), (.6, 9.8, -.5, 1.8, 1.6)], 'b0', 3, lados=14, eixo=(0, 1, 0))
    lama([(-1.0, 7.4, .5, 2.05, 1.9), (-1.15, 8.9, .75, 1.9, 1.8), (-1.2, 10.2, .7, 1.2, 1.15)], 'c', 5, eixo=(0, 1, 0), lados=11); olhar((-1.15, 9.0, 2.62), 1.08, 'c'); boca((0, 5.35, 3.2), 2.3, 'b0', 2.25, 1.25, 9, True)
    for i, s in enumerate((-1, 1)): perna(f'P{i}', (s * 2.0, 3.5, .05), (s * 2.5, 1.8, .2), (s * 2.7, 0, .3), 1.42, 20 + 7 * i, 4)
    tanque((1.5, 11.0, -1.4), 1.15, 3.1, -.12, 'b0'); tanque((-1.1, 10.6, -1.7), .9, 2.6, .16, 'b0'); tanque((3.2, 9.7, -1.0), .78, 1.95, -.35, 'b0')
    tubo([(1.9, 9.3, -1.4), (3.9, 10.6, -.8), (5.6, 9.4, 0), (5.9, 7.0, .1)], .26, BO, 'b0'); tubo([(-1.4, 9.3, -1.7), (-3.4, 9.8, -.9), (-4.6, 8.2, -.1), (-4.9, 6.3, .1)], .22, BO, 'b0')
    ferro((-3.2, 7.1, 0), (-5.0, 5.8, .1), (-5.35, 3.5, .3), (-5.45, .9, .5), 1.75)
    lama([(1.9, 7.5, 0, 2.05, 1.9), (4.0, 7.5, .05, 2.0, 1.9), (5.8, 5.9, .15, 1.6, 1.55)], 'B1.0', 50, lados=11); lama([(5.4, 6.4, .12, 1.5, 1.5), (6.1, 5.0, .25, 1.85, 1.75), (6.3, 3.5, .4, 1.65, 1.6)], 'B1.1', 52, lados=11)
    cil((6.02, 5.3, .22), (6.15, 4.65, .3), 1.98, OR, 'B1.1', lados=11, bev=.16); cil((6.2, 4.35, .33), (6.27, 3.8, .38), 1.92, CR, 'B1.1', lados=11, bev=.14); punho((6.3, 3.6, .4), (6.4, .8, .6), 1.8, 5, 'B1.2', 54)
    pingos([(2.6, 6.8, 2.12), (-2.5, 7.1, 2.12), (1.6, 7.5, 2.6)], 1.75, 'b0'); pingos([(3.9, 6.6, 1.75), (5.1, 6.0, 1.55)], 1.75, 'B1.0')
    M(['b0', 3.6, .75, .62, 1.0], ['b0', 8.2, .5, .7, .9], ['b0', 7.4, 2.6, .95, .8], ['b0', 5.0, 3.7, .85, .7], ['b0', 4.2, -.62, .55, 1.0]); manchas([((4.7, 7.1, 1.55), .7, (.4, .5, 1)), ((4.5, 7.3, -1.5), .8, (.3, .5, -1))], 'B1.0'); manchas([((7.1, 4.2, 1.45), .55, (.7, 0, 1))], 'B1.1')
salva(arq)
