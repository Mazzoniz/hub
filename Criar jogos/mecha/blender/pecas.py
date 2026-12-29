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
