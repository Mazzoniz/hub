"""Confere um personagem 3D como um diretor de arte chato: braco para a frente, membro inchado, encaixe raso, peca solta,
espinho que parece colado, pe torto e corpo sem equilibrio. Desenha 6 lados com o defeito em vermelho.
  python confere_modelo.py modelo.json --ossos ossos.json [--saida folha.png] [--aceita regra:nome,...]
Aceita direto o filme do filme.js (ele ja leva os ossos). modelo.json: [{osso, tipo, P:[x,y,z por ponto, 3 pontos por triangulo], cores, C}] (o que o kit.py salva). Tambem aceita .glb/.obj (cada parte solta vira peca).
ossos.json: {"B": [[ombro, cotovelo, pulso, ponta]], "P": [[quadril, joelho, tornozelo, chao]]}, cada ponto [x lado, y altura, z frente].
Sai com erro (1) se houver defeito grave. Precisa de: pip install bpy numpy pillow"""
import sys, os, json, math, argparse
import numpy as np
if hasattr(sys.stdout, 'reconfigure'): sys.stdout.reconfigure(encoding='utf-8')
import bpy  # traz o mathutils
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from PIL import Image, ImageDraw, ImageFont
# Limites. Os de braco e inchaco foram acertados no Cerne reprovado e no corrigido: servem de alarme, nao de lei.
LIM = dict(mao=12, cotovelo=9, incha=1.9, grosso=.36, sobra=.25, vao=.004, chao=.008, perna=40, curto=.3, some=.5)  # vao e chao: parte da altura
DIR = Vector((.5377, .7312, .4198)).normalized()
def do_filme(F):
    """pose parada tirada do filme do filme.js"""
    nome = {'corpo': 'T', 'chapeu': 'C'}; n = {'braco': 0, 'antebraco': 0, 'pe': 0}; cor = {'corpo': '#efe3c8', 'chapeu': '#d8604e', 'braco': '#e2cfa6', 'antebraco': '#d8c396', 'pe': '#cdb88e'}; out = []; Q = next(iter(F['anims'].values()))['quadros'][0]
    for k, p in F['partes'].items():
        t = p['tipo']; o = nome.get(t) or f"{'P' if t == 'pe' else 'B'}{n.get(t, 0)}.{int(t == 'antebraco')}"; n[t] = n.get(t, 0) + 1; V = np.array(p['P'], float).reshape(-1, 3); M = np.array(Q[k]['m']).reshape(4, 4).T; V = (np.c_[V, np.ones(len(V))] @ M.T)[:, :3]; T = V[np.array(p['I'])].reshape(-1, 3, 3)
        out.append(dict(osso=o, tipo='pele', T=T, cor=[cor.get(t, '#b0a898')] * len(T)))
    return out
def carrega(arq):
    if arq.lower().endswith('.json'):
        d = json.load(open(arq))
        if isinstance(d, dict): return do_filme(d)
        return [dict(osso=p.get('osso', '?'), tipo=p.get('tipo', 'pele'), T=np.array(p['P'], float).reshape(-1, 3, 3), cor=[p['cores'][c] for c in p['C']]) for p in d]
    bpy.ops.wm.read_factory_settings(use_empty=True); (bpy.ops.import_scene.gltf if arq.lower().endswith(('.glb', '.gltf')) else bpy.ops.wm.obj_import)(filepath=arq); out = []
    for o in [o for o in bpy.data.objects if o.type == 'MESH']:
        me = o.data; me.calc_loop_triangles(); V = np.array([(q := o.matrix_world @ v.co) and (q.x, q.z, -q.y) for v in me.vertices]); F = np.array([t.vertices[:] for t in me.loop_triangles]); _, w = np.unique(V.round(5), axis=0, return_inverse=True); w = w.ravel(); pai = list(range(w.max() + 1))
        def ac(i):
            while pai[i] != i: pai[i] = pai[pai[i]]; i = pai[i]
            return i
        for a, b, c in w[F]: pai[ac(a)] = ac(b); pai[ac(b)] = ac(c)
        g = np.array([ac(w[f[0]]) for f in F])
        for k in np.unique(g): T = V[F[g == k]]; out.append(dict(osso=o.name, tipo='pele', T=T, cor=['#b0a898'] * len(T)))
    return out
class Peca:
    def __init__(s, i, d):
        s.i, s.osso, s.tipo, s.T, s.cor = i, d['osso'], d['tipo'], d['T'], d['cor']; s.V, inv = np.unique(s.T.reshape(-1, 3).round(4), axis=0, return_inverse=True); s.F = inv.reshape(-1, 3); s.lo, s.hi = s.V.min(0), s.V.max(0)
        s.arv = BVHTree.FromPolygons([tuple(v) for v in s.V], [tuple(map(int, f)) for f in s.F]); s.c = s.V.mean(0); q = s.V - s.c; w, E = np.linalg.eigh(q.T @ q); s.eixo = E[:, 2]; s.t = q @ s.eixo; s.comp = np.ptp(s.t); s.larg = 2 * np.percentile(np.linalg.norm(q - np.outer(s.t, s.eixo), axis=1), 90)
        a, b, c = s.T[:, 0], s.T[:, 1], s.T[:, 2]; vol = np.einsum('ij,ij->i', a, np.cross(b, c)) / 6; s.vol = abs(vol.sum()); s.cm = ((a + b + c) / 4 * vol[:, None]).sum(0) / vol.sum() if s.vol > 1e-9 else s.c; s.fechada = d.get('fechada', True)
    def nome(s): m = (s.lo + s.hi) / 2; return f'{s.osso} em ({m[0]:.1f}, {m[1]:.1f}, {m[2]:.1f})'
    def dentro(s, p):
        if (p < s.lo).any() or (p > s.hi).any(): return False
        o = Vector(p); n = 0
        for _ in range(40):
            h = s.arv.ray_cast(o, DIR)
            if h[0] is None: break
            n += 1; o = h[0] + DIR * 1e-4
        return n % 2 == 1
def raio(pecas, a, b, fatias=6):
    """Meia largura do membro ao longo do trecho a-b, medida na malha"""
    a, b = np.array(a, float), np.array(b, float); d = b - a; L = np.linalg.norm(d); d /= L; V = np.concatenate([amostra(p) for p in pecas]) - a; t = V @ d / L; r = np.linalg.norm(V - np.outer(V @ d, d), axis=1); out = []
    for k in range(fatias): q = r[(t >= k / fatias) & (t < (k + 1) / fatias)]; out.append(np.percentile(q, 60) if len(q) > 5 else np.nan)
    return np.array(out), L
def amostra(p, n=1500):
    if not hasattr(p, 'am'):
        R = np.random.default_rng(1); A = np.linalg.norm(np.cross(p.T[:, 1] - p.T[:, 0], p.T[:, 2] - p.T[:, 0]), axis=1); k = R.choice(len(A), n, p=A / A.sum()); u = R.random((n, 2)); m = u.sum(1) > 1; u[m] = 1 - u[m]; p.am = p.T[k, 0] + u[:, :1] * (p.T[k, 1] - p.T[k, 0]) + u[:, 1:] * (p.T[k, 2] - p.T[k, 0])
    return p.am
def confere(P, O):
    R = []; alt = max(p.hi[1] for p in P) - min(p.lo[1] for p in P); chao = min(p.lo[1] for p in P); vao = LIM['vao'] * alt
    def diz(regra, grave, txt, ps=()):
        R.append((regra, grave, txt, [p.i for p in ps]))
    # 1. quem encosta em quem, e ate onde cada raiz entra na outra
    viz = {p.i: set() for p in P}
    for a in P:
        for b in P:
            if b.i <= a.i or (a.lo > b.hi + vao).any() or (b.lo > a.hi + vao).any(): continue
            if a.arv.overlap(b.arv) or a.dentro(b.V[0]) or b.dentro(a.V[0]) or min(b.arv.find_nearest(Vector(v), 1e9)[3] for v in a.V) < vao: viz[a.i].add(b.i); viz[b.i].add(a.i)
    visto = set(); ilhas = []
    for p in P:
        if p.i in visto: continue
        f = [p.i]; g = []; visto.add(p.i)
        while f: q = f.pop(); g.append(q); n = viz[q] - visto; visto |= n; f += n
        ilhas.append(g)
    ilhas.sort(key=lambda g: -sum(P[i].vol for i in g))
    for g in ilhas[1:] if P[0].fechada else []: diz('solta', True, f'peça solta do corpo: {P[g[0]].nome()}' + (f' e mais {len(g) - 1}' if len(g) > 1 else ''), [P[i] for i in g])
    for p in P if P[0].fechada else []:
        if p.tipo == 'luz' or p.comp < 1.25 * p.larg or p.osso[0] == 'g': continue
        outros = [P[j] for j in viz[p.i] if P[j].tipo != 'luz']; presa = False; dona = max(P, key=lambda x: x.vol) is p
        for lado in (0, 1):
            anel = p.V[p.t < p.t.min() + .06 * p.comp] if lado == 0 else p.V[p.t > p.t.max() - .06 * p.comp]; meio = anel.mean(0); casa = [o for o in outros if o.vol > p.vol * .15 and o.dentro(meio)]
            if not casa: continue
            presa = True; fora = [v for v in anel if not any(o.dentro(v) for o in outros)]; sobra = max([min(o.arv.find_nearest(Vector(v))[3] for o in casa) for v in fora], default=0) / p.larg
            if sobra > LIM['sobra']: diz('encaixe', sobra > 1.3 * LIM['sobra'], f'base à mostra: a raiz sai {sobra:.0%} da largura para fora de onde nasce: {p.nome()}', [p])
        if presa and p.osso[0] in 'BP' and not dona:  # galho, espinho, lasca: nasce largo, da propria peca
            g = [np.percentile(np.linalg.norm((q := p.V[m] - p.c) - np.outer(q @ p.eixo, p.eixo), axis=1), 90) for m in (p.t < p.t.min() + .2 * p.comp, p.t > p.t.max() - .2 * p.comp)]; h = max((o for o in outros if o.osso == p.osso), key=lambda o: o.vol, default=None)
            if h and min(g) < .35 * max(g) and p.comp > 1.8 * 2 * max(g) and max(g) * 2 < .6 * h.larg: diz('espeto', False, f'espinho fino que parece colado, a base tem {2 * max(g) / h.larg:.0%} da peça de onde sai: {p.nome()}', [p])
        if not presa and not dona:
            veste = any(p.dentro(o.V[m].mean(0)) for o in outros for m in (o.t < o.t.min() + .06 * o.comp, o.t > o.t.max() - .06 * o.comp)); d = np.mean([any(o.dentro(v) for o in outros) for v in amostra(p)[:250]])
            if not veste and d < .12: diz('encaixe', d < .04, f'só encosta, não nasce de dentro ({d:.0%} enterrada): {p.nome()}', [p])
    # 2. bracos: caem ao lado do corpo e nao engordam no caminho
    for k, B in enumerate(O.get('B', [])):
        B = np.array(B, float); S, E, W = B[0], B[1], B[2] if len(B) > 3 else B[-1]; L = sum(np.linalg.norm(B[i + 1] - B[i]) for i in range(len(B) - 1)); pc = [p for p in P if p.osso.startswith(f'B{k}')]
        gm, gc = [math.degrees(math.asin(np.clip((q[2] - S[2]) / max(1e-6, np.linalg.norm(q - S)), -1, 1))) for q in (W, E)]
        if gm > LIM['mao'] or gc > LIM['cotovelo']: diz('frente', True, f'braço {k} jogado para a frente: mão {gm:.0f} graus (até {LIM["mao"]}), cotovelo {gc:.0f} (até {LIM["cotovelo"]})', [p for p in pc if not p.osso.endswith('.0')])
        ante = [p for p in pc if p.osso == f'B{k}.1']; cima = [p for p in pc if p.osso == f'B{k}.0']
        if ante and cima and len(B) > 3:
            r, l = raio(ante, E, W); c, _ = raio(cima, S, E); fino = np.nanmin(c[2:]) if not np.isnan(c[2:]).all() else np.nanmin(r); fim = np.nanmax(r[len(r) // 2:])
            if fim / fino > LIM['incha']: diz('inchado', True, f'braço {k}: antebraço {fim / fino:.1f} vezes mais grosso que a parte fina do braço (até {LIM["incha"]})', ante)
            if fim / l > LIM['grosso']: diz('inchado', False, f'braço {k}: antebraço grosso para o comprimento ({fim / l:.2f}, até {LIM["grosso"]})', ante)
        gt = math.degrees(math.asin(np.clip((W[2] - S[2]) / max(1e-6, np.linalg.norm(W - S)), -1, 1)))
        if L < LIM['curto'] * alt and gt > LIM['mao']: diz('dinossauro', True, f'braço {k} curto e dobrado para a frente, parece de dinossauro ({L / alt:.0%} da altura, {gt:.0f} graus)', pc)
        if pc:
            o = [p for p in P if not p.osso.startswith('B')]; A = np.concatenate([amostra(p)[:300] for p in pc]); vis = 1 - np.mean([any(x.dentro(v) for x in o) for v in A])
            if vis < LIM['some']: diz('some', True, f'braço {k} some no corpo: só {vis:.0%} dele fica para fora (pelo menos {LIM["some"]:.0%}), de longe vira um risco', pc)
    # 3. pes: sola no chao, tornozelo em cima do pe, e o corpo apoiado
    apoio = []; tocos = []
    for k, L in enumerate(O.get('P', [])):
        L = np.array(L, float); pc = [p for p in P if p.osso.startswith(f'P{k}')]
        if not pc: continue
        V = np.concatenate([amostra(p) for p in pc]); y0 = V[:, 1].min(); sola = V[V[:, 1] < y0 + .035 * alt]; apoio.append(sola)
        if y0 - chao > LIM['chao'] * alt: diz('pe', True, f'pé {k} não toca o chão (falta {y0 - chao:.2f})', pc)
        t = L[-2] if len(L) > 3 else L[-1]; torn = V[abs(V[:, 1] - max(t[1], chao + .08 * alt)) < .03 * alt]
        if len(torn) > 10:
            c = torn[:, [0, 2]].mean(0); lo, hi = sola[:, [0, 2]].min(0), sola[:, [0, 2]].max(0)
            if ((c < lo) | (c > hi)).any(): diz('pe', True, f'pé {k}: tornozelo fora de cima do pé', pc)
            if np.ptp(sola[:, [0, 2]], axis=0).max() < 1.05 * np.ptp(torn[:, [0, 2]], axis=0).max(): tocos.append((k, pc))
        d = L[-1] - L[1]; ang = math.degrees(math.atan2(math.hypot(d[0], d[2]), abs(d[1])))
        if ang > LIM['perna']: diz('pe', False, f'perna {k}: canela muito deitada ({ang:.0f} graus)', pc)
    if tocos: diz('toco', False, f'sola menor que o tornozelo, parece um toco: pé {", ".join(str(k) for k, _ in tocos)}', [p for _, q in tocos for p in q])
    if apoio:
        A = np.concatenate(apoio)[:, [0, 2]]; cm = sum(p.cm * p.vol for p in P) / sum(p.vol for p in P); c = cm[[0, 2]]; piores = [(A @ d).max() - c @ d for d in (np.array([math.cos(a), math.sin(a)]) for a in np.linspace(0, math.tau, 48, endpoint=False))]
        if min(piores) < 0: diz('equilibrio', True, f'o peso cai fora dos pés (passa {-min(piores):.2f}): cairia')
        elif min(piores) < .03 * alt: diz('equilibrio', False, 'o peso fica quase na borda dos pés')
    return R
def letra(t):
    for f in ('DejaVuSans.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf', 'arial.ttf'):
        try: return ImageFont.truetype(f, t)
        except OSError: pass
    return ImageFont.load_default(t)
def desenha(P, O, R, saida, lado=520):
    """Folha com 6 lados. Nao usa placa de video."""
    ruins = {i for r in R for i in r[3]}; T = np.concatenate([p.T for p in P]); C = np.concatenate([[tuple(int(c[k:k + 2], 16) for k in (1, 3, 5)) for c in p.cor] for p in P]).astype(float); m = np.concatenate([[p.i in ruins] * len(p.T) for p in P]); N = np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]); N /= np.linalg.norm(N, axis=1)[:, None] + 1e-12
    lo, hi = T.min((0, 1)), T.max((0, 1)); meio = (lo + hi) / 2; esc = lado * .88 / np.linalg.norm(hi - lo) * 1.25; folha = Image.new('RGB', (lado * 3, lado * 2 + 34 + 24 * len(R)), '#f3efe6'); D = ImageDraw.Draw(folha)
    for n, (nm, g, inc) in enumerate([('frente', 0, 0), ('frente e lado', 40, 12), ('lado direito', 90, 0), ('costas', 180, 0), ('lado esquerdo', 270, 0), ('de cima', 0, 62)]):
        a, b = math.radians(g), math.radians(inc); ry = np.array([[math.cos(a), 0, -math.sin(a)], [0, 1, 0], [math.sin(a), 0, math.cos(a)]]); rx = np.array([[1, 0, 0], [0, math.cos(b), -math.sin(b)], [0, math.sin(b), math.cos(b)]]); M = rx @ ry
        Q = (T - meio) @ M.T; Nv = N @ M.T; X = Q[..., 0] * esc + lado / 2; Y = lado / 2 - Q[..., 1] * esc; Z = Q[..., 2]; luz = .5 + .5 * np.clip(Nv @ np.array([-.45, .65, .61]), 0, 1); base = np.where(m[:, None], C * .25 + np.array([235, 30, 40]) * .75, C); cor = (base * luz[:, None]).clip(0, 255); buf = np.full((lado, lado), -1e9); img = np.full((lado, lado, 3), (243, 239, 230), float)
        for i in np.nonzero(Nv[:, 2] > 0)[0]:
            x, y, z = X[i], Y[i], Z[i]; x0, x1, y0, y1 = max(0, int(x.min())), min(lado - 1, int(x.max()) + 1), max(0, int(y.min())), min(lado - 1, int(y.max()) + 1); d = (y[1] - y[2]) * (x[0] - x[2]) + (x[2] - x[1]) * (y[0] - y[2])
            if abs(d) < 1e-9 or x1 < x0 or y1 < y0: continue
            gx, gy = np.meshgrid(np.arange(x0, x1 + 1), np.arange(y0, y1 + 1)); u = ((y[1] - y[2]) * (gx - x[2]) + (x[2] - x[1]) * (gy - y[2])) / d; v = ((y[2] - y[0]) * (gx - x[2]) + (x[0] - x[2]) * (gy - y[2])) / d; w = 1 - u - v; zz = u * z[0] + v * z[1] + w * z[2]; s = buf[y0:y1 + 1, x0:x1 + 1]; k = (u >= -.001) & (v >= -.001) & (w >= -.001) & (zz > s); s[k] = zz[k]; img[y0:y1 + 1, x0:x1 + 1][k] = cor[i]
        folha.paste(Image.fromarray(img.astype('uint8')), (n % 3 * lado, n // 3 * lado)); D.text((n % 3 * lado + 12, n // 3 * lado + 10), nm, fill='#222', font=letra(18))
    for i, (r, gr, t, _) in enumerate(R): D.text((14, lado * 2 + 14 + 24 * i), ('DEFEITO: ' if gr else 'olhar: ') + t, fill='#b3121d' if gr else '#6b5a2a', font=letra(15))
    folha.save(saida)
if __name__ == '__main__':
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); a.add_argument('modelo'); a.add_argument('--ossos'); a.add_argument('--saida'); a.add_argument('--aceita', default='', help='regras combinadas com o Mazoni, ex.: inchado,equilibrio'); q = a.parse_args()
    D, O = carrega(q.modelo), json.load(open(q.ossos)) if q.ossos else {}
    if not O and q.modelo.endswith('.json') and isinstance(f := json.load(open(q.modelo)), dict): O = f.get('ossos', {})
    P = [Peca(i, d) for i, d in enumerate(D)]; ok = set(filter(None, q.aceita.split(','))); R = sorted([r for r in confere(P, O) if r[0] not in ok], key=lambda r: not r[1])
    if not O: print('Sem --ossos: braços, pés e equilíbrio NÃO foram conferidos.')
    for r, g, t, _ in R: print('DEFEITO' if g else 'olhar  ', f'[{r}]', t)
    if q.saida: desenha(P, O, R, q.saida); print('folha:', q.saida, '(olhe as 6 vistas antes de mandar)')
    print(f'{sum(r[1] for r in R)} defeitos, {sum(not r[1] for r in R)} para olhar, {len(P)} peças'); sys.exit(any(r[1] for r in R))
