"""Cena da corrida: pista, ceu, carros, cameras e respingos. Quem chama e o fazer.py; as escolhas vem da receita."""
import bpy, math, sys, os, time
import numpy as np
from mathutils import Vector, Matrix
from scipy.interpolate import PchipInterpolator as Pc
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import carro
from carro import malha, mat, bloco, junta, prisma
import receita; R = receita.atual()

FPS = receita.FPS; DUR = 12.0
CORTES = [0, 3.2, 5.3, 8.0, 10.0, 99]
SOL = np.array(R['ar']['sol_lado']); SOL /= np.linalg.norm(SOL)
# ---------- pista em curva suave ----------
cy = lambda x: 20 * np.sin(np.asarray(x) / 95.); cz = lambda x: 1.1 * np.sin(np.asarray(x) / 80.)
def ponto(x, lat=0., h=0.):
    x = np.asarray(x, float); d = 20 / 95 * np.cos(x / 95); n = np.sqrt(1 + d * d)
    return np.stack([x - lat * d / n, cy(x) + lat / n, cz(x) + h], -1)
ang = lambda x: math.atan(20 / 95 * math.cos(x / 95)); inc = lambda x: math.atan(1.1 / 80 * math.cos(x / 80))
# ---------- quem esta onde ----------
base = lambda t: 40 + 60 * t
def cv(*p): f = Pc(*zip(*p), extrapolate=False); a, b = p[0], p[-1]; return lambda t: float(a[1] if t <= a[0] else b[1] if t >= b[0] else f(t))
CARROS = {
    'laranja': dict(dx=cv((0, -11), (3, -8.5), (5.3, -5), (8, -.6), (10, 4.5), (12, 8.5)), lat=cv((0, -1.2), (3, -1.6), (4.4, 1.7), (8.5, 1.9), (10.5, 1.2), (12, -.2))),
    'azul': dict(dx=cv((0, 0), (12, 0)), lat=cv((0, -1.5), (5, -2.0), (9, -1.9), (12, -1.4))),
    'verde': dict(dx=cv((0, 13), (5, 15), (6, 60), (12, 90)), lat=cv((0, 1.6), (4, .6), (12, .6))),
    'amarelo': dict(dx=cv((0, -26), (5, -17), (8, -13), (12, -9)), lat=cv((0, 1), (6, -.3), (9, .8), (12, 1.6)))}
def estado(n, t):
    c = CARROS[n]; x = base(t) + c['dx'](t); lat = c['lat'](t); dl = (c['lat'](t + .04) - c['lat'](t - .04)) / .08
    return x, lat, dl
def camera(t):
    """posicao, alvo, lente"""
    H = estado('laranja', t); B = estado('azul', t); k = next(i for i in range(5) if t < CORTES[i + 1]); u = (t - CORTES[k]) / (min(CORTES[k + 1], DUR) - CORTES[k]); e = u * u * (3 - 2 * u)
    tr = lambda a, f: a * (math.sin(t * f) + .6 * math.sin(t * f * 2.3 + 1))
    if k == 0: p = ponto(H[0] - 7.4 + 1.6 * e, H[1] + 1.5 - 1.7 * e, 2.3 - 1.3 * e); a = ponto(H[0] + 6, H[1] * .85, .95); l = 25
    elif k == 1: p = ponto(H[0] + 5.6 - 1.7 * e, H[1] + 2.5 + .5 * e, .45 + .25 * e); a = ponto(H[0] + .3 - .5 * e, H[1] - .1, .70); l = 25
    elif k == 2: p = ponto(B[0] + 9.6 - 2.2 * e, .9 - .7 * e, .75 + .6 * e); a = ponto(B[0] - 3, .05, .62); l = 33
    elif k == 3: m = (H[0] + B[0]) / 2; p = ponto(m - 5.4 + 3.6 * e, 8.6, 1.0 + .7 * e); a = ponto(m + .2 + .5 * e, 0, .8); l = 22
    else: p = ponto(H[0] + 5.0 + 1.2 * e, H[1] - 1.9 + .9 * e, .50 + .35 * e); a = ponto(H[0] - .8, H[1] + .05, .72); l = 27
    p = p + np.array([0, tr(.012, 31), tr(.014, 27)]); return p, a, l, k

def nev(nt):
    """neblina por distancia, mais quente na direcao do sol"""
    L = nt.links.new; cd = nt.nodes.new('ShaderNodeCameraData'); m = nt.nodes.new('ShaderNodeMath'); m.operation = 'MULTIPLY'; m.inputs[1].default_value = -1 / 210.; L(cd.outputs['View Distance'], m.inputs[0])
    e = nt.nodes.new('ShaderNodeMath'); e.operation = 'EXPONENT'; L(m.outputs[0], e.inputs[0]); f = nt.nodes.new('ShaderNodeMath'); f.operation = 'SUBTRACT'; f.inputs[0].default_value = 1; L(e.outputs[0], f.inputs[1])
    g = nt.nodes.new('ShaderNodeNewGeometry'); d = nt.nodes.new('ShaderNodeVectorMath'); d.operation = 'DOT_PRODUCT'; d.inputs[1].default_value = -SOL; L(g.outputs['Incoming'], d.inputs[0])
    r = nt.nodes.new('ShaderNodeValToRGB'); n0, n1, n2 = R['ar']['neblina']; r.color_ramp.elements[0].position = .1; r.color_ramp.elements[0].color = (*n0, 1); r.color_ramp.elements[1].color = (*n2, 1); el = r.color_ramp.elements.new(.75); el.color = (*n1, 1)
    L(d.outputs['Value'], r.inputs[0]); em = nt.nodes.new('ShaderNodeEmission'); L(r.outputs[0], em.inputs[0]); return f.outputs[0], em.outputs[0]
def com_neblina(m):
    nt = m.node_tree; o = next(n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL'); s = o.inputs[0].links[0].from_socket
    f, e = nev(nt); lp = nt.nodes.new('ShaderNodeLightPath'); mu = nt.nodes.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; nt.links.new(f, mu.inputs[0]); nt.links.new(lp.outputs['Is Camera Ray'], mu.inputs[1])
    x = nt.nodes.new('ShaderNodeMixShader'); nt.links.new(mu.outputs[0], x.inputs[0]); nt.links.new(s, x.inputs[1]); nt.links.new(e, x.inputs[2]); nt.links.new(x.outputs[0], o.inputs[0]); m.cycles.emission_sampling = 'NONE' if m.name not in ('led', 'lampada') else 'AUTO'; return m

def faixa(nome, xs, lats, alts, mats, col, uv=True):
    P = np.stack([ponto(xs, l, h) for l, h in zip(lats, alts)], 1); n, k = P.shape[:2]
    f = [(i * k + j, (i + 1) * k + j, (i + 1) * k + j + 1, i * k + j + 1) for i in range(n - 1) for j in range(k - 1)]
    me = malha(nome, P.reshape(-1, 3), f, mats); ac = np.concatenate([[0], np.cumsum(np.hypot(np.diff(lats), np.diff(alts)))])
    U = np.stack([np.repeat(xs, k), np.tile(ac, n)], -1); li = np.array([l.vertex_index for l in me.loops]); me.uv_layers.new().uv.foreach_set('vector', U[li].astype(np.float32).ravel())
    o = bpy.data.objects.new(nome, me); col.objects.link(o); return o

def monta():
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; col = s.collection; rg = np.random.default_rng(5)
    # ---- ceu de fim de tarde com tempestade
    w = bpy.data.worlds.new('ceu'); s.world = w; w.use_nodes = True; nt = w.node_tree; L = nt.links.new; bg = nt.nodes['Background']
    tc = nt.nodes.new('ShaderNodeTexCoord'); d = nt.nodes.new('ShaderNodeVectorMath'); d.operation = 'DOT_PRODUCT'; d.inputs[1].default_value = SOL; L(tc.outputs['Generated'], d.inputs[0])
    no = nt.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 2.2; no.inputs['Detail'].default_value = 7; no.inputs['Distortion'].default_value = .5
    mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1, 1, 4.5); L(tc.outputs['Generated'], mp.inputs[0]); L(mp.outputs[0], no.inputs[0])
    sm = nt.nodes.new('ShaderNodeMath'); sm.operation = 'MULTIPLY_ADD'; sm.inputs[1].default_value = .75; L(no.outputs[0], sm.inputs[0])
    dd = nt.nodes.new('ShaderNodeMath'); dd.operation = 'SUBTRACT'; dd.inputs[1].default_value = .38; L(d.outputs['Value'], dd.inputs[0]); L(dd.outputs[0], sm.inputs[2])
    r = nt.nodes.new('ShaderNodeValToRGB'); cr = r.color_ramp; ceu = R['ar']['ceu']; cr.elements[0].position = ceu[0][0]; cr.elements[0].color = (*ceu[0][1], 1); cr.elements[1].position = ceu[-1][0]; cr.elements[1].color = (*ceu[-1][1], 1)
    for p, c in ceu[1:-1]: cr.elements.new(p).color = (*c, 1)
    L(sm.outputs[0], r.inputs[0]); L(r.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = 1.
    l = bpy.data.lights.new('sol', 'SUN'); l.energy, l.angle, l.color = R['ar']['sol']; o = bpy.data.objects.new('sol', l); o.rotation_euler = Vector(SOL).to_track_quat('Z', 'Y').to_euler(); col.objects.link(o)
    # ---- asfalto molhado
    m = mat('asfalto', (.02, .021, .024), .3); nt = m.node_tree; L = nt.links.new; b = nt.nodes['Principled BSDF']; b.inputs['Specular IOR Level'].default_value = .6 * (.15 + .85 * R['chuva'])
    uv = nt.nodes.new('ShaderNodeUVMap'); 
    def ruido(esc, sx, sy, det=4):
        mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (sx, sy, 1); L(uv.outputs[0], mp.inputs[0]); n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = esc; n.inputs['Detail'].default_value = det; L(mp.outputs[0], n.inputs[0]); return n.outputs[0]
    def rampa(ent, a, b_, c0, c1): 
        q = nt.nodes.new('ShaderNodeMapRange'); q.interpolation_type = 'SMOOTHSTEP'; L(ent, q.inputs[0])
        for i, v in zip((1, 2, 3, 4), (a, b_, c0, c1)): q.inputs[i].default_value = v
        return q.outputs[0]
    poca = ruido(.35, .28, 1.); poc = rampa(poca, .62 - .20 * R['chuva'], .76 - .20 * R['chuva'], 0, min(1, R['chuva'] * 4))
    mu = nt.nodes.new('ShaderNodeMapRange'); L(poc, mu.inputs[0]); mu.inputs[3].default_value = .27 + .28 * (1 - R['chuva']) ** 2; mu.inputs[4].default_value = .055; L(mu.outputs[0], b.inputs['Roughness'])
    gr = ruido(90, 1, 1, 2); on = ruido(5, 1, 1.4, 3)
    a1 = nt.nodes.new('ShaderNodeMath'); a1.operation = 'MULTIPLY'; L(gr, a1.inputs[0]); L(rampa(poc, 0, 1, 1, .06), a1.inputs[1])
    a2 = nt.nodes.new('ShaderNodeMath'); a2.operation = 'MULTIPLY_ADD'; L(on, a2.inputs[0]); a2.inputs[1].default_value = .8; L(a1.outputs[0], a2.inputs[2])
    bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Distance'].default_value = .006; bp.inputs['Strength'].default_value = .5; L(a2.outputs[0], bp.inputs['Height']); L(bp.outputs[0], b.inputs['Normal'])
    sx = nt.nodes.new('ShaderNodeSeparateXYZ'); L(uv.outputs[0], sx.inputs[0]); 
    ab = nt.nodes.new('ShaderNodeMath'); ab.operation = 'SUBTRACT'; ab.inputs[1].default_value = 6.5; L(sx.outputs[1], ab.inputs[0]); ab2 = nt.nodes.new('ShaderNodeMath'); ab2.operation = 'ABSOLUTE'; L(ab.outputs[0], ab2.inputs[0])
    ab3 = nt.nodes.new('ShaderNodeMath'); ab3.operation = 'SUBTRACT'; ab3.inputs[1].default_value = 6.0; L(ab2.outputs[0], ab3.inputs[0]); ab4 = nt.nodes.new('ShaderNodeMath'); ab4.operation = 'ABSOLUTE'; L(ab3.outputs[0], ab4.inputs[0])
    lin = rampa(ab4.outputs[0], .07, .085, 1, 0); mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; L(lin, mx.inputs[0]); L(rampa(ruido(1.2, .15, 1.5), .3, .7, .011, .030), mx.inputs[6]); mx.inputs[7].default_value = (.55, .55, .55, 1); L(mx.outputs[2], b.inputs['Base Color'])
    com_neblina(m); xs = np.arange(-120, 1150, 2.); faixa('pista', xs, np.linspace(-6.5, 6.5, 9), np.zeros(9), [m], col)
    # ---- zebra
    m = mat('zebra', (.6, .02, .015), .18); nt = m.node_tree; L = nt.links.new; uv = nt.nodes.new('ShaderNodeUVMap'); wv = nt.nodes.new('ShaderNodeSeparateXYZ'); L(uv.outputs[0], wv.inputs[0])
    q = nt.nodes.new('ShaderNodeMath'); q.operation = 'PINGPONG'; q.inputs[1].default_value = 1.6; L(wv.outputs[0], q.inputs[0]); g = nt.nodes.new('ShaderNodeMath'); g.operation = 'GREATER_THAN'; g.inputs[1].default_value = .8; L(q.outputs[0], g.inputs[0])
    mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; L(g.outputs[0], mx.inputs[0]); mx.inputs[6].default_value = (.55, .015, .01, 1); mx.inputs[7].default_value = (.6, .6, .6, 1); L(mx.outputs[2], nt.nodes['Principled BSDF'].inputs['Base Color']); com_neblina(m)
    for sg in (-1, 1): 
        la = np.array([6.5, 6.6, 7.2, 7.4]) * sg; al = [0, .045, .06, 0]; faixa('zebra', xs, la if sg > 0 else la[::-1], al if sg > 0 else al[::-1], [m], col)
    # ---- grama encharcada
    m = mat('grama', (.012, .028, .010), .5); nt = m.node_tree; L = nt.links.new; n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 2.5; n.inputs['Detail'].default_value = 8; tc = nt.nodes.new('ShaderNodeTexCoord'); L(tc.outputs['Object'], n.inputs[0])
    r = nt.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .35; r.color_ramp.elements[0].color = (.006, .013, .005, 1); r.color_ramp.elements[1].position = .7; r.color_ramp.elements[1].color = (.030, .055, .014, 1); L(n.outputs[0], r.inputs[0]); L(r.outputs[0], nt.nodes['Principled BSDF'].inputs['Base Color'])
    bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Distance'].default_value = .25; L(n.outputs[0], bp.inputs['Height']); L(bp.outputs[0], nt.nodes['Principled BSDF'].inputs['Normal']); com_neblina(m); grama = m
    for sg in (-1, 1):
        la = np.array([7.3, 9.5, 14, 30, 70]) * sg; al = np.array([-.02, .02, .15, 2.5, 9]); faixa('grama', np.arange(-120, 1150, 6.), la if sg > 0 else la[::-1], al if sg > 0 else al[::-1], [m], col)
    # ---- muro com paineis de luz
    m = mat('led', (.02, .02, .022), .3); nt = m.node_tree; L = nt.links.new; b = nt.nodes['Principled BSDF']; uv = nt.nodes.new('ShaderNodeUVMap'); sp = nt.nodes.new('ShaderNodeSeparateXYZ'); L(uv.outputs[0], sp.inputs[0])
    def M(op, a, b_=None, c=None):
        q = nt.nodes.new('ShaderNodeMath'); q.operation = op
        for i, v in enumerate((a, b_, c)):
            if v is None: continue
            if isinstance(v, (int, float)): q.inputs[i].default_value = v
            else: L(v, q.inputs[i])
        return q.outputs[0]
    U, V = sp.outputs[0], sp.outputs[1]; seta = M('FRACT', M('ADD', M('MULTIPLY', U, .5), M('MULTIPLY', M('ABSOLUTE', M('SUBTRACT', V, .62)), 1.1))); ace = M('MULTIPLY', M('LESS_THAN', seta, .45), M('LESS_THAN', M('ABSOLUTE', M('SUBTRACT', V, .62)), .30))
    pn = M('FLOOR', M('DIVIDE', U, 24)); wn = nt.nodes.new('ShaderNodeTexWhiteNoise'); wn.noise_dimensions = '1D'; L(pn, wn.inputs['W'])
    r = nt.nodes.new('ShaderNodeValToRGB'); r.color_ramp.interpolation = 'CONSTANT'; r.color_ramp.elements[0].color = (.0, .55, 1, 1); r.color_ramp.elements[1].position = .72; r.color_ramp.elements[1].color = (1, .30, .02, 1); r.color_ramp.elements.new(.45).color = (.9, .02, .22, 1); L(wn.outputs[0], r.inputs[0]); L(r.outputs[0], b.inputs['Emission Color'])
    lig = M('GREATER_THAN', M('FRACT', M('DIVIDE', U, 24)), .30); L(M('MULTIPLY', M('MULTIPLY', ace, lig), 3.2), b.inputs['Emission Strength']); com_neblina(m)
    ferro = com_neblina(mat('ferro', (.05, .055, .06), .35, .8)); lamp = com_neblina(mat('lampada', (.1, .1, .1), .4, 0, 0, (.80, .90, 1), 55 * R['ar']['postes']))
    for sg in (-1, 1):
        la = np.array([10.4, 10.4, 10.7]) * sg; al = [-.1, 1.1, 1.1]; faixa('muro', np.arange(-120, 1150, 3.), la, al, [m], col)
        # tela: cabos e postes
        P = []
        for x in np.arange(-120, 1150, 6.): p = ponto(x, 10.75 * sg, 2.2); P.append(bloco(p, (.035, .035, 1.3)))
        for h in np.linspace(1.4, 3.4, 9):
            for x in np.arange(-120, 1150, 6.):
                a, b_ = ponto(x, 10.75 * sg, h), ponto(x + 6, 10.75 * sg, h); v = np.array([a + (0, 0, .008), a - (0, 0, .008), b_ - (0, 0, .008), b_ + (0, 0, .008)]); P.append((v, [(0, 1, 2, 3)]))
        o = bpy.data.objects.new('tela', malha('tela', *junta(P), [ferro], False)); col.objects.link(o)
    P, Q = [], []
    ld = bpy.data.lights.new('poste', 'AREA'); ld.energy = 1500 * R['ar']['postes']; ld.size = 1.6; ld.color = (.78, .88, 1); ld.spread = 2.4
    for i, x in enumerate(np.arange(-90, 1100, 38.)):
        sg = 1 if i % 2 else -1; p = ponto(x, 12.2 * sg, 0); P.append(bloco(p + (0, 0, 5), (.09, .09, 5))); t = ponto(x, 10.2 * sg, 10); P.append(bloco((p + (0, 0, 10) + t) / 2, (.05, 1.05, .05))); 
        for k in (-.9, 0, .9): Q.append(bloco(ponto(x + k, 9.6 * sg, 9.9), (.32, .22, .05)))
        o = bpy.data.objects.new('poste', ld); o.location = ponto(x, 9.3 * sg, 9.7); o.rotation_euler = (Vector(ponto(x, 1. * sg, 0)) - o.location).to_track_quat('-Z', 'Y').to_euler(); o.visible_camera = False; col.objects.link(o)
    # portico
    for xg in (170., 520.):
        for sg in (-1, 1): P.append(bloco(ponto(xg, 9.4 * sg, 3), (.25, .25, 3.2)))
        P.append(bloco(ponto(xg, 0, 6.3), (.3, 9.8, .45)))
        for k in np.linspace(-6, 6, 9): Q.append(bloco(ponto(xg - .34, k, 6.3), (.03, .5, .14)))
    col.objects.link(bpy.data.objects.new('estrut', malha('e', *junta(P), [ferro], False))); col.objects.link(bpy.data.objects.new('lamp', malha('l', *junta(Q), [lamp], False)))
    # ---- pinheiros
    mp = mat('pinho', (.010, .024, .014), .7); com_neblina(mp); arv = []
    for a in range(4):
        V, F = [], []; h = rg.uniform(9, 15); n = 420
        for i in range(n):
            u = (i / n) ** .8; z = h * (.10 + .9 * u); r = (1 - u) * h * .20 + .1; r *= rg.uniform(.65, 1.1); an = i * 2.399 + rg.uniform(-.3, .3); c, q = math.cos(an), math.sin(an); la = .16 + r * .24; k = len(V)
            V += [(0, 0, z + .15), (c * r * .6 - q * la, q * r * .6 + c * la, z - r * .22), (c * r, q * r, z - r * .50), (c * r * .6 + q * la, q * r * .6 - c * la, z - r * .22)]; F.append((k, k + 1, k + 2, k + 3))
        v, f = bloco((0, 0, h * .3), (.12, .12, h * .3)); k = len(V); V += v.tolist(); F += [tuple(i + k for i in q) for q in f]; arv.append(malha('pinheiro', V, F, [mp], False))
    for i in range(1500):
        x = rg.uniform(-120, 1150); sg = rg.choice((-1, 1)); lat = 15 + rg.exponential(11); o = bpy.data.objects.new('p', arv[i % 4]); e = rg.uniform(.7, 1.25); o.location = ponto(x, sg * lat, np.interp(lat, [9.5, 14, 30, 70], [0, .15, 2.5, 9]) - .3); o.scale = (e, e, e * rg.uniform(.9, 1.2)); o.rotation_euler = (0, 0, rg.uniform(0, 6.3)); col.objects.link(o)
    # ---- serra ao longe
    mm = com_neblina(mat('serra', (.012, .020, .024), .9)); an = np.linspace(0, 2 * np.pi, 361); V = []; 
    for a in an: hh = 60 + 38 * math.sin(3 * a + 1) + 26 * math.sin(7 * a) + 14 * math.sin(17 * a + 2) + 8 * math.sin(41 * a); V += [(500 + 1500 * math.cos(a), 1500 * math.sin(a), -30), (500 + 1500 * math.cos(a), 1500 * math.sin(a), max(hh, 12) * 1.25)]
    col.objects.link(bpy.data.objects.new('serra', malha('serra', V, [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(360)], [mm])))
    # ---- carros
    cs = {}
    for n, c1, c2, num in R['carros']:
        cs[n] = carro.monta(n, c1, c2, num, col, 34., 16.); ch = cs[n][1]
        for sg in (-1, 1):
            l = bpy.data.lights.new('farol', 'SPOT'); l.energy = 2600 * min(1, .35 + R['ar']['postes']) * (.18 + .82 * R['chuva'] ** 2); l.spot_size = .75; l.spot_blend = .8; l.shadow_soft_size = .06; l.color = (.82, .91, 1); o = bpy.data.objects.new('farol', l); col.objects.link(o); o.parent = ch; o.location = (2.36, sg * .72, .62); o.rotation_euler = (math.radians(86), 0, math.radians(-90 + sg * 1.5))
        l = bpy.data.lights.new('lant', 'AREA'); l.energy = 26; l.shape = 'RECTANGLE'; l.size = 1.6; l.size_y = .1; l.color = (1, .03, .012); o = bpy.data.objects.new('lant', l); col.objects.link(o); o.parent = ch; o.location = (-2.42, 0, .74); o.rotation_euler = (math.radians(70), 0, math.radians(90)); o.visible_camera = False
        # facho do farol
        m = bpy.data.materials.get('facho') or facho(); V, F = [], []
        for sg in (-1, 1):
            k = len(V); nn, mm_ = 28, 14
            for i in range(mm_ + 1):
                q = i / mm_; d = 11 * q ** 1.5; rr = .05 + d * .105
                for j in range(nn): a = j * 2 * math.pi / nn; V.append((2.22 + d, sg * (.72 + d * .02) + rr * 1.25 * math.cos(a), .64 - d * .028 + rr * .75 * math.sin(a)))
            F += [(k + i * nn + j, k + i * nn + (j + 1) % nn, k + (i + 1) * nn + (j + 1) % nn, k + (i + 1) * nn + j) for i in range(mm_) for j in range(nn)]
        o = bpy.data.objects.new('facho', malha('facho', V, F, [m])); col.objects.link(o); o.parent = ch
        for at in ('visible_shadow', 'visible_diffuse', 'visible_glossy', 'visible_transmission'): setattr(o, at, False)
    # ---- animacao: uma chave por quadro (e o quadro vizinho, para o borrao sair certo)
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); col.objects.link(cam); s.camera = cam; cam.data.clip_end = 4000; cam.data.sensor_width = 36
    anc = bpy.data.objects.new('ancora', None); col.objects.link(anc)
    return s, cs, cam, anc

def facho():
    m = bpy.data.materials.new('facho'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); L = nt.links.new
    o = nt.nodes.new('ShaderNodeOutputMaterial'); ad = nt.nodes.new('ShaderNodeAddShader'); tr = nt.nodes.new('ShaderNodeBsdfTransparent'); em = nt.nodes.new('ShaderNodeEmission'); em.inputs[0].default_value = (.70, .84, 1, 1)
    tc = nt.nodes.new('ShaderNodeTexCoord'); sx = nt.nodes.new('ShaderNodeSeparateXYZ'); L(tc.outputs['Object'], sx.inputs[0]); mr = nt.nodes.new('ShaderNodeMapRange'); L(sx.outputs[0], mr.inputs[0]); mr.inputs[1].default_value = 2.2; mr.inputs[2].default_value = 13.2; mr.inputs[3].default_value = 1; mr.inputs[4].default_value = 0
    p = nt.nodes.new('ShaderNodeMath'); p.operation = 'POWER'; p.inputs[1].default_value = 4.; L(mr.outputs[0], p.inputs[0]); lw = nt.nodes.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value = .5
    iv = nt.nodes.new('ShaderNodeMath'); iv.operation = 'SUBTRACT'; iv.inputs[0].default_value = 1; L(lw.outputs['Facing'], iv.inputs[1]); p2 = nt.nodes.new('ShaderNodeMath'); p2.operation = 'POWER'; p2.inputs[1].default_value = 2.; L(iv.outputs[0], p2.inputs[0])
    q = nt.nodes.new('ShaderNodeMath'); q.operation = 'MULTIPLY'; L(p.outputs[0], q.inputs[0]); L(p2.outputs[0], q.inputs[1]); q2 = nt.nodes.new('ShaderNodeMath'); q2.operation = 'MULTIPLY'; q2.inputs[1].default_value = .55; L(q.outputs[0], q2.inputs[0]); L(q2.outputs[0], em.inputs[1])
    L(tr.outputs[0], ad.inputs[0]); L(em.outputs[0], ad.inputs[1]); L(ad.outputs[0], o.inputs[0]); m.cycles.emission_sampling = 'NONE'; return m

# ---------- agua no ar: nuvem de respingo e riscos de chuva ----------
def tufos():
    """8 fotos de respingo numa so: 4 de nevoa, 4 com gotas"""
    from scipy.ndimage import gaussian_filter as G
    r = np.random.default_rng(9); T = np.zeros((512, 1024), np.float32); yy, xx = np.mgrid[-1:1:256j, -1:1:256j]; R = np.hypot(xx, yy)
    for k in range(8):
        n = sum(G(r.random((256, 256)), sg, mode='wrap') * sg * am for sg, am in ((32, 1.), (16, 1.), (8, 1.), (4, .9), (2, .8))); n = (n - n.min()) / (n.max() - n.min())
        a = np.clip(1.25 - R * 1.25, 0, 1) ** 1.4 * np.clip((n - .30) * 2.0, 0, 1)
        if k >= 4: g = r.random((256, 256)); g = G((g > .994).astype(float), .9) * 5 + G((g < .0010).astype(float), 1.9) * 16; a = a * .30 + np.clip(g, 0, 1) * np.clip(1.15 - R * 1.2, 0, 1)
        T[(k // 4) * 256:(k // 4 + 1) * 256, (k % 4) * 256:(k % 4 + 1) * 256] = np.clip(a, 0, 1)
    return T
def mat_agua():
    im = carro._img('tufos', np.repeat(tufos()[..., None], 3, -1), True); m = bpy.data.materials.new('respingo'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); L = nt.links.new
    o = nt.nodes.new('ShaderNodeOutputMaterial'); mx = nt.nodes.new('ShaderNodeMixShader'); tr = nt.nodes.new('ShaderNodeBsdfTransparent'); ad = nt.nodes.new('ShaderNodeEmission')
    lz = nt.nodes.new('ShaderNodeAttribute'); lz.attribute_name = 'luz'; L(lz.outputs['Color'], ad.inputs[0])
    t = nt.nodes.new('ShaderNodeTexImage'); t.image = im; u = nt.nodes.new('ShaderNodeUVMap'); L(u.outputs[0], t.inputs[0]); at = nt.nodes.new('ShaderNodeAttribute'); at.attribute_name = 'forca'
    q = nt.nodes.new('ShaderNodeMath'); q.operation = 'MULTIPLY'; L(t.outputs[0], q.inputs[0]); L(at.outputs['Fac'], q.inputs[1]); L(q.outputs[0], mx.inputs[0]); L(tr.outputs[0], mx.inputs[1]); L(ad.outputs[0], mx.inputs[2]); L(mx.outputs[0], o.inputs[0]); m.cycles.emission_sampling = 'NONE'; return m
def quads(nome, C, U, V, uv, fo, m, luz=None):
    n = len(C); P = np.stack([C - U - V, C + U - V, C + U + V, C - U + V], 1).reshape(-1, 3); me = bpy.data.meshes.new(nome); me.vertices.add(4 * n); me.vertices.foreach_set('co', P.astype(np.float32).ravel()); me.loops.add(4 * n); me.loops.foreach_set('vertex_index', np.arange(4 * n, dtype=np.int32)); me.polygons.add(n); me.polygons.foreach_set('loop_start', np.arange(0, 4 * n, 4, dtype=np.int32))
    if uv is not None: me.uv_layers.new().uv.foreach_set('vector', uv.astype(np.float32).ravel())
    a = me.attributes.new('forca', 'FLOAT', 'FACE'); a.data.foreach_set('value', fo.astype(np.float32)); me.materials.append(m)
    if luz is not None: b = me.attributes.new('luz', 'FLOAT_COLOR', 'FACE'); b.data.foreach_set('color', np.concatenate([luz, np.ones((n, 1))], 1).astype(np.float32).ravel())
    me.update(); return me
def luz_agua(C, p, t):
    """a luz que cada tufo recebe: ceu, sol por tras, farois e lanternas (calculada aqui, sai muito mais rapido)"""
    d = C - p; d /= np.linalg.norm(d, axis=1)[:, None]; f = np.clip(d @ SOL, 0, 1); g0, g1, g2 = R['ar']['agua']; L = np.array(g0) + f[:, None] ** 3 * np.array(g1) + f[:, None] ** 14 * np.array(g2)
    for n, *_ in R['carros']:
        x, lat, _ = estado(n, t); tr = np.linalg.norm((C - ponto(x - 2.7, lat, .6)) * (.8, .6, 1), axis=1); L = L + np.exp(-tr / .75)[:, None] * np.array([1.1, .03, .012])
        v = C - ponto(x + 2.2, lat, .6); e = np.array([math.cos(ang(x)), math.sin(ang(x)), 0]); fr = v @ e; la = np.linalg.norm(v - fr[:, None] * e, axis=1); L = L + ((fr > 0) * np.exp(-(la / (.8 + .16 * np.clip(fr, 0, 99))) ** 2) * np.exp(-np.clip(fr, 0, 99) / 7))[:, None] * np.array([.55, .66, .8])
    return L * (.8 + .4 * np.random.default_rng(3).random((len(C), 1)))
def respingo(t, cam, m):
    rg = np.random.default_rng(1); TAXA = 24; VIDA = 1.0; C, S, A, K, G = [], [], [], [], []
    for ic, (n, *_) in enumerate(R['carros']):
        for iw, (ex, sg) in enumerate(((1.38, 1), (1.38, -1), (-1.35, 1), (-1.35, -1), (-2.3, .3), (-2.3, -.3))):
            k0 = math.ceil((t - VIDA) * TAXA); k1 = math.floor(t * TAXA)
            for k in range(k0, k1 + 1):
                h = np.random.default_rng((k + 1000) * 64 + ic * 8 + iw).random(9); te = (k + h[0]) / TAXA; a = t - te
                if a < 0: continue
                x, lat, _ = estado(n, te); q = a / VIDA; dian = iw < 2; tras = iw >= 4
                arr = 60 * (.62 * (1 - math.exp(-a * 2.2)) / 2.2)      # a agua ainda anda para a frente
                px = x + ex - .35 + arr; pl = lat + sg * (.92 + (.9 if dian else 1.3) * a ** .7 * (.6 + h[1])); pz = .10 + ((.55 if dian else 1.7) * (.35 + h[2])) * a ** .6
                C.append(ponto(px, pl, pz)); S.append(.13 + (.75 if dian else 1.25) * a ** .75 * (.7 + .6 * h[3])); A.append((.50 if dian else .72) * min(1, a * 14) * (1 - q) ** 1.5); K.append(int(h[4] * 4) + (4 if h[6] < .5 * (1 - q) + .1 else 0)); G.append(h[5] * 6.28)
    C = np.array(C); S = np.array(S); A = np.array(A) * min(1, R['chuva'] * 1.25); K = np.array(K); G = np.array(G); Mz = np.array(cam.matrix_world.to_3x3()); p = np.array(cam.matrix_world.translation); d = C - p; pr = -(d @ Mz[:, 2]); 
    A = A * np.clip((pr - .8 - S * .5) / 2.0, 0, 1); ok = (A > .004) & (pr > .3); C, S, A, K, G = C[ok], S[ok], A[ok], K[ok], G[ok]
    ux = np.cos(G)[:, None] * Mz[:, 0] + np.sin(G)[:, None] * Mz[:, 1]; vy = -np.sin(G)[:, None] * Mz[:, 0] + np.cos(G)[:, None] * Mz[:, 1]
    b = np.stack([K % 4, K // 4], -1) / (4, 2); e = .004; uv = np.stack([b + (e, e), b + (.25 - e, e), b + (.25 - e, .5 - e), b + (e, .5 - e)], 1); return C, quads('respingo', C - p, ux * S[:, None], vy * S[:, None], uv, A, m, luz_agua(C, p, t))
def placa():
    """usa a placa de video se houver (muito mais rapido); devolve o nome dela"""
    try: p = bpy.context.preferences.addons['cycles'].preferences
    except KeyError: return None
    for tipo in ('OPTIX', 'CUDA', 'METAL', 'HIP', 'ONEAPI'):
        try: p.compute_device_type = tipo; p.refresh_devices()
        except Exception: continue
        d = [x for x in p.devices if x.type == tipo]
        if d:
            for x in p.devices: x.use = x.type == tipo
            bpy.context.scene.cycles.device = 'GPU'; return d[0].name
    return None
def grava(pasta, tempos, esc, am, conta=print):
    """grava um quadro para cada instante da historia; quadro que ja existe nao e refeito"""
    falta = [t for t in dict.fromkeys(tempos) if not os.path.exists(receita.arquivo(pasta, t))]
    if not falta: return
    os.makedirs(pasta, exist_ok=True); s, cs, cam, anc = monta(); W, H = R['tela']
    s.render.engine = 'CYCLES'; gpu = placa(); conta('Placa de video: ' + gpu if gpu else 'Sem placa de video: usando o processador, mais lento.'); c = s.cycles; c.samples = am; c.use_adaptive_sampling = True; c.adaptive_threshold = .10; c.adaptive_min_samples = min(4, am); c.use_denoising = True; c.max_bounces = 4; c.diffuse_bounces = 1; c.glossy_bounces = 3; c.transparent_max_bounces = 48; c.sample_clamp_indirect = 4; c.sample_clamp_direct = 30; c.caustics_reflective = False; c.caustics_refractive = False; c.use_light_tree = True
    s.render.resolution_x = int(W * esc / 2) * 2; s.render.resolution_y = int(H * esc / 2) * 2; s.render.use_motion_blur = True; s.render.motion_blur_shutter = .5; s.render.use_persistent_data = True; s.render.fps = FPS; s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'; s.render.image_settings.file_format = 'JPEG'; s.render.image_settings.quality = 97
    ma = mat_agua(); om = bpy.data.objects.new('respingo', quads('x', np.zeros((1, 3)), np.ones((1, 3)), np.ones((1, 3)), None, np.zeros(1), ma)); s.collection.objects.link(om); om.visible_shadow = om.visible_diffuse = om.visible_glossy = False; om.hide_render = R['chuva'] <= 0
    def poe(o, fr, loc=None, rot=None):
        if loc is not None: o.location = loc; o.keyframe_insert('location', frame=fr)
        if rot is not None: o.rotation_euler = rot; o.keyframe_insert('rotation_euler', frame=fr)
    t0 = time.time()
    for i, T in enumerate(falta):
        T = T + 1e-4; kc = camera(T)[3]; arq = receita.arquivo(pasta, falta[i]); q = i * 4
        obs = [cam, om] + [x for r, ch, rd in cs.values() for x in [r, ch] + [w[0] for w in rd]]
        for o in obs: o.animation_data_clear()
        for fr in (-1, 0, 1):
            t = T + fr / FPS; te = t
            # a camera nao pode borrar atraves de um corte
            if camera(t)[3] != kc: te = T
            p, a, l, _ = camera(te)
            if te != t: pv = (camera(T + .004)[0] - camera(T)[0]) / .004; p = p + pv * (t - T); a = a + pv * (t - T)
            f = q + 10 + fr; poe(cam, f, p, (Vector(a - p)).to_track_quat('-Z', 'Y').to_euler()); cam.data.lens = camera(T)[2]; s.view_settings.exposure = R['ar']['luz'][kc]
            poe(om, f, p)
            for n, (r, ch, rd) in cs.items():
                x, lat, dl = estado(n, t); ya = ang(x) + math.atan2(dl, 60); poe(r, f, ponto(x, lat), (0, -inc(x), ya)); fa = len(n)
                poe(ch, f, (0, 0, .008 * math.sin(t * 38 + fa) + .006 * math.sin(t * 61 + fa)), (-.012 * dl + .004 * math.sin(t * 23 + fa), .006 + .004 * math.sin(t * 19 + fa), 0))
                for w, sg, ex in rd: poe(w, f, None, (0, sg * x / carro.RAIO, 0))
        for o in obs:
            for fc in o.animation_data.action.layers[0].strips[0].channelbags[0].fcurves:
                for kp in fc.keyframe_points: kp.interpolation = 'LINEAR'
        s.frame_set(q + 10); bpy.context.view_layer.update()
        if R['chuva'] > 0: velho = om.data; om.data = respingo(T, cam, ma)[1]; bpy.data.meshes.remove(velho)
        # grava com outro nome e so depois renomeia: parar no meio nunca deixa quadro pela metade
        tmp = arq[:-4] + '_indo.jpg'; s.render.filepath = tmp; bpy.ops.render.render(write_still=True); os.replace(tmp, arq)
        g = (time.time() - t0) / (i + 1); conta(f'quadro {i + 1} de {len(falta)}, faltam uns {g * (len(falta) - i - 1) / 60:.0f} min')
