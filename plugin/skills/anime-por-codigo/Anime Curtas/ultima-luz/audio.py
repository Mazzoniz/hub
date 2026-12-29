"""Trilha e efeitos de "A Última Luz", 100% sintetizados (sem amostras). Gera audio.wav de 10 s."""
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

# Quase nada: quarto, relogio, corpo do homem, um rangido e um piano que nao resolve
def piano(m, d=3.2, g=1.):
    t = tt(d); return g * sum(np.sin(2 * np.pi * f(m) * k * (1 + .0004 * k * k) * t + k) * np.exp(-t * (.9 + .55 * k)) / k ** 1.35 for k in range(1, 9)) * np.minimum(t / .006, 1) * np.clip((d - t) / .2, 0, 1)
def folego(q, d, g, a, b):                # respiracao: ruido em formantes, abre e fecha
    s = tt(d); n = rng.normal(0, 1, len(s)); x = sum(filtra(n, c * .8, c * 1.25, 2) * k for c, k in ((a, 1.), (b, .6), (b * 2.1, .3))); poe(norm(x) * np.sin(np.pi * (s / d) ** .8) ** 1.6, q, g, -.15, .25)
def pano(q, d, g): s = tt(d); poe(norm(filtra(rng.normal(0, 1, len(s)), 700, 4200) * np.interp(s, np.linspace(0, d, 9), rng.random(9) * np.hanning(9))), q, g, -.1, .2)
CL = 8.80
s = tt(10.); poe(filtra(rng.normal(0, 1, (len(s), 2)), 60, 420), 0, .050, rev=.1)                       # quarto
z = tt(CL); poe(sum(np.sin(2 * np.pi * 60 * k * z) * a for k, a in ((1, .5), (2, 1.), (4, .35), (6, .2))) * np.minimum(z / .4, 1), 0, .0065, .2, .1)   # zumbido da lampada
for i, q in enumerate(np.arange(.35, CL, 1.)):                                                         # relogio longe; para no susto e volta
    s = tt(.09); poe(filtra(rng.normal(0, 1, len(s)), *((1500, 4200) if i % 2 else (1100, 3300))) * np.exp(-s / .006), q, .085, .6, .9)
folego(.30, .75, .055, 900, 2100); folego(1.08, .95, .080, 520, 1300)
# rangido em 2,33 s: madeira prende e solta
d = .62; s = tt(d); fr = 95 + 70 * np.sin(np.pi * (s / d) ** .7) + 14 * np.sin(2 * np.pi * 5 * s); fase = np.cumsum(fr) / SR; p = np.diff(np.floor(fase), prepend=0) * (1 + .5 * rng.normal(0, 1, len(s)))
x = sum(filtra(p, c * .93, c * 1.07, 3) * k for c, k in ((430, 1.), (870, .9), (1510, .7), (2650, .35))); poe(norm(x) * np.sin(np.pi * s / d) ** .7, 2.33, .20, .65, 1.1)
folego(2.82, .42, .085, 1000, 2400); pano(2.80, .5, .035)
for q, m, g in ((3.12, 62, .10), (3.12, 69, .08), (3.56, 74, .12)): poe(piano(m), q, g, -.2, 1.1)       # esperanca
poe(pad([50, 57, 62], 2.6, 1.2, 1.2, 700), 3.1, .060, rev=.9)
for k, g in ((5.18, .05), (5.22, .035), (5.34, .05), (5.42, .03)): n = tt(.03); poe(filtra(rng.normal(0, 1, len(n)), 1800, 8000) * np.exp(-n / .004), k, g * 1.3, .1, .3)   # lampada falha
for q, m, g in ((5.30, 58, .10), (5.30, 65, .07)): poe(piano(m), q, g, .2, 1.1)                         # vazio
folego(6.98, .95, .095, 480, 1150); pano(7.05, .7, .030)                                              # o ar sai: ele aceita
for q, m, g in ((6.95, 55, .10), (7.45, 62, .07), (7.95, 60, .06)): poe(piano(m), q, g, -.1, 1.1)
pano(8.0, .5, .050); n = tt(.05); poe(filtra(rng.normal(0, 1, len(n)), 2500, 9000) * np.exp(-n / .01), 8.55, .03, .15, .2)
for q, g, a in ((CL - .03, .22, 2300), (CL, .32, 1400)): n = tt(.08); poe((filtra(rng.normal(0, 1, len(n)), a * .6, a * 2.4) + .6 * np.sin(2 * np.pi * a * n)) * np.exp(-n / .007), q, g, .15, .5)   # clique
poe(piano(50, 1.4, 1.), 9.30, .055, 0, .8)

# reverb estereo por convolucao
n = int(2.6 * SR); T = np.arange(n) / SR; ir = np.stack([filtra(rng.normal(0, 1, n), 180, 6500, 1) * np.exp(-T / .52) * np.minimum(T / .012, 1) for _ in (0, 1)], 1); ir /= np.sqrt((ir ** 2).sum(0))
L = 1 << int(np.ceil(np.log2(len(molh) + n))); rev = np.fft.irfft(np.fft.rfft(molh, L, axis=0) * np.fft.rfft(ir, L, axis=0), L, axis=0)[:len(molh)]
g = np.ones(len(seco)); T = np.arange(len(g)) / SR; g = np.where(T > CL + .02, np.where(T < 9.28, .10 + .5 * np.exp(-(T - CL - .02) / .05), 1.), 1.)
mix = (seco + rev * .55) * np.convolve(g, np.ones(960) / 960, "same")[:, None]; mix = mix[:N]; mix = np.tanh(mix * (.55 / np.abs(mix).max()) * 1.5); mix *= .60 / np.abs(mix).max()
T = np.arange(N) / SR; mix *= (np.minimum(T / .3, 1) * np.clip((10 - T) / .35, 0, 1))[:, None]
with wave.open("audio.wav", "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype("<i2").tobytes())
for a, b in ((0, 2.3), (2.33, 2.95), (3, 5), (5, 6.9), (6.95, 8), (8.75, 8.9), (8.95, 9.25), (9.3, 9.8)):
    k = mix[int(a * SR):int(b * SR)]; print(f"{a:>4}-{b:<4} rms {20*np.log10(np.sqrt((k**2).mean())+1e-9):6.1f} dB  pico {np.abs(k).max():.2f}")
