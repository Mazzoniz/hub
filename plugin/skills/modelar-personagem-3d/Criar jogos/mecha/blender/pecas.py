"""Peças que várias famílias usam, em cima do kit.py: caixa, cilindro, rocha em camadas, mão de lascas, junta, tubo, dedo de pé."""
from kit import *
import kit
PR, FE, AC = '#17101a', '#2f3040', '#c4ccd6'
def v(o, k, q): return tuple(o[i] + k * q[i] for i in range(3))
def lerp(a, b, t): return tuple(a[i] + (b[i] - a[i]) * t for i in range(len(a)))
def caixa(c, d, cor, osso, rot=(0, 0, 0), bev=.05, tipo='pele', fino=1, cor_lado=None): w, h = d[0] / 2, d[1] / 2; return placa([(-w, -h), (w, -h), (w, h), (-w, h)], d[2], cor, osso, c, rot, bev, tipo, cor_lado, fino)
def cil(a, b, r, cor, osso, lados=8, bev=.04, topo=None, r2=None, gira=0, base=None, tipo='pele'): return tora([(*a, r, r), (*b, r2 or r, r2 or r)], cor, osso, lados=lados, bev=bev, tremor=0, topo=topo, base=base, gira=gira, tipo=tipo)
def tubo(pts, r, cor, osso, lados=6): return tora([(*p, r, r) for p in pts], cor, osso, lados=lados, bev=0, tremor=0)
def reamostra(pts, n):
    """n+1 pontos por igual no caminho [(x,y,z,rx,rz)]"""
    L = [0]
    for a, b in zip(pts, pts[1:]): L.append(L[-1] + math.dist(a[:3], b[:3]))
    out = []
    for i in range(n + 1):
        s = L[-1] * i / n; k = max(j for j in range(len(pts) - 1) if L[j] <= s + 1e-9); out.append(lerp(pts[k], pts[k + 1], (s - L[k]) / (L[k + 1] - L[k])))
    return out
def rocha(pts, osso, cores, faixa, h=.4, lados=9, seed=1, passo=.06, bev=.035, eixo=None, gira=None, frente=(0, 0, 1), sombra=None, desce=0):
    """Pedra em camadas: cada camada é um degrau, e a cor segue a altura, então as listras casam no corpo inteiro. faixa: altura de cada cor"""
    R = random.Random(seed); n = max(2, round(sum(math.dist(a[:3], b[:3]) for a, b in zip(pts, pts[1:])) / h)); Q = reamostra(pts, n); secs = []; ys = []
    for i in range(n):
        q = 1 + R.uniform(-passo, passo); a, b = lerp(Q[i], Q[i + 1], .03), lerp(Q[i], Q[i + 1], .97); secs += [(*a[:3], a[3] * q, a[4] * q), (*b[:3], b[3] * q, b[4] * q)]; ys.append((a[1] + b[1]) / 2 + .25 * faixa * math.sin(a[0] * .9))
    cor = lambda k, i: cores[int(math.floor(ys[k // 2] / faixa)) % len(cores)] if k % 2 == 0 else (sombra or cores[-1])
    return tora(secs, cores[0], osso, lados=lados, bev=bev, seed=seed, tremor=.05, eixo=eixo, gira=math.pi / lados if gira is None else gira, frente=frente, pinta=cor, topo=cores[1 % len(cores)])
def mao_lascas(pu, d, r, osso, comp, pinta, dedos=3, frente=(0, 0, 1), fecha=.75, palma=.45, seed=3, lados=None, ponta=None):
    """Mão de uma peça só: a palma se abre e a própria borda vira os dedos em cunha. Nada de dedo separado."""
    n = dedos * 4; W, d = Vector(pu), Vector(d).normalized(); p = lambda y: tuple(W + d * y * comp); la = [1.0, .45, 0, .45]
    return tora([(*p(-.12), r * .72, r * .62), (*p(palma * .6), r * 1.12, r * .86), (*p(palma), r * 1.16, r * .84), (*p(palma + .02), r * fecha, r * fecha * .7), (*p(palma - .12), r * .4, r * .3)], '#000000', osso, lados=n, bev=.02, seed=seed, tremor=.03, frente=tuple(kit._base(d, frente)[1]), eixo=tuple(d), gira=math.pi / dedos, forma=lambda k, i: ((1 if k < 3 or la[i % 4] < 1 else 1.0), (la[i % 4] * comp * (1 - palma)) if k == 3 else 0), pinta=lambda k, i: (ponta or pinta(k, i)) if k == 3 else pinta(k, i))
def junta(c, r, larg, osso, cor=FE, tampa=AC, eixo=(0, 0, 1)): e = Vector(eixo).normalized() * larg / 2; c = Vector(c); cil(tuple(c - e), tuple(c + e), r, cor, osso, lados=10, bev=.07 * r * 2, topo=tampa, base=tampa)
def casca(secs, y, a):
    """Ponto e direção para fora na superfície de um corpo feito por seções; a em radianos, 0 = frente"""
    k = max(i for i in range(len(secs) - 1) if secs[i][1] <= y); p, q = secs[k], secs[k + 1]; x, _, z, rx, rz = lerp(p, q, (y - p[1]) / (q[1] - p[1])); return Vector((x + math.sin(a) * rx, y, z + math.cos(a) * rz)), Vector((math.sin(a) / rx, -(q[3] - p[3]) / (q[1] - p[1]) / rx, math.cos(a) / rz)).normalized()
def mancha(c, r, n, cor, lado, osso, seed=1):
    """Rodela quase plana, meio enterrada na pele"""
    n = Vector(n).normalized(); c = Vector(c); h = r * .16; tora([(*(c - n * r * .5), r, r), (*(c + n * h * .4), r, r), (*(c + n * h), r * .8, r * .8)], cor, osso, lados=8, bev=.02 * r, seed=seed, tremor=.14, eixo=tuple(n), pinta=lambda k, j: lado if k == 0 else cor, topo=cor)
def bloco(a, b, w, d, cor, osso, bev=.06, w2=None, d2=None, pinta=None, frente=(0, 0, 1), topo=None, base=None, tipo='pele'):
    """Caixa que vai de a até b, com largura w e fundura d"""
    q = 2 ** .5 / 2; return tora([(*a, w * q, d * q), (*b, (w2 or w) * q, (d2 or d) * q)], cor, osso, lados=4, bev=bev, tremor=0, gira=math.pi / 4, frente=frente, pinta=pinta, topo=topo, base=base, tipo=tipo)
def aro(c, R, r, cor, osso, eixo=(0, 0, 1), n=12):
    e = Vector(eixo).normalized(); X, Z, _ = kit._base(e); c = Vector(c); tubo([tuple(c + X * math.sin(i * math.tau / n) * R + Z * math.cos(i * math.tau / n) * R) for i in range(n + 1)], r, cor, osso)
def gomo(a, b, r, cor, osso, cor2=None, r2=None, lados=6, frente=(0, 0, 1), cheio=1.1):
    """Pedaço de braço ou perna de máquina: entra nas juntas mais fino e engrossa no meio"""
    r2 = r2 or r * .85; return tora([(*lerp(a, b, .03), r * .82, r * .82), (*lerp(a, b, .25), r * cheio, r * cheio * .95), (*lerp(a, b, .72), r2 * cheio, r2 * cheio * .95), (*lerp(a, b, .98), r2 * .8, r2 * .8)], cor, osso, lados=lados, bev=.12 * r, tremor=0, frente=frente, gira=math.pi / lados, pinta=lambda k, i: (cor2 or cor) if i % lados in (2, 3) else cor)
def vira(d): L = Vector(d).length; return (-math.asin(max(-1, min(1, d[2] / L))), 0, math.atan2(d[0], -d[1]))  # giro da placa desenhada para baixo (-y) para ela apontar em d
def petala(o, a, ab, w, L, esp, cor, osso, cor2=None, ponta=1.0):
    """Placa pontuda pendurada em o, virada para fora no ângulo a, aberta ab"""
    return placa([(-w * .5, .06 * L), (w * .5, .06 * L), (w * .62, -L * .45), (0, -L * ponta), (-w * .62, -L * .45)], esp, cor, osso, o, (-ab, a, 0), bev=.15 * esp, cor_lado=cor2)
def cristal(a, b, r, cores, osso, seed=1, lados=6, f=(0, 0, 1)): return tora([(*a, r * .62, r * .62), (*lerp(a, b, .3), r, r), (*lerp(a, b, .7), r * .84, r * .84), (*b, r * .04, r * .04)], cores[0], osso, lados=lados, bev=.05 * r, seed=seed, tremor=.05, frente=f, pinta=lambda k, i: cores[(i + (k == 2)) % len(cores)])
