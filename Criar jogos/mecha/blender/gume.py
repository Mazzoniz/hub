"""Família Gelo: Fio, Gume, Invernal. python gume.py <saida.json> <1|2|3>
O que liga as três: o elmo comprido de olhos acesos com a lateral branca, as lascas de gelo no peito, o antebraço laranja, as pernas de estaca e a lâmina: primeiro uma espada nas mãos, depois as próprias mãos."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pecas import *
arq, F = sys.argv[1], int(sys.argv[2])
S, S2, D, LI, AZ, CL, OR, OR2, NE, FO = '#4b519e', '#6f7ad0', '#282c62', '#8a8fc4', '#58c0f0', '#e4f4ff', '#e09a2c', '#b87420', '#1d1f36', '#50f6f6'
def membro(pts, osso, seed, lados=6): return tora(pts, S, osso, lados=lados, bev=max(.012, sum(p[3] for p in pts) / len(pts) * .14), seed=seed, tremor=.03, frente=(0, 0, 1), gira=math.pi / lados, pinta=lambda k, i: [S2, S, D, D, S, S][i % 6])
def lasca(a, b, r, osso, cores, seed=1, chato=.6, f=(0, 0, 1)): c = lambda k, i: cores[i % len(cores)]; return tora([(*a, r * .5, r * .5 * chato), (*lerp(a, b, .22), r, r * chato), (*b, r * .06, r * .06)], cores[0], osso, lados=5, bev=.05 * r, seed=seed, tremor=.08, frente=f, pinta=c)
def lamina(a, b, w, osso, lado, f=(0, 0, 1), bico=.72):
    """Lâmina de um corte só: losango fino que vira ponta para um lado"""
    d = Vector(b) - Vector(a); X, _, _ = kit._base(d, f); P = lambda t, x: tuple(Vector(a) + d * t + X * x * w * lado); tora([(*P(0, 0), w * .72, w * .24), (*P(.05, 0), w * .95, w * .26), (*P(bico, .12), w * 1.08, w * .2), (*P(1, .85), w * .07, w * .04)], AZ, osso, lados=4, bev=.02 * w, tremor=0, frente=f, pinta=lambda k, i: [AZ, S, S, CL][i] if lado > 0 else [CL, S, S, AZ][i])
def perna(b, q, j, pe, r, seed): membro([(*q, r * 1.3, r * 1.2), (*lerp(q, j, .4), r * 1.35, r * 1.25), (*j, r * .72, r * .72)], b + '.0', seed); junta(j, r * .85, r * 1.9, b + '.1', NE, S2); membro([(*lerp(j, pe, .0), r * .7, r * .7), (*lerp(j, pe, .3), r * .95, r * .95), (*pe, r * .14, r * .14)], b + '.1', seed + 1)
def cabeca(c, r, osso):
    """Elmo de seis lados com a cara reta; a coluna de olhos fica na face da frente"""
    H = [(-1.2, .26, .36, .6), (-.6, .5, .6, .74), (.1, .7, .8, .82), (.5, .74, .84, .82), (.95, .52, .62, .56), (1.42, .08, .1, .06)]; P = lambda x, y, z: (c[0] + x * r, c[1] + y * r, c[2] + z * r)
    tora([(*P(0, y, zf - rz * .866), rx * r, rz * r) for y, rx, rz, zf in H], S, osso, lados=6, bev=.04 * r, seed=1, tremor=0, gira=math.pi / 6, eixo=(0, 1, 0), frente=(0, 0, 1), pinta=lambda k, i: ([CL, CL, LI, D, LI, CL] if k > 2 else [CL, CL, D, D, LI, S])[i])
    for s in (-1, 1):
        placa([(-.02 * r, -.04 * r), (.36 * r, .06 * r), (.4 * r, .26 * r), (.04 * r, .1 * r)] if s > 0 else [(.02 * r, -.04 * r), (.04 * r * -1, .1 * r), (-.4 * r, .26 * r), (-.36 * r, .06 * r)], .1 * r, FO, 'olho', P(s * .05, .1, .83), (0, s * .1, 0), bev=0, tipo='luz')
        tora([(*P(s * .0, .16, .84), .12 * r, .13 * r), (*P(s * .4, .4, .76), .13 * r, .12 * r), (*P(s * .66, .54, .46), .06 * r, .06 * r)], NE, osso, lados=4, bev=.02 * r, tremor=0)
    for i in range(3): caixa(P(0, -.32 - i * .2, .765 - i * .035), ((.34 - i * .05) * r, .07 * r, .07 * r), NE, osso, bev=0)
def braco(b, O, E, W, T, r, w, lado, seed, luz=0):
    pedra(O, r * 1.5, S2, b + '.0', (1.05, .95, 1), seed, bev=.06 * r, tremor=.06, cor2=LI); membro([(*O, r * 1.2, r * 1.15), (*lerp(O, E, .5), r * 1.1, r * 1.05), (*E, r * .8, r * .8)], b + '.0', seed); junta(E, r * 1.08, r * 2.4, b + '.1', NE, S2)
    tora([(*lerp(E, W, .06), r * .85, r * .9), (*lerp(E, W, .3), r * 1.3, r * 1.25), (*lerp(E, W, .7), r * 1.25, r * 1.15), (*lerp(E, W, 1.0), r * .85, r * .85)], OR, b + '.1', lados=6, bev=.12 * r, tremor=0, frente=(0, 0, 1), gira=math.pi / 6, pinta=lambda k, i: OR2 if i in (2, 3) else OR)
    d = [T[i] - W[i] for i in range(3)]; bloco(v(W, -.03, d), v(W, .07, d), r * 2.3, r * 1.7, '#d8c8c0', b + '.2', bev=.12 * r); lamina(v(W, .04, d), T, w, b + '.2', lado)
    if luz: m = lerp(E, W, .5); caixa((m[0], m[1], m[2] + r * 1.05), (r * .6, r * 1.1, r * .2), FO, b + '.1', bev=0, tipo='luz')
def tronco(secs, osso, seed=2): tora(secs, S, osso, lados=8, bev=.07 * secs[-2][3], seed=seed, tremor=.03, eixo=(0, 1, 0), frente=(0, 0, 1), gira=math.pi / 8, pinta=lambda k, i: [S2, S, D, D, D, S, S, S2][i])
def gelo(y0, y1, w, z, r, osso):
    """Lascas compridas em V no peito: a do meio desce até a cintura"""
    for x, t, l, q, c in [(-.78, 0, .55, .8, [S2, AZ, D]), (.8, .02, .62, .85, [CL, LI, AZ]), (-.42, .03, .75, 1, [AZ, CL, S2]), (.42, .04, .8, 1, [S2, AZ, CL]), (.02, 0, 1.0, 1.15, [AZ, AZ, CL])]: h = y1 - y0; lasca((x * w, y1 - t * h, z * (1 - .25 * abs(x))), (x * w * .3, y1 - l * h, z * .62), r * q, osso, c, int(x * 10) + 9)
if F == 1:
    A, B = Vector((.3, 3.15, 1.4)), Vector((-6.1, 7.05, 1.4)); s = lambda t: tuple(A + (B - A) * t)
    tronco([(0, 1.95, 0, .3, .28), (0, 2.3, 0, .42, .36), (.12, 3.1, .12, .62, .46), (.25, 3.65, .3, .72, .5), (.35, 3.95, .42, .4, .36)], 'b0'); gelo(2.2, 3.75, .5, .74, .2, 'b1'); cil((.35, 3.7, .42), (.45, 4.2, .5), .24, NE, 'b1', lados=6, bev=.03); cabeca((.5, 4.95, .6), .84, 'c')
    for i, (q, j, pe, r) in enumerate([((.2, 2.25, .08), (1.0, 1.5, .55), (1.1, 0, .6), .22), ((-.2, 2.25, 0), (-.85, 1.35, .1), (-1.5, 0, -.1), .22), ((-.05, 2.25, -.15), (-.1, 1.5, -.9), (.15, 0, -1.3), .22)]): perna(f'P{i}', q, j, pe, r, 20 + 3 * i)
    for i, (O, E, W) in enumerate([((-.45, 3.55, .2), (-1.25, 2.95, .6), s(.125)), ((.95, 3.55, .35), (1.65, 2.75, .8), s(-.07))]):
        b = f'B{i}'; r = .2; pedra(O, r * 1.45, S2, b + '.0', (1.05, .95, 1), 5, bev=.012, tremor=.06, cor2=LI); membro([(*O, r * 1.1, r * 1.1), (*E, r * .8, r * .8)], b + '.0', 40 + i); junta(E, r, r * 2.2, b + '.1', NE, S2); tora([(*lerp(E, W, .08), r * .8, r * .8), (*lerp(E, W, .4), r * 1.15, r * 1.1), (*lerp(E, W, .8), r * .85, r * .85)], OR, b + '.1', lados=6, bev=.02, tremor=0, pinta=lambda k, i: OR2 if i in (2, 3) else OR); pedra(W, .27, D, b + '.1', (1, 1, 1), 7 + i, bev=.015, tremor=.04)
    cil(s(-.16), s(.2), .12, NE, 'arma', lados=6, bev=.01); cil(s(-.2), s(-.14), .19, OR, 'arma', lados=6, bev=.02); u = (B - A).normalized(); n = Vector((-u.y, u.x, 0)); g = Vector(s(.2)); bloco(tuple(g - n * .62), tuple(g + n * .62), .3, .42, OR, 'arma', bev=.04)
    lamina(s(.21), tuple(B), .5, 'arma', 1); tora([(*s(.2), .3, .2), (*s(.42), .16, .16), (*s(.62), .03, .05)], S, 'arma', lados=4, bev=.01, tremor=0, frente=(0, 0, 1), pinta=lambda k, i: [LI, D, D, LI][i])
    lasca((.7, 3.5, -.05), (3.1, 4.75, -.5), .2, 'b1', [AZ, CL, S2]); lasca((.7, 3.4, -.05), (2.75, 3.35, -.5), .18, 'b1', [CL, LI, AZ])
elif F == 2:
    tronco([(0, 4.0, 0, .3, .28), (0, 4.6, 0, .62, .5), (0, 5.3, 0, .66, .52), (0, 6.6, .02, 1.08, .74), (0, 7.3, .04, 1.12, .72), (0, 7.75, .1, .55, .45)], 'b0'); gelo(4.3, 7.35, .95, .78, .36, 'b1'); cil((0, 7.3, .08), (0, 8.1, .16), .34, NE, 'b1', lados=6, bev=.04); cabeca((0, 9.15, .2), 1.18, 'c')
    lasca((.35, 7.4, -.35), (1.5, 8.7, -.75), .3, 'b1', [CL, LI, AZ]); lasca((-.35, 7.4, -.35), (-1.35, 8.35, -.7), .27, 'b1', [LI, AZ, CL])
    for i, s in enumerate((-1, 1)): perna(f'P{i}', (s * .45, 4.65, 0), (s * 1.15, 2.95, .25), (s * 1.2, 0, .05), .36, 20 + 3 * i); braco(f'B{i}', (s * 1.15, 7.0, 0), (s * 2.35, 5.85, .05), (s * 2.5, 4.05, .15), (s * 2.75, .75, .3), .36, .4, s, 40 + 5 * i)
else:
    tronco([(0, 5.6, 0, .4, .4), (0, 6.6, 0, 1.0, .85), (0, 7.8, 0, 1.05, .85), (0, 9.8, .02, 1.8, 1.2), (0, 10.9, .05, 1.9, 1.15), (0, 11.6, .15, .9, .7)], 'b0'); gelo(6.1, 11.0, 1.6, 1.28, .6, 'b1'); cil((0, 11.0, .12), (0, 12.1, .25), .55, NE, 'b1', lados=6, bev=.06); cabeca((0, 13.6, .3), 1.8, 'c'); tora([(0, 10.65, 1.45, .06, .06), (0, 10.05, 1.55, .55, .3), (0, 9.45, 1.45, .06, .06)], FO, 'b1', lados=4, bev=0, tremor=0, eixo=(0, 1, 0), frente=(0, 0, 1), tipo='luz')
    for i, s in enumerate((-1, 1)):
        perna(f'P{i}', (s * .85, 6.8, .3), (s * 2.1, 4.4, .95), (s * 2.15, 0, .95), .55, 20 + 3 * i); perna(f'P{i + 2}', (s * .7, 6.8, -.4), (s * 1.55, 4.6, -1.35), (s * 1.5, 0, -1.6), .5, 30 + 3 * i); braco(f'B{i}', (s * 1.95, 10.45, 0), (s * 4.0, 8.75, .08), (s * 4.25, 6.05, .25), (s * 4.7, .9, .5), .58, .66, s, 40 + 5 * i, 1)
        for j, (a, l) in enumerate([(.38, 3.9), (.68, 4.2), (.98, 3.8), (1.28, 3.2)]): lasca((s * .55, 10.9, -.75), (s * (.55 + math.sin(a) * l), 10.9 + math.cos(a) * l, -1.25 - .08 * j), .5, 'b1', [OR, OR, OR2] if j % 2 == 0 else [CL, LI, CL], j, .5)
salva(arq)
