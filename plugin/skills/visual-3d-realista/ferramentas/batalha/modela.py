"""Esculpe o homem-urso e a aranha robo. Saida: modelos.json + modelos.bin"""
import numpy as np, json, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sdf import *
ESP = np.array([-1, 1, 1.])
out, blob = {}, bytearray()
def guarda(nome, v, f, **at):
    v = v.astype(np.float32); e = {'n': len(v)}
    def poe(ch, a):
        while len(blob) % 4: blob.append(0)
        e[ch] = [len(blob), a.dtype.name, a.size]; blob.extend(a.tobytes())
    lo, hi = v.min(0), v.max(0); e['lo'] = lo.tolist(); e['tam'] = (hi - lo).tolist(); poe('pos', np.round((v - lo) / (hi - lo + 1e-9) * 65535).astype(np.uint16)); poe('ind', np.asarray(f).astype(np.uint32 if len(v) > 65535 else np.uint16).ravel())
    for c, a in at.items(): poe(c, a)
    out[nome] = e; print(nome, len(v), len(f), flush=True)

# =============== HOMEM-URSO ===============
OSSOS = [  # nome, pai, inicio, fim (pose de repouso)
 ('quadril', None, (0, 1.10, 0), (0, 1.28, .0)), ('coluna', 'quadril', (0, 1.28, 0), (0, 1.50, -.01)), ('peito', 'coluna', (0, 1.50, -.01), (0, 1.84, -.02)), ('pescoco', 'peito', (0, 1.84, -.02), (0, 1.98, .05)), ('cabeca', 'pescoco', (0, 1.98, .05), (0, 2.06, .34)), ('queixo', 'cabeca', (0, 1.975, .13), (0, 1.915, .36))]
for l, s in (('E', 1), ('D', -1)):
    m = lambda x, y, z: (x * s, y, z)
    OSSOS += [('ombro' + l, 'peito', m(.10, 1.80, -.03), m(.31, 1.76, -.03)), ('braco' + l, 'ombro' + l, m(.31, 1.76, -.03), m(.60, 1.44, -.05)), ('ante' + l, 'braco' + l, m(.60, 1.44, -.05), m(.85, 1.15, .05)), ('mao' + l, 'ante' + l, m(.85, 1.15, .05), m(.97, 1.00, .12)),
              ('coxa' + l, 'quadril', m(.155, 1.06, 0), m(.215, .60, .05)), ('perna' + l, 'coxa' + l, m(.215, .60, .05), m(.24, .14, -.05)), ('pe' + l, 'perna' + l, m(.24, .14, -.05), m(.26, .04, .20))]
def urso():
    g = Grade((-1.16, -.03, -.46), (1.16, 2.34, .58), .0088)
    def par(fn, *a, **k):
        for s in (1, -1): fn(*[tuple(np.array(q) * (s, 1, 1)) if isinstance(q, tuple) and i < (2 if fn == g.caps else 1) else q for i, q in enumerate(a)], **k)
    E, C = g.elip, g.caps
    # tronco
    E((0, 1.60, -.01), (.335, .30, .225), .1); E((0, 1.31, .02), (.235, .27, .175), .12); E((0, 1.10, -.01), (.235, .16, .185), .1)
    E((0, 1.80, -.135), (.27, .17, .15), .1); par(E, (.27, 1.55, -.07), (.115, .25, .13), .08); par(E, (.16, 1.87, -.05), (.17, .085, .10), .08)
    par(E, (.150, 1.665, .155), (.170, .115, .090), .035); 
    for y, r in ((1.49, .052), (1.395, .052), (1.30, .054), (1.20, .062)): par(E, (.058, y, .178 - abs(y - 1.38) * .12), (.060, r, .042), .018)
    par(E, (.185, 1.36, .09), (.065, .17, .085), .05); par(E, (.215, 1.52, .115), (.05, .09, .05), .03)
    # bracos
    par(E, (.375, 1.745, -.03), (.155, .150, .150), .06); par(C, (.33, 1.74, -.03), (.60, 1.44, -.05), .118, .098, .05); par(E, (.485, 1.575, .025), (.085, .125, .075), .03); par(E, (.475, 1.565, -.115), (.085, .14, .075), .04)
    par(C, (.60, 1.44, -.05), (.85, 1.15, .05), .108, .075, .04); par(E, (.685, 1.375, .0), (.105, .13, .105), .05); par(E, (.895, 1.095, .075), (.085, .085, .055), .04)
    dedos = []
    for i, (dx, dz) in enumerate(((.055, .03), (.02, .055), (-.02, .06), (-.055, .045))):
        a = np.array([.915 + dx * .9, 1.045 + dx * .55, .085 + dz * .6]); b = a + (.045 + dx * .35, -.075 + dx * .2, .035); c = b + (.0 + dx * .1, -.055, .035); par(C, tuple(a), tuple(b), .031, .028, .018); par(C, tuple(b), tuple(c), .028, .024, .012); dedos.append((c, c + (-.012, -.085, .055)))
    a, b = np.array([.86, 1.09, .13]), np.array([.855, 1.03, .19]); par(C, tuple(a), tuple(b), .034, .026, .02); dedos.append((b, b + (.01, -.06, .07)))
    # pernas
    par(E, (.125, 1.07, -.10), (.135, .14, .12), .06); par(C, (.155, 1.04, 0), (.215, .60, .05), .175, .108, .07); par(E, (.19, .84, .08), (.105, .21, .085), .05); par(E, (.215, .60, .09), (.068, .075, .055), .04)
    par(C, (.215, .60, .05), (.24, .14, -.05), .102, .070, .05); par(E, (.225, .43, -.055), (.090, .155, .085), .05); par(E, (.25, .065, .06), (.095, .065, .165), .05)
    pes = []
    for i in range(4): x = .175 + i * .05; q = np.array([x, .045, .205 + .02 * np.sin(i * 1.05)]); par(E, tuple(q), (.031, .038, .05), .015); pes.append((q + (0, .012, .035), q + (0, -.032, .115)))
    # pescoco e cabeca de urso
    C((0, 1.80, -.06), (0, 2.02, .06), .185, .145, .08); E((0, 2.075, .085), (.158, .145, .175), .05); par(E, (.115, 2.0, .10), (.085, .105, .11), .06); C((0, 2.045, .20), (0, 2.000, .375), .092, .056, .05); E((0, 1.985, .335), (.066, .035, .075), .03)
    E((0, 2.075, .30), (.040, .030, .10), .03); par(E, (.066, 2.122, .222), (.066, .024, .055), .020); par(E, (.040, 1.985, .335), (.038, .036, .055), .02)
    par(E, (.128, 2.215, .035), (.056, .064, .030), .025); par(E, (.132, 2.217, .068), (.034, .042, .022), .012, '-')
    par(E, (.066, 2.086, .262), (.026, .017, .030), .014, '-')
    dt = g.d.copy()
    # queixo separado para abrir a boca
    C((0, 1.945, .10), (0, 1.905, .335), .085, .043, .03); E((0, 1.905, .33), (.05, .026, .045), .02)
    g.caixa((0, 1.951, .325), (.094, .0125, .185), .004, .006, '-')      # corte da boca
    v, f = g.malha(48000); return g, v, f, dedos, pes
g, v, f, dedos, pes = urso()
nomes = [o[0] for o in OSSOS]; A = np.array([o[2] for o in OSSOS], float); B = np.array([o[3] for o in OSSOS], float)
def pesos(v, so=None):
    d = np.empty((len(v), len(OSSOS)))
    for i in range(len(OSSOS)): e = B[i] - A[i]; t = np.clip(((v - A[i]) @ e) / (e @ e), 0, 1); d[:, i] = np.linalg.norm(v - A[i] - t[:, None] * e, axis=1)
    x = v[:, 0]
    for i, n in enumerate(nomes):
        if n[-1] == 'E' and n[:-1] in ('ombro', 'braco', 'ante', 'mao', 'coxa', 'perna', 'pe'): d[x < -.02, i] += 9
        if n[-1] == 'D' and n[:-1] in ('ombro', 'braco', 'ante', 'mao', 'coxa', 'perna', 'pe'): d[x > .02, i] += 9
        if n[:-1] in ('ante', 'mao'): d[np.abs(x) < .45, i] += 9
        if n[:-1] == 'braco': d[:, i] += np.clip(.36 - np.abs(x), 0, 1) * 1.6
        if n[:-1] == 'coxa': d[:, i] += np.clip(v[:, 1] - 1.0, 0, 1) * 1.6
        if n in ('cabeca',): d[:, i] -= .05 * (v[:, 1] > 2.0)
    q = nomes.index('queixo'); r = (v[:, 2] > .142) & (v[:, 1] < 1.951) & (v[:, 1] > 1.855) & (np.abs(x) < .10); d[~r, q] = 9; ca = nomes.index('cabeca'); d[r, :] += .5; d[r, q] = 0
    w = np.exp(-(d - d.min(1)[:, None]) / .028); o = np.argsort(-w, 1)[:, :4]; w = np.take_along_axis(w, o, 1); w /= w.sum(1)[:, None]; wi = np.round(w * 255).astype(int); wi[:, 0] += 255 - wi.sum(1); return o.astype(np.uint8), wi.astype(np.uint8)
def ruid(v, e, s=0): r = np.random.default_rng(s); k = r.normal(0, e, (24, 3)); p = r.uniform(0, 6.28, 24); return np.sin(v @ k.T + p).mean(1) * 2.2
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
x, y, z = np.abs(v[:, 0]), v[:, 1], v[:, 2]; n1 = ruid(v, 16); n2 = ruid(v, 45, 1)
# pele humana na frente do tronco e no biceps; pelo de urso no resto
frente = ss(.045, .11, z + .02 * n1) * ss(1.80, 1.73, y + .02 * n1) * ss(1.05, 1.12, y) * ss(.30, .24, x + .02 * n1); bic = ss(.40, .45, x) * ss(.63, .57, x) * ss(-.055, -.005, z + .01 * n1) * ss(1.38, 1.46, y); pele = np.clip(np.maximum(frente, bic), 0, 1)
cara = ss(.20, .30, z) * (y > 1.88); mao = ss(.86, .92, x) * (y < 1.2); pe = ss(.14, .08, y); comp = .058 * (1 - pele) * (1 - .80 * cara) * (1 - .72 * mao) * (1 - .6 * pe); comp += .035 * ss(.20, .02, z) * ss(1.6, 1.8, y) * (y < 2.1) * ss(.45, .25, x); comp[(x > .09) & (y > 2.17)] *= .45; comp *= ss(-.2, .5, 1 + n2 * .3); olho = np.exp(-((x - .066) ** 2 + (y - 2.09) ** 2 + (z - .26) ** 2) / .035 ** 2); comp *= 1 - olho; comp *= 1 - ss(.27, .33, y) * ss(1.155, 1.125, y) * (x < .5); na = (z > .405) & (y > 1.98); comp[na] = 0
cor = np.array([.095, .045, .020]) * (1 + .35 * n1[:, None]); cor = cor * (1 - .45 * ss(.5, .9, x)[:, None]) ; cor = cor + (np.array([.20, .118, .062]) - cor) * (cara * ss(2.09, 2.0, y))[:, None]; pel = np.array([.46, .245, .150]) * (1 + .12 * n1[:, None]); cor = cor + (pel - cor) * pele[:, None]; boca = (np.abs(y - 1.951) < .0165) & (z > .135) & (y > 1.9) & (z < .395) & (x < .11); cor[boca] = (.16, .022, .018); comp[boca] = 0; cor[na] = (.010, .008, .008); cor *= (1 - .75 * olho)[:, None]; cor *= (1 - .6 * pe)[:, None]
ex = np.stack([np.clip(cor[:, 0], 0, 1) ** .4545, np.clip(cor[:, 1], 0, 1) ** .4545, np.clip(cor[:, 2], 0, 1) ** .4545, np.clip(comp / .1, 0, 1)], -1); si, sw = pesos(v); guarda('corpo', v, f, cor=np.round(ex * 255).astype(np.uint8), si=si, sw=sw)
# calca (tecido grosso por cima da perna), cinto, faixa e braceletes
def roupa(nome, reg, folga, tris, rug):
    d = g.d - folga - rug * ruid(np.stack([g.X, g.Y * .55, g.Z], -1).reshape(-1, 3), 28, 5).reshape(g.X.shape).astype(np.float32); d = np.maximum(d, reg); vv, ff = g.malha(tris, d); si, sw = pesos(vv); guarda(nome, vv, ff, si=si, sw=sw)
Y, X, Z = g.Y, np.abs(g.X), g.Z
barra = .30 + .02 * np.sin(np.arctan2(Z - .0, X - .23) * 7) + .012 * np.sin(np.arctan2(Z, X - .23) * 17)
roupa('calca', np.maximum(np.maximum(Y - 1.115 - .03 * Z, (barra - Y) * .8), X - .5), .020, 9000, .012)
roupa('couro', np.minimum(np.abs(Y - 1.125 - .03 * Z) - .038, np.minimum(np.maximum(np.abs((g.X * .80 + (Y - 1.55) * .60)) - .036, np.maximum(1.15 - Y, X - .36)), np.maximum(np.abs((X - .725) * .65 - (Y - 1.295) * .76) - .068, .55 - X))), .034, 10000, .0)
G, D = [], []; 
for s in (1, -1):
    for a, b in dedos: G.append(cone(a * (s, 1, 1), b * (s, 1, 1), .0165, 8, (0, .012, .016)))
    for a, b in pes: G.append(cone(a * (s, 1, 1), b * (s, 1, 1), .015, 8, (0, .012, .0)))
vv, ff = junta(G); si, sw = pesos(vv); guarda('garras', vv, ff, si=si, sw=sw)
for s in (1, -1):
    D += [cone((.034 * s, 1.972, .372), (.031 * s, 1.915, .385), .0115), cone((.030 * s, 1.925, .345), (.029 * s, 1.968, .352), .0095)]
    for k in range(5): D += [cone((.040 * s, 1.968, .335 - k * .026), (.039 * s, 1.945, .335 - k * .026), .0075, 6), cone((.036 * s, 1.925, .318 - k * .026), (.036 * s, 1.945, .318 - k * .026), .007, 6)]
    D.append(cone((.011 * s, 1.965, .392), (.011 * s, 1.944, .394), .007, 6))
vv, ff = junta(D); si = np.zeros((len(vv), 4), np.uint8); sw = si.copy(); sw[:, 0] = 255; bai = []
k = 0
for q in D: m = q[0]; si[k:k + len(m), 0] = nomes.index('queixo' if m[0][1] < 1.94 and m[:8, 1].mean() < m[-8:, 1].mean() else 'cabeca'); k += len(m)
guarda('dentes', vv, ff, si=si, sw=sw)
json_ossos = [[o[0], nomes.index(o[1]) if o[1] else -1, list(map(float, o[2])), list(map(float, o[3]))] for o in OSSOS]

# =============== ARANHA ROBO ===============  (frente = +z, medidas ja no tamanho do jogo)
def rot(ax, a):
    c, s = np.cos(a), np.sin(a); return {'x': [[1, 0, 0], [0, c, s], [0, -s, c]], 'y': [[c, 0, -s], [0, 1, 0], [s, 0, c]], 'z': [[c, s, 0], [-s, c, 0], [0, 0, 1]]}[ax]
def placas(g, base, esp, fendas, tris, nome, corte=None):
    """armadura: casca por fora da base, separada por fendas"""
    d = np.maximum(base - esp, -(base - .004)); 
    for F in fendas: d = np.maximum(d, F)
    if corte is not None: d = np.maximum(d, corte)
    v, f = g.malha(tris, d); guarda(nome, v, f)
fd = lambda q, w: w - np.abs(q)
# corpo da frente (torax + cabeca)
g = Grade((-1.35, -.95, -1.35), (1.35, 1.0, 2.1), .017); E = g.elip; C = g.caps; Q = g.caixa
E((0, .05, 0), (.98, .62, 1.12), .1); E((0, .02, 1.05), (.62, .44, .62), .16); E((0, .34, -.2), (.55, .42, .75), .15); base = g.d.copy()
for s in (1, -1):
    for i, a in enumerate((.62, 1.15, 1.85, 2.45)): C((s * .72 * np.sin(a), -.12, .85 * np.cos(a)), (s * 1.08 * np.sin(a), -.10, 1.18 * np.cos(a)), .20, .17, .03)
    C((s * .22, -.28, 1.45), (s * .26, -.40, 1.72), .12, .10, .04)
for k in range(7): Q((0, .50 - .02 * k, -.9 + k * .22), (.16, .22, .035), .015, .02)
for r in np.random.default_rng(3).uniform(-1, 1, (90, 6)): p = np.array([r[0] * .9, -.1 + r[1] * .35, r[2] * 1.1]); Q(tuple(p), tuple(.05 + .07 * np.abs(r[3:])), .012, .008)
guarda('torax', *g.malha(26000)); X, Y, Z = g.X, g.Y, g.Z; aX = np.abs(X)
fe = [fd(aX - .23 - .10 * Z * (Z < 0), .016), fd(Z - .62 - .35 * aX, .02), fd(Z + .30 + .30 * aX, .02), fd(aX - .62 + .12 * Z, .014), .04 - (Y + .10 + .16 * aX - .12 * np.clip(Z, 0, 2)), .20 - aX - 9 * (Z > .2) ]
placas(g, base, .075, fe, 24000, 'toraxPlaca')
# olhos: 8, em dois arcos
V = []; ol = []
for s in (1, -1):
    for (px, py, r) in ((.13, .17, .092), (.31, .20, .070), (.44, .10, .052), (.17, -.02, .050)): pz = 1.05 + .62 * np.sqrt(max(0, 1 - (px / .66) ** 2 - (py / .50) ** 2)); ol.append([s * px, py, pz + .02, r])
# abdome
g = Grade((-1.45, -.95, -3.4), (1.45, 1.5, .25), .021); E = g.elip; Q = g.caixa; C = g.caps
E((0, .25, -1.65), (1.12, .92, 1.45), .1); base = g.d.copy(); 
for k in range(5): z = -.75 - k * .45; E((0, .25, z), (1.02 * np.sqrt(1 - ((z + 1.65) / 1.75) ** 2), .84 * np.sqrt(1 - ((z + 1.65) / 1.75) ** 2), .05), .02)
C((0, -.02, .1), (0, .1, -.7), .24, .34, .08)
for s in (1, -1): C((s * .45, .62, -2.35), (s * .52, 1.08, -2.95), .17, .13, .05); C((s * .16, .0, -2.95), (s * .22, -.10, -3.25), .10, .05, .03)
for r in np.random.default_rng(4).uniform(-1, 1, (70, 6)): t = r[0] * 3.1; Q((.98 * np.sin(t) * (1 - .3 * abs(r[1])), .25 + .8 * np.cos(t) * (1 - .3 * abs(r[1])), -1.65 + r[1] * 1.0), tuple(.05 + .08 * np.abs(r[3:])), .012, .008)
guarda('abdome', *g.malha(26000)); X, Y, Z = g.X, g.Y, g.Z; aX = np.abs(X); zz = Z + .16 * np.abs(aX - .5)
fe = [fd((zz + .30 + 4.5) % .45 - .225, .020), fd(aX - .30 - .06 * (Z + 1.65) ** 2 * -1, .018), .02 - (Y + .22 + .10 * (Z + 1.6)), .17 - aX, fd(aX - .86, .012)]
placas(g, base, .085, fe, 30000, 'abdomePlaca')
# nucleo de energia: fresta das costas
g2 = Grade((-.3, -.95, -3.4), (.3, 1.5, .25), .03); g2.elip((0, .25, -1.65), (1.13, .945, 1.46), .1); guarda('nucleo', *g2.malha(3000, np.maximum(np.maximum(g2.d, np.abs(g2.X) - .10), np.maximum(np.abs(g2.Z + 1.55) - .95, .5 - g2.Y))))
# presas
g = Grade((-.25, -1.05, -.2), (.25, .2, .45), .011); g.caps((0, 0, 0), (0, -.42, .16), .12, .10, .03); g.caps((0, -.42, .16), (0, -.95, .0), .085, .008, .03); g.caixa((0, -.2, .12), (.10, .16, .05), .02, .02, '+', rot('x', .35)); guarda('presa', *g.malha(3500))
# perna: coxa e canela ao longo de +z, comprimento 1 no jogo = medida real abaixo
g = Grade((-.36, -.40, -.36), (.36, .50, 2.5), .0135); C = g.caps; Q = g.caixa
C((0, 0, 0), (0, .0, 0.001), .25, .25, .02); C((0, .02, .1), (0, .04, 2.1), .13, .105, .05); C((0, 0, 2.18), (0, 0, 2.181), .215, .215, .03); Q((0, 0, 0), (.30, .10, .10), .03, .02); Q((0, 0, 2.18), (.27, .085, .085), .03, .02)
C((.0, -.20, .30), (.0, -.17, 1.25), .062, .062, .015); C((.0, -.17, 1.2), (.0, -.10, 2.0), .034, .034, .01)
for k in range(9): Q((0, .05, .35 + k * .19), (.155, .125, .022), .012, .012)
guarda('coxa', *g.malha(9000)); X, Y, Z = g.X, g.Y, g.Z; g.d[:] = 9; g.caixa((0, .10, 1.06), (.21, .17, .80), .10, .02); b = g.d.copy(); placas(g, b, .02, [fd(Z - .62 - .5 * np.abs(X), .014), fd(Z - 1.45 + .5 * np.abs(X), .014), -.02 - Y + .25 * np.abs(Z - 1.06) * 0], 6000, 'coxaPlaca', np.maximum(0, 0) + (Y - .30 + .16 * np.abs(Z - .9)))
g = Grade((-.36, -.40, -.36), (.36, .46, 3.0), .0145); C = g.caps; Q = g.caixa
C((0, .0, 0), (0, .02, 1.5), .115, .095, .05); C((0, .02, 1.4), (0, -.02, 2.78), .095, .012, .05); C((0, -.17, .18), (0, -.12, .95), .048, .048, .012); C((0, -.12, .9), (0, -.05, 1.5), .028, .028, .01)
for k in range(6): Q((0, .02, .35 + k * .17), (.135, .115, .02), .012, .012)
guarda('canela', *g.malha(7000)); X, Y, Z = g.X, g.Y, g.Z; g.d[:] = 9; C = g.caps; g.caps((0, .06, .22), (0, .05, 2.2), .185, .055, .02); b = g.d.copy(); placas(g, b, .03, [fd(Z - .80 - .7 * np.abs(X), .014), fd(Z - 1.55 - .7 * np.abs(X), .014), .02 - Y, .16 - Z], 6000, 'canelaPlaca')
d = os.path.dirname(os.path.abspath(__file__)); open(d + '/modelos.bin', 'wb').write(blob); json.dump({'pecas': out, 'ossos': json_ossos, 'olhos': ol}, open(d + '/modelos.json', 'w')); print('total', len(blob))
