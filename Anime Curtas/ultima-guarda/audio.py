"""Trilha e efeitos de "A Última Guarda", 100% sintetizados (sem amostras). Gera audio.wav de 10 s."""
import numpy as np, wave
SR = 48000; N = SR * 10; rng = np.random.default_rng(7)
seco = np.zeros((N + SR * 4, 2)); molh = np.zeros_like(seco)
f = lambda m: 440 * 2 ** ((m - 69) / 12)
tt = lambda d: np.arange(int(d * SR)) / SR

def poe(s, t, g=1., pan=0., rev=.3):
    if s.ndim == 1:
        a = (pan + 1) * np.pi / 4; s = np.stack([s * np.cos(a), s * np.sin(a)], 1) * 1.2
    i = int(t * SR); s = s[:len(seco) - i]
    seco[i:i + len(s)] += s * g; molh[i:i + len(s)] += s * g * rev

def filtra(s, lo, hi, q=2.):           # passa-banda suave por FFT
    F = np.fft.rfft(s, axis=0); w = np.fft.rfftfreq(len(s), 1 / SR) + 1e-9
    H = 1 / (1 + (lo / w) ** (2 * q)) / (1 + (w / hi) ** (2 * q))
    return np.fft.irfft(F * (H if s.ndim == 1 else H[:, None]), len(s), axis=0)

def norm(s): return s / (np.abs(s).max() + 1e-9)
def env(t, a, d): return np.minimum(t / a, 1) * np.exp(-np.maximum(t - a, 0) / d)

def corda(m, d=2.6, br=.5):            # koto (Karplus-Strong em blocos)
    p = int(SR / f(m)); b = rng.uniform(-1, 1, p); b = (1 - br) * (b + np.roll(b, 1)) / 2 + br * b
    out = []
    for _ in range(int(d * SR / p) + 1):
        out.append(b); b = .996 * (.5 * b + .5 * np.roll(b, 1)) if br < .9 else .998 * b
    s = np.concatenate(out)[:int(d * SR)]; t = tt(d)[:len(s)]
    return s * np.minimum((d - t) / .3, 1)

def taiko(fq=62, d=1.4, g=1.):
    t = tt(d); ph = 2 * np.pi * np.cumsum(fq * (1 + 1.6 * np.exp(-t / .028))) / SR
    s = np.sin(ph) * np.exp(-t / .34) + .35 * np.sin(1.59 * ph) * np.exp(-t / .13)
    n = filtra(rng.normal(0, 1, len(t)), 300, 3500) * np.exp(-t / .018)
    return np.tanh((s + 1.1 * n) * 1.6) * g

def pad(ms, d, a, r, corte, coro=False):
    t = tt(d); o = np.zeros((len(t), 2))
    for m in ms:
        for k in range(5):
            fr = f(m) * 2 ** (rng.normal(0, .07) / 12); vib = 1 + .0035 * np.sin(2 * np.pi * (4.8 + .3 * k) * t + k) * np.minimum(t / 1.2, 1)
            ph = np.cumsum(fr * vib) / SR + rng.random(); s = 2 * (ph % 1) - 1; p = rng.uniform(.2, .8)
            o += np.stack([s * (1 - p), s * p], 1)
    if coro: o = sum(filtra(o, c * .86, c * 1.14, 3) * g for c, g in ((700, 1.), (1150, .7), (2700, .35)))
    else: o = filtra(o, 60, corte, 1.4)
    e = np.minimum(t / a, 1) ** 1.3 * np.minimum((d - t) / r, 1).clip(0) ** 1.2
    return norm(o) * e[:, None]

def sopro(d, f0, f1, curva=1., lar=.35):   # ruido com filtro em movimento
    n = rng.normal(0, 1, int(d * SR)); H = 1024; M = len(n) // (H // 2) - 1; o = np.zeros(len(n)); w = np.hanning(H); q = np.fft.rfftfreq(H, 1 / SR) + 1
    for i in range(M):
        k = (i / M) ** curva; c = f0 * (f1 / f0) ** k; a = i * H // 2
        o[a:a + H] += np.fft.irfft(np.fft.rfft(n[a:a + H] * w) * np.exp(-(np.log(q / c) / lar) ** 2), H)
    return norm(o)


def metal(ms, d, forte=1.):              # naipe de metais: brilho abre com o ataque
    t = tt(d); o = np.zeros((len(t), 2))
    for m in ms:
        for k in range(4):
            fr = f(m) * 2 ** (rng.normal(0, .05) / 12) * (1 - .02 * np.exp(-t / .03)); s = 2 * ((np.cumsum(fr) / SR + rng.random()) % 1) - 1; p = rng.uniform(.25, .75); o += np.stack([s * (1 - p), s * p], 1)
    esc, bri = filtra(o, 70, 900, 1.5), filtra(o, 500, 4800, 1.2); e = np.minimum(t / .035, 1) * (.62 + .38 * np.exp(-t / .22)) * np.clip((d - t) / .09, 0, 1)
    b = np.minimum(t / .07, 1) * (.35 + .65 * np.exp(-t / .3)); return norm(np.tanh(norm(esc + bri * b[:, None] * 1.1 * forte) * 1.7)) * e[:, None]
def caixa(d=.28):
    t = tt(d); return np.tanh(1.5 * (filtra(rng.normal(0, 1, len(t)), 900, 9000) * np.exp(-t / .07) + .7 * np.sin(2 * np.pi * np.cumsum(190 + 120 * np.exp(-t / .02)) / SR) * np.exp(-t / .06)))
def bumbo(d=.6):
    t = tt(d); return np.tanh(2.2 * np.sin(2 * np.pi * np.cumsum(46 + 130 * np.exp(-t / .03)) / SR) * np.exp(-t / .2))
def prato(d=2.2): t = tt(d); return filtra(rng.normal(0, 1, len(t)), 3500, 15000) * np.exp(-t / .55)
def baixo(m, d):
    t = tt(d); s = np.tanh(1.8 * (np.sin(2 * np.pi * f(m) * t) + .5 * filtra(2 * ((f(m) * t) % 1) - 1, 60, 1400))); return s * np.minimum(t / .008, 1) * np.clip((d - t) / .03, 0, 1)
def boom(q, g=1.):
    s = tt(2.4); poe(np.tanh(1.8 * np.sin(2 * np.pi * np.cumsum(32 + 70 * np.exp(-s / .12)) / SR) * np.exp(-s / .6)), q, .75 * g, 0, .1); n = tt(1.8); poe(filtra(rng.normal(0, 1, len(n)), 50, 1800) * np.exp(-n / .3), q, 1. * g, 0, .5)
def sobe(q, d, g, a=250, b=6000): s = tt(d); poe(sopro(d, a, b, 1.5, .5) * (s / d) ** 2.6, q, g, 0, .3)

# ---- 0 a 2,3 s: cidade tomada, titã acorda
poe(pad([25, 32, 37], 2.6, .5, .3, 380), 0, .30, rev=.5)
for q in (0, .5, 1.): poe(taiko(46, .9), q, .42, 0, .4); poe(taiko(46, .5), q + .17, .22, 0, .4)
s = tt(2.2); poe(filtra(np.sign(np.sin(2 * np.pi * np.cumsum(560 + 170 * np.sin(2 * np.pi * .75 * s)) / SR)), 300, 1500) * np.minimum(s / .3, 1) * np.clip((2.2 - s) / .3, 0, 1), 0, .028, -.5, 2.)   # sirene ao longe
s = tt(1.0); h = np.tanh(3 * sum(filtra(2 * ((f(m) * 2 ** (-.10 * s) * s) % 1) - 1, 40, 1700) for m in (25, 32, 37, 38))) * np.minimum(s / .04, 1) * np.clip((1. - s) / .25, 0, 1); poe(norm(h), 1.38, .55, 0, .7); boom(1.38, .55)
sobe(1.7, .6, .22)
# ---- 2,3 a 4,7 s: uma batida e um poder para cada heroi (re menor)
for i, ac in enumerate(([38, 50, 57, 62], [41, 53, 60, 65], [43, 55, 62, 67], [45, 57, 64, 69])):
    q = 2.3 + .5 * i; poe(metal(ac, .46), q, .50, 0, .45); poe(bumbo(), q, .75, 0, .1); poe(caixa(), q, .42, 0, .4); poe(baixo(ac[0] - 12, .44), q, .40, 0, .05)
    s = tt(.16); poe(sopro(.16, 900, 5200, 1, .5) * (s / .16) ** 2, q - .15, .32, (-1) ** i * -.7, .2)
    for k in range(1, 4): poe(taiko(90, .25), q + k * .125, .20 + .06 * k, (-1) ** k * .4, .2)
s = tt(.6); poe(sopro(.6, 500, 1400, 1, 1.) * np.exp(-s / .2) * (.6 + .4 * rng.normal(0, 1, len(s)).clip(-1, 1)), 2.3, .30, -.4, .4)       # fogo
s = tt(.7); poe(filtra(rng.normal(0, 1, len(s)), 40, 500) * np.exp(-s / .16) * 2, 2.8, .7, .3, .4)                                       # pedra
s = tt(.7); poe(np.sin(2 * np.pi * np.cumsum(880 + 440 * np.sin(2 * np.pi * 9 * s)) / SR) * np.exp(-s / .22), 3.3, .15, .5, 1.)            # onda de som
s = tt(1.); poe(sum(np.sin(2 * np.pi * h * s) * np.exp(-s / .35) for h in (1244.5, 1864.6, 2489, 3322)) / 4, 3.8, .26, -.5, 1.2)           # magia
s = tt(1.); poe(norm(sum(np.sin(2 * np.pi * h * s) for h in (587.3, 880, 1174.7, 1760))) * (s ** 1.5), 3.8, .13, 0, .6); sobe(4.05, .73, .40)
# ---- 4,8 s: pouso e tema
B = 4.8; boom(B, .95); poe(prato(), B, .26, .2, .5)
for ac, q, d in (([38, 50, 57, 62], 0, .72), ([38, 50, 57, 65], .75, .23), ([34, 46, 58, 62, 65], 1., .48)): poe(metal(ac, d), B + q, .46, 0, .5)
for m, q, d in ((69, 0, .36), (69, .375, .12), (74, .5, .48), (77, 1., .24), (76, 1.25, .24)): poe(metal([m, m - 12], d, 1.3), B + q, .42, .1, .6)
for k in range(12): poe(baixo((26, 26, 34)[int(k // 4)] + 12 * (k % 2), .115), B + k * .125, .34, 0, .05); poe(caixa(.1), B + k * .125, .10 + .05 * (k % 4 == 2), .3, .2)
for k in range(3): poe(bumbo(), B + k * .5, .62, 0, .1); poe(caixa(), B + .25 + k * .5, .42, 0, .4)
# ---- 6,3 a 7,3 s: ataque
sobe(6.3, 1.0, .55, 300, 8500); boom(6.3, .5)
for i, (m, p) in enumerate(((62, -.8), (65, -.3), (69, .3), (74, .8))): s = tt(.95); poe(filtra(2 * ((np.cumsum(f(m) * 2 ** (1.0 * (s / .95) ** 2)) / SR) % 1) - 1, 200, 3200) * (s / .95) ** 1.2, 6.33, .11, p, .5); poe(sopro(.4, 3500, 900, 1, .5) * np.exp(-tt(.4) / .14), 6.32 + i * .06, .26, p, .4)
for k in range(16): poe(caixa(.12), 6.3 + k * .0625, .10 + .022 * k, 0, .2)
poe(metal([33, 45, 57, 61, 64], .95), 6.3, .42, 0, .4)
# ---- 7,3 s: impacto, respiro, explosao em re maior
boom(7.3, .9); poe(norm(rng.normal(0, 1, 3000)) * np.exp(-np.arange(3000) / 500), 7.3, .55, 0, .3)
B = 7.55; boom(B, 1.); poe(prato(3.), B, .36, 0, .6); s = tt(1.6); poe(sopro(1.6, 6500, 900, .7, .9) * np.exp(-s / .5), B, .30, .2, .6)
for ac, q, d in (([38, 50, 57, 62, 66], 0, .49), ([43, 55, 59, 62, 67], .5, .49), ([38, 50, 57, 62, 66, 69], 1., 1.45)): poe(metal(ac, d, .8), B + q, .48, 0, .55); poe(pad([m + 12 for m in ac[2:]], d + .1, .05, .15 if q < 1 else .7, 0, True), B + q, .34, rev=.8)
for m, q, d in ((69, 0, .24), (74, .25, .24), (78, .5, .24), (79, .75, .24), (81, 1., 1.4)): poe(metal([m, m - 12], d, 1.2), B + q, .44, 0, .7)
boom(8.55, .85); poe(prato(3.), 8.55, .34, -.1, .6)
for k in range(8): poe(baixo((26, 31)[k // 4] + 12 * (k % 2), .115), B + k * .125, .34, 0, .05)
for q in (0, .5, 1., 1.25, 1.5): poe(bumbo(), B + q, .6, 0, .1)
for q in (.25, .75, .875, 1.): poe(caixa(), B + q, .42, 0, .4)
s = tt(1.4); poe(norm(sum(np.sin(2 * np.pi * h * s) * np.exp(-s / (.5 / k)) / k for k, h in enumerate((1174.7, 1760, 2960, 4699), 1))), 8.55, .16, .3, 1.)

# reverb estereo por convolucao
n = int(2.6 * SR); T = np.arange(n) / SR; ir = np.stack([filtra(rng.normal(0, 1, n), 180, 6500, 1) * np.exp(-T / .52) * np.minimum(T / .012, 1) for _ in (0, 1)], 1); ir /= np.sqrt((ir ** 2).sum(0))
L = 1 << int(np.ceil(np.log2(len(molh) + n))); rev = np.fft.irfft(np.fft.rfft(molh, L, axis=0) * np.fft.rfft(ir, L, axis=0), L, axis=0)[:len(molh)]
g = np.ones(len(seco)); T = np.arange(len(g)) / SR; g[(T >= 7.42) & (T < 7.55)] = .15   # respiro antes da explosao
mix = (seco + rev * .55) * np.convolve(g, np.ones(480) / 480, "same")[:, None]
mix = np.tanh(mix[:N] * .72) ; mix *= .93 / np.abs(mix).max()
T = np.arange(N) / SR; mix *= (np.minimum(T / .15, 1) * np.clip((10 - T) / .45, 0, 1))[:, None]
with wave.open("audio.wav", "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype("<i2").tobytes())
for a, b in ((0, 1.35), (1.35, 2.3), (2.3, 4.7), (4.8, 6.3), (6.3, 7.3), (7.43, 7.54), (7.55, 9.5)):
    k = mix[int(a * SR):int(b * SR)]; print(f"{a:>4}-{b:<4} rms {20*np.log10(np.sqrt((k**2).mean())+1e-9):6.1f} dB  pico {np.abs(k).max():.2f}")
