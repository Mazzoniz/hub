"""Morsaco, a morsa de gelo, nas 3 evoluções, talhado em faces como os outros Zits. python morsaco.py saida.json 1|2|3  (ver com FOLGA=-1.1)"""
import sys; from pele import *
PE, PC, PS, BA, BS = '#5f72ad', '#7f93cc', '#3f4d82', '#b7a08c', '#8f7867'; VM, VS, OU, OS = '#b52b3b', '#7e1a2b', '#e0a52e', '#a87118'; G = ['#8fe0fb', '#dcf8ff', '#58bdea', '#b5eeff', '#74cff3']; GA, BO = '#e9dfc6', '#2a1420'
def cabeca(B, c, R, k, e):
    """Crânio baixo e largo, testa que cobre o olho, focinho pesado, boca aberta com dente de baixo"""
    B.quadro(c, R, k)
    l = [ovo((0, .1, -.1), (1.4, 1.05, 1.35)), ovo((0, .5, -.45), (1.05, .75, 1.0)), ovo((1.0, -.35, .1), (.62, .75, .8)), osso((.12, .42, 1.22), (1.22, .82, .62), .3, .26), ovo((0, -.95, .2), (1.0, .5, .95))]
    B.massa(l, PE, .18, fuso=1, cel=.05, faces=300, pintas=[([ovo((.8, .1, 1.1), (.68, .4, .6), (0, 0, 16))], PS), ([ovo((.8, 1.0, .1), (.5, .3, .5))], PC), (Olho((.8, .2, 1.05), (.5, .02, 1), .47, '#ff6a14', .5, .04, branco='#ffd84a', alto=.62, olha=(-.05, -.1), borda=.16), 0)])
    # focinho e boca
    B.massa([ovo((.44, -.42, 1.2), (.62, .46, .66), (0, 16, -10))], BA, .06, sim=1, cel=.05, faces=70, pintas=[([ovo((.36 + .27 * i, -.36 - .2 * j, 1.8 - .13 * i), (.055, .055, .3)) for i in range(3) for j in range(2)], BS)])
    B.massa([ovo((0, -.72, .75), (.8, .42, .75))], BO, 0, cel=.05, faces=60); B.massa([ovo((0, -1.12, .6), (.82, .28, .85), (6, 0, 0))], BA, 0, cel=.05, faces=70); B.massa([ovo((0, -.02, 1.64), (.36, .21, .3))], '#1f1a28', 0, cel=.04, faces=40)
    for x, z, L in ((.22, 1.28, .3), (.5, 1.12, .36)): B.cristal((x, -1.05, z), (0, 1, .12), L, .11, [GA], 1, 4, base=1, cintura=.2)
    for a, d in (((.98, -.3, 1.35), (1, .05, .35)), ((.98, -.48, 1.35), (1, -.3, .35)), ((.86, -.66, 1.35), (.8, -.7, .35))): B.cristal(a, d, {1: .4, 2: .6, 3: .75}[e], .055, [GA], 1, 4, base=1, cintura=.15)
    # presas de gelo; a do campeão está lascada de um lado
    L, r = {1: (.95, .2), 2: (2.0, .29), 3: (2.9, .4)}[e]
    for s in (1, -1):
        q = e == 3 and s < 0; B.cristal((s * .5, -.55, 1.3), (s * .14, -1, .2), L * (.55 if q else 1), r, G, 0, 6, base=.95, cintura=.8 if q else .4)
    if e > 1: [B.massa([aro((s * .53, -.8, 1.35), (s * .14, -1, .2), r * .95, .08)], OU, 0, cel=.035, faces=70) for s in (1, -1)]
    # crista de gelo, jogada para trás
    for x, y, z, dx, dz, L, r in ([(0, 1.1, -.2, 0, -.9, .9, .28), (.45, .95, -.35, .4, -.9, .6, .22)] if e == 1 else [(0, 1.15, .15, 0, -.45, 1.25, .32), (.48, 1.0, 0, .45, -.55, 1.0, .28), (0, 1.1, -.6, 0, -1, 1.4, .36), (.6, .85, -.6, .6, -1, 1.1, .3)]): B.cristal((x, y - .2, z), (dx, 1, dz), L * (1.2 if e == 3 else 1), r * (1.15 if e == 3 else 1), G, 1 if x else 0, 6, base=.8, cintura=.45)
    B.quadro()
def braco(pts): return curva(pts, 6)
def pata(ponta, d, X, r):
    """Fim do braço: abre em pata larga, na mesma pele. Devolve as formas e o lugar das 3 garras"""
    p, d, X = A(*ponta), uni(A(*d)), uni(A(*X)); X = uni(X - d * (X @ d)); l = [osso(tuple(p - d * r * .5), tuple(p + d * r * .55), r * .95, r * 1.02)]; g = []
    for q in (-1, 0, 1): b = p + X * q * r * .72 + d * r * (.75 if q else .95); f = b + d * r * .75 + X * q * r * .12; l.append(osso(tuple(b), tuple(f), r * .47, r * .36)); g.append((f, uni(d + X * q * .1)))
    return l, g
def garras(B, g, r, vira): [B.cristal(tuple(p - d * r * .1), tuple(d + A(*vira)), r * 1.05, r * .33, [GA, '#fff8e6', '#cdbf9e'], 0, 5, base=.95, cintura=.25) for p, d in g]
def faixa(B, a, b, r1, r2):
    """Tira de couro vermelho enrolada: um punho largo com friso escuro no meio"""
    a, b = A(*a), A(*b); d = uni(b - a); L = N(b - a)
    c = (a + b) / 2; r = max(r1, r2) * 1.14; B.massa([cil(tuple(c - d * L * .42), tuple(c + d * L * .42), r, .08)], VM, 0, cel=.06, faces=90, pintas=[(lambda p: np.abs((p - c) @ d) - L * .1, VS)])
def cinto(B, y, z, rx, rz, h, e):
    P = [(rx * math.sin(t), y - .1 * math.cos(t) * e, z + rz * math.cos(t)) for t in np.linspace(0, math.tau, 17)]; B.massa([osso(P[i], P[i + 1], h, h) for i in range(16)], VS, 0, cel=.07, faces=220)
    f = z + rz + h * .5; yy = y - .1 * e; r = {1: .5, 2: .66, 3: 1.0}[e]; B.prisma((0, yy, f), (0, 0, 1), r, .14, [OU, OU, OU, '#f3c65a', OU, OS], 8, math.pi / 8); B.cristal((0, yy, f + .02), (0, 0, 1), r * .5, r * .55, G, 0, 6, base=1, cintura=.35)
    if e == 3:
        for s in (.66, 1.12): x, zz = rx * math.sin(s), z + rz * math.cos(s); n = uni(A(math.sin(s) / rx, 0, math.cos(s) / rz)); B.prisma(tuple(A(x, y - .1 * math.cos(s) * e, zz) + n * h * .8), tuple(n), .4, .1, [OU, OU, '#f3c65a', OS], 6, 0, 1)
def morsaco(e):
    B = Pele(); pe = lambda h, z: (lambda p: (p[:, 1] - h) + 9. * (p[:, 2] < z), PS)
    if e == 1:   # filhote já invocado: atarracado, ombro para a frente
        l = [ovo((0, 1.75, -.1), (1.3, 1.3, 1.25)), ovo((0, 2.55, .05), (1.35, .85, 1.0))] + dois(curva([(.75, 1.0, 0, .62), (.95, .4, .3, .45)], 3) + [ovo((1.0, .24, .55), (.5, .24, .75), (0, 14, 0))]) + curva([(0, 1.1, -1.0, .65), (0, .55, -1.8, .36), (0, .35, -2.4, .17)], 4) + dois([ovo((.32, .32, -2.55), (.22, .1, .5), (0, -35, 0))])
        m1, g1 = pata((1.95, 1.45, .55), (.12, -1, .35), (1, 0, .3), .42); m2, g2 = pata((-2.1, 1.6, .8), (.1, -.9, .55), (1, 0, -.35), .42)
        B.massa(l + braco([(1.05, 2.6, .05, .5), (1.8, 2.2, .1, .43), (1.95, 1.6, .5, .4)]) + braco([(-1.05, 2.6, .05, .5), (-1.95, 2.3, .15, .43), (-2.12, 1.75, .7, .4)]) + m1 + m2, PE, .14, cel=.06, faces=420, pintas=[pe(.62, -1.4), ([ovo((0, 1.6, .75), (.95, 1.0, .95))], BA)]); garras(B, g1, .42, (0, 0, .25)); garras(B, g2, .42, (0, 0, .25))
        faixa(B, (1.86, 2.05, .2), (1.95, 1.62, .48), .5, .47); cinto(B, .98, 0, 1.24, 1.14, .17, 1); cabeca(B, (0, 3.2, .75), gira(4, 14, 0), .82, 1)
    if e == 2:
        l = [ovo((0, 2.8, 0), (1.65, 1.65, 1.5)), ovo((0, 4.2, .05), (1.85, 1.2, 1.35)), ovo((0, 4.6, -.6), (1.4, .9, 1.0))] + dois(curva([(.95, 1.6, 0, .95), (1.3, .85, .3, .66), (1.25, .4, .2, .5)], 4) + [ovo((1.35, .3, .7), (.66, .3, 1.0), (0, 16, 0)), ovo((1.85, 4.55, 0), (.85, .78, .82)), ovo((.8, 4.0, .95), (.85, .55, .5), (0, 14, 6))]) + curva([(0, 1.7, -1.2, .9), (0, .85, -2.4, .5), (0, .5, -3.2, .24)], 4) + dois([ovo((.45, .45, -3.45), (.3, .12, .7), (0, -36, 0))])
        m1, g1 = pata((3.15, 2.35, .85), (.1, -1, .3), (1, 0, .3), .66); m2, g2 = pata((-3.35, 2.65, 1.4), (.12, -.9, .55), (1, 0, -.35), .66)
        B.massa(l + braco([(2.0, 4.5, 0, .78), (2.95, 3.6, .05, .7), (3.1, 2.7, .7, .62)]) + braco([(-2.0, 4.5, 0, .78), (-3.15, 3.8, .2, .7), (-3.38, 2.95, 1.2, .62)]) + m1 + m2, PE, .16, cel=.075, faces=560, pintas=[pe(.78, -2.2), ([ovo((0, 2.5, 1.0), (1.2, 1.45, 1.2))], BA), (risco([(-.95, 3.55, 1.4), (-.1, 3.75, 1.5)], .05), PS), (risco([(.95, 3.55, 1.4), (.1, 3.75, 1.5)], .05), PS)]); garras(B, g1, .66, (0, 0, .25)); garras(B, g2, .66, (0, 0, .25))
        faixa(B, (3.02, 3.35, .25), (3.12, 2.75, .7), .82, .76); faixa(B, (-3.24, 3.58, .5), (-3.36, 3.05, 1.08), .82, .76); cinto(B, 1.85, 0, 1.66, 1.5, .25, 2); cabeca(B, (0, 5.15, 1.35), gira(8, 16, 0), .94, 2)
        for a, d, L, r in (((2.0, 5.0, -.3), (.6, 1, -.5), 1.3, .36), ((1.3, 5.1, -.8), (.3, .9, -.9), 1.3, .36)): B.cristal(a, d, L, r, G, 1, 6, base=.85, cintura=.45)
    if e == 3:   # brutamontes: costas de gorila, cabeça baixa entre os ombros
        l = [ovo((0, 3.7, .1), (2.3, 2.2, 2.05)), ovo((0, 6.0, .1), (2.75, 1.7, 1.9)), ovo((0, 7.0, -.9), (2.2, 1.35, 1.5))] + dois(curva([(1.35, 2.0, 0, 1.3), (1.9, 1.1, .35, .98), (1.85, .45, .2, .75)], 4) + [ovo((2.0, .38, .9), (.95, .38, 1.4), (0, 18, 0)), ovo((3.15, 6.8, -.1), (1.5, 1.35, 1.4)), ovo((1.2, 5.75, 1.45), (1.25, .85, .7), (0, 14, 6))]) + curva([(0, 2.3, -1.7, 1.25), (0, 1.15, -3.2, .7), (0, .65, -4.3, .34)], 5) + dois([ovo((.62, .55, -4.6), (.42, .15, .98), (0, -36, 0))])
        m1, g1 = pata((5.35, 2.9, 1.0), (.08, -1, .28), (1, 0, .3), 1.12); m2, g2 = pata((-5.65, 3.3, 1.9), (.12, -.9, .55), (1, 0, -.35), 1.12)
        B.massa(l + braco([(3.4, 6.7, 0, 1.3), (5.0, 5.2, 0, 1.15), (5.3, 3.5, .8, 1.05)]) + braco([(-3.4, 6.7, 0, 1.3), (-5.3, 5.5, .2, 1.15), (-5.7, 3.9, 1.6, 1.05)]) + m1 + m2, PE, .2, cel=.1, faces=760, pintas=[pe(1.0, -3), ([ovo((0, 3.4, 1.5), (1.7, 1.95, 1.6))], BA), (risco([(-1.6, 5.0, 1.8), (-.15, 5.35, 2.0)], .08), PS), (risco([(1.6, 5.0, 1.8), (.15, 5.35, 2.0)], .08), PS), (risco([(.5, 4.4, 2.2), (1.35, 3.3, 2.1)], .08), BS)] + [(risco([(.62 + .22 * q, 3.7 + .28 * (2 - q), 2.2), (.98 + .22 * q, 3.95 + .28 * (2 - q), 2.2)], .055), BS) for q in (0, 1, 2)] + [(risco([(3.2, 7.6, .9), (4.3, 6.4, 1.1)], .07), PC)]); garras(B, g1, 1.12, (0, 0, .25)); garras(B, g2, 1.12, (0, 0, .25))
        faixa(B, (5.1, 4.75, .2), (5.32, 3.55, .8), 1.32, 1.22); faixa(B, (-5.45, 5.1, .6), (-5.66, 4.1, 1.42), 1.32, 1.22); cinto(B, 2.45, .1, 2.4, 2.02, .4, 3); cabeca(B, (0, 6.75, 2.3), gira(10, 16, 0), 1.18, 3)
        for a, d, L, r in (((3.2, 7.9, -.4), (.35, 1, -.3), 2.7, .68), ((4.2, 7.5, -.4), (.95, .9, -.4), 2.0, .55), ((2.2, 8.0, -1.0), (.1, 1, -.7), 2.3, .56), ((3.4, 7.1, -1.3), (.6, .55, -1), 1.8, .52)): B.cristal(a, d, L, r, G, 1, 6, base=.85, cintura=.45)
        for a, d, L, r in (((0, 7.9, -1.8), (0, .9, -1), 2.2, .62), ((0, 6.2, -2.2), (0, .5, -1), 1.8, .55)): B.cristal(a, d, L, r, G, 0, 6, base=.85, cintura=.45)
    return B
if __name__ == '__main__': morsaco(int(sys.argv[2])).salva(sys.argv[1])
