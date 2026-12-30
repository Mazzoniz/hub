"""As outras 5 famílias no acabamento aprovado do Morsaco (faces grandes, traço de tinta, olho sob a testa, pata de garra), mas CADA UMA COM CORPO PRÓPRIO: nada de repetir porte, pose, cinto ou lugar do elemento.
toupeira: escavador baixo sobre mãos gigantes, mina nas costas. chaleira: o corpo é a panela, alça por cima, tromba para o alto. cacto: fera de quatro patas coberta de espinhos, com um cacto crescendo no lombo. guaxinim: magro e torto, um braço de sucata. gamba: alto e fino, cauda que vira nuvem de gás em volta dele.
python curios3.py saida.json toupeira|chaleira|cacto|guaxinim|gamba 1|2|3  (ver com FOLGA=-1.1)"""
import sys; from types import SimpleNamespace as NS; from pele import *; from morsaco import pata
MF = ['#e9dfc6', '#fff8e6', '#cdbf9e']; BO = '#2a1420'; ES = '#1f1a28'; OU = ['#e0a52e', '#e0a52e', '#f3c65a', '#a87118']; ACO = ['#8b95aa', '#aab4c8', '#6b7488', '#c4ccdc']; VD, VC, VE = '#2f8a45', '#5cb84e', '#1c5732'; FL = ['#d93f80', '#f07aa8', '#a82a60']
def olho(iris, branco, c=(.8, .2, 1.05), r=.47, **k): return (Olho(c, (.5, .02, 1), r, iris, .5, .04, branco=branco, alto=.62, olha=(-.05, -.1), borda=.16, **k), 0)
def dentes(B, l, cor=MF, sim=1): [B.cristal(a, d, L, r, cor, sim, 4, base=1, cintura=.22) for a, d, L, r in l]
def E3(e, *v): return v[e - 1]
def m(pts, W=1, H=1, R=1): return [(x * W, y * H, z, r * R) for x, y, z, r in pts]
def garra(B, g, r, L=1.05, gr=.33, cor=MF, vira=(0, 0, .25), sim=0): [B.cristal(tuple(p - d * r * .1), tuple(d + A(*vira)), r * L, r * gr, cor, sim, 5, base=.95, cintura=.25) for p, d in g]
def pe(B, x, y, z, r, cor=MF): l, g = pata((x, y, z), (0, -.12, 1), (1, 0, 0), r); garra(B, g, r, .75, .3, cor, (0, -.1, 0), 1); return l
def unhas(B, g, r, sim=0): [B.massa([ovo(tuple(p + A(0, 0, r * .15)), (r * .32, r * .32, r * .26))], MF[0], 0, sim=sim, cel=r * .11, faces=36) for p, d in g]
def tira(B, c, pts, w, cor, cel=.05):
    """Correia que acompanha o corpo: os pontos são encostados na pele e viram uma fita"""
    f = campo(c.l, c.k); q = np.array(pts, float); u = np.linspace(0, len(q) - 1, 7 * (len(q) - 1) + 1); P = np.stack([np.interp(u, range(len(q)), q[:, i]) for i in range(3)], 1)
    for _ in range(14): P = P - (f(P) * .8)[:, None] * grad(f, P)
    B.massa([osso(tuple(P[i]), tuple(P[i + 1]), w, w) for i in range(len(P) - 1)], cor, 0, cel=cel * c.u, faces=110); return P, grad(f, P)
def tronco(B, a, d, L, w, flor, sim):
    a, d = A(*a), uni(A(*d)); X = uni(np.cross(d, (0, 0, 1) if abs(d[2]) < .8 else (1, 0, 0))); Y = np.cross(d, X); n = 8; P = [(0, .8), (.22, 1.0), (.62, 1.06), (.86, .82), (1, .36)]
    vs = [a + d * L * t + (X * math.cos(i * math.tau / n) + Y * math.sin(i * math.tau / n)) * w * s * (1.1 if i % 2 else .84) for t, s in P for i in range(n)]; fs = [list(range(n)), list(range(4 * n, 5 * n))] + [[j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i] for j in range(4) for i in range(n)]; B.facetas(vs, fs, None, sim, cores=[VE, VC] + [VD, VE] * 4 + [VD, '#38994f'] * 4 + [VC, VD] * 4 + [VC, '#74cc5e'] * 4)
    for i in range(1, n, 2):
        for t, s in ((.3, 1.02), (.62, 1.06), (.86, .82)) if i % 4 == 1 else ((.46, 1.04), (.76, .92)): o = X * math.cos(i * math.tau / n) + Y * math.sin(i * math.tau / n); B.cristal(tuple(a + d * L * t + o * w * s), tuple(o + d * .5), w * .95, w * .17, MF, sim, 4, base=1, cintura=.12)
    if flor: [B.cristal(tuple(a + d * L * .97), tuple(d + (X * math.cos(j * math.tau / 6) + Y * math.sin(j * math.tau / 6)) * .9), w * .95, w * .26, FL, sim, 4, base=.5, cintura=.55) for j in range(6)]; B.cristal(tuple(a + d * L * .97), tuple(d), w * .5, w * .22, ['#ffd23f'], sim, 5, base=.8, cintura=.5)
def cauda(B, T, r, PE, PC, PS, AM, CB):
    c = [(A(*p[:3]), p[3]) for p in T]; n = len(c) - 1
    for i in range(n):
        a, b = c[i][0], c[i + 1][0]; d = uni(b - a); L = N(b - a); s = i % 2; X = uni(np.cross(d, (1, 0, 0))); Y = np.cross(d, X); Z = 8; vs = [p + (X * math.cos(t) + Y * math.sin(t)) * R for p, R in ((a - d * L * .08, c[i][1] * .86), (a + d * L * .55, (c[i][1] + c[i + 1][1]) * .56), (b + d * L * .08, c[i + 1][1] * .9)) for t in [j * math.tau / Z for j in range(Z)]]; fs = [list(range(Z)), list(range(2 * Z, 3 * Z))] + [[k * Z + j, k * Z + (j + 1) % Z, (k + 1) * Z + (j + 1) % Z, (k + 1) * Z + j] for k in (0, 1) for j in range(Z)]; B.facetas(vs, fs, None, 0, cores=[PS] + [PS, '#2f3450'] if s == 0 else [PE, PC, PE])
        if s == 0 and i: B.massa([aro(tuple((a + b) / 2), tuple(d), (c[i][1] + c[i + 1][1]) * .55, r * .1)], AM, 0, cel=r * .05, faces=70, tipo='luz')
    a, w = c[-1]; d = uni(a - c[-2][0]); B.massa([cil(tuple(a - d * w * .1), tuple(a + d * w * 1.5), w * 1.18, .06)], PS, 0, cel=w * .16, faces=60, pintas=[(lambda p: np.abs((p - a) @ d - w * .7) - w * .22, CB[0])]); X = uni(np.cross(d, (1, 0, 0))); 
    for s in (1, -1): o = a + d * w * 1.4 + A(s * w * .5, 0, 0); B.facetas([o + A(x * w * .13, 0, 0) + X * z * w * .24 + d * t for t in (0, w * 1.15) for x, z in ((-1, -1), (1, -1), (1, 1), (-1, 1))], [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]], None, 0, cores=ACO)
    return a + d * w * 3.0, w
def raio(B, c, L, g): v = [(0, 1), (-.55, -.05), (-.08, -.02), (-.3, -1), (.55, .2), (.1, .14), (.42, 1)]; f = [A(*c) + A((math.cos(g) * x * .55 - math.sin(g) * y) * L, (math.sin(g) * x * .55 + math.cos(g) * y) * L, 0) + A(0, 0, d) for d in (L * .14, -L * .14) for x, y in v]; t = [[0, 1, 2], [0, 2, 5], [0, 5, 6], [2, 3, 4], [2, 4, 5]]; B.facetas(f, t + [[i + 7 for i in x] for x in t] + [[i, (i + 1) % 7, (i + 1) % 7 + 7, i + 7] for i in range(7)], '#fff07a', 0, 'luz')
def toupeira(e):
    B = Pele(); PE, PC, PS, BA = '#7c5436', '#9d7048', '#4d3321', '#dcb98f'; RS, RE = '#de9c86', '#a8564f'; AM = ['#f0a02c', '#ffd878', '#c06f18', '#ffbe48', '#e08a20']; CO, CE = '#8a5a30', '#5a3719'; CP = ['#e2a81f', '#f4c544', '#b57d14']; PD, PF = '#6d6259', '#4a423d'
    M = E3(e, .7, 1.0, 1.4); h = E3(e, .8, 1.0, 1.2); X = E3(e, 2.05, 2.75, 3.7); w = E3(e, .85, 1.0, 1.15)
    # tronco deitado para a frente: tudo pesa nas mãos plantadas no chão
    l = [ovo((0, 1.6 * h, -1.7), (1.45 * w, 1.35 * h, 1.4)), ovo((0, 2.6 * h, -.2), (1.9 * w, 1.55 * h, 1.7)), ovo((0, 3.2 * h, -.7), (1.6 * w, 1.2 * h, 1.4))] + curva([(0, 1.2 * h, -2.7, .55), (0, .7, -3.5, .3), (0, .75, -4.1, .06)], 4) + dois(curva([(.95 * w, 1.4 * h, -1.7, .85), (1.45 * w, .9, -1.3, .6), (1.35 * w, .42, -1.5, .46)], 4) + pe(B, 1.4 * w, .36, -.9, .44))
    b = dois(curva([(1.6 * w, 2.9 * h, .3, .95 * M), (X * .92, 2.55 * h, .1, .78 * M), (X, 1.35 * M, .75, .72 * M), (X, .8 * M, 1.2, .74 * M)], 6) + [ovo((X, .66 * M, 1.6), (1.12 * M, .6 * M, .85 * M), (10, 0, 0))])
    c = NS(l=l + b, k=.18, u=1.); B.massa(c.l, PE, .18, cel=.085, faces=E3(e, 520, 620, 740), pintas=[([ovo((0, 1.5 * h, .6), (1.3 * w, 1.1 * h, 1.4))], BA), (lambda p: np.minimum(np.maximum(p[:, 1] - 1.15 * M, .1 * M - p[:, 2]), np.maximum(p[:, 1] - .5, np.abs(p[:, 2] + .9) - 1.0)), RS)])
    # pás: 4 garras enormes abertas em leque no chão
    for i in range(4): x = (i - 1.5) * .56 * M; B.cristal((X + x, .52 * M, 1.55 + .62 * M - abs(i - 1.5) * .14), (x * .55 / M, -.24, 1), 1.45 * M, .32 * M, MF, 1, 5, base=.95, cintura=.3)
    tira(B, c, [(1.2 * w, 3.6 * h, .5), (.6 * w, 2.0 * h, 1.4), (-.6 * w, 1.2 * h, 1.0), (-1.7 * w, 1.6 * h, -.4), (-1.0 * w, 3.0 * h, -1.6), (.4 * w, 4.0 * h, -.9), (1.2 * w, 3.6 * h, .5)], .15, CO)
    # a mina nas costas: casco de pedra com minério brotando; no adulto vira uma montanha
    if e > 1: B.massa([ovo((0, 3.5 * h, -1.0), (1.55 * w, 1.0 * h, 1.7)), ovo((0, 2.6 * h, -2.1), (1.3 * w, 1.0 * h, 1.1))] + ([] if e == 2 else [osso((0, 4.2, -1.1), (0, 7.4, -1.5), 1.5, .6), osso((1.2, 3.9, -1.0), (2.0, 6.0, -1.3), .95, .4), osso((-1.2, 3.9, -1.2), (-2.1, 6.6, -1.5), 1.0, .42), osso((0, 3.0, -2.4), (0, 4.4, -3.3), .8, .35)]), PD, .1, cel=.1, faces=E3(e, 1, 90, 150), pintas=[(risco([(-.9, 4.2 * h, -.1), (-.3, 4.6 * h, -.5), (.4, 4.2 * h, -.2), (1.1, 3.6 * h, -.6)], .07), PF)])
    for a, d, L, r in E3(e, [((0, 3.1, -1.0), (0, 1, -.5), 1.0, .3), ((.6, 2.8, -1.2), (.5, .9, -.6), .8, .25), ((-.55, 2.75, -1.4), (-.5, .8, -.9), .7, .22), ((0, 2.3, -2.3), (0, .7, -1), .7, .24)], [((0, 4.1, -.9), (0, 1, -.35), 1.7, .45), ((.8, 3.9, -.8), (.5, 1, -.3), 1.3, .36), ((-.8, 3.8, -1.2), (-.6, 1, -.5), 1.4, .38), ((.3, 3.4, -2.2), (.2, .8, -.9), 1.2, .36), ((-.4, 2.6, -2.8), (-.2, .4, -1), .9, .3)], [((0, 7.2, -1.4), (.1, 1, -.1), 2.2, .6), ((1.9, 5.7, -1.2), (.5, 1, -.1), 1.8, .5), ((-2.0, 6.3, -1.4), (-.45, 1, -.1), 1.9, .52), ((.8, 6.0, -.6), (.45, .8, .4), 1.4, .42), ((-.85, 5.6, -.4), (-.4, .8, .45), 1.4, .42), ((1.2, 4.9, -.4), (.7, .7, .4), 1.0, .34), ((0, 4.2, -3.0), (0, .8, -.8), 1.5, .42), ((1.5, 3.4, -1.9), (.9, .5, -.6), 1.1, .36), ((-1.5, 3.3, -2.0), (-.9, .5, -.6), 1.2, .36)]): B.cristal(a, d, L, r, AM, 0, 6, base=.85, cintura=.5)
    B.quadro((0, 2.75 * h, E3(e, 1.55, 1.75, 1.85)), gira(4, 13, 0), E3(e, .95, .97, 1.05))
    # cara de gente boa: olhar calmo e atento, sobrancelha grossa, sorriso de canto; com a idade vem o bigodão de mineiro
    B.massa([ovo((0, .1, -.1), (1.4, 1.05, 1.35)), ovo((0, .5, -.45), (1.05, .75, 1.0)), ovo((1.0, -.32, .15), (.68, .66, .8)), osso((.2, .68, 1.08), (1.1, .7, .62), .18, .17), osso((0, -.38, .8), (0, -.36, 1.75), .9, .52), ovo((.42, -.5, 1.4), (.5, .4, .55)), ovo((0, -.98, 1.0), (.62, .34, .7))], PE, .18, fuso=1, cel=.045, faces=380, pintas=[([ovo((0, -.6, 1.7), (1.0, .52, 1.0))], BA), ([ovo((.78, .22, 1.1), (.56, .46, .5))], PC), (Olho((.7, .16, 1.12), (.5, .02, 1), .38, '#a8601c', .05, .26, branco='#fff0d2', alto=.72, olha=(-.04, .0), borda=.16), 0), (risco([(.38, -.1, 1.5), (.7, -.16, 1.3), (1.0, -.02, 1.0)], .035), PS), (risco([(0, -.84, 2.1), (.4, -.86, 1.85), (.8, -.66, 1.4), (1.08, -.3, 1.0)], .06, 1), BO), (risco([(1.02, -.16, 1.0), (1.14, -.3, .95), (1.1, -.46, .93)], .05), BO)])
    SO = E3(e, '#4d3321', '#5e3c22', '#e9dcc4'); B.massa(tufo((.22, .66, 1.26), (1, .3, -.42), 1.05, .2, (0, -.42, 0)) + tufo((.5, .72, 1.18), (.8, .75, -.3), .45, .13), SO, .08, sim=1, cel=.04, faces=70)
    if e > 1: BG = E3(e, 0, '#7a4e2b', '#f1e6d0'); w_ = E3(e, 0, 1.0, 1.3); B.massa(tufo((.08, -.62, 2.0), (1, -.1, -.35), 1.35 * w_, .3 * w_, (0, .22, 0)) + tufo((.1, -.72, 1.95), (.8, -.62, -.2), .95 * w_, .24 * w_) + ([] if e == 2 else tufo((.06, -.85, 1.75), (.3, -1, .05), 1.15, .3)), BG, .1, sim=1, cel=.045, faces=110)
    for i in range(9): t = i * math.tau / 9 + .17; B.cristal((.2 * math.cos(t), -.2 + .2 * math.sin(t), 2.18), (math.cos(t), math.sin(t), .55), {0: .58, 1: .46}[i % 2], .165, ['#f08a92', '#ffc0bc', '#c25a68'], 0, 4, base=1, cintura=.45)
    B.massa([ovo((0, -.2, 2.2), (.32, .3, .24))], RE, 0, cel=.04, faces=40)
    if e == 1: B.massa([aro((0, .62, -.1), (0, 1, -.15), 1.3, .15)], CE, 0, cel=.05, faces=90)
    else: B.massa([ovo((0, .75, -.15), (1.55, 1.15, 1.6), (-12, 0, 0))], CP[0], 0, cel=.06, faces=110, menos=[caixa((0, -.6, 0), (4, 1.42, 4), (-12, 0, 0))], km=.03, pintas=[([caixa((0, 1.6, 0), (.2, 1.0, 3))], CP[2])]); B.massa([ovo((0, .86, .05), (1.72, .13, 1.85), (-12, 0, 0))], CP[2], 0, cel=.05, faces=70)
    y, z = {1: (.85, 1.12), 2: (1.5, 1.42), 3: (1.5, 1.42)}[e]; B.prisma((0, y, z), (0, .2, 1), .46, .2 if e > 1 else .26, ACO, 8); B.prisma((0, y + .05, z + .28), (0, .2, 1), .38, .06, ['#fff3a0'], 8, tipo='luz') if 0 else B.prisma((0, y + .05, z + .28), (0, .2, 1), .38, .06, ['#fff3a0'], 8)
    if e == 3: [B.cristal(a, d, L, r, AM, 0, 6, base=.8, cintura=.5) for a, d, L, r in (((.75, 1.45, -.3), (.5, 1, -.2), 1.3, .34), ((.2, 1.7, -.7), (.1, 1, -.5), 1.6, .4), ((1.15, 1.2, -.7), (.9, .8, -.5), 1.0, .28))]
    return B
def vapor(B, p, d, s, n):
    p, d = A(*p), uni(A(*d)); q = [ovo(tuple(p + d * s * (.45 + i * .8) + A((-1) ** i * .3 * s, 0, 0)), (s * t,) * 3) for i, t in enumerate((.5, .8, .95, .8, .55)[:n])]; f = p + d * s * (.45 + (n - 1) * .8); B.massa(q + tufo(tuple(f), tuple(d), s * 1.3, s * .42), '#e6f1f8', .12 * s, cel=.08 * s + .02, faces=70 * n)
def chaleira(e):
    B = Pele(); PE, PC, PS, BA = '#23757f', '#3f9da3', '#124650', '#7fb8b4'; BR = ['#ff8a2a', '#ffd24a', '#e8601c']; FE, FC = '#3b4452', '#566172'
    R = E3(e, 1.75, 2.15, 2.7); f = E3(e, .62, .72, .9); cy = f * 1.15 + R * .92; ax = R * 1.02
    # o corpo é a panela: ferro embaixo, pele em cima; perninha de toco
    sh, el, wr = A(R * .93, cy + R * .2, .15), A(R * 1.05 + f * 1.25, cy - R * .02, -.05), A(R * 1.05 + f * 1.2, cy - R * .5, .95 * f); bl = curva([(*sh, f * .7), (*el, f * .6), (*wr, f * .62)], 5)
    B.massa([ovo((0, cy, 0), (R, R * .96, R * .94)), ovo((0, cy + R * .62, R * .25), (R * .7, R * .55, R * .6))] + dois([osso((R * .5, cy - R * .5, .05), (R * .56, f * .6, .15), f * 1.05, f * .95), ovo((R * .56, f * .4, .35), (f * 1.05, f * .42, f * 1.15))]), PE, .16, cel=E3(e, .07, .08, .095), faces=E3(e, 460, 560, 680), pintas=[([ovo((0, cy - R * .42, 0), (R * 1.08, R * .72, R * 1.08))], FE), (lambda p: np.maximum(p[:, 1] - .3 * f, -9), PS)])
    # braço: manga de pele, cotoveleira e luva de ferro com punho de latão
    d = uni(wr - el); mp, mg = pata(tuple(wr + d * f * .35), tuple(d + A(0, -.2, .1)), (1, 0, .25), f * .8); B.massa(bl, PE, 0, 1, cel=.06, faces=150);
    q0 = el + (wr - el) * .3; B.massa([osso(tuple(q0), tuple(wr + d * f * .1), f * .72, f * .84)] + mp, FE, .06, 1, cel=.06, faces=190); [B.massa([aro(tuple(q0 + (wr - q0) * z), tuple(d), f * r_, f * .13)], OU[0], 0, 1, cel=.05, faces=90) for z, r_ in ((0, .74), (.95, .86))]; unhas(B, mg, f * .8, 1)
    [B.massa([ovo((s * R * .56 + x * f, f * .3, .35 + f * (1.1 - abs(x) * .3)), (f * .27, f * .26, f * .2))], MF[0], 0, cel=f * .1, faces=30) for s in (1, -1) for x in (-.6, 0, .6)]
    yb = cy + R * .18; rb = R * .985; B.massa([aro((0, yb, 0), (0, 1, 0), rb, R * .085)], OU[0], 0, cel=.07, faces=150); [B.prisma((math.sin(g) * rb * 1.03, yb, math.cos(g) * rb * 1.0), (math.sin(g), 0, math.cos(g)), R * .1, R * .06, OU, 6) for g in np.arange(10) * math.tau / 10 + .31]
    # porta da fornalha na barriga
    q = A(0, cy - R * .34, R * .86); r = R * E3(e, .36, .42, .48); n = (0, -.18, 1); B.prisma(tuple(q), n, r * 1.12, R * .1, ACO, 10); B.prisma(tuple(q + A(0, -.02, R * .1)), n, r * .82, .06, BR, 10)
    for x in E3(e, (-.3, .3), (-.42, 0, .42), (-.55, -.18, .18, .55)): hh = r * .82 * math.sqrt(1 - x * x); B.massa([osso((x * r, q[1] - hh + hh * .0, q[2] + R * .1 + .1), (x * r, q[1] + hh, q[2] + R * .16 + .1), r * .075, r * .075)], FC, 0, cel=.045, faces=30)
    # alça de chaleira por cima de tudo
    hz = -R * .35; ht = cy + R * E3(e, 1.75, 1.95, 2.05); B.massa(curva([(R * .72, cy + R * .5, hz, R * .07), (R * .98, cy + R * 1.15, hz, R * .07), (R * .62, ht, hz, R * .07), (-R * .62, ht, hz, R * .07), (-R * .98, cy + R * 1.15, hz, R * .07), (-R * .72, cy + R * .5, hz, R * .07)], 5), FC, 0, cel=.06, faces=190); B.massa([osso((R * .45, ht + .02, hz), (-R * .45, ht + .02, hz), R * .13, R * .13)], '#7a4326', 0, cel=.07, faces=60)
    [B.prisma((s * R * .8, cy + R * .52, hz), (s, .5, 0), R * .16, R * .08, OU, 8) for s in (1, -1)]
    B.massa(curva([(0, cy - R * .1, -R * .9, .22), (.1, cy - R * .5, -R * 1.25, .12), (.2, cy - R * .95, -R * 1.2, .1)], 4), PE, 0, cel=.06, faces=50); B.cristal((.2, cy - R * .88, -R * 1.2), (0, -1, -.1), .6, .2, [PS], 0, 5, base=.6, cintura=.4)
    k = E3(e, .92, .95, 1.02); B.quadro((0, cy + R * E3(e, .74, .72, .68), R * .62), gira(4, 13, 0), k)
    T = E3(e, [(0, -.2, .9, .72), (0, -.95, 1.7, .5), (0, -.8, 2.5, .4), (0, -.05, 2.7, .35), (0, .5, 2.65, .36)], [(0, -.2, .9, .78), (0, -1.05, 1.8, .56), (0, -.95, 2.8, .45), (0, -.1, 3.15, .4), (0, .95, 3.1, .4)], [(0, -.2, .9, .84), (0, -1.1, 1.9, .62), (0, -1.05, 3.05, .5), (0, -.15, 3.55, .45), (0, 1.15, 3.5, .44), (0, 2.0, 3.25, .46)]); fim = A(*T[-1][:3]); d = uni(fim - A(*T[-2][:3]))
    B.massa([ovo((0, .1, -.1), (1.4, 1.1, 1.3)), ovo((0, .55, -.35), (1.1, .75, 1.0)), ovo((.9, -.45, .2), (.66, .7, .85)), osso((.12, .46, 1.18), (1.24, .86, .58), .32, .28)] + curva(T, 5), PE, .18, fuso=1, cel=.055, faces={1: 380, 2: 420, 3: 460}[e], pintas=[([ovo((.82, .1, 1.05), (.68, .42, .6), (0, 0, 16))], PS), olho('#ff6a14', '#ffd84a', c=(.84, .2, 1.0))] + [(risco([(0, q[1] + .5, q[2] + .1), (.42, q[1] + .25, q[2] + .1), (.55, q[1] - .1, q[2])], .05, 1), PS) for q in T[1:4]])
    B.massa([aro(tuple(fim), tuple(d), T[-1][3] * 1.14, .13)], OU[0], 0, cel=.045, faces=90); B.massa([cil(tuple(fim - d * .1), tuple(fim + d * .07), T[-1][3] * .95, .02)], ES, 0, cel=.05, faces=30); vapor(B, fim + d * .1, d + A(0, .6, -.15), E3(e, .5, .62, .8), E3(e, 2, 3, 5))
    # presas com ponteira de latão
    L = {1: .8, 2: 1.5, 3: 2.3}[e]; q = {1: .2, 2: .28, 3: .4}[e]; B.massa(curva([(.68, -.75, 1.05, q), (.95, -1.2, 1.1 + L * .5, q * .85), (.9, -1.05 + L * .1, 1.1 + L, .04)], 5), MF[0], 0, sim=1, cel=.045, faces=60); B.massa([aro((.78, -.92, 1.25), (.3, -.6, 1), q * 1.08, .09)], OU[0], 0, sim=1, cel=.04, faces=50)
    # orelhas em leque, erguidas para os lados: miolo rosado, borda recortada e argola de latão
    B.massa([osso((.9, .5, -.2), (1.7, .75, -.5), .32, .24), ovo((2.05, .6, -.55), (1.15, 1.0, .17), (0, 26, 22))] + [ovo((2.05 + 1.0 * math.cos(g), .6 + .95 * math.sin(g), -.55 - .45 * math.cos(g)), (.4, .4, .15), (0, 26, 0)) for g in (-1.5, -.8, -.1, .6, 1.25)], PE, .1, sim=1, cel=.055, faces=130, pintas=[(lambda p, m_=campo([osso((1.25, .45, -.2), (2.35, .72, -.5), .3, .62)] + [ovo((2.05 + .72 * math.cos(g), .6 + .68 * math.sin(g), -.4), (.24, .24, .4)) for g in (-1.3, -.7, -.1, .5, 1.1)], .15): np.maximum(m_(p), -(p - A(2.05, .6, -.53)) @ uni(A(.45, 0, 1))), '#b9776f')]); B.massa([aro((2.35, -.62, -.55), (.4, .2, 1), .24, .07)], OU[0], 0, sim=1, cel=.035, faces=50)
    # tampa de chaleira na cabeça, com puxador
    B.prisma((0, .98, -.3), (0, 1, -.22), 1.12, .2, OU, 10); B.massa([ovo((0, 1.1, -.35), (.95, .55, .95), (-12, 0, 0))], ACO[2], 0, cel=.06, faces=60, menos=[caixa((0, .5, -.3), (3, .6, 3), (-12, 0, 0))], km=.03); B.prisma((0, 1.6, -.45), (0, 1, -.22), .2, .16, OU, 8); B.cristal((0, 1.72, -.48), (0, 1, -.22), .5, .3, BR if e == 3 else OU, 0, 6, base=.6, cintura=.65)
    return B
def espinhos(B, pele, onde, passo, L, tras, cores, r):
    """Cobre a pele inteira de espinhos: sorteia pontos espaçados na malha (onde(p, n) escolhe a região) e planta um espinho deitado para trás em cada um"""
    P = np.array(pele['P']).reshape(-1, 3, 3); G = np.cross(P[:, 1] - P[:, 0], P[:, 2] - P[:, 0]); a = N(G, axis=1); ok = a > 1e-6; P, G, a = P[ok], G[ok], a[ok]; n = G / a[:, None]; rg = np.random.default_rng(7); i = rg.choice(len(P), 14000, p=a / a.sum()); u = rg.random((14000, 2)); u = np.where(u.sum(1, keepdims=True) > 1, 1 - u, u); q = P[i, 0] + (P[i, 1] - P[i, 0]) * u[:, :1] + (P[i, 2] - P[i, 0]) * u[:, 1:]; m_ = n[i]; ok = onde(q, m_); q, m_ = q[ok], m_[ok]; fica = np.zeros((0, 3))
    for p, d in zip(q, m_):
        if len(fica) and (N(fica - p, axis=1) < passo).any(): continue
        fica = np.vstack([fica, p]); B.cristal(tuple(p - d * .08), tuple(d * .75 + tras), float(L(p)), r, cores, 0, 4, base=1, cintura=.35)
def folha(B, a, d, cima, L, w, cores, sim=0):
    """Folha grossa de agave: calha em V que se curva para cima e termina em ferrão"""
    a, d = A(*a), uni(A(*d)); X = uni(np.cross(d, A(*cima) + A(.01, 0, .02))); Y = uni(np.cross(X, d)); Y = Y if Y @ A(*cima) >= 0 else -Y; P = [a + d * L * t + Y * L * .3 * t * t for t in (0, .38, .74, 1)]; vs = sum([[P[i] - X * w * q + Y * w * .3, P[i] + X * w * q + Y * w * .3, P[i], P[i] - Y * w * .3] for i, q in enumerate((.55, 1, .7))], []) + [P[3]]
    fs = [f for i in (0, 4) for f in ([i, i + 2, i + 6, i + 4], [i + 2, i + 1, i + 5, i + 6], [i, i + 3, i + 7, i + 4], [i + 1, i + 3, i + 7, i + 5])] + [[8, 10, 12], [10, 9, 12], [8, 11, 12], [9, 11, 12], [0, 2, 1, 3]]; B.facetas(vs, fs, None, sim, cores=[cores[j] for j in (0, 1, 2, 2, 1, 0, 2, 2, 3, 1, 2, 2, 2)]); B.cristal(tuple(P[3] - d * L * .04), tuple(d + Y * .6), L * .16, w * .16, ['#e8c46a'], sim, 4, base=1, cintura=.2)
def agave(B, c, L, w, aneis):
    for j, (n, t) in enumerate(aneis):
        for i in range(n): g = i * math.tau / n + j * .5; o = A(math.sin(g), 0, math.cos(g)); folha(B, tuple(A(*c) + o * w * .5), tuple(o * math.cos(t) + A(0, math.sin(t), 0)), tuple(A(0, 1, 0) * math.cos(t) - o * math.sin(t)), L * (1 - .1 * j) * (1 + .1 * (-1) ** i), w, [['#b4f0b4', '#86e090', '#6cd080', '#e4fac8'], ['#c8f8a8', '#a0ec84', '#7cdc74', '#f0ffd4']][j % 2])
def cardo(B, a, d, L, r):
    """Flor de cardo: talo, bola de espinhos verde e topete roxo"""
    a, d = A(*a), uni(A(*d)); p = a + d * L; B.massa([osso(tuple(a), tuple(p), r * .3, r * .24)], VE, 0, cel=r * .13, faces=40); B.massa([ovo(tuple(p + d * r * .7), (r, r * .95, r))], VD, 0, cel=r * .16, faces=60); X = uni(np.cross(d, (0, .1, 1))); Y = np.cross(d, X)
    for v, (z, q, n) in enumerate(((.3, .1, 7), (.9, .5, 7))):
        for i in range(n): g = i * math.tau / n + v * .4; o = X * math.cos(g) + Y * math.sin(g); B.cristal(tuple(p + d * r * z + o * r * .8), tuple(o + d * q), r * .75, r * .2, [VC, VE, VD], 0, 4, base=1, cintura=.2)
    for v, (n, ab, l) in enumerate(((9, .75, 1.5), (7, .4, 1.8), (1, 0, 1.9))):
        for i in range(n): g = i * math.tau / n + v * .3; o = X * math.cos(g) + Y * math.sin(g); B.cristal(tuple(p + d * r * 1.35 + o * r * ab * .5), tuple(d + o * ab), r * l, r * .26, [['#8e3fc4', '#b45fe0', '#6b2a9c'], ['#c878f0', '#e0a4ff', '#9a4cd0']][min(v, 1)], 0, 4, base=.8, cintura=.7)
def cacto(e):
    B = Pele(); PE, PC, PS, BA = '#a5683c', '#c98a52', '#66391f', '#dcbd8e'; P4 = E3(e, .8, .95, 1.15); w = E3(e, .85, 1.0, 1.2); h = E3(e, .85, 1.0, 1.2)
    # fera de quatro patas: ombro alto, lombo arqueado, cabeça rente ao chão
    dl = curva(m([(1.25, 3.1, 1.1, 1.0), (1.85, 2.2, .9, .82), (1.75, 1.2, 1.35, .7), (1.8, .75, 1.6, .7)], w, h, P4), 5); mp, mg = pata((1.8 * w, .52 * h, 1.95), (.05, -.45, 1), (1, 0, 0), .74 * P4)
    tz = curva(m([(1.0, 2.5, -2.2, 1.05), (1.6, 1.7, -1.7, .85), (1.45, .95, -2.6, .5), (1.5, .5, -2.4, .48)], w, h, P4), 5); tp, tg = pata((1.5 * w, .42 * h, -2.05), (0, -.2, 1), (1, 0, 0), .52 * P4)
    c = NS(l=[ovo((0, 3.0 * h, .8), (1.6 * w, 1.35 * h, 1.5)), ovo((0, 3.5 * h, -.7), (1.6 * w, 1.45 * h, 1.8)), ovo((0, 2.6 * h, -2.2), (1.4 * w, 1.25 * h, 1.2))] + curva([(0, 2.6 * h, -3.1, .55), (0, 2.9 * h, -4.0, .34), (0, 3.5 * h, -4.6, .22)], 4) + dois(dl + mp + tz + tp), k=.17, u=1.)
    # o verde desce pelo corpo a cada fase: só o lombo, depois ombros e flancos, no adulto quase tudo
    borda = lambda p: E3(e, 3.75, 2.35, .85) * h + E3(e, .2, .28, .08) * np.sin(p[:, 2] * 2.6 + .6) + E3(e, .1, .5, 0) * (np.abs(p[:, 0]) > 99)
    B.massa(c.l, PE, .17, cel=.08, faces=E3(e, 520, 600, 720), pintas=[(lambda p: borda(p) - p[:, 1], VD), ([ovo((0, 1.6 * h, -.4), (.8 * w, .75 * h, 2.4))], BA), (lambda p: p[:, 1] - .3 * h, PS)]); corpo = B.out[-1]
    [garra(B, [(p * A(s, 1, 1), d * A(s, 1, 1)) for p, d in g], r, 1.15, .33, MF, (0, -.12, .2)) for s in (1, -1) for g, r in ((mg, .74 * P4), (tg, .52 * P4))]
    espinhos(B, corpo, lambda p, n: (p[:, 1] > borda(p) + .08) & (n[:, 1] > -.45) & (p[:, 2] < E3(e, 1.9, 2.1, 2.3)) & ~((p[:, 2] > 1.5) & (np.abs(p[:, 0]) < .75 * w)), E3(e, .4, .43, .47), lambda p: E3(e, .8, 1.0, 1.25) * np.clip(.45 + .3 * p[1] / h - .0 * p[2], .55, 1.45), A(0, .1, -.85), ['#4fb45a', VD, '#6fd06a', VC, '#3c9c4e'], .16)
    # jardim no lombo: agave que abre a cada fase, flores de cardo e só um cactinho no adulto
    y = 4.85 * h; agave(B, (0, y - E3(e, .15, .1, .1), -.8), E3(e, 1.75, 2.1, 2.8), E3(e, .36, .44, .56), E3(e, [(6, .8), (4, 1.25)], [(8, .45), (6, .85), (4, 1.25)], [(9, .35), (8, .7), (6, 1.0), (4, 1.32)]))
    for a, d, L, r in E3(e, [], [((.75, 4.4 * h, -1.9), (.3, 1, -.35), 1.1, .34), ((-.7, 4.5 * h, .3), (-.4, 1, .1), .9, .28)], [((1.0, 4.3 * h, -2.2), (.3, 1, -.35), 2.0, .5), ((-1.05, 4.4 * h, -1.9), (-.45, 1, -.3), 1.5, .42), ((-1.0, 4.55 * h, .4), (-.5, 1, .15), 1.3, .4), ((1.1, 4.5 * h, .3), (.65, 1, .1), 1.0, .34)]): cardo(B, a, d, L, r)
    if e == 3: tronco(B, (0, 3.7 * h, -2.75), (0, 1, -.75), 1.5, .42, 1, 0)
    for j in range(10): g = j * math.tau / 10; B.cristal((0, 3.45 * h, -4.55), (math.cos(g), math.sin(g) * .8 + .5, -.6 + .4 * math.sin(g)), .95, .14, [VD, VC, VE, '#f0e6c8'], 0, 4, base=1, cintura=.25)
    B.quadro((0, 2.65 * h, E3(e, 2.35, 2.6, 2.85)), gira(6, 13, 0), E3(e, .95, 1.0, 1.1))
    B.massa([ovo((0, .1, -.1), (1.35, 1.05, 1.3)), ovo((0, .5, -.45), (1.05, .75, 1.0)), ovo((.95, -.38, .1), (.6, .66, .8)), osso((.12, .42, 1.22), (1.2, .84, .6), .3, .26), osso((0, -.2, .8), (0, -.36, 2.4), .8, .24)], PE, .18, fuso=1, cel=.05, faces=320, pintas=[([ovo((.8, .1, 1.08), (.68, .4, .6), (0, 0, 16))], PS), ([ovo((0, -.3, 1.9), (.75, .6, 1.0))], BA), ([ovo((0, .75, 1.1), (.24, .6, .8), (12, 0, 0))], BA), olho('#ff5a1a', '#ffe08a')])
    B.massa([ovo((0, -.78, .9), (.66, .34, .9))], BO, 0, cel=.05, faces=60); B.massa([ovo((0, -1.12, .75), (.66, .26, 1.0), (4, 0, 0))], PS, 0, cel=.05, faces=70); B.massa([ovo((0, -.22, 2.58), (.27, .23, .23))], ES, 0, cel=.04, faces=40); dentes(B, [((.22, -.52, 2.15), (.05, -1, .1), {1: .5, 2: .65, 3: .85}[e], .16), ((.46, -.6, 1.5), (.1, -1, 0), .42, .13), ((.4, -1.05, 1.35), (.1, 1, .1), .4, .12)])
    B.massa([ovo((1.22, .5, -.1), (.18, .24, .22), (0, 30, -40))], PE, .1, sim=1, cel=.05, faces=40, pintas=[([ovo((1.3, .5, .05), (.11, .15, .16))], PS)])
    [B.cristal((x, y, z), (1, dy, dz), L * E3(e, .8, .95, 1.1), .2, [VD, VC, VE, '#f0e6c8'], 1, 5, base=1, cintura=.3) for x, y, z, dy, dz, L in ((1.2, .3, -.6, .4, -1, 1.1), (1.15, .55, -.1, .7, -.5, 1.0), (1.3, -.2, -.6, 0, -1, 1.1), (1.3, .2, -.1, .25, -.6, 1.05), (1.1, -.65, -.5, -.6, -1, 1.0), (1.38, -.15, -.05, -.05, -.6, 1.1), (1.32, -.5, 0, -.4, -.6, 1.0), (1.05, -.8, .05, -.9, -.5, .85))[:E3(e, 1, 4, 8)]]   # suíças de espinho
    for v in range(4):
        for s in range(-E3(e, 1, 2, 3), E3(e, 2, 3, 4)): g = s * .46 + (.23 if v % 2 else 0); B.cristal((math.sin(g) * 1.12, .15 + math.cos(g) * .97, .28 - .38 * v), (math.sin(g), math.cos(g) * 1.0, -.7 - .25 * v), E3(e, 1.1, 1.35, 1.55) - .1 * abs(s), .22, [VD, VC, VE, '#f0e6c8'], 0, 5, base=1, cintura=.3)
    return B
def guaxinim(e):
    B = Pele(); PE, PC, PS, BA, AM = '#63667c', '#888ba3', '#2a2b3b', '#cfcdd8', '#ffcf1f'; CB = ['#b5652a', '#d98a45', '#8a4a1c']; FR = '#7d4a33'
    h = E3(e, .74, .9, 1.06); w = E3(e, .92, .96, 1.05); fr = E3(e, .95, .95, 1.0)
    # magro, agachado e torto: o peso do braço de sucata puxa o ombro para baixo
    perna = curva(m([(.6, 2.3, -.3, .66), (1.35, 1.75, .55, .5), (1.2, .85, -.3, .34), (1.3, .42, -.05, .33)], w, h, fr), 5) + pe(B, 1.35 * w, .28, .3, .36, [AM, '#ffe680', '#c99810'])
    fino = curva(m([(1.15, 4.35, .1, .5), (2.1, 3.6, -.25, .36), (2.05, 2.75, .55, .33)], w, h, fr), 5); mf, gf = pata((2.05 * w, 2.5 * h, .75), (0, -1, .35), (1, 0, .3), .44 * fr)
    toco = curva(m([(-1.1, 4.1, .1, .6), (-1.85, 3.5, .0, .5), (-2.0, 3.0, .2, .46)], w, h, fr), 4)
    c = NS(l=[ovo((0, 2.45 * h, -.25), (.92 * w, .8 * h, .8)), ovo((0, 3.2 * h, -.2), (.85 * w, .8 * h, .72)), ovo((0, 4.1 * h, .05), (1.3 * w, .85 * h, .95), (0, 0, 8)), ovo((0, 4.5 * h, -.4), (1.0 * w, .55 * h, .7))] + dois(perna) + fino + mf + toco, k=.15, u=1.)
    mf_esq = [] if e > 1 else curva(m([(-2.0, 3.0, .2, .4), (-2.05, 2.5, .6, .36)], w, h, 1), 3); ge = []
    if e == 1: me, ge = pata((-2.05 * w, 2.35 * h, .8), (0, -1, .35), (1, 0, -.3), .46); c.l += mf_esq + me
    B.massa(c.l, PE, .15, cel=.065, faces=E3(e, 540, 600, 660), pintas=[([ovo((0, 3.3 * h, .7), (.72 * w, 1.15 * h, .75))], BA), ([ovo((2.05 * w, 2.3 * h, .7), (.8, .75 * h, .9)), ovo((-2.05 * w, 2.2 * h, .7), (.8, .75 * h, .9))], PS), (lambda p: p[:, 1] - .75 * h, PS)]); garra(B, gf, .44 * fr, 1.5, .33, [AM, '#ffe680', '#c99810']); garra(B, ge, .46, 1.5, .33, [AM, '#ffe680', '#c99810'])
    # braço de sucata: na 1ª fase é só uma bobina amarrada, na 3ª é maior que ele
    if e == 1:
        a, b = A(-1.85 * w, 3.4 * h, .02), A(-2.02 * w, 2.75 * h, .4); d = uni(b - a); [B.massa([aro(tuple(a + (b - a) * q), tuple(d), .55, .1)], CB[0], 0, cel=.05, faces=80) for q in (.1, .5, .9)]; B.cristal(tuple(a + A(-.5, .15, 0)), (-1, .8, -.1), .75, .2, [AM, '#fff07a', '#ffe25a'], 0, 6, base=.6, cintura=.55, tipo='luz')
    else:
        q = E3(e, 0, .78, 1.3); o = A(-1.75 * w, 4.0 * h, .05); cot = A(-1.75 * w - 1.35 * q, 3.35 * h + .15 * q, -.15); pun = A(-1.75 * w - 1.75 * q, 1.75 * q + .25, .55 + .5 * q); d = uni(pun - cot); X = uni(np.cross(d, (0, 0, 1))); Y = np.cross(d, X); L = N(pun - cot)
        B.massa([ovo(tuple(o + A(-.15, .1, 0) * q), (q * .82, q * .78, q * .8))], FR, 0, cel=.09 * q, faces=70); B.prisma(tuple(o + A(-.45, .3, .62) * q), (-.4, .3, 1), q * .42, q * .16, OU, 8); B.massa([osso(tuple(o), tuple(cot), q * .34, q * .34)], ACO[2], 0, cel=.09 * q, faces=50)
        [B.prisma(tuple(o + A(x, .72, z) * q), (x, 1, z), q * .1, q * .08, OU, 6) for x, z in ((-.5, .1), (.1, .3), (-.1, -.35))]
        B.massa([ovo(tuple(cot), (q * .56, q * .56, q * .56))], ACO[0], 0, cel=.09 * q, faces=50)
        B.massa([cil(tuple(cot + d * L * .12), tuple(pun), q * .62, q * .1)], '#454a63', 0, cel=.08 * q, faces=90, pintas=[(lambda p: np.abs((p - cot) @ d - L * .93) - q * .14, AM)]); [B.massa([aro(tuple(cot + d * L * j), tuple(d), q * .72, q * .115)], CB[i % 2], 0, cel=.07 * q, faces=100) for i, j in enumerate(E3(e, (), (.3, .45, .6, .75), (.24, .36, .48, .6, .72)))]
        for g in E3(e, (), (2.6,), (2.0, 3.1)): u = X * math.cos(g) + Y * math.sin(g); s0 = cot + d * L * .25 + u * q * .6; dd = uni(u - d * .55 + A(0, .35, 0)); B.massa([osso(tuple(s0), tuple(s0 + dd * q * 1.0), q * .15, q * .13)], ACO[2], 0, cel=.06 * q, faces=30); B.cristal(tuple(s0 + dd * q * .95), tuple(dd), q * .75, q * .27, [AM, '#fff07a', '#ffe25a'], 0, 6, base=.6, cintura=.55, tipo='luz')
        # garra de ferro com três pinças e a faísca presa nela
        B.prisma(tuple(pun + d * q * .1), tuple(d), q * .78, q * .2, ACO, 8)
        for j in range(3):
            g = j * math.tau / 3 + .5; u = X * math.cos(g) + Y * math.sin(g); p0 = pun + u * q * .52 + d * q * .15; p1 = p0 + (u * .55 + d * .45) * q * .85; B.massa([osso(tuple(p0), tuple(p1), q * .24, q * .2)], ACO[2], 0, cel=.07 * q, faces=36); B.cristal(tuple(p1 - u * q * .05), tuple(d - u * .55), q * 1.15, q * .26, ACO, 0, 5, base=.95, cintura=.3)
        raio(B, pun + d * q * 1.05, q * .42, .3); [raio(B, cot + A(x, yy, .2) * q, q * .42, g) for x, yy, g in E3(e, (), ((-.9, 1.25, .5),), ((-1.0, 1.35, .5), (-1.5, .5, 1.0)))]
    P, Gr = tira(B, c, [(.95 * w, 4.6 * h, .4), (.5 * w, 4.0 * h, .9), (-.1, 3.2 * h, .8), (-.75 * w, 2.5 * h, .3), (-.4 * w, 2.8 * h, -.9), (.5 * w, 4.0 * h, -1.0), (1.0 * w, 4.7 * h, -.3), (.95 * w, 4.6 * h, .4)], .11, '#4a3527', .06)
    for i in E3(e, (9,), (6, 11), (5, 9, 13)): q, n = P[i], Gr[i]; X = uni(np.cross(n, P[i + 1] - P[i])); z = .15; B.massa([cil(tuple(q + n * z * .9 - X * z * 1.7), tuple(q + n * z * .9 + X * z * 1.7), z, .04)], PS, 0, cel=z * .3, faces=60, pintas=[(lambda p, q=q, X=X: z * .5 - (p - q) @ X, AM)])
    B.quadro((0, 5.0 * h, .75), gira(8, 14, E3(e, 0, 5, 9)), E3(e, .92, .92, .95))
    B.massa([ovo((0, .1, 0), (1.3, 1.05, 1.15)), osso((0, -.1, .75), (0, -.4, 2.0), .8, .3), ovo((.9, -.35, .3), (.62, .62, .75)), osso((.12, .44, 1.16), (1.18, .86, .54), .3, .25)] + tufo((1.2, -.25, .1), (1, 0, -.5), 1.15, .44) + tufo((1.05, -.7, .3), (.8, -.6, -.4), .9, .34) + tufo((.85, .8, -.15), (.5, 1, -.2), 1.35, .46) + tufo((0, .95, .1), (0, .7, -.8), 1.0, .32), PE, .24, fuso=1, cel=.05, faces=380, pintas=[([ovo((0, -.55, 1.6), (1.4, .42, 1.5), (12, 0, 0)), ovo((.72, .86, .8), (.65, .22, .7), (0, 0, 20))], BA), ([ovo((.92, .08, 1.0), (.95, .42, 1.1), (0, 0, -4)), ovo((1.8, -.25, -.1), (.8, .32, .8), (0, 0, -8))], PS), ([ovo((1.1, 1.5, .1), (.2, .5, .3), (0, 0, -26))], '#8a5a70'), ([ovo((1.5, 2.2, -.4), (.5, .45, .6))], PS), olho('#ffb400', '#fff3b0', c=(.76, .16, 1.05))])
    B.massa([osso((0, -.72, .5), (0, -.7, 1.55), .5, .24)], BO, 0, cel=.05, faces=50); B.massa([osso((0, -1.02, .3), (0, -.98, 1.5), .48, .22)], BA, 0, cel=.05, faces=60); B.massa([ovo((0, -.3, 2.2), (.29, .24, .24))], ES, 0, cel=.04, faces=40); dentes(B, [((.25, -.6, 1.65), (.05, -1, .1), E3(e, .5, .62, .75), .14), ((.46, -.6, 1.25), (.1, -1, 0), .38, .11), ((.36, -.92, 1.4), (.1, 1, .1), .36, .1)])
    if e > 1:   # óculos de solda na testa; no adulto uma lente desce sobre o olho
        B.massa([aro((0, .74, -.1), (0, 1, -.35), 1.24, .13)], '#4a3527', 0, cel=.05, faces=90)
        for s in ((1, -1) if e == 2 else (1,)): B.prisma((s * .5, 1.16, .85), (s * .1, .55, 1), .42, .18, CB, 8); B.prisma((s * .52, 1.26, 1.03), (s * .1, .55, 1), .3, .05, ['#5fe6d0', '#a8fff0'], 8)
        if e == 3: n = (-.5, .06, 1); B.massa(curva([(-.95, .75, .6, .09), (-1.0, .55, 1.1, .09), (-.85, .35, 1.3, .09)], 3), ACO[2], 0, cel=.045, faces=30); B.prisma((-.8, .16, 1.32), n, .52, .24, CB, 8); B.prisma((-.9, .175, 1.52), n, .37, .05, ['#ff5a2a', '#ff8a3a'], 8); B.prisma((-.93, .18, 1.6), n, .14, .04, ['#fff3b0'], 6)
    B.quadro(); r = .62; H0 = 4.6 * h
    Tz = E3(e, [(0, .42, 0, .42), (0, .3, -.85, .6), (0, .3, -1.7, .7), (0, .5, -2.3, .66), (0, .74, -2.4, .54), (0, .95, -2.15, .42)], [(0, .44, 0, .45), (0, .3, -.9, .7), (0, .28, -1.95, .86), (0, .45, -2.75, .88), (0, .7, -3.05, .78), (0, .95, -2.9, .64), (0, 1.15, -2.4, .5)], [(0, .44, 0, .48), (0, .28, -.9, .78), (0, .24, -2.1, 1.0), (0, .4, -3.2, 1.08), (0, .68, -3.8, 1.02), (0, .98, -3.7, .88), (0, 1.25, -3.1, .74), (0, 1.42, -2.3, .6)])
    p, z = cauda(B, [(x, y * H0, -.8 + dz * r, R * r) for x, y, dz, R in Tz], r, PE, PC, PS, AM, CB); [raio(B, p + A(x * r, y * r, 0), r * .75, g) for x, y, g in E3(e, [(.7, .5, -.6)], [(.9, .4, -.8), (-.9, .4, .8)], [(1.2, .3, -.9), (-1.2, .3, .9), (0, 1.1, .1)])]
    return B
def gamba(e):
    B = Pele(); PE, PC, PS, BR, V1, V2, V3 = '#453c70', '#645a9c', '#231d40', '#d9d3e6', '#6cc41c', '#b8f03c', '#3c7a1a'; GA = [V1, V2, '#4f9a18', '#dcff8a', '#8ade28']; GV = ['#dcefb0', '#f6ffe0', '#8fc23a']
    h = E3(e, .62, .86, 1.12); w = E3(e, .9, 1.02, 1.28); fr = E3(e, .92, 1.12, 1.5)
    # alto e fino, na ponta dos pés como um lobo, braço comprido, cintura fina
    perna = curva(m([(.6, 3.3, -.2, .74), (1.05, 2.4, .55, .54), (.9, 1.2, -.55, .32), (1.0, .45, -.15, .32)], w, h, E3(e, .92, .96, 1.1)), 6) + pe(B, 1.02 * w, .27, .25, .36) + tufo((1.05 * w, 2.4 * h, .1), (.3, -.2, -1), .9, .3)
    bR = curva(m([(1.2, 5.75, 0, .5), (2.05, 4.7, -.35, .36), (2.15, 3.55, .45, .33)], w, h, fr), 5); bL = curva(m([(-1.2, 5.75, 0, .5), (-2.2, 4.85, -.2, .36), (-2.35, 3.8, .85, .33)], w, h, fr), 5); m1, g1 = pata((2.15 * w, 3.3 * h, .6), (.05, -1, .3), (1, 0, .3), .44 * fr); m2, g2 = pata((-2.35 * w, 3.6 * h, 1.05), (.05, -.95, .45), (1, 0, -.3), .44 * fr)
    c = NS(l=[ovo((0, 3.5 * h, -.15), (.85 * w, .75 * h, .74)), ovo((0, 4.4 * h, -.1), (.72 * w, .8 * h, .62)), ovo((0, 5.45 * h, .05), (1.25 * w, .95 * h, .95))] + dois(perna + tufo((2.1 * w, 4.7 * h, -.45), (.4, .5, -1), .8, .24)) + bR + bL + m1 + m2, k=.14, u=1.)
    B.massa(c.l, PE, .14, cel=.065, faces=E3(e, 540, 620, 700), pintas=[([ovo((0, 4.6 * h, .7), (.62 * w, 1.5 * h, .7))], '#8a7fae'), (lambda p: np.maximum(np.abs(p[:, 0]) - .3, p[:, 2] + .35), BR), (lambda p: p[:, 1] - .8 * h, PS), ([ovo((2.15 * w, 3.2 * h, .6), (.75, .8 * h, .9)), ovo((-2.35 * w, 3.5 * h, 1.05), (.75, .8 * h, .9))], PS)]); [garra(B, g, .44 * fr, E3(e, 1.6, 1.75, 1.75), .33, GV) for g in (g1, g2)]
    # gola de pelo arrepiado
    y = 6.0 * h; B.massa([aro((0, y, .1), (0, 1, .25), .85 * w, .34)] + sum([tufo((math.sin(g) * 1.0 * w, y - .05, .1 + math.cos(g) * .9), (math.sin(g), -.45 if i % 2 else -.15, math.cos(g)), E3(e, .75, .9, 1.15), .3) for i, g in enumerate(np.arange(11) * math.tau / 11)], []), PC, .1, cel=.065, faces=220)
    # frascos de gás no cinto, cada fase leva mais
    if e > 1:
        yc = 3.75 * h; B.massa([aro((0, yc, -.12), (0, 1, 0), .9 * w, .15)], '#5a3d28', 0, cel=.055, faces=120)
        for g in E3(e, (), (.75, -.75), (.55, -.55, 1.35, -1.35)): a = A(math.sin(g) * E3(e, 0, 1.12, 1.18) * w, yc + .2, -.12 + math.cos(g) * E3(e, 0, 1.12, 1.28)); R = E3(e, 0, .28, .38); B.massa([cil(tuple(a), tuple(a + A(math.sin(g) * .15, -1.05, math.cos(g) * .1)), R, .08)], V1, 0, cel=.055, faces=60, pintas=[(lambda p, a=a: np.abs(p[:, 1] - a[1] + .55) - .1, '#e0a52e')]); B.prisma(tuple(a + A(0, .08, 0)), (0, 1, 0), R * .6, .12, ACO, 8)
    B.quadro((0, 6.55 * h, E3(e, .8, .95, 1.25)), gira(10, 14, 0), E3(e, .98, 1.02, 1.14))
    B.massa([ovo((0, .1, 0), (1.28, 1.04, 1.15)), osso((0, -.1, .75), (0, -.42, 1.85), .82, .38), ovo((.88, -.35, .3), (.62, .62, .75)), osso((.12, .44, 1.18), (1.18, .86, .54), .3, .25)] + tufo((1.1, -.3, .1), (1, -.1, -.55), 1.2, .44) + tufo((.95, -.7, .3), (.65, -.75, -.4), .95, .36) + tufo((.8, .75, -.15), (.6, 1, -.35), 1.35, .44) + tufo((0, .95, .3), (0, .8, -.6), 1.4, .36), PE, .2, fuso=1, cel=.05, faces=380, pintas=[([ovo((0, 1.0, .6), (.3, 1.1, 1.7), (12, 0, 0))], BR), ([ovo((.86, .14, 1.0), (.7, .44, .6), (0, 0, 14))], PS), ([ovo((1.12, 1.45, -.05), (.18, .5, .28), (0, 0, -30))], '#7a4a90'), olho('#4fd012', '#eaffb0', c=(.82, .22, 1.05), fenda=1)])
    if e == 1:   # filhote: focinho à mostra, dente e baba verde
        B.massa([osso((0, -.72, .5), (0, -.72, 1.5), .5, .24)], BO, 0, cel=.05, faces=50); B.massa([osso((0, -1.02, .3), (0, -1.0, 1.45), .48, .22)], PE, 0, cel=.05, faces=60); B.massa([ovo((0, -.28, 2.12), (.29, .24, .24))], ES, 0, cel=.04, faces=40); dentes(B, [((.25, -.62, 1.6), (.05, -1, .1), .55, .15), ((.46, -.62, 1.2), (.1, -1, 0), .38, .11), ((.36, -.94, 1.35), (.1, 1, .1), .36, .1)])
    else:
        B.massa([osso((0, -.42, 1.3), (0, -.52, 2.0), .76, .58)], ACO[2], 0, cel=.05, faces=90); B.prisma((0, -.5, 2.55), (0, -.14, 1), .56, .16, ACO, 8); [B.prisma((x, -.5 + yy, 2.73), (0, -.14, 1), .12, .03, [ES], 6) for x, yy in ((0, 0), (.27, 0), (-.27, 0), (.14, .24), (-.14, .24), (.14, -.24), (-.14, -.24))]; B.prisma((.92, -.8, 1.8), (.75, -.35, .8), .5, .34, ACO, 8, 0, 1); B.prisma((1.2, -.93, 2.08), (.75, -.35, .8), .36, .06, [V1, V2], 8, 0, 1); B.massa(curva([(.7, -.45, 1.3, .1), (1.3, -.5, .5, .1), (1.25, -.4, -.6, .1)], 4), ES, 0, sim=1, cel=.045, faces=50)
    B.quadro()
    # a cauda começa em pelo e se desmancha numa nuvem de gás, que sobe por cima dele e desce rodeando o corpo
    W = E3(e, .72, 1.05, 1.5); H0 = E3(e, 4.4, 6.2, 8.2); y0 = 3.3 * h; z0 = E3(e, -.7, -.75, -.9); GC, GL, GS = '#93cf3f', '#cdf279', '#5d9c33'
    B.massa(curva([(0, y0, z0, W * .42), (0, y0 - W * .3, z0 - W * 1.0, W * .7), (0, y0 + H0 * .14, z0 - W * 2.0, W * .95), (0, y0 + H0 * .3, z0 - W * 2.25, W * .7)], 6) + sum([tufo((x * W, y0 + H0 * q, z0 - W * z), (x, .5, -.8), W * 1.1, W * .4) for q, z, x in ((.0, 1.7, .4), (.0, 1.7, -.4), (.1, 2.6, 0), (.16, 2.1, .6), (.16, 2.1, -.6))], []), PE, W * .16, cel=W * .085, faces=200, pintas=[(lambda p: np.maximum(np.abs(p[:, 0]) - W * .3, p[:, 2] - z0 + W * 1.6), BR)])
    # gás meio transparente (gas.js): nasce na ponta da cauda, sobe por trás e desce em espiral cercando o bicho; cada fase sobe mais. Na frente fica ralo para o corpo aparecer
    rg = np.random.default_rng(4); G = []; bota = lambda x, y, z, r, a=1.: G.append([round(float(v), 3) for v in (x + rg.normal() * r * .12, max(y + rg.normal() * r * .1, r * .4), z + rg.normal() * r * .12, r, a)])
    R0 = E3(e, 1.75, 2.2, 3.1); K = E3(e, 11, 16, 24)
    for i in range(K): u = i / (K - 1); bota(math.sin(u * 5.5) * W * .5, y0 + H0 * (.2 + .72 * u), z0 - W * (2.2 - 1.7 * u ** 1.5), W * (1.1 - .55 * u), 1.1 - .5 * u)
    # fita contínua em espiral: baforadas bem juntas, larga embaixo e afinando até sumir
    voltas = E3(e, .85, 1.5, 2.05); alt = E3(e, 1.5, 4.2, 7.8); n = E3(e, 30, 62, 110)
    for i in range(n): u = i / (n - 1); g = math.pi + .6 + u * voltas * math.tau; f = .5 + .5 * math.cos(g); R = R0 * (1.08 - .16 * u); bota(math.sin(g) * R, W * .4 + alt * u, math.cos(g) * R * .95 - .2, W * (.86 - .42 * u) * (1 - .22 * f), (1.0 - .4 * u) * (1 - (.12 if alt * u < 4.6 * h else .7) * f))
    n = E3(e, 14, 18, 22)
    for i in range(n): g = i * math.tau / n; f = .5 + .5 * math.cos(g); bota(math.sin(g) * R0 * 1.1, W * .4, math.cos(g) * R0 * 1.05 - .2, W * (.95 - .3 * f), .9 - .3 * f)
    # véu ralo em volta do corpo todo, atrás dele
    for i in range(E3(e, 3, 8, 14)): u = i / E3(e, 3, 8, 14); bota((-1) ** i * R0 * (.95 - .35 * u), W * .9 + alt * .95 * u, -W * .9, W * 1.15, .75)
    B.out.append(dict(gas=G))
    return B
if __name__ == '__main__': globals()[sys.argv[2]](int(sys.argv[3])).salva(sys.argv[1])
