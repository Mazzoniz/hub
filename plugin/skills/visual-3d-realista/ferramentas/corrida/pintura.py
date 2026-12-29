"""Pintura do carro calculada ponto a ponto e gravada em 6 fotos (esquerda, direita, cima, baixo, frente, tras)."""
import numpy as np, os
def ss(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def linha(d, w): return 1 - ss(w * .6, w * 1.3, np.abs(d))
def dentro(d, s=.0016): return 1 - ss(-s, s, d)
def segm(px, py, ax, ay, bx, by):
    dx, dy = bx - ax, by - ay; t = np.clip(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy), 0, 1)
    return np.hypot(px - ax - t * dx, py - ay - t * dy)
def mix(a, b, t): return a + (np.asarray(b, np.float32) - a) * t[..., None]

def pinta(x, y, z, n, cor1, cor2, num, ruido):
    a = np.abs(y); M = np.maximum
    c = np.empty(x.shape + (3,), np.float32); c[:] = cor1
    d = x * .9 + z * 1.6 - .1
    f = M(dentro(np.abs(d + 1.25) - .16), dentro(np.abs(d + .92) - .05)) * (z < .97) * (x > -2.2)
    meio = dentro(np.abs(a - .20) - .085) * (z > .5)
    baixo = dentro(z - (.29 + .06 * x + .16 * ss(-.4, -2.2, x)))
    c = mix(c, cor2, M(f, meio)); c = mix(c, (.010, .010, .012), baixo)
    # numero nas portas
    u = np.where(y > 0, (.14 - x) / .54, (x + .40) / .54); v = (.875 - z) / .54
    H = num.shape[0]; ui = np.clip((u * H).astype(int), 0, H - 1); vi = np.clip((v * H).astype(int), 0, H - 1)
    c = mix(c, (.93, .93, .93), num[vi, ui] * (a > .7) * (u > 0) * (u < 1) * (v > 0) * (v < 1))
    rug = np.full(x.shape, .24, np.float32); coat = np.ones_like(rug)
    # vincos
    L = np.full(x.shape, 9., np.float32)
    s = a > .62
    for q in ((.62, .86, .72, .30), (-.52, .90, -.42, .28), (.72, .30, -.42, .28), (1.72, .56, 1.70, .44)): L = np.where(s, np.minimum(L, segm(x, z, *q)), L)
    t = z > .55
    L = np.where(t, np.minimum(L, M(np.abs(a - (.60 + .06 * (1.8 - x))), M(x - 2., .92 - x))), L)
    L = np.where(t, np.minimum(L, M(np.abs(x - 2. + .22 * a * a), a - .6)), L)
    L = np.where((x < -1.95) & (z > .85), np.minimum(L, np.abs(x + 2.02)), L)
    vin = linha(L, .0045); c *= (1 - .96 * vin)[..., None]
    # vidros
    bel = .885 + .012 * (x + .3)
    dl = M(M(bel + .02 - z, z - (1.115 - .10 * (x + .3) ** 2)), M(x - (.86 - 1.55 * (z - .87)), -(x + 1.32 - 1.3 * (z - .9))))
    vid = np.where(np.abs(n[1]) > .45, dentro(dl) * (1 - linha(x + .47, .022)), 0)
    dp = M(M(a - (.70 - .62 * (z - .87)), .872 - z), M(z - 1.125, .1 - x)); vid = np.where((n[0] > .2) & (np.abs(n[1]) < .62), M(vid, dentro(dp)), vid)
    dt = M(M(a - (.52 - .3 * (z - .95)), .985 - z), M(z - 1.12, x + .75)); vid = np.where((n[0] < -.05) & (np.abs(n[1]) < .5), M(vid, dentro(dt)), vid)
    c = mix(c, (.003, .004, .006), vid); rug += (.04 - rug) * vid
    # fundo das entradas de ar
    xf = 2.30 - .10 * (a / .9) ** 2 - .10 * np.clip((z - .42) / .25, 0, 2) ** 2
    xt = -(2.30 - .05 * (a / .9) ** 2 - .18 * np.clip((.55 - z) / .4, 0, 1))
    fu = (x > 1.95) & (x < xf - .035) & (z < .43) & (z > .14)
    fu |= (x < -1.98) & (x > xt + .03) & (z < .36)
    fu |= z < .13
    fu |= (np.minimum(np.hypot(x - 1.38, z - .35), np.hypot(x + 1.35, z - .35)) < .412) & (a < .985)
    fu |= (np.abs(x + .72) < .16) & (np.abs(z - .5) < .11) & (a < .93) & (a > .75)
    fu |= (np.abs(x - 1.55) < .10) & (a < .43) & (z + .5 * (x - 1.55) < .765) & (z > .55)
    fu = fu.astype(np.float32); c = mix(c, (.004, .004, .004), fu); coat *= 1 - fu; rug += (.6 - rug) * fu
    E = np.zeros_like(c)
    # farol
    hz = z - (.625 + .16 * (a - .7)); fr = x > 1.7
    dh = M(np.abs(hz) - .042, M(.50 + .35 * (hz + .04) - a, M(1.72 - x, a - .97))); le = dentro(dh) * fr
    c = mix(c, (.008, .008, .01), le); rug += (.05 - rug) * le
    led = le * M(linha(hz - .026, .007), linha(hz + .026, .007)); bola = np.zeros_like(rug)
    for i in range(3): bola = M(bola, dentro(np.hypot(a - (.60 + .085 * i), hz) - .016))
    E += (led * .5 + le * bola)[..., None] * np.array((.80, .90, 1), np.float32)
    # lanterna
    tr = x < -2.05; hl = z - .76; fx = dentro(M(np.abs(hl) - .058, a - .86)) * tr
    c = mix(c, (.008, .002, .002), fx)
    ri = M(linha(hl, .011), linha(M(np.abs(np.abs(hl) - .036), .60 - a), .008)) * fx
    E += ri[..., None] * np.array((1, .02, .01), np.float32)
    lama = ss(.42, .12, z + .20 * (ruido - .5)) * .55 * (1 - vid) * (1 - le)
    c = mix(c, (.018, .016, .015), lama); rug += (.42 - rug) * lama
    return c, rug, coat, E
