"""Esboço a lápis de um bicho, visto de frente, de lado e de costas, sempre do mesmo corpo.
python esboco.py saida.png nome1,nome2,...   (os corpos ficam em curios.py; precisa de gcc, numpy e pillow)"""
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
def aro(c, eixo, R, r): return (3, [*c, *uni(eixo), R, r], [(np.array(c, float), R + r)])
def folha(b, d, L, w, n=(0, 0, 1), t=.05, m=.4):
    """Lâmina pontuda: nasce em b, cresce para d, a face olha para n"""
    b, d = np.array(b, float), uni(d); s = uni(np.cross(d, n)); q = b + d * L * m; e = b + d * L; k = s * w * .45; return [tri(b - k * .6, b + k * .6, q, t, t), tri(q + s * w, q - s * w, e, t), tri(b + k * .6, q - s * w, q + s * w, t, t), tri(b - k * .6, q + s * w, q - s * w, t, t)]
def garra(b, d, L, r, cai=(0, -1, 0)): b, d = np.array(b, float), uni(d); m = b + d * L * .55; e = m + uni(d + np.array(cai) * .8) * L * .5; return [osso(b, m, r, r * .72), osso(m, e, r * .72, .02)]
class Bicho:
    def __init__(s, nome, tipo): s.nome, s.tipo, s.g, s.p, s.t, s.nid = nome, tipo, [], [], [], 0
    def _poe(s, l, so=0):
        i = len(s.g)
        for t, v, _ in l: v = list(v) + [0] * (16 - len(v)); v[15] = so; s.g.append((t, v))
        return i
    def parte(s, l, k=.3, sim=0, tom=.95, funde=0, menos=(), km=.12):
        s.nid += 1; i0 = s._poe(l); c0 = s._poe(menos); B = [q for _, _, b in l for q in b]; c = sum(q[0] for q in B) / len(B); s.p.append((s.nid, sim, i0, len(l), c0, len(menos), k, funde, km, *c, max(np.linalg.norm(q[0] - c) + q[1] for q in B) + k * .3 + funde * .3, tom)); return s.nid
    def pinta(s, l, tom=.6, sim=0, so=0): s.nid += 1; s.t.append((s.nid, sim, s._poe(l, so), len(l), tom)); return s.nid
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
VISTAS = ('frente', 'lado', 'costas')
def faixa(b, A, larg):
    """Mede o bicho, escolhe o tamanho que cabe e desenha as três vistas na mesma altura. Devolve [(x, y, grafite)] e a altura do chão e do topo"""
    e = .08; m = {}
    for v in VISTAS: c = b.vista(v, 225, 190, -9, 14, e)[..., 1] > 0; x = np.where(c.any(0))[0]; y = np.where(c.any(1))[0]; m[v] = (-9 + x[0] * e - e, -9 + x[-1] * e + e, 14 - y[-1] * e - e, 14 - y[0] * e + e)
    y0, y1 = min(q[2] for q in m.values()), max(q[3] for q in m.values()); larguras = [q[1] - q[0] for q in m.values()]; esc = max((y1 - y0) / (A - 215), sum(larguras) / (larg - 420)); M = 24; H = int((y1 - y0) / esc) + 2 * M; W = [int(l / esc) + 2 * M for l in larguras]; vao = (larg - sum(W)) / 4; x = vao; r = []; topo = A - 62 - H + M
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
    import curios; pagina([curios.TODOS[n]() for n in sys.argv[2].split(',')], sys.argv[1])
