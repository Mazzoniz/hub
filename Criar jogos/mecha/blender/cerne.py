"""Cerne, as 3 evoluções em blocos talhados. python cerne.py <saida.json> <1|2|3>"""
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
import kit
arq, F = sys.argv[1], int(sys.argv[2])
M, MC, ME, MIO, V, V2, VE, OR, FE, AC, PR, LZ, OSSO = '#8a5a34', '#a8733f', '#5a3626', '#d8a866', '#7db542', '#4a8f45', '#2f6a3c', '#e8912c', '#2f3040', '#c4ccd6', '#17101a', '#b8ff6a', '#e4e2d4'
casca = lambda k, i: [M, ME, MC, ME, M, M, ME, MC, ME, M][i % 10]
def v(o, k, q): return tuple(o[i] + k * q[i] for i in range(3))
def rosto(o, k, osso, extra=0, moldura=True):
    """Oco com testa brava, olhos e dentes. o: centro da frente; k: tamanho"""
    E = lambda l: [(a * k, b * k) for a, b in l]; P = lambda x, y, z: v(o, k, (x, y, z))
    placa(E([(-1.12, .55), (-.6, 1.05), (0, .82), (.6, 1.05), (1.12, .55), (1.0, -.55), (.5, -1.2), (-.5, -1.2), (-1.0, -.55)]), .5 * k, PR, osso, P(0, 0, 0), bev=0)
    for s in (-1, 1):
        placa(E([(s * x, y) for x, y in [(0, .55), (.15, 1.0), (1.45, 1.6), (1.6, 1.0), (1.2, .72)][::s]]), .75 * k, MC, osso, P(0, -.03, .32), (-.12, 0, 0), bev=.08 * k, fino=.86)
        if moldura: tora([(*P(s * 1.28, .7, -.05), .3 * k, .4 * k), (*P(s * 1.3, -.25, 0), .36 * k, .42 * k), (*P(s * .95, -1.1, -.1), .3 * k, .36 * k), (*P(s * .55, -1.45, -.2), .14 * k, .2 * k)], M, osso, lados=6, bev=.06 * k, seed=5 + s, frente=(0, 0, 1))
        olho = lambda pts, x, y, e: placa(E([(s * a, b) for a, b in pts][::s]), e * k, LZ, 'olho', P(s * x, y, .31), bev=0, tipo='luz')
        olho([(-.36, -.05), (.4, .26), (.42, -.1), (.1, -.26), (-.26, -.22)], .52, .33, .16); olho([(-.15, 0), (.17, .13), (.15, -.1), (-.08, -.12)], .3, -.1, .14)
        if extra: olho([(-.13, 0), (.15, .11), (.13, -.09), (-.07, -.1)], .78, -.08, .14)
    for x, l in [(-.62, .55), (-.2, .8), (.24, .72), (.64, .5)]: dente(P(x, -.29, .28), P(x * .95, -.29 - l, .42), .17 * k, MIO, osso)
    for x, l in [(-.42, .6), (.02, .5), (.44, .62)]: dente(P(x, -1.2, .2), P(x * 1.02, -1.2 + l, .4), .18 * k, MIO, osso)
def perna(b, quadril, joelho, pe, r, ang, seed):
    """Coxa, canela e pé. O pé é uma peça só que veste a canela: os dedos são colunas dele que se abrem no chão"""
    f = (math.sin(ang), 0, math.cos(ang)); N = 12; dedo = {0: 1.0, 3: .85, 9: .85, 6: .35}; Q, J, C = map(Vector, (quadril, joelho, pe)); L = lambda a, c, t: tuple(a.lerp(c, t))
    tora([(*Q, r * .66, r * .66), (*L(Q, J, .55), r * 1.05, r * 1.02), (*J, r * .82, r * .82), (*L(J, C, .15), r * .6, r * .6)], M, b + '.0', lados=8, sulco=.08, bev=.06, seed=seed, pinta=casca, eixo=(0, -1, 0), frente=f)
    tora([(*L(J, C, -.14), r * .66, r * .66), (*L(J, C, .15), r * .74, r * .74), (*L(J, C, .48), r * .7, r * .7), (*L(J, C, .62), r * .5, r * .5)], M, b + '.1', lados=8, sulco=.05, bev=.05, seed=seed + 10, tremor=.03, pinta=casca, eixo=(0, -1, 0), frente=f)
    abre = lambda k, j: (1 + [0, .05, .28, .7, 1.35][k] * dedo.get(j, 0) - [0, .03, .1, .16, .14][k] * (j not in dedo), 0)
    tora([(*L(J, C, .33), r * .7, r * .7), (*L(J, C, .42), r * .84, r * .84), (*L(J, C, .62), r * .92, r * .92), (*L(J, C, .82), r * 1.03, r * 1.03), (*C, r * 1.13, r * 1.13)], M, b + '.2', lados=N, bev=.05, seed=seed + 10, tremor=.03, pinta=lambda k, j: MC if j in (0, 3, 9) else (ME if j in (1, 7) else M), eixo=(0, -1, 0), frente=f, forma=abre)
def cinta(y, h, rx, rz, osso, q, seed=4, e=.12, z=0, x=0):
    tora([(x, y - h / 2, z, rx, rz), (x, y + h / 2, z, rx, rz)], OR, osso, lados=10, bev=.07, seed=seed, tremor=0, frente=(0, 0, 1))
    for i in range(q): a = (i - (q - 1) / 2) * 3.1 / q; tora([(x + math.sin(a) * rx * .93, y, z + math.cos(a) * rz * .93, e, e), (x + math.sin(a) * rx * 1.09, y, z + math.cos(a) * rz * 1.1, e * .85, e * .85)], FE, osso, lados=6, bev=0, tremor=0)
def toco(pu, d, r, osso, comp):
    """Fim de braço como tora quebrada: as lascas são a própria borda e o miolo aparece dentro"""
    W, d = Vector(pu), Vector(d).normalized(); la = [.62, .05, .3, 0, .78, .1, .34, .02, .55, .08, .4, 0]; p = lambda y: tuple(W + d * y * comp)
    tora([(*p(-.1), r * .65, r * .63), (*p(.55), r * .9, r * .88), (*p(1), r, r * .98), (*p(1.1), r * .91, r * .89), (*p(.96), r * .7, r * .68)], M, osso, lados=12, bev=.04, seed=3, tremor=.04, topo=MIO, frente=tuple(kit._base(d, (0, 0, 1))[1]), eixo=tuple(d), forma=lambda k, i: (1, la[i] * r if k == 3 else 0), pinta=lambda k, i: MIO if k >= 3 else casca(k, i))
def serra(C, R, giro, n):
    pts = []
    for i in range(n): a = i / n * math.tau; s = math.tau / n; pts += [(math.cos(a) * R * .75, math.sin(a) * R * .75), (math.cos(a + .38 * s) * R, math.sin(a + .38 * s) * R), (math.cos(a + .57 * s) * R * .76, math.sin(a + .57 * s) * R * .76)]
    placa(pts, .14 * R, AC, 'gira', C, (0, giro, 0), bev=.03, cor_lado='#8e98a8')
    for e, r, c in [(.33, .36, OR), (.45, .16, FE)]: placa([(math.cos(i * .785) * r * R, math.sin(i * .785) * r * R) for i in range(8)], e * R, c, 'gira', C, (0, giro, 0), bev=.05)
    PIVO['gira'] = [C, (math.sin(giro), 0, math.cos(giro))]
def braco_ferro(o, k, R, n):
    P = lambda x, y, z: v(o, k, (x, y, z))
    placa([(a * k, b * k) for a, b in [(-.85, -.55), (-.6, .55), (.3, .8), (.95, .1), (.8, -.6)]], 1.5 * k, OR, 'B1.0', P(.15, .25, 0), bev=.14 * k, fino=.8)
    tora([(*P(-.2, -.1, 0), .42 * k, .42 * k), (*P(1.1, -.7, 0), .36 * k, .36 * k)], FE, 'B1.0', lados=6, bev=.05, tremor=0)
    tora([(*P(1.25, -.75, -.46), .55 * k, .55 * k), (*P(1.25, -.75, .46), .55 * k, .55 * k)], FE, 'B1.1', lados=10, bev=.07 * k, tremor=0, topo=AC)
    tora([(*P(1.25, -.6, 0), .44 * k, .5 * k), (*P(1.4, -1.6, .04), .62 * k, .6 * k), (*P(1.5, -2.6, .1), .46 * k, .5 * k)], OSSO, 'B1.1', lados=6, bev=.08 * k, tremor=0)
    serra(P(1.58, -3.55, .4), R, .75, n)
# o que passa de uma evolução para a outra: a mesma folha, a coroa de folhas da semente, o cipó, o galho e a cinta de parafusos
def folha(a, b, c, l, osso, sd, k=1): tora([(*a, .14 * k, .14 * k), (*[a[i] * .75 + b[i] * .25 for i in range(3)], l * .55, .12 * k), (*b, l, .12 * k), (*c, .05, .04)], V, osso, lados=4, bev=.025, seed=sd, tremor=0, frente=(.25, .3, 1), pinta=lambda k, j: [V, V2, VE, V2][j])
def coroa(x, y, z, rx, rz, k, osso, n=6, giro=.52):
    for i in range(n):
        a = giro + i * math.tau / n; X, Z = math.sin(a), math.cos(a); P = lambda r, h, l, e: (x + X * rx * r, y - h * k, z + Z * rz * r, l * k, e * k)
        tora([P(.15, 0, .3, .12), P(.66, .22, .42, .1), P(1.1, .83, .05, .04)], V if i % 2 else V2, osso, lados=6, bev=.02, seed=i, tremor=.02, frente=(X, .8, Z))
def cipo(pts, r, osso, sd=1): tora([(*p, r * (1 if i < len(pts) - 1 else .35), r * (1 if i < len(pts) - 1 else .35)) for i, p in enumerate(pts)], V2, osso, lados=5, bev=.01, seed=sd, tremor=.03)
if F == 1:  # broto em gancho com a semente pendurada
    verde = lambda k, i: [V2, V, V2, VE, V2, VE, V2][i % 7]; Y = (0, 1, 0)
    # base: raízes e caule saem da mesma madeira
    raiz = {0: 1, 3: .85, 6: .95, 9: .8, 12: 1, 15: .85}
    tora([(-1.45, 2.05, -.2, .5, .5), (-1.42, 1.55, -.2, .74, .74), (-1.38, .95, -.2, .82, .82), (-1.32, .4, -.2, .95, .95), (-1.3, 0, -.2, 1.0, 1.0)], M, 'b0', lados=18, bev=.04, seed=6, tremor=.03, eixo=(0, -1, 0), frente=(.3, 0, 1), forma=lambda k, j: (1 + [0, .12, .35, .8, 1.35][k] * raiz.get(j, 0) - [0, .02, .08, .12, .1][k] * (j not in raiz), 0), pinta=lambda k, j: MC if j in raiz else (ME if j % 3 == 1 else M))
    tora([(-1.46, 1.7, -.2, .46, .46), (-1.6, 2.3, -.2, .42, .42), (-1.6, 2.75, -.2, .39, .39), (-1.45, 3.35, -.2, .36, .36)], V2, 'b1', lados=7, bev=.04, seed=2, pinta=lambda k, i: casca(k, i) if k == 0 or (k == 1 and i % 2) else verde(k, i))
    tora([(-1.52, 3.1, -.2, .37, .37), (-1.2, 3.95, -.14, .35, .35), (-.45, 4.6, -.05, .34, .34)], V2, 'b2', lados=7, bev=.04, seed=3, pinta=verde)
    tora([(-.7, 4.45, -.08, .34, .34), (.1, 4.8, .05, .34, .34), (.95, 4.6, .2, .35, .35)], V2, 'b3', lados=7, bev=.04, seed=4, pinta=verde)
    tora([(.75, 4.72, .15, .35, .35), (1.25, 4.35, .27, .38, .38), (1.45, 3.7, .33, .46, .46)], V2, 'b4', lados=7, bev=.04, seed=5, pinta=verde)
    cinta(1.95, .4, .66, .66, 'b0', 4, e=.09, z=-.2, x=-1.5)
    # semente: ovo talhado, com gomos e coroa de folhas que nascem do topo
    O = (1.5, 2.35, .4)
    tora([(1.5, 3.95, .35, .34, .34), (1.5, 3.55, .37, .85, .8), (1.5, 2.75, .4, 1.32, 1.2), (1.5, 1.9, .42, 1.3, 1.18), (1.5, 1.2, .42, .85, .78), (1.5, .85, .42, .3, .28)], M, 'c', lados=10, sulco=.1, bev=.06, seed=8, pinta=casca, eixo=(0, -1, 0), frente=(0, 0, 1))
    rosto((1.5, 2.15, 1.5), .66, 'c')
    coroa(1.5, 3.88, .35, 1.32, 1.24, 1, 'c')
    tora([(.75, 2.95, .3, .34, .32), (.25, 3.35, .25, .24, .22), (-.02, 3.85, .2, .05, .05)], M, 'c', lados=7, bev=.03, seed=9, tremor=.03, pinta=casca)
    cipo([(1.75, 1.2, .5), (2.15, .75, .75), (1.95, .3, .95), (2.35, .0, 1.15)], .1, 'c')
    # folhas: nascem grossas do caule e têm a dobra do meio
    folha((-1.6, 2.35, -.2), (-2.75, 3.1, .05), (-3.9, 3.9, .1), .62, 'b1', 1); folha((-1.35, 3.6, -.18), (-1.75, 4.8, -.1), (-1.8, 6.0, -.2), .48, 'b2', 2); folha((-1.5, 2.3, -.1), (-.75, 2.75, .25), (.05, 2.8, .3), .4, 'b1', 3)
elif F == 2:
    tora([(0, 2.75, 0, .75, .7), (0, 3.4, 0, 1.1, .95), (0, 4.0, 0, 1.08, .95), (-.02, 5.2, .02, 1.32, 1.15), (0, 6.7, .05, 1.66, 1.42), (.02, 7.9, 0, 1.45, 1.25), (0, 8.7, -.05, 1.12, 1.0)], M, 'b1', lados=10, sulco=.13, bev=.07, seed=4, topo=MIO, frente=(0, 0, 1), pinta=casca)
    tora([(-.3, 8.2, -.05, .8, .75), (-.55, 9.1, -.1, .55, .52), (-.75, 9.8, -.1, .4, .38)], M, 'c', lados=7, bev=.05, seed=6, pinta=casca)
    tora([(.45, 8.2, -.1, .6, .55), (1.1, 9.0, -.15, .36, .34), (1.6, 9.7, -.2, .24, .22)], M, 'c', lados=7, bev=.05, seed=7, pinta=casca)
    pedra((-.85, 10.3, -.1), 1.35, V2, 'c', (1.15, .85, 1), 3, cor2=V); pedra((-1.95, 9.75, -.05), .7, V2, 'c', (1.1, .8, 1), 5, cor2=V); pedra((1.75, 9.95, -.2), .82, V, 'c', (1.1, .85, 1), 8, cor2=V)
    coroa(0, 8.95, -.05, 1.75, 1.6, 1.25, 'c')
    rosto((0, 6.65, 1.3), .92, 'b1'); cinta(4.0, .5, 1.27, 1.13, 'b0', 5)
    for i, (x, z, ang) in enumerate([(-.95, .35, -.75), (.95, .35, .75), (0, -.85, math.pi)]): perna(f'P{i}', (x * .75, 3.6, z * .7), (x * 1.25, 1.75, z * 1.2), (x * 1.42, 0, z * 1.4), .76, ang, 20 + i)
    # braço de galho: cai ao lado do corpo, no plano do ombro
    tora([(-1.2, 7.35, .05, .62, .62), (-1.85, 7.15, .05, .66, .64), (-2.4, 6.75, .03, .5, .5), (-3.0, 6.05, 0, .5, .5), (-3.08, 5.75, 0, .4, .4)], M, 'B0.0', lados=8, sulco=.05, bev=.06, seed=12, tremor=.04, pinta=casca)
    tora([(-1.95, 6.85, .0, .5, .46), (-2.2, 7.45, -.05, .4, .36), (-2.5, 7.95, -.12, .24, .22), (-2.72, 8.45, -.2, .05, .05)], M, 'B0.0', lados=7, bev=.04, seed=9, tremor=.03, pinta=casca)
    tora([(-2.93, 6.5, 0, .34, .34), (-3.02, 6.05, 0, .54, .54), (-3.14, 5.4, .04, .64, .64), (-3.28, 4.6, .12, .72, .7), (-3.4, 3.9, .2, .6, .58)], M, 'B0.1', lados=9, sulco=.1, bev=.07, seed=15, pinta=casca)
    tora([(-3.36, 4.12, .17, .76, .74), (-3.43, 3.72, .22, .74, .72)], OR, 'B0.1', lados=9, bev=.07, seed=15, tremor=0)
    folha((-2.3, 7.15, .05), (-3.35, 7.75, .15), (-4.35, 8.45, .15), .5, 'B0.0', 1); folha((-1.9, 7.2, -.2), (-2.0, 8.3, -.4), (-1.95, 9.3, -.55), .36, 'B0.0', 2, .8)
    cipo([(.7, 8.5, .5), (1.2, 7.8, .72), (1.36, 7.0, .78), (1.3, 6.1, .74), (1.12, 5.2, .68), (1.12, 4.7, .72)], .15, 'b1')
    toco((-3.42, 3.75, .22), (-.1, -1, .1), .92, 'B0.2', 1.45); braco_ferro((1.9, 7.1, .1), 1, 1.72, 12)
else:  # tronco velho e largo, duas cintas, copa grande, braços pesados
    tora([(0, 3.3, 0, 2.0, 1.8), (0, 4.3, 0, 2.7, 2.35), (0, 5.4, 0, 2.75, 2.4), (0, 7.4, .05, 3.15, 2.7), (0, 9.2, 0, 2.9, 2.5), (0, 10.4, -.1, 2.45, 2.15)], M, 'b1', lados=14, sulco=.1, bev=.1, seed=4, topo=MIO, frente=(0, 0, 1), pinta=casca)
    for q in (-1, 1): tora([(q * .9, 9.6, -.2, 1.5, 1.4), (q * 1.9, 11.0, -.35, 1.1, 1.0), (q * 2.8, 12.2, -.5, .75, .7)], M, 'c', lados=8, bev=.08, seed=6 + q, pinta=casca)
    for p, r, e, sd in [((-3.2, 12.9, -.5), 2.0, (1.15, .85, 1), 3), ((3.1, 13.0, -.6), 2.0, (1.1, .88, 1), 8), ((0, 13.2, -.9), 1.95, (1.2, .85, 1), 9), ((-4.9, 11.9, -.2), 1.15, (1.1, .82, 1), 5), ((4.8, 12.0, -.3), 1.15, (1.1, .85, 1), 12)]: pedra(p, r, V2, 'c', e, sd, cor2=V, bev=.08)
    coroa(0, 11.0, -.1, 3.3, 3.0, 2.0, 'c', n=8, giro=.39)
    rosto((0, 7.25, 2.62), 1.72, 'b1', extra=1); cinta(4.55, .75, 2.85, 2.5, 'b0', 6, e=.2); cinta(10.0, .7, 2.75, 2.42, 'b1', 6, e=.2, z=-.05)
    for i, a in enumerate([-.62, .62, 1.75, math.pi, -1.75]): X, Z = math.sin(a), math.cos(a); perna(f'P{i}', (X * 1.5, 4.2, Z * 1.3), (X * 2.35, 2.2, Z * 2.05), (X * 2.75, 0, Z * 2.45), 1.12, a, 20 + i)
    # braço de tora: ombro grosso com musgo e galho, antebraço com duas cintas
    tora([(-1.9, 8.9, .1, 1.15, 1.15), (-3.4, 8.7, .1, 1.3, 1.25), (-4.5, 7.9, .05, 1.0, 1.0), (-5.2, 6.8, 0, .95, .95), (-5.3, 6.3, 0, .75, .75)], M, 'B0.0', lados=9, sulco=.07, bev=.1, seed=12, tremor=.04, pinta=lambda k, i: casca(k, i))
    tora([(-3.6, 8.3, 0, .95, .85), (-4.1, 9.5, -.1, .72, .66), (-4.6, 10.2, -.2, .42, .4), (-4.95, 10.85, -.3, .08, .08)], M, 'B0.0', lados=7, bev=.06, seed=9, tremor=.03, pinta=casca)
    pedra((-2.95, 9.75, .15), .85, V2, 'B0.0', (1.35, .42, 1.05), 17, cor2=V, bev=.05)
    tora([(-5.1, 7.4, 0, .65, .65), (-5.2, 6.8, 0, 1.02, 1.02), (-5.4, 5.8, .1, 1.2, 1.2), (-5.65, 4.5, .25, 1.35, 1.3), (-5.8, 3.5, .4, 1.15, 1.1)], M, 'B0.1', lados=10, sulco=.1, bev=.1, seed=15, pinta=casca)
    for y, x, z, r in [(5.75, -5.4, .1, 1.3), (3.75, -5.78, .37, 1.38)]: tora([(x + .03, y + .32, z - .04, r, r * .98), (x - .04, y - .32, z + .04, r, r * .98)], OR, 'B0.1', lados=10, bev=.09, seed=15, tremor=0)
    folha((-3.9, 8.75, .3), (-5.2, 9.7, .5), (-6.5, 10.9, .5), .75, 'B0.0', 1, 1.5); folha((-3.0, 9.0, -.5), (-3.2, 10.3, -1.0), (-3.4, 11.6, -1.3), .55, 'B0.0', 2, 1.3)
    for x, z, h in [(2.55, 1.35, 5.6), (-2.55, 1.35, 6.0), (2.95, .3, 6.4)]: cipo([(x * .6, 10.1, z * .6), (x * .93, 9.2, z * .93), (x, 8.2, z), (x * 1.02, 7.2, z * 1.02), (x * .98, h, z * .98)], .24, 'b1')
    toco((-5.83, 3.6, .4), (-.1, -1, .1), 1.6, 'B0.2', 1.7); braco_ferro((3.3, 8.6, .1), 1.65, 2.45, 14)
salva(arq)
