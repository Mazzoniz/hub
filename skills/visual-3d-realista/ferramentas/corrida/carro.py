"""Carro de corrida original, esculpido por formula (campo de distancia -> malha)."""
import bpy, math, os
from pintura import pinta
import numpy as np
from skimage.measure import marching_cubes

AQUI = os.path.dirname(os.path.abspath(__file__))
EIXO = (1.38, -1.35)          # posicao das rodas no comprimento
RAIO = 0.345

def curva(x, pts):
    from scipy.interpolate import PchipInterpolator
    p = np.array(sorted(pts)); return PchipInterpolator(p[:, 0], p[:, 1], extrapolate=True)(np.clip(x, p[0, 0], p[-1, 0]))
def smax(a, b, k): h = np.clip(k - np.abs(a - b), 0, None) / k; return np.maximum(a, b) + h * h * k * .25
def smin(a, b, k): return -smax(-a, -b, k)
def ss(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def caixa(X, Y, Z, c, r, k=.02):
    q = [np.abs(P - C) - R for P, C, R in zip((X, Y, Z), c, r)]
    return smax(smax(q[0], q[1], k), q[2], k)

def campo(X, Y, Z):
    A = np.abs(Y); x = X[:, 0, 0][:, None, None]
    cap = curva(x, [(2.32, .47), (2.2, .575), (2.0, .65), (1.6, .73), (1.0, .82), (.6, .87), (-1., .93), (-1.6, .965), (-2.1, .985), (-2.32, .97)])
    larg = curva(x, [(2.32, .60), (2.2, .78), (2.0, .90), (1.75, .965), (1.38, .995), (.9, .955), (.4, .915), (-.4, .925), (-.9, .97), (-1.35, 1.02), (-1.9, .985), (-2.2, .93), (-2.32, .87)])
    par = lambda c, s: np.exp(-((x - c) / s) ** 4)
    lado = ss(.42, .80, A)
    topo = cap - .035 * (1 - ss(.0, .5, A)) * ss(.8, 1.2, x) + lado * (.085 * par(1.36, .5) + .05 * par(-1.35, .6)) - .05 * ss(.55, .95, A)
    zc = .52
    flanco = larg - .16 * np.clip((Z - zc) / .42, 0, 2) ** 2 - .07 * np.clip((zc - Z) / .36, 0, 2) ** 2
    # vinco lateral e entrada de ar antes da roda traseira
    flanco = flanco - .045 * np.exp(-((Z - (.44 + .06 * x)) / .10) ** 2) * ss(.95, .6, x) * ss(-.85, -.5, x)
    corpo = smax(Z - topo, A - flanco, .11)
    corpo = smax(corpo, .115 - Z + .05 * ss(-1.7, -2.3, x) * 2.2, .03)
    corpo = smax(corpo, X - (2.30 - .10 * (A / .9) ** 2 - .10 * np.clip((Z - .42) / .25, 0, 2) ** 2), .07)
    corpo = smax(corpo, -X - (2.30 - .05 * (A / .9) ** 2 - .18 * np.clip((.55 - Z) / .4, 0, 1)), .05)
    teto = curva(x, [(1.1, .70), (.95, .80), (.55, 1.0), (.15, 1.135), (-.3, 1.185), (-.8, 1.155), (-1.4, 1.055), (-1.9, .955), (-2.1, .90)])
    cab = curva(x, [(1.1, .70), (.4, .76), (-.5, .77), (-1.2, .70), (-2.0, .50)]) - .52 * np.clip(Z - .88, 0, 1) - .5 * np.clip(Z - .98, 0, 1) ** 2 * 2
    cabine = smax(Z - teto + .06 * A ** 2, A - cab, .10)
    cabine = np.maximum(np.maximum(cabine, .6 - Z), np.maximum(X - 1.15, -2.12 - X))
    d = smin(corpo, cabine, .045)
    # caixas de roda
    for ex in EIXO:
        r = np.sqrt((X - ex) ** 2 + (Z - .35) ** 2)
        d = smax(d, -smax(r - .405, .60 - A, .02), .018)
    # boca, entradas e difusor
    d = smax(d, -caixa(X, A, Z, (2.28, 0, .285), (.22, .50 , .085), .05), .025)
    d = smax(d, -caixa(X, A - .25 * (X - 2.2), Z, (2.2, .74, .30), (.20, .10, .12), .05), .025)
    d = smax(d, -caixa(X, A, Z, (-.72, .99, .50 ), (.17, .075, .12), .06), .03)
    d = smax(d, -caixa(X, A, Z, (-2.3, 0, .22), (.28, .72, .12), .04), .02)
    d = smax(d, -caixa(X, A, Z, (-2.33, 0, .76), (.07, .84, .055), .03), .015)
    # saidas de ar no capo
    d = smax(d, -caixa(X, A, Z + .5 * (X - 1.55), (1.55, .28, .76), (.10, .16, .05), .03), .015)
    return d

def malha(nome, v, f, mats=(), liso=True):
    me = bpy.data.meshes.new(nome); me.from_pydata(np.asarray(v).tolist(), [], f.tolist() if hasattr(f, "tolist") else f)
    if liso: me.shade_smooth()
    for m in mats: me.materials.append(m)
    return me

PASSO = .0125
def corpo_malha(p=PASSO):
    xs = np.arange(-2.45, 2.45, p); ys = np.arange(-1.12, 1.12, p); zs = np.arange(.05, 1.28, p)
    X, Y, Z = np.meshgrid(xs, ys, zs, indexing='ij')
    d = campo(X, Y, Z)
    v, f, _, _ = marching_cubes(d.astype(np.float32), 0, spacing=(p, p, p))
    v += (xs[0], ys[0], zs[0])
    a, b, c = v[f[:, 0]], v[f[:, 1]], v[f[:, 2]]
    if (np.cross(b - a, c - a) * a).sum() < 0: f = f[:, ::-1]
    return v, f, d

# ---------- pecas simples ----------
def torno(perfil, n=72):
    """gira um perfil (y, r) em volta do eixo Y"""
    P = np.array(perfil); a = np.linspace(0, 2 * np.pi, n, endpoint=False)
    v = np.stack([np.outer(np.cos(a), P[:, 1]), np.tile(P[:, 0], (n, 1)), np.outer(np.sin(a), P[:, 1])], -1).reshape(-1, 3)
    m = len(P); f = []
    for i in range(n):
        for j in range(m - 1):
            b = ((i + 1) % n) * m; f.append((i * m + j, i * m + j + 1, b + j + 1, b + j))
    return v, f
def bloco(c, r):
    s = np.array([(-1, -1, -1), (1, -1, -1), (1, 1, -1), (-1, 1, -1), (-1, -1, 1), (1, -1, 1), (1, 1, 1), (-1, 1, 1)], float)
    return s * r + c, [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
def junta(pecas):
    V, F, k = [], [], 0
    for v, f in pecas: V += np.asarray(v).tolist(); F += [tuple(i + k for i in q) for q in f]; k += len(v)
    return V, F
def prisma(pts, y0, y1):
    n = len(pts); v = [(x, y0, z) for x, z in pts] + [(x, y1, z) for x, z in pts]
    return np.array(v), [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, i + n, (i + 1) % n + n, (i + 1) % n) for i in range(n)]

def mat(nome, cor, rug=.5, metal=0., coat=0., emis=None, forca=0., alpha=1.):
    m = bpy.data.materials.new(nome); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*cor, 1); b.inputs['Roughness'].default_value = rug; b.inputs['Metallic'].default_value = metal
    b.inputs['Coat Weight'].default_value = coat
    if emis: b.inputs['Emission Color'].default_value = (*emis, 1); b.inputs['Emission Strength'].default_value = forca
    return m

def _img(nome, arr, linear):
    h, w = arr.shape[:2]; k = arr.shape[2]; im = bpy.data.images.new(nome, w, h, float_buffer=False, is_data=linear)
    px = np.ones((h, w, 4), np.float32); px[..., :k] = np.clip(arr, 0, 1)
    if not linear: px[..., :3] = np.where(px[..., :3] < .0031308, px[..., :3] * 12.92, 1.055 * px[..., :3] ** (1 / 2.4) - .055)
    im.pixels.foreach_set(px.ravel()); im.pack(); return im

EIXOS = [(1, 1), (1, -1), (2, 1), (2, -1), (0, 1), (0, -1)]     # direcao de cada foto
LIM = np.array([(-2.45, 2.45), (-1.12, 1.12), (.05, 1.28)])
def vistas(d, p, res=.0016):
    """para cada direcao: posicao e normal do primeiro ponto solido, em alta resolucao"""
    from scipy.ndimage import zoom, gaussian_filter
    g = np.gradient(d); sai = []
    for ax, sg in EIXOS:
        D = np.moveaxis(d, ax, -1); D = D if sg > 0 else D[..., ::-1]; n = D.shape[-1]; o = [i for i in range(3) if i != ax]
        sol = D < 0; R = sol[..., ::-1]; k = n - 1 - R.argmax(-1); tem = sol.any(-1); k = np.where(tem, k, n // 2)
        i, j = np.indices(k.shape); k1 = np.minimum(k + 1, n - 1); a0, a1 = D[i, j, k], D[i, j, k1]
        fr = np.where(tem & (a1 > a0), np.clip(-a0 / np.where(a1 == a0, 1, a1 - a0), 0, 1), 0); pr = k + fr
        cp = LIM[ax][0] + pr * p if sg > 0 else LIM[ax][0] + (n - 1 - pr) * p
        N = [np.moveaxis(q, ax, -1) for q in g]; N = [(q if sg > 0 else q[..., ::-1])[i, j, k] for q in N]
        z = p / res; up = lambda q: zoom(q.astype(np.float32), z, order=1, grid_mode=True, mode='nearest')
        N = [up(q) for q in N]; m = np.sqrt(sum(q * q for q in N)) + 1e-9; N = [q / m for q in N]; prof = up(cp)
        A, B = np.meshgrid(*[LIM[q][0] + (np.arange(prof.shape[t]) + .5) * res - p / 2 for t, q in enumerate(o)], indexing='ij')
        P = [None] * 3; P[ax] = prof; P[o[0]] = A.astype(np.float32); P[o[1]] = B.astype(np.float32); sai.append((o, P, N, prof.shape, res))
    return sai

def pintura(nome, cor1, cor2, num, V, farol, lanterna):
    """6 materiais (um por direcao) com cor, rugosidade, verniz, luz propria e gotas de chuva em relevo"""
    from scipy.ndimage import gaussian_filter
    r = np.random.default_rng(3); mats = []
    for q, (o, P, N, sh, res) in enumerate(V):
        ru = gaussian_filter(r.random(sh).astype(np.float32), 14); ru = (ru - ru.min()) / (ru.max() - ru.min())
        c, rug, coat, E = pinta(*P, N, cor1, cor2, num, ru)
        m = bpy.data.materials.new(f'{nome}{q}'); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; L = nt.links.new
        def tex(arr, tag, lin):
            t = nt.nodes.new('ShaderNodeTexImage'); t.image = _img(f'{nome}{tag}{q}', np.swapaxes(arr, 0, 1), lin); t.extension = 'EXTEND'; return t
        L(tex(c, 'c', False).outputs[0], b.inputs['Base Color'])
        s = nt.nodes.new('ShaderNodeSeparateColor'); L(tex(np.stack([rug, coat], -1), 'r', True).outputs[0], s.inputs[0])
        L(s.outputs[0], b.inputs['Roughness']); L(s.outputs[1], b.inputs['Coat Weight']); b.inputs['Coat Roughness'].default_value = .03
        if E.max() > 0:
            L(tex(E, 'e', False).outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = farol if q in (0, 1, 2, 4) else lanterna
            if q in (0, 1, 2):        # de lado aparecem farol e lanterna: a forca depende da posicao
                g = nt.nodes.new('ShaderNodeTexCoord'); sx = nt.nodes.new('ShaderNodeSeparateXYZ'); L(g.outputs['Object'], sx.inputs[0])
                mr = nt.nodes.new('ShaderNodeMapRange'); L(sx.outputs[0], mr.inputs[0]); mr.inputs[1].default_value = -.1; mr.inputs[2].default_value = .1
                mr.inputs[3].default_value = lanterna; mr.inputs[4].default_value = farol; L(mr.outputs[0], b.inputs['Emission Strength'])
        # gotas
        tc = nt.nodes.new('ShaderNodeTexCoord'); vo = nt.nodes.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value = 62; L(tc.outputs['Object'], vo.inputs[0])
        mr = nt.nodes.new('ShaderNodeMapRange'); mr.interpolation_type = 'SMOOTHSTEP'; L(vo.outputs['Distance'], mr.inputs[0])
        for i, x in ((1, .38), (2, .10), (3, 0), (4, 1)): mr.inputs[i].default_value = x
        bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .55; bp.inputs['Distance'].default_value = .003
        L(mr.outputs[0], bp.inputs['Height']); L(bp.outputs[0], b.inputs['Coat Normal'])
        mats.append(m)
    return mats

def corpo_uv(v, f):
    """escolhe a foto de cada triangulo e calcula onde ele cai nela"""
    a, b, c = v[f[:, 0]], v[f[:, 1]], v[f[:, 2]]; n = np.cross(b - a, c - a)
    s = np.stack([n[:, 1], -n[:, 1], n[:, 2], -n[:, 2], n[:, 0], -n[:, 0]], -1); q = s.argmax(-1); uv = np.empty((len(f), 3, 2))
    for k, (ax, _) in enumerate(EIXOS):
        o = [i for i in range(3) if i != ax]; m = q == k; T = v[f[m]]
        for t in (0, 1): uv[m, :, t] = (T[:, :, o[t]] - LIM[o[t]][0] + PASSO / 2) / (_cache['V'][k][3][t] * _cache['V'][k][4])
    # o que fica escondido atras de outra peca (caixa de roda, entrada de ar) vira preto
    ce = v[f].mean(1); mu = uv.mean(1); q0 = q.copy()
    for k, (ax, _) in enumerate(EIXOS):
        P = _cache['V'][k][1][ax]; m = np.where(q0 == k)[0]
        i = np.clip((mu[m, 0] * P.shape[0]).astype(int), 0, P.shape[0] - 1); j = np.clip((mu[m, 1] * P.shape[1]).astype(int), 0, P.shape[1] - 1)
        q[m[np.abs(P[i, j] - ce[m, ax]) > .03]] = 6
    return q, uv

_cache = {}
def monta(nome, cor1, cor2, numero, col, farol=60., lanterna=30.):
    """devolve (raiz, [rodas]) ; frente do carro = +X"""
    from PIL import Image, ImageDraw, ImageFont
    im = Image.new('L', (512, 512), 0); d = ImageDraw.Draw(im)
    for f in ('/usr/share/fonts/opentype/inter/Inter-BlackItalic.otf', '/System/Library/Fonts/Supplemental/Arial Bold Italic.ttf', 'C:/Windows/Fonts/arialbi.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSans-BoldOblique.ttf'):
        if os.path.exists(f): ft = ImageFont.truetype(f, 330); break
    else: ft = ImageFont.load_default(330)
    d.text((256, 256), numero, font=ft, fill=255, anchor='mm'); num = np.asarray(im, np.float32) / 255
    if not _cache:
        v, f, d3 = corpo_malha(); _cache['corpo'] = (v, f); _cache['V'] = vistas(d3, PASSO); _cache['uv'] = corpo_uv(v, f)
        _cache.update(
            preto=mat('preto', (.004, .004, .004), .6),
            carbono=mat('carbono', (.012, .012, .014), .32, 0, .6), borracha=mat('borracha', (.012, .012, .013), .42),
            aro=mat('aro', (.35, .30, .20), .22, 1.), disco=mat('disco', (.1, .1, .1), .4, .8, 0, (1, .10, .01), .22),
            pinca=mat('pinca', (.8, .5, .02), .3))
    c = _cache
    raiz = bpy.data.objects.new(nome, None); col.objects.link(raiz)
    chassi = bpy.data.objects.new(nome + '_chassi', None); col.objects.link(chassi); chassi.parent = raiz
    def ob(n, me, pai):
        o = bpy.data.objects.new(nome + n, me); col.objects.link(o); o.parent = pai; return o
    me = malha('corpo', *c['corpo'], pintura(nome + '_tinta', cor1, cor2, num, c['V'], farol, lanterna) + [c['preto']]); q, uv = c['uv']
    me.polygons.foreach_set('material_index', q.astype(np.int32)); me.uv_layers.new().uv.foreach_set('vector', uv.astype(np.float32).ravel())
    ob('_corpo', me, chassi)
    # carbono: divisor, saias, difusor, asa, espelhos
    asa = [(-1.98, 1.30), (-2.05, 1.325), (-2.2, 1.335), (-2.36, 1.365), (-2.42, 1.40), (-2.36, 1.35), (-2.2, 1.305), (-2.05, 1.295)]
    P = [prisma(asa, -.90, .90)]
    for s in (-1, 1):
        P.append(prisma([(-1.93, 1.20), (-2.47, 1.22), (-2.47, 1.44), (-1.98, 1.38)], s * .90 - .008, s * .90 + .008))
        P.append(prisma([(-1.80, .93), (-1.95, .93), (-2.12, 1.33), (-2.22, 1.36), (-2.20, 1.40), (-2.02, 1.38)], s * .42 - .01, s * .42 + .01))
        P.append(bloco((0, s * .93, .125), (.86, .065, .018)))
        P.append(prisma([(2.05, .10), (2.33, .12), (2.30, .27), (2.1, .24)], s * .88 - .006, s * .88 + .006))
        for k in (.12, .32, .52): P.append(prisma([(-1.95, .10), (-2.42, .13), (-2.40, .30), (-2.1, .30)], s * k - .006, s * k + .006))
        P.append(bloco((.48, s * .86, .965), (.02, .09, .012)))
    n = 24; bordo = [(1.75, 0)] + [(2.42 - .30 * abs(t) ** 2.6, t * .95) for t in np.linspace(-1, 1, n)]
    P.append((np.array([(x, y, .105) for x, y in bordo] + [(x, y, .125) for x, y in bordo]),
              [tuple(range(n, -1, -1)), tuple(range(n + 1, 2 * n + 2))] + [(i, i + 1, i + n + 2, i + n + 1) for i in range(n)]))
    P.append(bloco((-2.05, 0, .12), (.36, .72, .01)))
    o = ob('_carbono', malha('carb', *junta(P), [c['carbono']], False), chassi)
    o.modifiers.new('b', 'BEVEL').width = .004
    esp = []
    for s in (-1, 1):
        a, f = torno([(-.0, 0), (-.0, .06), (.05, .075), (.12, .05), (.13, 0)], 20)
        a = np.stack([a[:, 1] * .9 + .45, a[:, 0] * 1.5 + s * .985, a[:, 2] * .9 + .99], -1); esp.append((a, f))
    ob('_espelho', malha('esp', *junta(esp), [c['carbono']]), chassi)
    # luz de chuva traseira
    e = mat(nome + '_chuva', (.1, 0, 0), .4, 0, 0, (1, .02, .01), 45); ob('_luzchuva', malha('lc', *bloco((-2.36, 0, .33), (.012, .06, .03)), [e], False), chassi)
    rodas = []
    for ex in EIXO:
        for s in (-1, 1):
            w = .155 if ex > 0 else .17
            cub = bpy.data.objects.new(nome + '_cubo', None); col.objects.link(cub); cub.parent = raiz; cub.location = (ex, s * .815, RAIO)
            if s < 0: cub.rotation_euler = (0, 0, math.pi)
            r = bpy.data.objects.new(nome + '_roda', None); col.objects.link(r); r.parent = cub
            pn, f = torno([(-w, .24), (-w - .008, .27), (-w, .325), (-w + .02, .341), (-w + .035, RAIO), (-.055, RAIO), (-.05, .334), (-.038, .334), (-.033, RAIO),
                           (.033, RAIO), (.038, .334), (.05, .334), (.055, RAIO), (w - .035, RAIO), (w - .02, .341), (w, .325), (w + .008, .27), (w, .24)], 96)
            ob('_pneu', malha('pneu', pn, f, [c['borracha']]), r)
            ar, f = torno([(-w, .24), (-w + .02, .225), (w - .05, .22), (w - .01, .228), (w, .243), (w + .006, .24), (w, .232)], 96)
            Q = [(ar, f)]
            for k in range(10):
                an = k * 2 * math.pi / 10
                for tor in (-.09, .09):
                    a0, a1 = an, an + tor
                    e0 = np.array([math.cos(a0), math.sin(a0)]); e1 = np.array([math.cos(a1), math.sin(a1)]); t0 = np.array([-e0[1], e0[0]]); t1 = np.array([-e1[1], e1[0]])
                    q = []
                    for yy, dr in ((w - .055, 0), (w - .035, 0)):
                        for (rr, e, t, l, dy) in ((.045, e0, t0, .012, 0), (.232, e1, t1, .009, .022)):
                            for sg in (-1, 1): pt = e * rr + t * l * sg; q.append((pt[0], yy + dy, pt[1]))
                    Q.append((np.array(q), [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]))
            cb, f = torno([(w - .08, .06), (w - .03, .055), (w - .015, .03), (w - .015, 0)], 32); Q.append((cb, f))
            ob('_aro', malha('aro', *junta(Q), [c['aro']], False), r)
            di, f = torno([(.02, .06), (.02, .19), (.045, .19), (.045, .06)], 48); ob('_disco', malha('disco', di, f, [c['disco']], False), r)
            ob('_pinca', malha('pinca', *bloco((-.13, .035, .05), (.035, .035, .085)), [c['pinca']], False), cub)
            rodas.append((r, s, ex))
    return raiz, chassi, rodas
