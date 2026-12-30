"""Esboço a lápis de um bicho, visto de frente, de lado e de costas, sempre do mesmo corpo.
python esboco.py saida.png nome1,nome2,... [altura]   (corpos a lápis em curios.py, coloridos em zits2.py; altura 500 = prova rápida; precisa de gcc, numpy e pillow)"""
import ctypes as C, math, os, subprocess, sys, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
D = os.path.dirname(os.path.abspath(__file__))
class Pr(C.Structure): _fields_ = [('t', C.c_int), ('v', C.c_float * 16)]
class Pa(C.Structure): _fields_ = [(k, C.c_int) for k in ('id', 'sim', 'i0', 'n', 'c0', 'cn')] + [(k, C.c_float) for k in ('k', 'kf', 'kc', 'bx', 'by', 'bz', 'br', 'tom')]
class Ti(C.Structure): _fields_ = [(k, C.c_int) for k in ('id', 'sim', 'i0', 'n')] + [('tom', C.c_float)]
def lib():
    so = '/tmp/forma.so'; c = D + '/forma.c'
    if not os.path.exists(so) or os.path.getmtime(so) < os.path.getmtime(c): subprocess.run(['gcc', '-O3', '-march=native', '-ffast-math', '-fopenmp', '-shared', '-fPIC', c, '-o', so, '-lm'], check=True)
    return C.CDLL(so)
def vec(*a): return np.array(a, float)
def uni(a): a = np.array(a, float); return a / (np.linalg.norm(a) + 1e-9)
def osso(a, b, r1, r2): return (0, [*a, *b, r1, r2], [(np.array(a), r1), (np.array(b), r2)])
def tubo(pts, n=4):
    """Corpo mole que passa pelos pontos (x, y, z, grossura)"""
    p = [np.array(q, float) for q in pts]; p = [2 * p[0] - p[1]] + p + [2 * p[-1] - p[-2]]; s = []
    for i in range(1, len(p) - 2):
        for j in range(n): t = j / n; s.append(.5 * (2 * p[i] + (p[i + 1] - p[i - 1]) * t + (2 * p[i - 1] - 5 * p[i] + 4 * p[i + 1] - p[i + 2]) * t * t + (3 * p[i] - p[i - 1] - 3 * p[i + 1] + p[i + 2]) * t ** 3))
    s.append(p[-2]); return [osso(a[:3], b[:3], max(a[3], .02), max(b[3], .02)) for a, b in zip(s, s[1:])]
def ovo(c, r, gira=(0, 0, 0)):
    a, b, g = [math.radians(x) for x in gira]; X = np.array([[1, 0, 0], [0, math.cos(a), -math.sin(a)], [0, math.sin(a), math.cos(a)]]); Y = np.array([[math.cos(b), 0, math.sin(b)], [0, 1, 0], [-math.sin(b), 0, math.cos(b)]]); Z = np.array([[math.cos(g), -math.sin(g), 0], [math.sin(g), math.cos(g), 0], [0, 0, 1]]); M = Y @ X @ Z
    return (1, [*c, *r, *M[:, 0], *M[:, 1], *M[:, 2]], [(np.array(c, float), max(r))])
def ovon(c, n, r, h):
    """Ovo achatado encostado numa superfície de normal n"""
    n = uni(n); u = uni(np.cross(n, (0, .3, 1))); w = np.cross(n, u); return (1, [*c, r, h, r, *u, *n, *w], [(np.array(c, float), max(r, h))])
def tri(a, b, c, t=.06, f=None):
    """Placa que vai de a-b (grossura t) até a ponta c (grossura f)"""
    return (2, [*a, *b, *c, t, min(t, .02) if f is None else f], [(np.array(p, float), t) for p in (a, b, c)])
def cil(a, b, r, q=.05): return (4, [*a, *b, r, q], [(np.array(a, float), r), (np.array(b, float), r)])
def caixa(c, h, gira=(0, 0, 0)):
    """Bloco de cantos macios; h = metade de cada lado"""
    _, v, _ = ovo(c, h, gira); return (5, v, [(np.array(c, float), float(np.linalg.norm(h)))])
def aro(c, eixo, R, r): return (3, [*c, *uni(eixo), R, r], [(np.array(c, float), R + r)])
def folha(b, d, L, w, n=(0, 0, 1), t=.05, m=.4):
    """Lâmina pontuda: nasce em b, cresce para d, a face olha para n"""
    b, d = np.array(b, float), uni(d); s = uni(np.cross(d, n)); q = b + d * L * m; e = b + d * L; k = s * w * .45; return [tri(b - k * .6, b + k * .6, q, t, t), tri(q + s * w, q - s * w, e, t), tri(b + k * .6, q - s * w, q + s * w, t, t), tri(b - k * .6, q + s * w, q - s * w, t, t)]
def garra(b, d, L, r, cai=(0, -1, 0)): b, d = np.array(b, float), uni(d); m = b + d * L * .55; e = m + uni(d + np.array(cai) * .8) * L * .5; return [osso(b, m, r, r * .72), osso(m, e, r * .72, .02)]
class Bicho:
    def __init__(s, nome, tipo): s.nome, s.tipo, s.g, s.p, s.t, s.nid, s.cores = nome, tipo, [], [], [], 0, []
    def cor(s, c):
        """Número = tom de grafite; texto = cor de verdade"""
        if not isinstance(c, str): return c
        if c not in s.cores: s.cores.append(c)
        return s.cores.index(c)
    def _poe(s, l, so=0):
        i = len(s.g)
        for t, v, _ in l: v = list(v) + [0] * (16 - len(v)); v[15] = so; s.g.append((t, v))
        return i
    def parte(s, l, k=.3, sim=0, tom=.95, funde=0, menos=(), km=.12):
        s.nid += 1; i0 = s._poe(l); c0 = s._poe(menos); B = [q for _, _, b in l for q in b]; c = sum(q[0] for q in B) / len(B); s.p.append((s.nid, sim, i0, len(l), c0, len(menos), k, funde, km, *c, max(np.linalg.norm(q[0] - c) + q[1] for q in B) + k * .3 + funde * .3, s.cor(tom))); return s.nid
    def pinta(s, l, tom=.6, sim=0, so=0): s.nid += 1; s.t.append((s.nid, sim, s._poe(l, so), len(l), s.cor(tom))); return s.nid
    def vista(s, eixo, W, H, x0, y0, esc):
        G = (Pr * len(s.g))(*[Pr(t, (C.c_float * 16)(*v)) for t, v in s.g]); P = (Pa * len(s.p))(*[Pa(*q) for q in s.p]); T = (Ti * max(1, len(s.t)))(*[Ti(*q) for q in s.t]); o = np.zeros((H, W, 7), np.float32)
        cam = (C.c_float * 9)(*{'frente': (1, 0, 0, 0, 1, 0, 0, 0, -1), 'lado': (0, 0, -1, 0, 1, 0, -1, 0, 0), 'costas': (-1, 0, 0, 0, 1, 0, 0, 0, 1)}[eixo]); f = C.c_float; lib().desenha(G, P, len(s.p), T, len(s.t), cam, W, H, f(x0), f(y0), f(esc), o.ctypes.data_as(C.c_void_p)); return o
R = np.random.default_rng(7)
def nuvem(H, W, g, a=1.0):
    q = R.normal(size=(H // g + 3, W // g + 3)).astype(np.float32); i = Image.fromarray(q).resize((W + 2 * g, H + 2 * g), Image.BICUBIC); return np.asarray(i)[g:g + H, g:g + W] * a
def borra(m, r): return np.asarray(Image.fromarray((np.clip(m, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r)), np.float32) / 255
def engrossa(m, n): return np.asarray(Image.fromarray((np.clip(m, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(n)), np.float32) / 255
def treme(m, g, a):
    H, W = m.shape; y, x = np.mgrid[0:H, 0:W]; return m[np.clip((y + nuvem(H, W, g, a)).round().astype(int), 0, H - 1), np.clip((x + nuvem(H, W, g, a)).round().astype(int), 0, W - 1)]
def lapis(o, esc):
    """Do corpo para o traço: contorno forte, dobras finas, riscado na sombra. Devolve quanto grafite vai em cada ponto"""
    z, i, n, tom, ao = o[..., 0], o[..., 1], o[..., 2:5], o[..., 5], o[..., 6]; H, W = z.shape; cheio = i > 0; f = lambda a, dy, dx: np.roll(a, (dy, dx), (0, 1)); fora = np.zeros((H, W), bool); troca = fora.copy(); vinco = np.zeros((H, W), np.float32)
    for dy, dx in ((0, 1), (1, 0)): zz, ii = f(z, dy, dx), f(i, dy, dx); fora |= (cheio != (ii > 0)) | (np.abs(z - zz) > 22 * esc); troca |= ii != i; vinco = np.maximum(vinco, 1 - (n * f(n, 2 * dy, 2 * dx)).sum(-1))
    fora[:2] = fora[:, :2] = 0; vinco = np.where(cheio & (engrossa(fora * 1.0, 7) < .5), np.clip((vinco - .07) * 5, 0, 1), 0); g1 = engrossa(fora * 1.0, 5); g2 = engrossa(troca * 1.0, 3)
    t = np.maximum.reduce([treme(g1, 60, 1.6), treme(engrossa(fora * 1.0, 3), 90, 3.2) * .55, treme(g2, 50, 1.3) * .85, treme(engrossa(vinco, 3), 40, 1.2) * .6]); t = borra(t, .8) * (1 + nuvem(H, W, 24, .16))
    luz = n @ uni((-.45, .75, .5)).astype(np.float32); som = np.clip(.42 - luz * .55, 0, 1) + np.clip(ao - .12, 0, 1) * .9; som = np.where(cheio, som, 0); som = borra(som, 2); y, x = np.mgrid[0:H, 0:W]; w = nuvem(H, W, 70, 3)
    r1 = np.clip(1 - np.abs(((x * .8 + y * 1.0 + w) % 9) - 4.5) / 2.2, 0, 1); r2 = np.clip(1 - np.abs(((x * 1.0 - y * .55 + w) % 10) - 5) / 2.2, 0, 1); q = nuvem(H, W, 14, .07)
    risco = r1 * np.clip((som + q - .3) * 2.2, 0, .62) + r2 * np.clip((som + q - .62) * 2, 0, .5); base = np.where(cheio, (1 - tom) * (1 + nuvem(H, W, 10, .07)) + np.clip(som - .1, 0, 1) * .16, 0)
    return np.clip(np.maximum(t * .93, base + risco), 0, 1) * (.93 + .1 * R.random((H, W))), cheio
def letra(t, b=0): return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if b else ''), t)
def quadrinho(o, esc, cores):
    """Traço de quadrinho limpo: contorno preto que engrossa na sombra, cor chapada, sombra e brilho recortados. Devolve cor (0 a 1) e cobertura"""
    z, i, n, tom, ao = o[..., 0], o[..., 1], o[..., 2:5], o[..., 5], o[..., 6]; H, W = z.shape; u = H / 1000; cheio = i > 0; f = lambda a, dy, dx: np.roll(a, (dy, dx), (0, 1)); fora = np.zeros((H, W), bool); troca = fora.copy(); vinco = np.zeros((H, W), np.float32); im = lambda k: max(3, int(k * u) // 2 * 2 + 1)
    for dy, dx in ((0, 1), (1, 0)): zz, ii = f(z, dy, dx), f(i, dy, dx); fora |= (cheio != (ii > 0)) | (np.abs(z - zz) > max(.16, 14 * esc)); troca |= ii != i; vinco = np.maximum(vinco, 1 - (n * f(n, 3 * dy, 3 * dx)).sum(-1))
    pal = np.array([[int(c[j:j + 2], 16) / 255 for j in (1, 3, 5)] for c in cores], np.float32); C = pal[np.clip(tom, 0, len(cores) - 1).astype(int)]; l = n @ uni((-.42, .72, .55)).astype(np.float32); l = np.where(cheio, l, 1); ao = np.clip(ao - .1, 0, 1); lum = l - ao * .9
    passo = lambda v, c, w: np.clip((v - c) / w + .5, 0, 1)[..., None]; s1 = 1 - passo(lum, .12, .07); s2 = 1 - passo(lum, -.42, .08); b1 = passo(lum, .80, .05); b2 = passo(l, .965, .02)
    C = C * (1 - s1 * np.array([.36, .37, .24])) ; C = C * (1 - s2 * np.array([.3, .32, .2])); C = C + (1 - C) * b1 * .2 + (1 - C) * b2 * .35; C = C * (1 + .10 * (l[..., None] - .4))
    t1 = borra(engrossa(fora * 1.0, im(5)), .8 * u); esc_ = (lum < .15) & cheio; t2 = np.clip(borra(engrossa(fora * 1.0, im(9)), .9 * u) * np.clip(borra(engrossa(esc_ * 1.0, im(25)), 14 * u) * 1.6 - .35, 0, 1), 0, 1); t3 = borra(engrossa(troca * 1.0, im(3.4)), .7 * u); v = np.where(cheio & (engrossa(fora * 1.0, im(9)) < .5), np.clip((vinco - .16) * 5, 0, 1), 0); v = borra(engrossa(v, 3), .7 * u) * .85
    t = np.clip(np.maximum.reduce([t1 * 1.25, t2 * 1.2, t3 * 1.15, v]), 0, 1); a = np.maximum(np.where(cheio, 1, 0), t); return C * (1 - t[..., None]) + np.array([.07, .06, .10]) * t[..., None], a
def pagina_cor(bichos, sai, A=1000, larg=2700, k=1.5):
    """Folha limpa e colorida; k = quantas vezes maior desenha antes de reduzir"""
    a, w = int(A * k), int(larg * k); P = np.ones((a * len(bichos), w, 3), np.float32) * np.array([.93, .945, .96]); txt = []
    for r, b in enumerate(bichos):
        Y = r * a; F, chao, topo = faixa(b, a, w, lambda o, e: quadrinho(o, e, b.cores), (Y, P)); txt += [(x // 1, y, s) for x, y, s in F]
        if r: P[Y - 1:Y + 2, int(40 * k):-int(40 * k)] *= .8
    I = Image.fromarray((np.clip(P, 0, 1) * 255).astype(np.uint8)).resize((larg, A * len(bichos)), Image.LANCZOS); d = ImageDraw.Draw(I)
    for r, b in enumerate(bichos): d.text((.05 * A, r * A + .02 * A), b.nome, fill=(28, 30, 44), font=letra(A // 20, 1)); d.text((.05 * A, r * A + .08 * A), b.tipo, fill=(95, 100, 118), font=letra(A // 34))
    for x, y, s in txt: d.text((x / k, y / k), s, fill=(95, 100, 118), font=letra(A // 38), anchor='mt')
    I.save(sai)
VISTAS = ('frente', 'lado', 'costas')
def faixa(b, A, larg, jeito=None, folha=None):
    """Mede o bicho, escolhe o tamanho que cabe e desenha as três vistas na mesma altura. Devolve [(x, y, grafite)] e a altura do chão e do topo"""
    e = .08; m = {}
    for v in VISTAS: c = b.vista(v, 225, 190, -9, 14, e)[..., 1] > 0; x = np.where(c.any(0))[0]; y = np.where(c.any(1))[0]; m[v] = (-9 + x[0] * e - e, -9 + x[-1] * e + e, 14 - y[-1] * e - e, 14 - y[0] * e + e)
    y0, y1 = min(q[2] for q in m.values()), max(q[3] for q in m.values()); larguras = [q[1] - q[0] for q in m.values()]; esc = max((y1 - y0) / (A * .785), sum(larguras) / (larg * .845)); M = 24; H = int((y1 - y0) / esc) + 2 * M; W = [int(l / esc) + 2 * M for l in larguras]; vao = (larg - sum(W)) / 4; x = vao; r = []; topo = int(A * .938) - H + M
    if jeito:
        Y, P = folha; chao = topo + int((y1 - y0) / esc); yy, xx = np.mgrid[0:P.shape[0] // max(1, P.shape[0] // A), 0:larg]
        for v, w, n in zip(VISTAS, W, ('Frente', 'Lado', 'Costas')):
            c, a = jeito(b.vista(v, w, H, m[v][0] - M * esc, y1 + M * esc, esc), esc); x0 = int(x); s = np.clip(1.15 - np.hypot((xx - x0 - w / 2) / (w * .46), (yy - chao + 8) / (A * .03)), 0, .28)[..., None]; q = P[Y:Y + A]; q[:] = q * (1 - s) + np.array([.35, .38, .5]) * s; q = P[Y + topo - M:Y + topo - M + H, x0:x0 + w]; a = a[:q.shape[0], :, None]; q[:] = q * (1 - a) + c[:q.shape[0]] * a; r.append((x0 + w // 2, Y + chao + int(A * .022), n)); x += w + vao
        return r, chao, topo
    for v, w in zip(VISTAS, W): r.append((int(x), topo - M, lapis(b.vista(v, w, H, m[v][0] - M * esc, y1 + M * esc, esc), esc)[0], int(x + (M * esc - m[v][0]) / esc))); x += w + vao
    return r, topo + int((y1 - y0) / esc), topo
def pagina(bichos, sai, A=1000, larg=2700):
    P = np.ones((A * len(bichos), larg, 3), np.float32) * np.array([.965, .953, .925]); P += nuvem(P.shape[0], larg, 3, .006)[..., None] + nuvem(P.shape[0], larg, 200, .008)[..., None]; txt = []
    for r, b in enumerate(bichos):
        F, chao, topo = faixa(b, A, larg); Y = r * A
        for yy in (Y + chao, Y + topo): P[yy:yy + 2, 60:-60] = P[yy:yy + 2, 60:-60] * .55 + np.array([.55, .68, .82]) * .45
        for (x, y, g, cx), nome in zip(F, ('Frente', 'Lado', 'Costas')):
            P[Y + topo - 14:Y + chao + 14, cx:cx + 2] = P[Y + topo - 14:Y + chao + 14, cx:cx + 2] * .75 + np.array([.8, .55, .5]) * .25; s = P[Y + y:Y + y + g.shape[0], x:x + g.shape[1]]; g = g[:s.shape[0]]; s[:] = s * (1 - g[..., None]) + np.array([.17, .165, .2]) * g[..., None]; txt.append((x + g.shape[1] // 2, Y + chao + 14, nome))
        if r: P[Y:Y + 3, 40:-40] *= .7
    I = Image.fromarray((np.clip(P, 0, 1) * 255).astype(np.uint8)); d = ImageDraw.Draw(I)
    for r, b in enumerate(bichos): d.text((60, r * A + 24), b.nome, fill=(45, 43, 52), font=letra(50, 1)); d.text((60, r * A + 86), b.tipo, fill=(110, 105, 115), font=letra(30))
    for x, y, s in txt: d.text((x, y), s, fill=(110, 105, 115), font=letra(26), anchor='mt')
    I.save(sai)
if __name__ == '__main__':
    import curios, zits2; L = [{**curios.TODOS, **zits2.TODOS}[n]() for n in sys.argv[2].split(',')]; A = int(sys.argv[3]) if len(sys.argv) > 3 else 1000
    (pagina_cor if L[0].cores else pagina)(L, sys.argv[1], A, int(A * 2.7))
