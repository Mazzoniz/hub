"""Cerne forma 2 refeito em blocos talhados. python cerne2.py <saida.json> <mao: punho|garra|tronco>"""
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
arq, mao = sys.argv[1], sys.argv[2]
M, MC, ME, MIO, V, V2, OR, FE, AC, PR, LZ = '#8a5a34', '#a8733f', '#5a3626', '#d8a866', '#7db542', '#4a8f45', '#e8912c', '#2f3040', '#c4ccd6', '#17101a', '#b8ff6a'
casca = lambda k, i: [M, ME, MC, ME, M, M, ME, MC, ME, M][i % 10]
# tronco: ombro largo, cintura fina, topo de toco quebrado
tora([(0, 2.75, 0, .75, .7), (0, 3.4, 0, 1.2, 1.0), (0, 4.0, 0, 1.2, 1.0), (-.02, 5.2, .02, 1.55, 1.25), (0, 6.7, .05, 1.95, 1.5), (.02, 7.9, 0, 1.7, 1.35), (0, 8.7, -.05, 1.35, 1.15)], M, 'b1', lados=10, sulco=.13, bev=.07, seed=4, topo=MIO, frente=(0, 0, 1), pinta=casca)
for a, h, r in [(.75, .55, .55), (1.75, .95, .5), (2.9, .8, .5), (4.1, .9, .5), (5.6, .75, .58)]:
    x, z = math.sin(a) * 1.0, math.cos(a) * .85; tora([(x, 8.3, z, r, r * .7), (x * 1.08, 8.7 + h * .45, z * 1.08, r * .75, r * .5), (x * 1.12, 8.7 + h, z * 1.12, r * .42, r * .2)], MC, 'c', lados=5, bev=.05, seed=int(a * 9), frente=(x, 0, z))
# copa: três blocos, um dominante, puxada para um lado
pedra((-.6, 9.95, -.1), 1.6, V2, 'c', (1.15, .82, 1), 3, cor2=V); pedra((1.1, 9.6, -.3), 1.1, V2, 'c', (1.1, .85, 1), 8, cor2=V); pedra((-1.95, 9.2, -.05), .85, V2, 'c', (1.1, .8, 1), 5, cor2=V)
# oco do rosto: fundo escuro, moldura grossa de casca com testa brava
oco = [(-1.12, .55), (-.6, 1.05), (0, .82), (.6, 1.05), (1.12, .55), (1.0, -.55), (.5, -1.2), (-.5, -1.2), (-1.0, -.55)]
placa(oco, .5, PR, 'b1', (0, 6.65, 1.4), bev=0)
for s in (-1, 1):
    placa([(s * x, y) for x, y in ([(0, .55), (.15, 1.0), (1.45, 1.6), (1.6, 1.0), (1.2, .72)][::s])], .75, MC, 'b1', (0, 6.62, 1.72), (-.12, 0, 0), bev=.08, fino=.86)
    tora([(s * 1.28, 7.35, 1.35, .3, .4), (s * 1.3, 6.4, 1.4, .36, .42), (s * .95, 5.55, 1.3, .3, .36), (s * .55, 5.2, 1.2, .14, .2)], M, 'b1', lados=6, bev=.06, seed=5 + s, frente=(0, 0, 1))
    placa([(s * x, y) for x, y in [(-.36, -.05), (.4, .26), (.42, -.1), (.1, -.26), (-.26, -.22)][::s]], .16, LZ, 'olho', (s * .52, 6.98, 1.76), bev=0, tipo='luz')
    placa([(s * x, y) for x, y in [(-.15, 0), (.17, .13), (.15, -.1), (-.08, -.12)][::s]], .14, LZ, 'olho', (s * .3, 6.55, 1.74), bev=0, tipo='luz')
for x, l in [(-.62, .55), (-.2, .8), (.24, .72), (.64, .5)]: dente((x, 6.36, 1.68), (x * .95, 6.36 - l, 1.82), .17, MIO, 'b1')
for x, l in [(-.42, .6), (.02, .5), (.44, .62)]: dente((x, 5.38, 1.6), (x * 1.02, 5.38 + l, 1.8), .18, MIO, 'b1')
# cinta de ferro com rebites, por fora do tronco
tora([(0, 3.72, 0, 1.38, 1.2), (0, 4.28, 0, 1.4, 1.22)], OR, 'b0', lados=10, bev=.07, seed=4, tremor=0, frente=(0, 0, 1))
for i in range(5): a = (i - 2) * .62; tora([(math.sin(a) * 1.3, 4.0, math.cos(a) * 1.12, .13, .13), (math.sin(a) * 1.52, 4.0, math.cos(a) * 1.34, .11, .11)], FE, 'b0', lados=6, bev=0, tremor=0)
# três pernas curtas e grossas de raiz: coxa entra no quadril, pé em cunha
for i, (x, z, dx, dz) in enumerate([(-.95, .35, -.45, .5), (.95, .35, .45, .5), (0, -.85, 0, -.7)]):
    b = f'P{i}'; tora([(x * .75, 3.6, z * .7, .5, .5), (x * 1.15, 2.4, z * 1.1, .82, .8), (x * 1.3, 1.5, z * 1.2, .56, .58)], M, b + '.0', lados=8, sulco=.1, bev=.06, seed=20 + i, pinta=casca)
    tora([(x * 1.28, 1.9, z * 1.18, .5, .5), (x * 1.4, 1.0, z * 1.4, .66, .68), (x * 1.5 + dx * .3, 0, z * 1.5 + dz * .3, 1.0, 1.0)], MC, b + '.1', lados=8, sulco=.12, bev=.06, seed=30 + i, pinta=casca)
    for k in (-1, 0, 1):
        t = math.atan2(dx, dz) + k * .72; X, Z = x * 1.5 + dx * .3, z * 1.5 + dz * .3; tora([(X + math.sin(t) * .5, .36, Z + math.cos(t) * .5, .36, .36), (X + math.sin(t) * 1.1, .2, Z + math.cos(t) * 1.1, .27, .2), (X + math.sin(t) * 1.62, .07, Z + math.cos(t) * 1.62, .1, .07)], M, b + '.1', lados=5, bev=.04, seed=40 + k)
# braço de galho: ombro em nó, braço fino, antebraço pesado que engrossa até a mão
pedra((-1.95, 7.35, .1), .82, ME, 'B0.0', (1, 1, 1), 11, bev=.07)
tora([(-1.7, 7.3, .1, .5, .5), (-2.7, 6.9, .3, .44, .46), (-3.35, 6.3, .5, .5, .5)], M, 'B0.0', lados=7, sulco=.08, seed=12, pinta=casca)
for q in [(-2.5, 7.1, .1, -3.1, 8.0, -.2)]: tora([(*q[:3], .24, .24), (*q[3:], .07, .07)], MC, 'B0.0', lados=5, bev=.03)
pedra((-3.4, 6.25, .5), .66, ME, 'B0.1', (1, 1, 1), 14, bev=.06)
tora([(-3.38, 6.4, .5, .5, .52), (-3.65, 5.3, .85, .86, .88), (-3.72, 4.2, 1.25, 1.0, .98), (-3.7, 3.5, 1.5, .8, .8)], M, 'B0.1', lados=9, sulco=.12, bev=.07, seed=15, pinta=casca)
tora([(-3.7, 3.85, 1.38, 1.06, 1.05), (-3.7, 3.4, 1.55, 1.02, 1.0)], OR, 'B0.1', lados=9, bev=.07, seed=15, tremor=0)
W = Vector((-3.7, 3.35, 1.58)); d = Vector((0, -1, .38)).normalized(); X, Z, _ = _b = __import__('kit')._base(d, (0, 0, 1))
pt = lambda x, y, z: tuple(W + X * x + d * y + Z * z)
if mao == 'punho':  # punho fechado: um bloco só, sulcos entre os nós dos dedos, polegar por cima
    tora([(*pt(0, -.1, 0), .82, .72), (*pt(0, .45, .02), 1.12, .95), (*pt(0, 1.15, .06), 1.1, .98), (*pt(0, 1.6, .04), .82, .75)], M, 'B0.2', lados=8, bev=.12, seed=3, tremor=.03, gira=.39, frente=tuple(Z))
    for k in (-1, 0, 1): tora([(*pt(k * .66, .62, .75), .35, .34), (*pt(k * .68, 1.15, .98), .37, .36), (*pt(k * .62, 1.72, .62), .32, .32)], MC, 'B0.2', lados=6, bev=.08, seed=50 + k, tremor=.03, frente=tuple(Z))
    tora([(*pt(-1.0, .25, .35), .34, .34), (*pt(-1.1, .85, .85), .36, .34), (*pt(-.55, 1.22, 1.32), .27, .24)], MC, 'B0.2', lados=6, bev=.07, seed=60, tremor=.03)
elif mao == 'garra':  # três raízes grossas em cunha que nascem da mesma palma
    tora([(*pt(0, -.1, 0), .8, .72), (*pt(0, .5, 0), 1.1, .82), (*pt(0, .95, .05), 1.0, .7)], M, 'B0.2', lados=8, bev=.1, seed=3, tremor=.03, gira=.39, frente=tuple(Z))
    for k in (-1, 0, 1): tora([(*pt(k * .62, .55, .05), .42, .46), (*pt(k * .85, 1.35, .3), .4, .42), (*pt(k * .72, 2.15, .85), .1, .12)], [MC, M, MC][k + 1], 'B0.2', lados=6, bev=.06, seed=50 + k, tremor=.03, frente=tuple(Z))
    tora([(*pt(-.75, .2, .3), .36, .38), (*pt(-1.3, .7, .85), .34, .34), (*pt(-.95, 1.3, 1.35), .09, .1)], M, 'B0.2', lados=6, bev=.06, seed=60, tremor=.03)
else:  # sem mão: o braço é uma tora quebrada, com miolo claro e lascas
    tora([(*pt(0, -.1, 0), .84, .82), (*pt(0, .9, 0), 1.22, 1.2), (*pt(0, 1.75, 0), 1.3, 1.28)], M, 'B0.2', lados=10, sulco=.12, bev=.08, seed=3, topo=MIO, pinta=casca)
    tora([(*pt(0, 1.7, 0), .62, .6), (*pt(0, 1.86, 0), .55, .54)], MC, 'B0.2', lados=8, bev=.03, topo=MIO, tremor=.02)
    for a, h in [(.2, .7), (1.7, .4), (3.0, .85), (4.4, .5), (5.5, .65)]: tora([(*pt(math.sin(a) * 1.02, 1.5, math.cos(a) * 1.0), .36, .24), (*pt(math.sin(a) * 1.12, 1.75 + h, math.cos(a) * 1.1), .06, .05)], MC, 'B0.2', lados=5, bev=.03, seed=int(a * 10))
# braço de ferro: ombreira, haste, serra grande
placa([(-.85, -.55), (-.6, .55), (.3, .8), (.95, .1), (.8, -.6)], 1.5, OR, 'B1.0', (2.05, 7.35, .1), bev=.14, fino=.8)
tora([(1.7, 7.0, .1, .42, .42), (3.1, 6.4, .5, .36, .36)], FE, 'B1.0', lados=6, bev=.05, tremor=0)
tora([(3.25, 6.35, .05, .55, .55), (3.25, 6.35, .98, .55, .55)], FE, 'B1.1', lados=10, bev=.07, tremor=0, topo=AC)
tora([(3.25, 6.5, .5, .44, .5), (3.38, 5.5, .85, .62, .6), (3.42, 4.6, 1.2, .46, .5)], '#e4e2d4', 'B1.1', lados=6, bev=.08, tremor=0)
C = (3.45, 3.7, 1.6); n = 12; pts = []
for i in range(n): a = i / n * math.tau; pts += [(math.cos(a) * 1.28, math.sin(a) * 1.28), (math.cos(a + .2) * 1.72, math.sin(a + .2) * 1.72), (math.cos(a + .3) * 1.3, math.sin(a + .3) * 1.3)]
placa(pts, .24, AC, 'gira', C, (0, .75, 0), bev=.03, cor_lado='#8e98a8')
for e, r, c in [(.56, .62, OR), (.76, .28, FE)]: placa([(math.cos(i * .785) * r, math.sin(i * .785) * r) for i in range(8)], e, c, 'gira', C, (0, .75, 0), bev=.05)
PIVO['gira'] = [C, (math.sin(.75), 0, math.cos(.75))]
salva(arq)
