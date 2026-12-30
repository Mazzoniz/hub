"""As outras 5 famílias no jeito aprovado do Morsaco: em pé, brutamontes, cabeça baixa entre os ombros, roupa de couro com fivela e o elemento rasgando os ombros. 3 evoluções.
python curios3.py saida.json toupeira|chaleira|cacto|guaxinim|gamba 1|2|3  (ver com FOLGA=-1.1)"""
import sys; from types import SimpleNamespace as NS; from pele import *; from morsaco import pata
MF = ['#e9dfc6', '#fff8e6', '#cdbf9e']; BO = '#2a1420'; ES = '#1f1a28'; OU = ['#e0a52e', '#e0a52e', '#f3c65a', '#a87118']; ACO = ['#8b95aa', '#aab4c8', '#6b7488', '#c4ccdc']; VD, VC, VE = '#2f8a45', '#5cb84e', '#1c5732'; FL = ['#d93f80', '#f07aa8', '#a82a60']
def olho(iris, branco, c=(.8, .2, 1.05), r=.47, **k): return (Olho(c, (.5, .02, 1), r, iris, .5, .04, branco=branco, alto=.62, olha=(-.05, -.1), borda=.16, **k), 0)
def dentes(B, l, cor=MF, sim=1): [B.cristal(a, d, L, r, cor, sim, 4, base=1, cintura=.22) for a, d, L, r in l]
# medidas do corpo do Morsaco por fase: barriga, peito, corcunda, perna, pé, ombro, peitoral, braços (direito e esquerdo), mãos, punhos, cinto e cabeça
D = {1: dict(b=(1.75, 1.3, 1.3, 1.25, -.1), p=(2.55, 1.35, .85, 1.0, .05), c=None, L=[(.7, 1.05, 0, .62), (.98, .6, .2, .5), (.95, .35, .1, .42)], f=(1.0, .2, .5, .36), o=None, t=None, aR=[(1.05, 2.6, .05, .5), (1.8, 2.2, .1, .43), (1.95, 1.6, .5, .4)], aL=[(-1.05, 2.6, .05, .5), (-1.95, 2.3, .15, .43), (-2.12, 1.75, .7, .4)], hR=((1.95, 1.45, .55), (.12, -1, .35)), hL=((-2.1, 1.6, .8), (.1, -.9, .55)), r=.42, ci=(.98, 0, 1.24, 1.14, .17), cab=(3.2, .75, .82), faces=420, k=.14, cel=.06, u=1.),
     2: dict(b=(2.8, 1.65, 1.65, 1.5, 0), p=(4.2, 1.85, 1.2, 1.35, .05), c=(4.6, 1.4, .9, 1.0, -.6), L=[(.95, 1.6, 0, .95), (1.3, .85, .3, .68), (1.25, .45, .15, .55)], f=(1.35, .26, .65, .48), o=(1.85, 4.55, 0, .85, .78, .82), t=(.8, 4.0, .95, .85, .55, .5), aR=[(2.0, 4.5, 0, .78), (2.95, 3.6, .05, .7), (3.1, 2.7, .7, .62)], aL=[(-2.0, 4.5, 0, .78), (-3.15, 3.8, .2, .7), (-3.38, 2.95, 1.2, .62)], hR=((3.15, 2.35, .85), (.1, -1, .3)), hL=((-3.35, 2.65, 1.4), (.12, -.9, .55)), r=.66, ci=(1.85, 0, 1.66, 1.5, .25), cab=(5.15, 1.35, .94), faces=560, k=.16, cel=.075, u=1.4),
     3: dict(b=(3.7, 2.3, 2.2, 2.05, .1), p=(6.0, 2.75, 1.7, 1.9, .1), c=(7.0, 2.2, 1.35, 1.5, -.9), L=[(1.35, 2.0, 0, 1.3), (1.9, 1.1, .35, .98), (1.85, .55, .2, .8)], f=(2.0, .36, .85, .7), o=(3.15, 6.8, -.1, 1.5, 1.35, 1.4), t=(1.2, 5.75, 1.45, 1.25, .85, .7), aR=[(3.4, 6.7, 0, 1.3), (5.0, 5.2, 0, 1.15), (5.3, 3.5, .8, 1.05)], aL=[(-3.4, 6.7, 0, 1.3), (-5.3, 5.5, .2, 1.15), (-5.7, 3.9, 1.6, 1.05)], hR=((5.35, 2.9, 1.0), (.08, -1, .28)), hL=((-5.65, 3.3, 1.9), (.12, -.9, .55)), r=1.12, ci=(2.45, .1, 2.4, 2.02, .4), cab=(6.75, 2.3, 1.18), faces=760, k=.2, cel=.1, u=2.15)}
def corpo(e, W=1, G=1, H=0, Q=1, M=1, PL=1, AL=1):
    """Corpo em pé: W largura do tronco, G barriga, H perna mais alta, Q grossura do braço, M mão, PL grossura da perna, AL comprimento do braço. Devolve as formas e os lugares de tudo que se pendura nele"""
    d = NS(**D[e]); H *= d.u; ys = d.aR[0][1]; ax = lambda x: x + (1 if x > 0 else -1) * d.aR[0][0] * (W - 1); ay = lambda y: ys - (ys - y) * AL + H
    b, p, c = d.b, d.p, d.c; l = [ovo((0, b[0] + H, b[4]), (b[1] * W * G, b[2], b[3] * G)), ovo((0, p[0] + H, p[4]), (p[1] * W, p[2], p[3]))]
    if c: l.append(ovo((0, c[0] + H, c[4]), (c[1] * W, c[2], c[3])))
    f = d.f; pf, gf = pata((f[0] * W, f[1] + f[3] * .15, f[2] * .6), (0, -.12, 1), (1, 0, 0), f[3] * PL); L = [(x * W, y + H * y / d.L[0][1], z, r * PL) for x, y, z, r in d.L]; l += dois(curva(L, 4) + pf)
    if d.o: o = d.o; l += dois([ovo((o[0] * W, o[1] + H, o[2]), (o[3] * Q, o[4] * Q, o[5] * Q)), ovo((d.t[0] * W, d.t[1] + H, d.t[2]), d.t[3:], (0, 14, 6))])
    aR, aL = ([(ax(x), ay(y), z, r * Q) for x, y, z, r in a] for a in (d.aR, d.aL)); hR, hL = (((ax(h[0][0]), ay(h[0][1]), h[0][2]), h[1]) for h in (d.hR, d.hL)); R = d.r * M
    m1, g1 = pata(*hR, (1, 0, .3), R); m2, g2 = pata(*hL, (1, 0, -.35), R); l += curva(aR, 6) + curva(aL, 6) + m1 + m2
    ci = (d.ci[0] + H, d.ci[1], d.ci[2] * W * (1 + (G - 1) * .7), d.ci[3] * (1 + (G - 1) * .7), d.ci[4])
    def punho(a, t): p, q = A(*a[1]), A(*a[2]); return p[:3] + (q - p)[:3] * t, uni((q - p)[:3]), p[3] + (q - p)[3] * t
    return NS(l=l, g=(g1, g2), gf=gf, R=R, rf=f[3] * PL, ci=ci, cab=(0, d.cab[0] + H, d.cab[1]), kc=d.cab[2], bracos=(aR, aL), punho=punho, H=H, W=W, u=d.u, faces=d.faces, k=d.k, cel=d.cel, d=d, om=A((d.o or (1.15, 2.7, 0))[0] * W, (d.o or (1.15, 2.7, 0))[1] + H, 0), cos=(p[0] + H, p[2], p[3]))
def patas(B, c, cor=MF, L=1.05, gr=.33, pes=1):
    for g in c.g: [B.cristal(tuple(p - d * c.R * .1), tuple(d + A(0, 0, .25)), c.R * L, c.R * gr, cor, 0, 5, base=.95, cintura=.25) for p, d in g]
    if pes: [B.cristal(tuple(p * A(s, 1, 1)), tuple(d * A(s, 1, 1) + A(0, -.1, 0)), c.rf * .75, c.rf * .3, cor, 0, 5, base=.95, cintura=.25) for p, d in c.gf for s in (1, -1)]
def couro(B, c, t, larg, cor, friso, gr=1, so=None):
    """Tira de couro nos antebraços, como a do Morsaco"""
    for n, a in enumerate(c.bracos):
        if so is not None and n != so: continue
        p, d, r = c.punho(a, t); w = larg * c.u; B.massa([cil(tuple(p - d * w), tuple(p + d * w), r * gr * (1.32 if c.u == 1 else 1.18), .08)], cor, 0, cel=.06 * c.u ** .5, faces=90, pintas=[(lambda P, p=p, d=d: np.abs((P - p) @ d) - w * .25, friso)])
def cinto(B, c, cor, e, tachas=OU):
    y, z, rx, rz, h = c.ci; P = [(rx * math.sin(t), y - .1 * math.cos(t) * e, z + rz * math.cos(t)) for t in np.linspace(0, math.tau, 17)]; B.massa([osso(P[i], P[i + 1], h, h) for i in range(16)], cor, 0, cel=.07, faces=220)
    if e == 3:
        for s in (.66, 1.12): n = uni(A(math.sin(s) / rx, 0, math.cos(s) / rz)); B.prisma(tuple(A(rx * math.sin(s), y - .1 * math.cos(s) * e, z + rz * math.cos(s)) + n * h * .8), tuple(n), .4, .1, tachas, 6, 0, 1)
    return A(0, y - .1 * e, z + rz + h * .5), {1: .5, 2: .66, 3: 1.0}[e]
def pinta_pe(c, cor, h=.5, z=-9): return (lambda p: np.maximum(p[:, 1] - h * c.u, z * c.u - p[:, 2]), cor)
def barriga(c, cor, e): b = c.d.b; return ([ovo((0, b[0] + c.H - .15 * c.u, .75 * c.u), (b[1] * c.W * .73, b[2] * .84, .8 * c.u))], cor)
def cicatriz(c, cor): u = c.u; y = c.d.p[0] + c.H; return [(risco([(s * .62 * u, y - .45 * u, .95 * u), (s * .06 * u, y - .32 * u, 1.05 * u)], .035 * u), cor) for s in (1, -1)]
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
    B = Pele(); PE, PC, PS, BA = '#74404f', '#94576a', '#4a2734', '#b08a7c'; RS, RE = '#d98a80', '#a8564f'; AM = ['#f0a02c', '#ffd878', '#c06f18', '#ffbe48', '#e08a20']; CO, CE = '#8a5a30', '#5a3719'; CP = ['#e2a81f', '#f4c544', '#b57d14']
    c = corpo(e, W=1.06, Q=1.08, M=1.2, PL=.95, H={1: .12, 2: .1, 3: .2}[e], AL={1: .97, 2: .93, 3: .85}[e]); u = c.u; dentro = [([ovo(tuple(p + d * c.R * .3), (c.R * 1.9, c.R * 1.25, c.R * 1.9)) for p, d in (g[1] for g in c.g)], RS)]
    B.massa(c.l + curva([(0, 1.0 * u, -.9 * u, .5 * u), (0, .45 * u, -1.6 * u, .26 * u), (0, .5 * u, -2.2 * u, .06)], 4), PE, c.k, cel=c.cel, faces=c.faces, pintas=[barriga(c, BA, e), pinta_pe(c, RS, .42)] + dentro + cicatriz(c, PS))
    patas(B, c, L={1: 1.7, 2: 1.8, 3: 1.75}[e], gr=.42); couro(B, c, .52, .2, CO, CE); f, r = cinto(B, c, CE, e)
    # fivela: lanterna de mineiro
    B.prisma(tuple(f), (0, 0, 1), r, .14, OU, 8, math.pi / 8); B.prisma(tuple(f + A(0, 0, .14)), (0, 0, 1), r * .7, .1 * u, ACO, 8, math.pi / 8); B.cristal(tuple(f + A(0, 0, .16)), (0, 0, 1), r * .5, r * .5, AM, 0, 6, base=1, cintura=.4, tipo='luz')
    if e > 1: [B.massa(curva([(s * .75 * u, c.ci[0], 1.05 * u, .1 * u), (s * .85 * u, c.d.p[0] + c.H, 1.02 * u, .1 * u), (s * .95 * u, c.d.p[0] + c.H + .8 * u, .3 * u, .1 * u), (s * .6 * u, c.d.p[0] + c.H, -1.0 * u, .1 * u)], 4), CE, 0, cel=.06 * u, faces=70) for s in ()]
    B.quadro(c.cab, gira(6, 15, 0), c.kc)
    B.massa([ovo((0, .1, -.1), (1.4, 1.05, 1.35)), ovo((0, .5, -.45), (1.05, .75, 1.0)), ovo((1.0, -.35, .1), (.62, .72, .8)), osso((.12, .42, 1.22), (1.22, .82, .62), .3, .26), osso((0, -.3, .8), (0, -.32, 1.75), .82, .5), ovo((.38, -.62, 1.25), (.42, .3, .5))], PE, .18, fuso=1, cel=.05, faces=320, pintas=[([ovo((.8, .1, 1.1), (.68, .4, .6), (0, 0, 16))], PS), ([ovo((0, -.45, 1.75), (.95, .42, .8))], BA), olho('#29b6ff', '#e8fbff')])
    B.massa([ovo((0, -.85, .85), (.72, .36, .8))], BO, 0, cel=.05, faces=60); B.massa([ovo((0, -1.2, .7), (.74, .27, .92), (6, 0, 0))], BA, 0, cel=.05, faces=70); dentes(B, [((.19, -.72, 1.72), (0, -1, .12), {1: .55, 2: .7, 3: .85}[e], .19), ((.56, -.72, 1.35), (.12, -1, 0), .42, .13), ((.42, -1.1, 1.3), (.1, 1, .12), .36, .11)])
    for i in range(9): t = i * math.tau / 9 + .17; B.cristal((.2 * math.cos(t), -.2 + .2 * math.sin(t), 2.18), (math.cos(t), math.sin(t), .55), {0: .58, 1: .46}[i % 2], .165, ['#f08a92', '#ffc0bc', '#c25a68'], 0, 4, base=1, cintura=.45)
    B.massa([ovo((0, -.2, 2.2), (.32, .3, .24))], RE, 0, cel=.04, faces=40)
    if e == 1: B.massa([aro((0, .62, -.1), (0, 1, -.15), 1.3, .15)], CE, 0, cel=.05, faces=90)
    else: B.massa([ovo((0, .75, -.15), (1.55, 1.15, 1.6), (-12, 0, 0))], CP[0], 0, cel=.06, faces=110, menos=[caixa((0, -.6, 0), (4, 1.42, 4), (-12, 0, 0))], km=.03, pintas=[([caixa((0, 1.6, 0), (.2, 1.0, 3))], CP[2])]); B.massa([ovo((0, .86, .05), (1.72, .13, 1.85), (-12, 0, 0))], CP[2], 0, cel=.05, faces=70)
    y, z = {1: (.85, 1.12), 2: (1.5, 1.42), 3: (1.5, 1.42)}[e]; B.prisma((0, y, z), (0, .2, 1), .46, .2 if e > 1 else .26, ACO, 8); B.prisma((0, y + .05, z + .28), (0, .2, 1), .38, .06, ['#fff3a0'], 8, tipo='luz') if 0 else B.prisma((0, y + .05, z + .28), (0, .2, 1), .38, .06, ['#fff3a0'], 8)
    if e == 3: [B.cristal(a, d, L, r, AM, 0, 6, base=.8, cintura=.5) for a, d, L, r in (((.75, 1.45, -.3), (.5, 1, -.2), 1.3, .34), ((.2, 1.7, -.7), (.1, 1, -.5), 1.6, .4), ((1.15, 1.2, -.7), (.9, .8, -.5), 1.0, .28))]
    B.quadro(); minerio(B, c, e, AM); return B
def minerio(B, c, e, cores, tipo='pele'):
    """Cristais do elemento rasgando ombros e costas: nada no filhote além das costas, muito no adulto"""
    H, W = A(0, c.H, 0), A(c.W, 1, 1)
    L = {1: [((.6, 3.1, -.6), (.4, 1, -.8), .7, .24, 1), ((0, 3.2, -.75), (0, .9, -1), .95, .3, 0)], 2: [((2.0, 5.0, -.3), (.6, 1, -.5), 1.4, .4, 1), ((1.3, 5.1, -.8), (.3, .9, -.9), 1.4, .38, 1), ((0, 5.1, -1.3), (0, .8, -1), 1.3, .4, 0)], 3: [((3.2, 7.9, -.4), (.35, 1, -.3), 2.7, .74, 1), ((4.2, 7.5, -.4), (.95, .9, -.4), 2.0, .6, 1), ((2.2, 8.0, -1.0), (.1, 1, -.7), 2.3, .62, 1), ((3.4, 7.1, -1.3), (.6, .55, -1), 1.8, .55, 1), ((0, 7.9, -1.8), (0, .9, -1), 2.2, .66, 0), ((0, 6.2, -2.2), (0, .5, -1), 1.8, .58, 0)]}[e]
    for a, d, l, r, s in L: B.cristal(tuple(A(*a) * W + H), d, l, r, cores, s, 6, base=.85, cintura=.5, tipo=tipo)
def vapor(B, p, d, s, n, e):
    p, d = A(*p), uni(A(*d)); q = [ovo(tuple(p + d * s * (.45 + i * .85) + A((-1) ** i * .22 * s, 0, 0)), (s * t,) * 3) for i, t in enumerate((.5, .72, .62, .45)[:n])]; f = p + d * s * (.45 + (n - 1) * .85); B.massa(q + tufo(tuple(f), tuple(d), s * 1.1, s * .36), '#e6f1f8', .1 * s, cel=.09 * s + .02, faces=60 * n)
def chaleira(e):
    B = Pele(); PE, PC, PS, BA = '#23757f', '#3f9da3', '#124650', '#7fb8b4'; BR = ['#ff8a2a', '#ffd24a', '#e8601c']
    c = corpo(e, W=1.1, G=1.14, Q=1.14, M=1.1, PL=1.3, AL=.97); u = c.u
    B.massa(c.l + curva([(0, 1.4 * u, -1.0 * u, .3 * u), (0, .9 * u, -1.6 * u, .12 * u), (.1 * u, .4 * u, -1.75 * u, .09 * u)], 4), PE, c.k, cel=c.cel, faces=c.faces, pintas=[barriga(c, BA, e), pinta_pe(c, PS, .3)] + cicatriz(c, PS))
    # unhas largas de elefante, sem garra
    for g in c.g: [B.massa([ovo(tuple(p + d * c.R * .16 + A(0, 0, c.R * .18)), (c.R * .3, c.R * .3, c.R * .24))], MF[0], 0, cel=c.R * .1, faces=36) for p, d in g]
    [B.massa([ovo(tuple(p * A(s, 1, 1) + A(0, -.02, c.rf * .2)), (c.rf * .3, c.rf * .3, c.rf * .24))], MF[0], 0, cel=c.rf * .12, faces=30) for p, d in c.gf for s in (1, -1)]
    couro(B, c, .55, .24, OU[0], OU[3]); f, r = cinto(B, c, '#5c3420', e)
    # fivela: porta da caldeira, com o fogo aparecendo na grade
    B.prisma(tuple(f), (0, 0, 1), r * 1.08, .16, ACO, 8, math.pi / 8); B.prisma(tuple(f + A(0, 0, .15)), (0, 0, 1), r * .76, .06, BR, 8, math.pi / 8); [B.facetas([A(*f) + A(x + dx, dy, .2 + dz) for dz in (0, .1 * u) for dx, dy in ((-r * .07, -r * .7), (r * .07, -r * .7), (r * .07, r * .7), (-r * .07, r * .7))], [[3, 2, 1, 0], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]], ACO[2], 0) for x in (-r * .36, 0, r * .36)]
    B.quadro(c.cab, gira(6, 15, 0), c.kc)
    T = {1: [(0, -.2, .9, .72), (0, -.95, 1.55, .5), (0, -1.75, 1.75, .4), (0, -2.0, 2.3, .34), (0, -1.6, 2.65, .32)], 2: [(0, -.2, .9, .78), (0, -1.0, 1.65, .56), (0, -2.0, 1.85, .45), (0, -2.45, 2.5, .39), (0, -1.95, 3.0, .37)], 3: [(0, -.2, .9, .84), (0, -1.0, 1.7, .62), (0, -2.1, 1.95, .5), (0, -2.8, 2.6, .44), (0, -2.3, 3.3, .42)]}[e]; fim = A(*T[-1][:3]); d = uni(fim - A(*T[-2][:3]))
    B.massa([ovo((0, .1, -.1), (1.4, 1.1, 1.3)), ovo((0, .55, -.35), (1.1, .75, 1.0)), ovo((.9, -.45, .2), (.66, .7, .85)), osso((.12, .46, 1.18), (1.24, .86, .58), .32, .28)] + curva(T, 5), PE, .18, fuso=1, cel=.055, faces={1: 380, 2: 420, 3: 460}[e], pintas=[([ovo((.82, .1, 1.05), (.68, .42, .6), (0, 0, 16))], PS), olho('#ff6a14', '#ffd84a', c=(.84, .2, 1.0))] + [(risco([(0, q[1] + .5, q[2] + .1), (.42, q[1] + .25, q[2] + .1), (.55, q[1] - .1, q[2])], .05, 1), PS) for q in T[1:4]])
    B.massa([aro(tuple(fim), tuple(d), T[-1][3] * 1.14, .13)], OU[0], 0, cel=.045, faces=90); B.massa([cil(tuple(fim - d * .1), tuple(fim + d * .07), T[-1][3] * .95, .02)], ES, 0, cel=.05, faces=30); vapor(B, fim + d * .1, d * .5 + A(0, .7, .5), .34, {1: 1, 2: 2, 3: 2}[e], e)
    # presas com ponteira de latão
    L = {1: .8, 2: 1.5, 3: 2.3}[e]; q = {1: .2, 2: .28, 3: .4}[e]; B.massa(curva([(.68, -.75, 1.05, q), (.95, -1.2, 1.1 + L * .5, q * .85), (.9, -1.05 + L * .1, 1.1 + L, .04)], 5), MF[0], 0, sim=1, cel=.045, faces=60); B.massa([aro((.78, -.92, 1.25), (.3, -.6, 1), q * 1.08, .09)], OU[0], 0, sim=1, cel=.04, faces=50)
    B.massa([osso((.9, .35, -.2), (1.7, .4, -.5), .32, .26), ovo((1.95, -.15, -.5), (1.0, 1.25, .2), (0, 30, 12)), ovo((2.2, -1.0, -.4), (.5, .6, .16), (0, 30, 20))], PE, .12, sim=1, cel=.06, faces=80, pintas=[([ovo((2.05, -.15, -.2), (.66, .85, .35), (0, 30, 12))], PC)])
    # tampa de chaleira na cabeça, com puxador
    B.prisma((0, .98, -.3), (0, 1, -.22), 1.12, .2, OU, 10); B.massa([ovo((0, 1.1, -.35), (.95, .55, .95), (-12, 0, 0))], ACO[2], 0, cel=.06, faces=60, menos=[caixa((0, .5, -.3), (3, .6, 3), (-12, 0, 0))], km=.03); B.prisma((0, 1.6, -.45), (0, 1, -.22), .2, .16, OU, 8); B.cristal((0, 1.72, -.48), (0, 1, -.22), .5, .3, BR if e == 3 else OU, 0, 6, base=.6, cintura=.65)
    B.quadro()
    # chaminés de latão saindo dos ombros
    H, W = A(0, c.H, 0), A(c.W, 1, 1)
    for a, dd, L, r in {1: [((.55, 2.95, -.75), (.3, 1, -.6), .75, .2)], 2: [((1.9, 4.85, -.35), (.5, 1, -.4), 1.25, .34), ((.95, 5.0, -1.0), (.2, 1, -.8), 1.1, .28)], 3: [((3.3, 7.7, -.4), (.45, 1, -.3), 2.0, .6), ((2.0, 7.9, -1.3), (.15, 1, -.7), 2.0, .5), ((4.4, 7.0, -.6), (1, .75, -.4), 1.3, .42)]}[e]:
        a = A(*a) * W + H; dd = uni(A(*dd)); t = a + dd * L; B.massa([osso(tuple(a - dd * .3 * u), tuple(t), r * 1.05, r * .85)], ACO[2], 0, sim=1, cel=r * .22, faces=60); B.prisma(tuple(t - dd * r * .15), tuple(dd), r * 1.35, r * .5, OU, 8, 0, 1); B.prisma(tuple(t + dd * r * .36), tuple(dd), r * .9, r * .06, ['#ff8a2a'], 8, 0, 1); B.prisma(tuple(a + dd * L * .3), tuple(dd), r * 1.2, r * .3, OU, 8, 0, 1)
        for s in (1, -1): vapor(B, (t + dd * r * .5) * A(s, 1, 1), dd * A(s, 1, 1) + A(0, .5, 0), r * 1.35, {1: 2, 2: 2, 3: 3}[e], e)
    return B
def tira(B, c, pts, w, cor, cel=.05):
    """Correia que acompanha o corpo: os pontos são encostados na pele e viram uma fita"""
    f = campo(c.l, c.k); q = np.array(pts, float); u = np.linspace(0, len(q) - 1, 7 * (len(q) - 1) + 1); P = np.stack([np.interp(u, range(len(q)), q[:, i]) for i in range(3)], 1)
    for _ in range(14): P = P - (f(P) * .8)[:, None] * grad(f, P)
    B.massa([osso(tuple(P[i]), tuple(P[i + 1]), w, w) for i in range(len(P) - 1)], cor, 0, cel=cel * c.u, faces=110); return P, grad(f, P)
def cacto(e):
    B = Pele(); PE, PC, PS, BA = '#a5683c', '#c98a52', '#66391f', '#dcbd8e'
    c = corpo(e, W=1.1, G=1.04, M=1.06, PL=1.02, AL=.95); u = c.u; an = []   # antebraço de cacto
    for a in c.bracos: p, d, r = c.punho(a, .15); q, _, r2 = c.punho(a, 1.0); an.append((p, q, d, max(r, r2)))
    B.massa(c.l + curva([(0, 1.2 * u, -.9 * u, .4 * u), (0, .75 * u, -1.6 * u, .2 * u), (0, .8 * u, -2.0 * u, .05)], 4), PE, c.k, cel=c.cel, faces=c.faces, pintas=[barriga(c, BA, e), pinta_pe(c, PS, .3), ([osso(tuple(p - d * r * .2), tuple(q + d * r * .1), r * 1.5, r * 1.5) for p, q, d, r in an], VD)] + cicatriz(c, PS)); patas(B, c, L=1.15)
    for p, q, d, r in an:   # espinhos do antebraço, em fileiras
        X = uni(np.cross(d, (0, 0, 1))); Y = np.cross(d, X); [B.cristal(tuple(p + (q - p) * h + (X * math.cos(g) + Y * math.sin(g)) * r * .92), tuple(X * math.cos(g) + Y * math.sin(g) - d * .35), r * .85, r * .17, MF, 0, 4, base=1, cintura=.15) for i, h in enumerate((.1, .55, 1.0)) for j in range(7) for g in [(j + .5 * (i % 2)) * math.tau / 7]]
    f, r = cinto(B, c, '#5c3420', e); B.prisma(tuple(f), (0, 0, 1), r * .9, .14, OU, 8, math.pi / 8)
    for n, R, L in ((8, .5, 1.0), (6, .3, .7)): [B.cristal(tuple(f + A(0, 0, .12)), (math.cos(g), math.sin(g), .45 if n == 8 else .9), r * L, r * .24, FL, 0, 4, base=.5, cintura=.55) for j in range(n) for g in [j * math.tau / n + n]]
    B.cristal(tuple(f + A(0, 0, .16)), (0, 0, 1), r * .42, r * .26, ['#ffd23f'], 0, 6, base=1, cintura=.5)
    # manto de cacto nas costas e troncos nos ombros
    cy, cry, crz = c.cos; B.massa([ovo((0, cy + .15 * u, -.45 * u), (1.32 * u * c.W, cry * 1.0, crz * .95))], VE, 0, cel=.1 * u, faces=130)
    H, W = A(0, c.H, 0), A(c.W, 1, 1)
    for a, d, L, w, fl, s in {1: [((0, 2.9, -.6), (0, 1, -.6), 1.25, .3, 1, 0), ((.65, 2.8, -.5), (.55, 1, -.5), .95, .24, 0, 1), ((0, 2.3, -.95), (0, .35, -1), .8, .24, 0, 0)], 2: [((1.9, 4.9, -.35), (.55, 1, -.4), 1.75, .4, 1, 1), ((.9, 5.0, -1.0), (.2, 1, -.8), 1.7, .4, 0, 1), ((0, 5.1, -1.2), (0, 1, -.7), 2.1, .42, 1, 0), ((.7, 3.9, -1.3), (.4, .3, -1), 1.2, .34, 0, 1), ((2.45, 4.45, -.45), (1, .4, -.3), 1.0, .28, 0, 1)], 3: [((3.3, 7.7, -.4), (.45, 1, -.3), 3.0, .72, 1, 1), ((1.75, 7.8, -1.4), (.2, 1, -.6), 3.1, .7, 0, 1), ((0, 7.9, -1.6), (0, 1, -.55), 3.9, .74, 1, 0), ((4.4, 7.0, -.5), (1, .65, -.4), 1.9, .5, 0, 1), ((2.6, 6.7, -1.6), (.6, .45, -1), 2.1, .55, 1, 1), ((.9, 5.9, -2.1), (.3, .2, -1), 1.9, .5, 0, 1)]}[e]: tronco(B, tuple(A(*a) * W + H), d, L, w, fl, s)
    B.quadro(c.cab, gira(6, 15, 0), c.kc)
    B.massa([ovo((0, .1, -.1), (1.35, 1.05, 1.3)), ovo((0, .5, -.45), (1.05, .75, 1.0)), ovo((.95, -.38, .1), (.6, .66, .8)), osso((.12, .42, 1.22), (1.2, .84, .6), .3, .26), osso((0, -.2, .8), (0, -.36, 2.4), .8, .24)], PE, .18, fuso=1, cel=.05, faces=320, pintas=[([ovo((.8, .1, 1.08), (.68, .4, .6), (0, 0, 16))], PS), ([ovo((0, -.3, 1.9), (.75, .6, 1.0))], BA), ([ovo((0, .75, 1.1), (.24, .6, .8), (12, 0, 0))], BA), olho('#ff5a1a', '#ffe08a')])
    B.massa([ovo((0, -.78, .9), (.66, .34, .9))], BO, 0, cel=.05, faces=60); B.massa([ovo((0, -1.12, .75), (.66, .26, 1.0), (4, 0, 0))], PS, 0, cel=.05, faces=70); B.massa([ovo((0, -.22, 2.58), (.27, .23, .23))], ES, 0, cel=.04, faces=40); dentes(B, [((.22, -.52, 2.15), (.05, -1, .1), {1: .5, 2: .65, 3: .85}[e], .16), ((.46, -.6, 1.5), (.1, -1, 0), .42, .13), ((.4, -1.05, 1.35), (.1, 1, .1), .4, .12)])
    B.massa([ovo((1.22, .5, -.1), (.18, .24, .22), (0, 30, -40))], PE, .1, sim=1, cel=.05, faces=40, pintas=[([ovo((1.3, .5, .05), (.11, .15, .16))], PS)])
    [B.cristal((x, y, z), (1, dy, dz), L * E3(e, .8, .95, 1.1), .2, [VD, VC, VE, '#f0e6c8'], 1, 5, base=1, cintura=.3) for x, y, z, dy, dz, L in ((1.2, .2, -.35, .25, -.7, .95), (1.3, -.2, -.25, -.1, -.7, 1.0), (1.2, -.6, -.2, -.45, -.7, .85))]   # suíças de espinho
    for v in range(E3(e, 2, 3, 3)):
        for s in range(-3, 4): g = s * .46 + (.23 if v % 2 else 0); B.cristal((math.sin(g) * 1.15, .15 + math.cos(g) * .95, -.35 - .4 * v), (math.sin(g), math.cos(g) * 1.0, -.7 - .25 * v), E3(e, 1.1, 1.35, 1.55) - .1 * abs(s), .22, [VD, VC, VE, '#f0e6c8'], 0, 5, base=1, cintura=.3)
    B.quadro(); return B
def E3(e, *v): return v[e - 1]
def guaxinim(e):
    B = Pele(); PE, PC, PS, BA, AM = '#63667c', '#888ba3', '#2a2b3b', '#cfcdd8', '#ffcf1f'; CB = ['#b5652a', '#d98a45', '#8a4a1c']
    c = corpo(e, W=.86, G=.84, H=.34, Q=.84, M=1.08, PL=.82, AL=1.06); u = c.u; an = [c.punho(a, .75) for a in c.bracos]
    B.massa(c.l + dois(tufo(tuple(c.om * A(1.15, 1, 1) + A(.1, -.2, -.1) * u), (1, .15, -.7), .75 * u, .24 * u)), PE, c.k, cel=c.cel, faces=c.faces, pintas=[barriga(c, BA, e), pinta_pe(c, PS, .55)] + [([ovo(tuple(p + d * r * 2.0), (r * 2.4, r * 2.0, r * 2.4))], PS) for p, d, r in an] + cicatriz(c, PS)); patas(B, c, [AM, '#ffe680', '#c99810'], 1.35, .33)
    # fio de cobre enrolado nos braços, no lugar do couro
    for a in c.bracos:
        for i, t in enumerate(E3(e, (.4, .62), (.32, .52, .72), (.28, .46, .64, .82))): p, d, r = c.punho(a, t); B.massa([aro(tuple(p), tuple(d), r * (1.16 if e > 1 else 1.28), r * .17)], CB[0], 0, cel=.055 * c.u ** .5, faces=90)
    y = c.d.p[0] + c.H; h = c.ci[0]; P, G = tira(B, c, [(.95 * u * c.W, y + .5 * u, .5 * u), (.55 * u, y, 1.1 * u), (0, (y + h) / 2, 1.2 * u), (-.75 * u * c.W, h + .1 * u, .9 * u), (-1.1 * u * c.W, h + .1 * u, -.2 * u), (-.3 * u, (y + h) / 2, -1.2 * u), (.6 * u, y + .4 * u, -1.1 * u), (1.0 * u * c.W, y + .75 * u, -.2 * u), (.95 * u * c.W, y + .5 * u, .5 * u)], .14 * u, '#4a3527')
    # pilhas presas na correia e mostrador de energia no peito
    for i in E3(e, (4,), (3, 17), (2, 19, 24)): q, n = P[i], G[i]; X = uni(np.cross(n, P[i + 1] - P[i])); w = u * .19; B.massa([cil(tuple(q + n * w * .9 - X * w * 1.7), tuple(q + n * w * .9 + X * w * 1.7), w, .04)], PS, 0, cel=w * .28, faces=60, pintas=[(lambda p, q=q, X=X: w * .5 - (p - q) @ X, AM)]); B.massa([cil(tuple(q + n * w * .9 + X * w * 1.6), tuple(q + n * w * .9 + X * w * 2.1), w * .4, .02)], ACO[0], 0, cel=w * .2, faces=30)
    q, n = P[11], G[11]; R = E3(e, .34, .46, .66); B.prisma(tuple(q + n * .14 * u), tuple(n), R, .1 * u, OU, 8, math.pi / 8); B.prisma(tuple(q + n * .24 * u), tuple(n), R * .72, .05, [PS, PS, '#3a3c52'], 8, math.pi / 8); raio(B, q + n * .32 * u, R * .52, 0)
    B.quadro(c.cab, gira(6, 15, 0), c.kc * .98)
    B.massa([ovo((0, .1, 0), (1.3, 1.05, 1.15)), osso((0, -.1, .75), (0, -.4, 2.0), .8, .3), ovo((.9, -.35, .3), (.62, .62, .75)), osso((.12, .44, 1.16), (1.18, .86, .54), .3, .25)] + tufo((1.2, -.25, .1), (1, 0, -.5), 1.15, .44) + tufo((1.05, -.7, .3), (.8, -.6, -.4), .9, .34) + tufo((.85, .8, -.15), (.5, 1, -.2), 1.35, .46) + tufo((0, .95, .1), (0, .7, -.8), 1.0, .32), PE, .24, fuso=1, cel=.05, faces=380, pintas=[([ovo((0, -.55, 1.6), (1.4, .42, 1.5), (12, 0, 0)), ovo((.72, .86, .8), (.65, .22, .7), (0, 0, 20))], BA), ([ovo((.92, .08, 1.0), (.95, .42, 1.1), (0, 0, -4)), ovo((1.8, -.25, -.1), (.8, .32, .8), (0, 0, -8))], PS), ([ovo((1.1, 1.5, .1), (.2, .5, .3), (0, 0, -26))], '#8a5a70'), ([ovo((1.5, 2.2, -.4), (.5, .45, .6))], PS), olho('#ffb400', '#fff3b0', c=(.76, .16, 1.05))])
    B.massa([osso((0, -.72, .5), (0, -.7, 1.55), .5, .24)], BO, 0, cel=.05, faces=50); B.massa([osso((0, -1.02, .3), (0, -.98, 1.5), .48, .22)], BA, 0, cel=.05, faces=60); B.massa([ovo((0, -.3, 2.2), (.29, .24, .24))], ES, 0, cel=.04, faces=40); dentes(B, [((.25, -.6, 1.65), (.05, -1, .1), E3(e, .5, .62, .75), .14), ((.46, -.6, 1.25), (.1, -1, 0), .38, .11), ((.36, -.92, 1.4), (.1, 1, .1), .36, .1)])
    if e > 1: B.massa([aro((0, .74, -.1), (0, 1, -.35), 1.24, .13)], '#4a3527', 0, cel=.05, faces=90); [B.prisma((s * .5, 1.16, .85), (s * .1, .55, 1), .42, .18, CB, 8) for s in (1, -1)]; [B.prisma((s * .52, 1.26, 1.03), (s * .1, .55, 1), .3, .05, ['#5fe6d0', '#a8fff0'], 8) for s in (1, -1)]
    B.quadro(); r = .62 * u; h = 3.1 * u + c.H; z = -.85 * u
    Tz = E3(e, [(0, .36, 0, .42), (0, .26, -.85, .6), (0, .3, -1.7, .68), (0, .5, -2.3, .62), (0, .74, -2.4, .5), (0, .95, -2.15, .4)], [(0, .38, 0, .45), (0, .27, -.9, .66), (0, .26, -1.85, .78), (0, .42, -2.65, .78), (0, .66, -2.95, .68), (0, .88, -2.8, .56), (0, 1.05, -2.4, .44)], [(0, .38, 0, .48), (0, .26, -.9, .72), (0, .22, -1.95, .86), (0, .36, -2.85, .9), (0, .6, -3.3, .84), (0, .84, -3.2, .72), (0, 1.03, -2.8, .6), (0, 1.17, -2.25, .5)])
    p, w = cauda(B, [(x, y * h, z + d * r, R * r) for x, y, d, R in Tz], r, PE, PC, PS, AM, CB); [raio(B, p + A(x * r, y * r, 0), r * .55, g) for x, y, g in E3(e, [(.7, .5, -.6)], [(.9, .4, -.8), (-.9, .4, .8)], [(1.2, .3, -.9), (-1.2, .3, .9), (0, 1.1, .1)])]
    # bobinas de cobre rasgando os ombros, com faísca entre elas no adulto
    H, W = A(0, c.H, 0), A(c.W, 1, 1)
    for n, (a, d, L, w) in enumerate(E3(e, [((.75, 2.95, -.45), (.4, 1, -.5), .75, .17)], [((1.95, 4.95, -.3), (.5, 1, -.3), 1.6, .3), ((1.0, 5.0, -.9), (.15, 1, -.7), 1.35, .26)], [((3.3, 7.6, -.4), (.4, 1, -.25), 3.0, .52), ((2.0, 7.8, -1.3), (.1, 1, -.6), 2.7, .46), ((4.3, 6.9, -.5), (1, .7, -.3), 1.9, .4)])):
        a = A(*a) * W + H; d = uni(A(*d)); B.massa([osso(tuple(a - d * w), tuple(a + d * L * .85), w * .62, w * .5)], ACO[2], 0, sim=1, cel=w * .24, faces=50); [B.prisma(tuple(a + d * L * t), tuple(d), w * (1.45 - .18 * j), w * .22, CB, 8, 0, 1) for j, t in enumerate((.2, .38, .56, .72))]; B.cristal(tuple(a + d * L * .84), tuple(d), w * 2.2, w * .85, [AM, '#fff07a', '#ffe25a'], 1, 6, base=.6, cintura=.55, tipo='luz')
        if e > 1 and n != 1: [raio(B, (a + d * (L + w * 3.0)) * A(s, 1, 1) + A(s * w, 0, 0), w * 1.7, -s * .6) for s in (1, -1)]
    return B
def gamba(e):
    B = Pele(); PE, PC, PS, BR, V1, V2, V3 = '#453c70', '#645a9c', '#231d40', '#d9d3e6', '#6cc41c', '#b8f03c', '#3c7a1a'; GA = [V1, V2, '#4f9a18', '#dcff8a', '#8ade28']
    c = corpo(e, W=.92, G=.86, H=.3, Q=.9, M=1.08, PL=.88, AL=1.05); u = c.u
    B.massa(c.l + tufo((0, c.d.p[0] + c.H + .3 * u, .85 * u), (0, -.9, .5), .85 * u, .32 * u) + dois(tufo(tuple(c.om * A(1.1, 1, 1) + A(.15, .05, 0) * u), (1, .5, -.4), .7 * u, .26 * u) + tufo((.45 * u, c.d.p[0] + c.H + .3 * u, .8 * u), (.4, -.9, .4), .7 * u, .26 * u)), PE, c.k, cel=c.cel, faces=c.faces, pintas=[barriga(c, '#8a7fae', e), pinta_pe(c, PS, .5), (lambda p: np.maximum(np.abs(p[:, 0]) - .32 * u, p[:, 2] + .3 * u), BR)]); patas(B, c, L=1.3)
    couro(B, c, .55, .26, '#2f3a34', V1); y = c.d.p[0] + c.H; h = c.ci[0]
    # arnês em X com a válvula de gás no meio
    for s in (1, -1): tira(B, c, [(s * .85 * u * c.W, y + .55 * u, .5 * u), (s * .5 * u, y + .05 * u, 1.1 * u), (-s * .1 * u, y - .5 * u, 1.2 * u), (-s * .75 * u, h + .45 * u, .85 * u), (-s * 1.0 * u * c.W, h + .5 * u, 0), (-s * .4 * u, y - .4 * u, -1.2 * u), (s * .5 * u, y + .4 * u, -1.1 * u), (s * .9 * u * c.W, y + .8 * u, -.2 * u), (s * .85 * u * c.W, y + .55 * u, .5 * u)], .12 * u, '#5a3d28')
    f = campo(c.l, c.k); q = A(0, y - .42 * u, 1.5 * u)[None]
    for _ in range(12): q = q - (f(q) * .8)[:, None] * A(0, 0, 1)
    q = q[0]; R = E3(e, .36, .5, .76); B.prisma(tuple(q + A(0, 0, .16 * u)), (0, .08, 1), R, .12 * u, ACO, 8, math.pi / 8); B.cristal(tuple(q + A(0, 0, .22 * u)), (0, .08, 1), R * .7, R * .62, GA, 0, 6, base=1, cintura=.4, tipo='luz'); [B.prisma(tuple(q + A(math.cos(g) * R * .8, math.sin(g) * R * .8, .28 * u)), (0, .08, 1), R * .13, .05, OU, 6) for g in [i * math.tau / 4 + .78 for i in range(4)]]
    B.quadro(c.cab, gira(6, 15, 0), c.kc)
    B.massa([ovo((0, .1, 0), (1.28, 1.04, 1.15)), osso((0, -.1, .75), (0, -.42, 1.85), .82, .38), ovo((.88, -.35, .3), (.62, .62, .75)), osso((.12, .44, 1.18), (1.18, .86, .54), .3, .25)] + tufo((1.1, -.3, .1), (1, -.1, -.55), 1.2, .44) + tufo((.95, -.7, .3), (.65, -.75, -.4), .95, .36) + tufo((.8, .75, -.15), (.6, 1, -.35), 1.35, .44) + tufo((0, .95, .3), (0, .8, -.6), 1.4, .36), PE, .2, fuso=1, cel=.05, faces=380, pintas=[([ovo((0, 1.0, .6), (.3, 1.1, 1.7), (12, 0, 0))], BR), ([ovo((.86, .14, 1.0), (.7, .44, .6), (0, 0, 14))], PS), ([ovo((1.12, 1.45, -.05), (.18, .5, .28), (0, 0, -30))], '#7a4a90'), olho('#4fd012', '#eaffb0', c=(.82, .22, 1.05), fenda=1)])
    if e == 1:   # filhote: focinho à mostra, dente e baba verde
        B.massa([osso((0, -.72, .5), (0, -.72, 1.5), .5, .24)], BO, 0, cel=.05, faces=50); B.massa([osso((0, -1.02, .3), (0, -1.0, 1.45), .48, .22)], PE, 0, cel=.05, faces=60); B.massa([ovo((0, -.28, 2.12), (.29, .24, .24))], ES, 0, cel=.04, faces=40); dentes(B, [((.25, -.62, 1.6), (.05, -1, .1), .55, .15), ((.46, -.62, 1.2), (.1, -1, 0), .38, .11), ((.36, -.94, 1.35), (.1, 1, .1), .36, .1)]); B.cristal((.3, -1.1, 1.35), (0, -1, .1), .6, .13, GA, 0, 5, base=.6, cintura=.7)
    else:
        B.massa([osso((0, -.42, 1.3), (0, -.52, 2.0), .76, .58)], ACO[2], 0, cel=.05, faces=90); B.prisma((0, -.5, 2.55), (0, -.14, 1), .56, .16, ACO, 8); [B.prisma((x, -.5 + yy, 2.73), (0, -.14, 1), .12, .03, [ES], 6) for x, yy in ((0, 0), (.27, 0), (-.27, 0), (.14, .24), (-.14, .24), (.14, -.24), (-.14, -.24))]; B.prisma((.92, -.8, 1.8), (.75, -.35, .8), .5, .34, ACO, 8, 0, 1); B.prisma((1.2, -.93, 2.08), (.75, -.35, .8), .36, .06, [V1, V2], 8, 0, 1); B.massa(curva([(.7, -.45, 1.3, .1), (1.3, -.5, .5, .1), (1.25, -.4, -.6, .1)], 4), ES, 0, sim=1, cel=.045, faces=50)
    B.quadro()
    # cauda de gás: do pelo escuro ao verde aceso, maior que o corpo
    W = E3(e, .55, .85, 1.35); H = E3(e, 3.4, 5.4, 8.2); y0 = 1.0 * u + c.H; z0 = -.8 * u; T = [(0, y0, z0, W * .6), (0, y0 + H * .1, z0 - W * 1.3, W * .85), (0, y0 + H * .36, z0 - W * 2.1, W * 1.1), (0, y0 + H * .62, z0 - W * 2.0, W * 1.15), (0, y0 + H * .82, z0 - W * 1.2, W * .8), (0, y0 + H * .9, z0 - W * .2, W * .36), (0, y0 + H * .85, z0 + W * .4, .05)]; m = []
    for t, dy, dz, L in ((.24, -.05, -1, 1.35), (.42, .35, -1, 1.6), (.6, .8, -1, 1.7), (.78, 1.2, -.7, 1.7), (.88, 1.2, .1, 1.35)): o = A(0, y0 + H * t, z0 - W * (2.4 - abs(t - .5) * 2.6)); m += tufo(tuple(o), (0, dy, dz), W * L, W * .45, (0, .5, .1)) + dois(tufo(tuple(o + A(W * .6, -W * .1, W * .4)), (.85, dy, dz * .6), W * L * .95, W * .42, (0, .5, .1)))
    c0 = y0 + H * E3(e, .45, .36, .28); onda = lambda p: W * .22 * np.sin(p[:, 2] * 2.6 / W + 1) + W * .2 * np.sin(np.abs(p[:, 0]) * 4 / W); corte = lambda h: (lambda p: h - p[:, 1] - onda(p))
    B.massa(curva(T, 5) + m, PE, W * .16, fuso=1, cel=W * .085, faces=E3(e, 340, 420, 540), pintas=[(corte(c0), V3), (corte(c0 + W * .4), V1), (corte(c0 + H * .3), V2)])
    if e > 1:   # tanques de gás nos ombros, soltando nuvem
        for a, d, L, w in E3(e, 0, [((1.55, 4.7, -.75), (.25, 1, -.4), 1.35, .42)], [((2.7, 7.3, -1.0), (.3, 1, -.35), 2.5, .8), ((4.2, 6.9, -.5), (.95, .85, -.4), 1.5, .5)]):
            a = A(*a) * A(c.W, 1, 1) + A(0, c.H, 0); d = uni(A(*d)); b = a + d * L; B.massa([cil(tuple(a - d * w), tuple(b), w, w * .3)], V1, 0, sim=1, cel=w * .17, faces=80, pintas=[(lambda p, b=b, d=d, L=L, w=w: np.abs((p - b) @ d + L * .5) - w * .3, '#e0a52e')]); B.prisma(tuple(b), tuple(d), w * .5, w * .4, ACO, 8, 0, 1)
            for s in (1, -1): [B.cristal(tuple((b + d * w * k0) * A(s, 1, 1) + A(s * x * w, 0, 0)), (s * x * .4, 1, -.1), w * R, w * R * .5, GA, 0, 6, base=.62, cintura=.5, tipo='luz') for k0, x, R in ((.55, 0, 1.0), (1.45, .45, .8), (2.2, -.2, .6))[:e]]
    return B
if __name__ == '__main__': globals()[sys.argv[2]](int(sys.argv[3])).salva(sys.argv[1])
