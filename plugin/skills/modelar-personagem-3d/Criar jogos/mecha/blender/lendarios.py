"""Zits LENDÁRIOS: cósmicos e míticos, forma única (não evoluem). Mesmo acabamento dos outros (faces grandes, traço de tinta), mas com o que só lendário tem: olho aceso sem pupila, corpo de céu, astro flutuando em volta, ouro e luz.
python lendarios.py saida.json soliao|corujaster|sideraleia   (ver com FOLGA=-1.2; cena de noite: cena.py)"""
import sys; from curios3 import *
OURO = ['#e8a92c', '#f7cc55', '#b8761a', '#ffe08a']; LUZ = ['#ffd24a', '#fff3b0', '#ffb02e']
def gruda(l, k, P, n=14):
    f = campo(l, k); P = np.array(P, float)
    for _ in range(n): P = P - (f(P) * .8)[:, None] * grad(f, P)
    return P, grad(f, P)
def estrelas(l, k, n, onde, semente=3, r=(.035, .1)):
    """Pontos de luz espalhados pela pele: devolve formas para usar em pintas"""
    rg = np.random.default_rng(semente); lo, hi = caixa_de(l); Q = lo + rg.random((n * 6, 3)) * (hi - lo); Q, N_ = gruda(l, k, Q, 20); ok = onde(Q, N_) & (np.abs(campo(l, k)(Q)) < .03); Q = Q[ok][:n]
    return [ovo(tuple(q), (s, s, s)) for q, s in zip(Q, r[0] + (r[1] - r[0]) * rg.random(len(Q)) ** 3)]
def aceso(c, n, r, cor, **k): return (Olho(c, n, r, cor, k.pop('bravo', .45), k.pop('corte', .1), branco=k.pop('branco', '#fff6cf'), alto=k.pop('alto', .6), pupila='#ffffff', olha=(-.03, -.05), borda=.17, **k), 0)
def lamina(B, a, d, lado, L, w, cores, sim=0, tipo='pele', ponta=.72, grosso=.12):
    """Pena, chama ou placa: folha com quina no meio. a raiz, d direção, lado para onde a folha se abre"""
    a, d = A(*a), uni(A(*d)); X = uni(A(*lado) - d * (A(*lado) @ d)); Z = np.cross(d, X); p = lambda t, x, z: a + d * L * t + X * w * x + Z * w * z
    vs = [p(0, -.35, 0), p(0, .35, 0), p(.4, -1, 0), p(.4, 1, 0), p(ponta, -.8, 0), p(ponta, .8, 0), p(1, 0, 0), p(0, 0, grosso * 2.2), p(.45, 0, grosso * 3), p(ponta, 0, grosso * 2), p(0, 0, -grosso * 2.2), p(.45, 0, -grosso * 3), p(ponta, 0, -grosso * 2)]
    f = []
    for m0, m1, m2 in ((7, 8, 9), (10, 11, 12)): f += [[0, 2, m1, m0], [1, 3, m1, m0], [2, 4, m2, m1], [3, 5, m2, m1], [4, 6, m2], [5, 6, m2]]
    c0, c1, c2 = (list(cores) * 3)[:3]; B.facetas(vs, f, None, sim, tipo, [c0, c1, c0, c1, c2, c2] * 2)
def argola(B, c, n, R, r, cor, faces=200, tipo='pele', cel=None): B.massa([aro(tuple(c), tuple(n), R, r)], cor, 0, cel=cel or r * .75, faces=faces, tipo=tipo)
def estica(B, eixo, a, b, k):
    """Alonga o modelo pronto só entre a e b (y = pernas, z = lombo); o resto anda junto sem deformar"""
    for q in B.out:
        P = np.array(q['P']).reshape(-1, 3); P[:, eixo] += (np.clip(P[:, eixo], a, b) - a) * (k - 1) - (0 if eixo == 1 else (b - a) * (k - 1) / 2); T = P.reshape(-1, 3, 3); n = np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]); n /= N(n, axis=1)[:, None] + 1e-9; q['P'] = np.round(P.reshape(-1), 3).tolist(); q['N'] = np.round(np.repeat(n, 3, 0).reshape(-1), 3).tolist()
def soliao():
    """Leão feito de noite por fora e de sol por dentro: a juba é a coroa solar"""
    B = Pele(); PE, PC, PS = '#3a2a3f', '#5b4157', '#231829'; FO, FC, FE_ = '#ff9a1f', '#ffd24a', '#e2571a'
    l = curva([(0, 4.0, 1.5, 1.45), (0, 3.95, .3, 1.35), (0, 3.8, -1.0, 1.1), (0, 3.85, -2.3, 1.2)], 6) + [ovo((0, 3.5, 1.7), (1.35, 1.6, 1.2)), osso((0, 4.6, 1.7), (0, 6.0, 2.3), 1.3, 1.15)]
    fr = curva([(1.0, 3.9, 1.5, .98), (1.25, 2.5, 1.35, .72), (1.2, 1.35, 1.35, .5), (1.2, .55, 1.5, .5)], 5); tr = curva([(.85, 3.8, -2.3, 1.1), (1.25, 2.6, -1.75, .82), (1.15, 1.35, -2.95, .46), (1.2, .5, -2.75, .46)], 6); p1, g1 = pata((1.22, .42, 1.9), (0, -.12, 1), (1, 0, 0), .62); p2, g2 = pata((1.22, .38, -2.35), (0, -.12, 1), (1, 0, 0), .56)
    l += dois(fr + tr + p1 + p2)
    # fendas de lava dourada na pele de pedra
    fen = [[(1.5, 4.6, 1.2), (1.75, 3.9, 1.6), (1.6, 3.2, 1.2), (1.85, 2.5, 1.5)], [(1.6, 3.2, 1.2), (1.3, 3.3, .4), (1.2, 3.8, -.3), (1.1, 3.3, -1.0)], [(1.2, 3.8, -.3), (1.0, 4.6, -.7), (.6, 4.9, -1.0)], [(1.1, 3.3, -1.0), (1.7, 3.6, -1.9), (1.9, 2.9, -1.8), (1.8, 2.2, -1.7)], [(1.7, 3.6, -1.9), (1.5, 4.3, -2.5), (.8, 5.0, -2.4)], [(1.8, 1.9, 1.3), (1.6, 1.4, 1.5), (1.7, .9, 1.4)], [(1.5, 1.8, -2.3), (1.6, 1.3, -2.9), (1.5, .8, -2.8)]]
    B.massa(l, PE, .17, cel=.08, faces=760, pintas=[(lambda p: p[:, 1] - .75, '#4a2f38'), (lambda p: p[:, 1] - .28, PS)] + [(risco([(s * x, y, z) for x, y, z in f], .085, 1), FO) for f in fen for s in (1, -1)] + [(risco([(s * x, y, z) for x, y, z in f], .035, 1), '#fff0a0') for f in fen for s in (1, -1)])
    for g, r in ((g1, .62), (g2, .56)): garra(B, g, r, .95, .32, OURO, (0, -.15, 0), 1)
    # peitoral e ombreiras de ouro com um sol em cada
    for c, n, R in (((1.78, 4.15, 1.55), (1, .25, .35), .72), ((1.75, 3.95, -2.25), (1, .3, -.1), .55)): B.prisma(c, n, R, .14, OURO, 12, 0, 1); q = A(*c) + uni(A(*n)) * .14; B.prisma(tuple(q), n, R * .62, .06, ['#8a4312'], 12, 0, 1); B.cristal(tuple(q), n, R * .55, R * .42, LUZ, 1, 8, base=1, cintura=.4, tipo='luz')
    q = A(0, 4.0, 2.98); n = (0, .1, 1); B.prisma(tuple(q), n, .74, .16, OURO, 12); B.prisma(tuple(q + A(0, 0, .16)), n, .46, .06, ['#8a4312'], 12); B.cristal(tuple(q + A(0, 0, .18)), n, .36, .36, LUZ, 0, 8, base=1, cintura=.4, tipo='luz'); [B.cristal(tuple(q + .8 * A(math.sin(g), math.cos(g), -.1)), (math.sin(g), math.cos(g), -.12), .5, .15, OURO, 0, 4, base=.9, cintura=.3) for g in np.arange(8) * math.tau / 8]
    # argolas nas canelas
    for x, y, z, n, r in ((1.2, 1.25, 1.36, (0, 1, .05), .58), (1.17, 1.15, -2.9, (0, 1, .25), .53)): B.massa([aro((x, y, z), n, r, .13)], OURO[0], 0, sim=1, cel=.055, faces=90)
    # cauda: chicote escuro com um pequeno sol na ponta
    B.massa(curva([(0, 4.1, -3.1, .34), (0, 4.0, -4.3, .24), (0, 4.9, -5.2, .2), (0, 6.2, -5.1, .16)], 7), PE, 0, cel=.07, faces=110); B.massa([ovo((0, 6.75, -5.0), (.62, .62, .62))], FC, 0, cel=.08, faces=60, tipo='luz')
    for i in range(14): y = 1 - 2 * (i + .5) / 14; g = i * 2.4; d = A(math.cos(g) * math.sqrt(1 - y * y), y, math.sin(g) * math.sqrt(1 - y * y)); B.cristal(tuple(A(0, 6.75, -5.0) + d * .5), tuple(d + A(0, .35, 0)), .85, .2, [FO, FC, FE_], 0, 4, base=1, cintura=.3, tipo='luz')
    # juba: três coroas de labareda, da brasa ao branco
    c = A(0, 6.3, 2.75)
    for z, r0, L, w, n, cor, gi in ((-1.1, 1.0, 3.3, .62, 17, [FE_, '#c23c16', '#f0701f'], 0), (-.55, 1.0, 2.6, .52, 16, [FO, FE_, '#ffb43a'], .2), (-.02, 1.05, 1.7, .42, 16, [FC, '#ffb52e', '#ffe680'], .1), (.3, 1.32, 1.05, .36, 15, ['#ffe680', FC, '#fff6cf'], 0)):
        for i in range(n):
            g = i * math.tau / n + gi
            if z < -.5 and math.cos(g) < -.6: continue   # sem labareda pendurada entre as pernas
            dw = .5 - .5 * math.cos(g); d = A(math.sin(g), math.cos(g), -.38); LL = L * (1.0 + .22 * dw + .16 * (-1) ** i) * (1 - .45 * max(0, -math.cos(g) - .35)); a = c + A(math.sin(g) * r0, math.cos(g) * r0, z); lamina(B, tuple(a), tuple(d + A(0, .12, 0)), tuple(np.cross(d, (0, 0, 1))), LL, w, cor, 0, 'luz', .62)
    # halo: aro de ouro com raios soltos no ar
    h = c + A(0, .1, -2.4); B.massa(curva([tuple(h + 4.55 * A(math.sin(g), math.cos(g), -.1)) + (.13 if abs(g) < 2.2 else .05,) for g in np.linspace(-2.35, 2.35, 15)], 5), OURO[0], 0, cel=.1, faces=300)
    for i in range(-4, 5):
        g = i * math.tau / 12; d = A(math.sin(g), math.cos(g), -.1); B.cristal(tuple(h + d * 4.75), tuple(d), 1.15 if i % 3 == 0 else .7, .26 if i % 3 == 0 else .18, OURO, 0, 4, base=.6, cintura=.3)
        if i % 3 == 0: B.cristal(tuple(h + d * 4.55 - A(0, 0, -.12)), (0, .1, 1), .28, .26, LUZ, 0, 6, base=1, cintura=.5, tipo='luz')
    # cabeça: focinho largo, máscara de ouro na testa, olho aceso
    B.quadro((0, 6.35, 2.9), gira(4, 14, 0), 1.12)
    B.massa([ovo((0, .1, -.1), (1.2, 1.15, 1.1)), osso((0, -.15, .6), (0, -.3, 1.45), .72, .56), ovo((.4, -.42, 1.45), (.46, .38, .42)), ovo((.75, -.3, .4), (.5, .55, .6)), osso((.12, .4, 1.05), (.98, .72, .55), .24, .18), ovo((0, -.85, .95), (.5, .34, .6))], PE, .16, fuso=1, cel=.045, faces=340, pintas=[([ovo((.66, .14, .95), (.56, .34, .5), (0, 0, 14))], PS), ([ovo((0, -.45, 1.75), (.95, .42, .55))], PC), (risco([(0, -.72, 1.95), (.35, -.72, 1.75), (.72, -.6, 1.3), (.9, -.42, .95)], .05, 1), '#ffb43a'), (risco([(0, -.35, 2.0), (0, -.72, 1.95)], .04, 1), PS), (risco([(.95, -.05, .85), (1.05, -.4, .6), (.95, -.75, .4)], .06, 1), FO), aceso((.62, .15, 1.0), (.42, .02, 1), .4, '#ffe45c')])
    B.massa([ovo((0, -.1, 1.92), (.34, .2, .18))], '#1b1220', 0, cel=.04, faces=36); dentes(B, [((.42, -.7, 1.62), (.05, -1, .08), .32, .13)], OURO)
    B.facetas([(0, .28, 1.32), (.3, .55, 1.2), (.26, 1.02, .86), (0, 1.36, .5), (-.26, 1.02, .86), (-.3, .55, 1.2), (0, .74, 1.24), (0, .5, .9), (0, 1.2, .5)], [[0, 1, 6], [1, 2, 6], [2, 3, 6], [3, 4, 6], [4, 5, 6], [5, 0, 6], [0, 7, 1], [1, 7, 8, 2], [2, 8, 3], [3, 8, 4], [4, 8, 7, 5], [5, 7, 0]], None, 0, cores=OURO); B.cristal((0, .78, 1.18), (0, .45, 1), .13, .17, LUZ, 0, 6, base=1, cintura=.4, tipo='luz')
    [lamina(B, (x, -1.0, .95 - abs(x) * .4), (x * .6, -1, .15), (1, 0, 0), 1.05 - abs(x) * .7, .26, [FC, FO, '#ffe680'], 0, 'luz') for x in (0, .32, -.32, .62, -.62)]   # barba de fogo
    B.massa([ovo((.98, .82, -.1), (.36, .4, .16), (0, 30, -35))], PE, 0, sim=1, cel=.05, faces=40, pintas=[([ovo((1.02, .82, .06), (.22, .26, .14), (0, 30, -35))], FO)]); B.quadro()
    estica(B, 1, 1.5, 3.3, 1.68); estica(B, 2, -1.6, .2, 1.5); return B   # porte de fera adulta: perna comprida e lombo longo
def fase(B, c, R, k, claro, escuro):
    """Disco da lua virado para a frente. k: 1 cheia, 0 meia, -1 nova; aresta curva entre claro e escuro"""
    c = A(*c); B.prisma(tuple(c), (0, 0, 1), R, .1, [escuro], 14); g = np.linspace(-math.pi / 2, math.pi / 2, 9); a = [c + A(math.cos(x) * R * .84, math.sin(x) * R * .84, .13) for x in g]; b = [c + A(-math.cos(x) * R * .84 * k, math.sin(x) * R * .84, .13) for x in g]
    if k > -.95:
        vs = a + b + [q - A(0, 0, .05) for q in a + b]; n = 9; B.facetas(vs, [[i, i + 1, n + i + 1, n + i] for i in range(8)] + [[2 * n + i, 2 * n + i + 1, 3 * n + i + 1, 3 * n + i] for i in range(8)], None, 0, 'luz', claro[:1])
def corujaster():
    """Coruja da noite: o rosto é a lua cheia, as asas são o céu, e ela pousa numa lua minguante com as fases girando em volta"""
    B = Pele(); PE, PC, PS = '#2f3a78', '#4a5aa8', '#1c2150'; PR, PB, PZ = '#cfd8ee', '#f4f7ff', '#9aa8d0'; AZ = ['#27306b', '#34418a', '#1f2656']; A2 = ['#4557ad', '#5b70c9', '#36458c']; A3 = ['#8fa4e6', '#b6c6f6', '#6f84cc']; LU = ['#f3e3a8', '#fff6d2', '#e3cd86']
    y0 = 1.5; C = [ovo((0, y0 + 2.5, 0), (1.45, 2.0, 1.25)), ovo((0, y0 + 3.9, .1), (1.45, 1.2, 1.2)), ovo((0, y0 + 1.0, -.3), (.95, 1.0, .9)), ovo((1.35, y0 + 3.8, -.1), (.75, .75, .7)), ovo((-1.35, y0 + 3.8, -.1), (.75, .75, .7))]
    asa = [(1.4, y0 + 3.8, -.15, .64), (2.35, y0 + 5.5, -.5, .48), (3.2, y0 + 6.9, -.75, .36), (4.1, y0 + 7.7, -.9, .2)]
    B.massa(C + dois(curva(asa, 6)), PE, .2, cel=.085, faces=560, pintas=[(estrelas(C, .2, 70, lambda q, n: n[:, 2] < .2, 5, (.04, .11)), '#fff3b0')])
    # peito: escamas de prata, da garganta aos pés
    for i in range(7):
        for j in range(-2, 3):
            x = (j + .5 * (i % 2)) * .44; y = y0 + 3.7 - i * .45
            if abs(x) > 1.0 - max(0, i - 4) * .22: continue
            (q,), (n,) = gruda(C, .2, [(x, y, 1.4)]); lamina(B, tuple(q + n * .05), tuple(A(x * .15, -1, 0) + n * .12), (1, 0, 0), .85, .27, [PR, PB, PZ])
    # asas: três fileiras de penas, da noite escura ao azul de lua, com estrela na ponta das longas
    pts = np.array(asa)[:, :3]; som = np.linspace(0, 1, len(pts)); lug = lambda u: np.array([np.interp(u, som, pts[:, i]) for i in range(3)])
    for cor, n, L0, L1, w, dz, tip in ((AZ, 11, 3.0, 4.3, .46, -.28, 1), (A2, 10, 1.9, 2.5, .42, -.02, 0), (A3, 9, 1.0, 1.3, .36, .2, 0)):
        for i in range(n):
            u = .06 + .94 * i / (n - 1); a = lug(u) + A(0, 0, dz); an = math.radians(-98 + 142 * u ** 1.5); d = A(math.cos(an), math.sin(an), -.1); L = L0 + (L1 - L0) * math.sin(math.pi * min(1, .25 + u * .6)); lamina(B, tuple(a), tuple(d), tuple(np.cross((0, 0, 1), d)), L, w, cor, 1, ponta=.78)
            if tip and i % 2 == 0: B.cristal(tuple(a + uni(d) * (L + .42) - A(0, .35, 0)), (0, 1, 0), .8, .26, ['#fff3b0', '#ffffff', '#ffe27a'], 1, 4, base=.05, cintura=.5, tipo='luz')
            if tip: [B.cristal(tuple(a + uni(d) * L * q + A(0, 0, .2)), (0, 0, 1), .07, .06 + .03 * ((i + r) % 2), ['#fff3b0'], 1, 4, base=1, cintura=.5, tipo='luz') for r, q in enumerate((.72, .86))]
    for x in (-1, -.5, 0, .5, 1): lamina(B, (x * .7, y0 + 1.1, -.8), (x * .45, -1, -.55), (1, 0, 0), 2.5 - abs(x) * .4, .42, AZ if x in (0, 1, -1) else A2)
    # pernas e garras de ouro fechadas na lua
    for s in (1, -1):
        B.massa([osso((s * .6, y0 + .9, .1), (s * .62, y0 + .1, .3), .48, .26)], PR, 0, cel=.06, faces=50)
        for x in (-.26, 0, .26): B.massa(curva([(s * .62 + x * .5, y0 + .05, .35, .15), (s * .62 + x, y0 - .02, .8, .15), (s * .62 + x * 1.2, y0 - .4, 1.0, .1), (s * .62 + x * 1.2, y0 - .75, .9, .02)], 3), OURO[0], 0, cel=.045, faces=30)
    lua = curva([(3.35 * math.sin(a), 4.15 - 3.35 * math.cos(a), .05, .06 + .78 * math.cos(a * 1.18) ** .9) for a in np.linspace(-1.32, 1.32, 11)], 5); B.massa(lua, LU[0], 0, cel=.09, faces=260, pintas=[([ovo(c, (r, r, r)) for c, r in (((.3, .6, .85), .24), ((1.55, 1.0, .75), .3), ((-1.5, .95, .75), .26), ((-2.4, 1.75, .5), .2), ((2.35, 1.95, .5), .17), ((-.6, .2, .8), .16), ((.9, .35, -.7), .3), ((-1.0, .7, -.8), .26))], LU[2])])
    # as fases da lua num arco atrás da cabeça
    ce = A(0, y0 + 5.0, -1.5); R = 3.9; B.massa(curva([tuple(ce + R * A(math.sin(g), math.cos(g), 0)) + (.07,) for g in np.linspace(-.95, .95, 11)], 4), PR, 0, cel=.06, faces=160)
    for g, k in ((-.84, -.55), (-.44, 0), (0, 1), (.44, 0), (.84, -.55)): B.quadro(tuple(ce + R * A(math.sin(g), math.cos(g), .03)), gira(0, 0, 180 if g > 0 else 0)); fase(B, (0, 0, 0), .78 if k == 1 else .6, k, LU, '#1f2656')
    B.quadro()
    # cabeça: rosto de lua cheia
    B.quadro((0, y0 + 5.1, .75), gira(4, 10, 0), 1.35)
    for i in range(18):
        g = i * math.tau / 18; d = A(math.sin(g), math.cos(g), -.35); lamina(B, tuple(d * 1.05 + A(0, 0, .15)), tuple(d), tuple(np.cross(d, (0, 0, 1))), .85, .3, A2 if i % 2 else AZ)
    B.massa([ovo((0, 0, -.35), (1.35, 1.25, 1.1))], PE, 0, cel=.07, faces=120)
    B.massa([ovo((0, .02, .35), (1.38, 1.3, .62)), ovo((.58, .12, .55), (.62, .62, .5)), osso((0, .55, .85), (0, -.1, 1.15), .2, .2)], '#f1ead0', .16, fuso=1, cel=.045, faces=300, pintas=[([ovo((1.05, -.35, .75), (.2, .2, .3)), ovo((.35, -.85, .8), (.26, .22, .3)), ovo((1.0, .75, .6), (.17, .17, .3)), ovo((.75, -.72, .75), (.12, .12, .3)), ovo((.3, .95, .8), (.2, .16, .3))], '#d6c793'), ([ovo((.6, .12, 1.0), (.62, .55, .5))], '#c5b98f'), aceso((.6, .12, 1.0), (.18, 0, 1), .47, '#ffb52e', bravo=.42, corte=.12, alto=.86, branco='#3a2f63')])
    for s in (1, -1):
        for q, L, w, cor in ((0, 1.35, .24, [PB, PR, '#ffffff']), (.17, 1.15, .22, [PR, PZ, PB]), (.32, .9, .18, A3)): lamina(B, (s * .06, .28 + q, 1.22 - q * .3), (s * 1, .34 + q * .4, -.42), (0, 1, 0), L, w, cor)
    B.cristal((0, -.02, 1.12), (0, -1, .42), .62, .2, OURO, 0, 4, base=.9, cintura=.35, gira=0); B.cristal((0, .62, 1.12), (0, .25, 1), .14, .17, ['#bfe0ff', '#ffffff', '#8fc0ff'], 0, 6, base=1, cintura=.4, tipo='luz')
    B.quadro(); return B
def sideraleia():
    """Baleia que nada no espaço: dorso de nebulosa, uma cidadezinha acesa nas costas, anel de planeta na cintura e um jato de poeira de estrela"""
    B = Pele(); PE, NB, NA, CI, BA, SU = '#2a2358', '#4d2f86', '#8a3f9e', '#2f7fb5', '#c9c3ea', '#7f76b8'
    es = [(0, 4.7, 4.3, 1.35), (0, 4.75, 2.9, 1.95), (0, 4.9, 1.0, 2.1), (0, 5.1, -1.0, 1.7), (0, 5.6, -3.0, 1.05), (0, 6.5, -4.7, .55), (0, 7.2, -5.5, .32)]
    nad = [ovo((1.4, 7.75, -6.25), (1.55, .2, .62), (0, 32, 22)), ovo((.6, 7.35, -5.75), (.75, .24, .55), (0, 25, 15))]; bar = curva([(1.7, 3.9, 2.4, .5), (3.0, 3.1, 1.9, .42), (4.2, 2.7, .9, .3), (5.0, 2.8, -.2, .06)], 5); dor = [osso((0, 6.2, -1.9), (0, 7.0, -2.75), .42, .1)]
    l = [f for f in curva(es, 7)] + [ovo((0, 4.4, 3.3), (2.05, 1.55, 1.9)), ovo((0, 4.0, 3.6), (1.6, 1.15, 1.7))] + dois(nad + bar) + dor
    onda = lambda p: .35 * np.sin(p[:, 2] * 1.7 + p[:, 0]) + .22 * np.sin(p[:, 2] * 3.1 + 1.3); faixa = lambda a, b: (lambda p: np.maximum(a - (p[:, 1] - onda(p)), (p[:, 1] - onda(p)) - b) - 9 * 0)
    alto = lambda p: np.interp(p[:, 2], [q[2] for q in es[::-1]], [q[1] for q in es[::-1]]); rel = lambda a, b: (lambda p: np.maximum(np.maximum(a - (p[:, 1] - alto(p) - onda(p) * .6), (p[:, 1] - alto(p) - onda(p) * .6) - b), np.abs(p[:, 0]) - 2.4))
    barr = lambda p: np.maximum(np.maximum((p[:, 1] - alto(p)) + .55 - .12 * np.maximum(0, p[:, 2] - 2), np.abs(p[:, 0]) - 1.95), -p[:, 2] - 3.2)
    sul = [(risco([(s * x, 3.2, 5.0), (s * x * 1.35, 2.6, 3.2), (s * x * 1.35, 2.7, 1.0), (s * x, 3.5, -1.0)], .1), SU) for x in (.25, .7, 1.1) for s in (1, -1)]
    B.massa(l, PE, .22, cel=.095, faces=900, pintas=[(rel(-.1, .5), NB), (rel(.12, .34), NA), (rel(.95, 1.25), CI), (barr, BA)] + sul + [(estrelas(l, .22, 190, lambda q, n: q[:, 1] > alto(q) - .3, 4, (.035, .12)), '#fff6d0'), (risco([(0, 4.25, 5.65), (1.1, 4.0, 5.0), (1.85, 3.85, 3.9), (2.05, 4.25, 3.0)], .07, 1), '#150f30'), (risco([(0, 4.25, 5.65), (-1.1, 4.0, 5.0), (-1.85, 3.85, 3.9), (-2.05, 4.25, 3.0)], .07, 1), '#150f30')] + [aceso((s * 1.9, 4.85, 3.75), (s * 1, .02, .75), .62, '#7ff0ff', bravo=s * -.35, corte=.12, alto=.62, branco='#d8fbff') for s in (1, -1)])
    # ilha com a cidade acesa
    B.massa([ovo((0, 6.95, .9), (1.25, .42, 1.75)), ovo((.2, 7.05, .2), (.9, .4, .9))], '#a8a2c6', .1, cel=.08, faces=90, pintas=[(lambda p: 7.12 - p[:, 1], '#6f6896')])
    for x, z, h, w, tel in ((0, .7, 2.1, .3, 1), (.55, 1.2, 1.25, .26, 1), (-.55, 1.1, 1.5, .25, 1), (.5, .1, 1.45, .25, 1), (-.5, .2, 1.0, .27, 0), (.05, 1.75, .85, .28, 0), (-.05, -.45, 1.1, .24, 1), (.75, .65, .7, .2, 0)):
        B.massa([cil((x, 7.1, z), (x, 7.2 + h, z), w, .03)], '#d9d3ee', 0, cel=.06, faces=24)
        if tel: B.cristal((x, 7.15 + h, z), (0, 1, 0), .75, w * 1.35, ['#e8a92c', '#f7cc55', '#b8761a'], 0, 6, base=1, cintura=.05)
        else: B.massa([ovo((x, 7.18 + h, z), (w * 1.05, w * .9, w * 1.05))], '#4fb6d8', 0, cel=.06, faces=30)
        for q in np.arange(.4, h - .1, .6): [B.prisma((x + math.sin(g) * w * .98, 7.2 + q, z + math.cos(g) * w * .98), (math.sin(g), 0, math.cos(g)), min(.13, w * .5), .04, ['#ffe27a'], 4, .78, 0) for g in (.5 + q, 1.6 + q * .3, -1.6 + q * .3, 3.4)]
    # anel de planeta: duas faixas finas e pedras soltas
    n = uni(A(.18, .42, 1)); c = A(0, 5.0, -.9); argola(B, c, tuple(n), 3.7, .13, '#f2cf7a', 300, cel=.1); argola(B, c, tuple(n), 4.3, .12, '#7cc8ea', 300, cel=.09); X = uni(np.cross(n, (0, 1, 0))); Y = np.cross(X, n); rg = np.random.default_rng(2)
    for i in range(13): g = i * math.tau / 13 + rg.random() * .25; R = 4.85 + rg.random() * .4; s = .22 + .22 * rg.random(); q = c + (X * math.cos(g) + Y * math.sin(g)) * R; B.cristal(tuple(q), tuple(rg.normal(size=3)), s * 2.2, s, ['#cfc6ea', '#a49ac8', '#e9e2fb'] if i % 3 else ['#9fe6ff', '#ffffff', '#5fc4ee'], 0, 5, base=.8, cintura=.5, tipo='pele' if i % 3 else 'luz')
    # jato: espiral de poeira de estrela
    for i in range(17): u = i / 16; g = i * 1.2; R = .1 + 1.5 * u ** 1.2; s = .42 * (1 - .4 * u) + .07 * (i % 3); B.cristal((math.cos(g) * R, 6.5 + 4.0 * u ** .8, 3.4 + math.sin(g) * R + .3 * u), (0, 1, 0), s * 2.4, s * .8, [['#fff3b0', '#ffffff'], ['#9fe6ff', '#ffffff'], ['#e59cff', '#ffe0ff']][i % 3], 0, 4, base=.1, cintura=.5, tipo='luz')
    return B
if __name__ == '__main__': globals()[sys.argv[2]]().salva(sys.argv[1])
