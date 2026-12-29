"""Kit para esculpir Zits no Blender sem tela (pip install bpy). Medidas do jogo: x lado, y altura, z frente.
Cada peça é um bloco talhado, com quinas chanfradas, presa inteira num osso. Nada de massas que se fundem."""
import bpy, math, random, json
from mathutils import Vector, Matrix
bpy.ops.wm.read_factory_settings(use_empty=True)
PARTES = []; PIVO = {}  # PIVO: peça que gira -> [centro, eixo]
def _obj(vs, fs, cores, osso, bev, tipo, ang=22):
    me = bpy.data.meshes.new('p'); me.from_pydata([tuple(v) for v in vs], [], fs); me.update()
    o = bpy.data.objects.new('p', me); bpy.context.collection.objects.link(o); bpy.context.view_layer.objects.active = o
    pal = []
    for c in cores:
        if c not in pal: pal.append(c)
    for c in pal: me.materials.append(bpy.data.materials.new(c))
    for p, c in zip(me.polygons, cores): p.material_index = pal.index(c)
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT')
    if bev:
        m = o.modifiers.new('b', 'BEVEL'); m.width = bev; m.segments = 1; m.limit_method = 'ANGLE'; m.angle_limit = math.radians(ang); m.use_clamp_overlap = True; bpy.ops.object.modifier_apply(modifier='b')
    bpy.ops.object.shade_smooth(); me = o.data; me.update()
    for p in me.polygons: p.use_smooth = False
    PARTES.append((o, pal, osso, tipo)); return o
def _base(d, cima=None):
    d = Vector(d).normalized(); r = Vector(cima) if cima else (Vector((0, 0, 1)) if abs(d.z) < .9 else Vector((0, 1, 0)))
    z = (r - d * r.dot(d)).normalized(); return d.cross(z).normalized(), z, d
def tora(secs, cor, osso, lados=8, sulco=.0, cor2=None, bev=.06, seed=1, tremor=.05, frente=None, topo=None, base=None, tipo='pele', gira=0, pinta=None, forma=None, eixo=None):
    """Bloco comprido por seções: [(x,y,z, raio lado, raio frente)]. sulco: colunas alternadas fundas (casca). forma(k, i): (raio x, avanço no eixo) de cada ponto, para pé, lasca e galho saírem da MESMA peça. eixo: direção fixa. topo/base: cor da tampa"""
    R = random.Random(seed); col = [1 + R.uniform(-tremor, tremor) - (sulco if i % 2 else 0) for i in range(lados)]; vs = []; fs = []; cs = []; n = len(secs)
    for k, s in enumerate(secs):
        p = Vector(s[:3]); a = Vector(secs[max(0, k - 1)][:3]); b = Vector(secs[min(n - 1, k + 1)][:3]); X, Z, dd = _base(eixo or (b - a), frente)
        for i in range(lados):
            t = i / lados * math.tau + gira; q = col[i] * (1 + R.uniform(-tremor, tremor) * .5); fr, fa = forma(k, i) if forma else (1, 0); vs.append(p + X * math.sin(t) * s[3] * q * fr + Z * math.cos(t) * s[4] * q * fr + dd * fa)
    for k in range(n - 1):
        for i in range(lados):
            j = (i + 1) % lados; fs.append([k * lados + i, k * lados + j, (k + 1) * lados + j, (k + 1) * lados + i]); cs.append(pinta(k, i) if pinta else (cor2 if cor2 and i % 4 == 1 else cor))
    fs.append(list(range(lados))[::-1]); cs.append(base or cor); fs.append([(n - 1) * lados + i for i in range(lados)]); cs.append(topo or cor)
    return _obj(vs, fs, cs, osso, bev, tipo)
def placa(pts, esp, cor, osso, pos=(0, 0, 0), rot=(0, 0, 0), bev=.05, tipo='pele', cor_lado=None, fino=1):
    """Recorte com espessura; fino < 1 afina a face da frente (cunha)"""
    M = Matrix.Translation(pos) @ (Matrix.Rotation(rot[1], 4, 'Y') @ Matrix.Rotation(rot[0], 4, 'X') @ Matrix.Rotation(rot[2], 4, 'Z')); n = len(pts); cx = sum(p[0] for p in pts) / n; cy = sum(p[1] for p in pts) / n
    vs = [M @ Vector((x, y, -esp / 2)) for x, y in pts] + [M @ Vector((cx + (x - cx) * fino, cy + (y - cy) * fino, esp / 2)) for x, y in pts]
    fs = [list(range(n))[::-1], [n + i for i in range(n)]] + [[i, (i + 1) % n, n + (i + 1) % n, n + i] for i in range(n)]
    return _obj(vs, fs, [cor, cor] + [cor_lado or cor] * n, osso, bev, tipo)
def pedra(p, r, cor, osso, esc=(1, 1, 1), seed=1, bev=.05, tremor=.12, det=1, cor2=None):
    R = random.Random(seed); bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=det, radius=1); o = bpy.context.object; g = [R.uniform(0, 6.28) for _ in range(3)]; M = Matrix.Rotation(g[0], 3, 'X') @ Matrix.Rotation(g[1], 3, 'Y'); vs = [M @ v.co * (1 + R.uniform(-tremor, tremor)) for v in o.data.vertices]; vs = [Vector((v.x * r * esc[0] + p[0], v.y * r * esc[1] + p[1], v.z * r * esc[2] + p[2])) for v in vs]; fs = [list(f.vertices) for f in o.data.polygons]; bpy.data.objects.remove(o)
    cs = [(cor2 if cor2 and (sum((vs[i] - Vector(p)).y for i in f) / len(f)) > r * esc[1] * .45 else cor) for f in fs]; return _obj(vs, fs, cs, osso, bev, 'pele', 12)
def dente(a, b, r, cor, osso, lados=4, bev=.02): return tora([(*a, r, r * .8), (*[a[i] * .45 + b[i] * .55 for i in range(3)], r * .72, r * .6), (*b, r * .12, r * .12)], cor, osso, lados=lados, bev=bev, tremor=0, gira=.785)
def salva(arq):
    out = []
    for o, pal, osso, tipo in PARTES:
        me = o.data; me.calc_loop_triangles(); P = []; N = []; C = []
        for t in me.loop_triangles:
            n = me.polygons[t.polygon_index].normal; c = pal[me.polygons[t.polygon_index].material_index]
            for i in t.vertices: P += [round(x, 4) for x in me.vertices[i].co]; N += [round(x, 3) for x in n]
            C.append(c)
        cs = sorted(set(C)); out.append(dict(pivo=PIVO.get(osso), osso=osso, tipo=tipo, P=P, N=N, cores=cs, C=[cs.index(c) for c in C]))
    json.dump(out, open(arq, 'w'), separators=(',', ':')); print(arq, 'triângulos', sum(len(x['C']) for x in out), 'peças', len(out))
