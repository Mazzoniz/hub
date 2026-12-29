"""Trilha e efeitos de "Não Apague a Luz", 100% sintetizados (sem amostras). Gera audio.wav de 10 s."""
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


OFF = (5.2, 4.8, 4.45, 4.05, 3.55, 3.05, 2.5)
# ---- zumbido das lampadas: vai sumindo com elas
t = tt(5.2); luz = sum((t < q) * (1 if i else .6 + .4 * (np.sin(2 * np.pi * 13 * t) > -.3)) for i, q in enumerate(OFF)) / 7
hum = sum(np.sin(2 * np.pi * 60 * k * t + k) / k ** .7 for k in (1, 2, 3, 4, 5, 7, 10, 14)); poe(norm(hum) * (.25 + .75 * luz) * np.minimum(t / .4, 1) * np.where(t > 5.17, (5.2 - t) / .03, 1), 0, .15, 0, .25)
t = tt(8.17); poe(filtra(rng.normal(0, 1, (len(t), 2)), 60, 300, 1) * np.minimum(t / .5, 1)[:, None], 0, .14, rev=.2); poe(filtra(rng.normal(0, 1, (len(t), 2)), 3000, 11000, 1), 0, .012, rev=0)     # ar e fita
for i in range(12): poe(filtra(rng.normal(0, 1, 9600), 90, 900) * np.exp(-tt(.2) / .022), .25 + i * .436, .55, (-1) ** i * .15, .5); poe(filtra(rng.normal(0, 1, 4800), 1200, 5000) * np.exp(-tt(.1) / .01), .29 + i * .436, .10, (-1) ** i * .15, .6)
s = tt(5.2); poe(pad([24, 25, 31], 5.2, 2.5, .03, 420) * ((s / 5.2) ** 1.5)[:, None], 0, .55, rev=.5)
s = tt(2.7); poe(pad([85, 86, 91, 92], 2.7, 2.2, .03, 6000) * ((s / 2.7) ** 1.7)[:, None], 2.5, .20, rev=.9)
for k, q in enumerate(OFF[::-1]):           # cada lampada que apaga, mais perto
    g = .30 + .115 * k; n = tt(.5); poe(filtra(rng.normal(0, 1, len(n)), 120, 2600 + 500 * k) * np.exp(-n / .02), q, 1.1 * g, 0, 1.2); b = tt(1.2); poe(np.tanh(1.6 * np.sin(2 * np.pi * np.cumsum(44 + 60 * np.exp(-b / .04)) / SR)) * np.exp(-b / .22), q, .9 * g, 0, .5)
    poe(sum(np.sin(2 * np.pi * h * b) * np.exp(-b / .12) for h in (413, 1127, 1871)) / 3, q, .30 * g, .1, 1.3); z = tt(.14); poe(filtra(np.sign(np.sin(2 * np.pi * 120 * z)), 800, 6000) * (rng.random(len(z)) > .4), q - .15, .10 * g, 0, .3)
poe(pad([49, 50, 55, 56], .34, .005, .1, 4200), 4.45, .34, rev=.6)
# ---- 5,2 a 7,7 s: escuro
def ar(q, d, a, b, g): s = tt(d); poe(sopro(d, a, b, 1, .55) * np.sin(np.pi * s / d) ** 1.6, q, g, 0, .15)
ar(5.28, .36, 900, 1900, .20); ar(5.68, .42, 1500, 700, .22); ar(6.15, .4, 900, 2100, .16); ar(6.6, .5, 1500, 600, .16)
for q, g in ((5.55, .5), (5.63, .35), (5.78, .5), (5.83, .35), (5.94, .8), (6.36, .5), (6.51, .8)): s = tt(.04); poe(filtra(rng.normal(0, 1, len(s)), 1500, 8000) * np.exp(-s / .004), q, g, .2, .3)
for i, q in enumerate((5.4, 5.62, 6.2, 6.42, 6.95, 7.15, 7.45, 7.62)): poe(taiko(40, .4), q, (.38, .24)[i % 2] + .02 * i, 0, .05)
s = tt(.9); cr = np.sign(np.sin(2 * np.pi * np.cumsum(28 + 34 * np.sin(np.pi * s / .9) + 5 * rng.normal(0, 1, len(s))) / SR)); poe(filtra(np.diff(cr, prepend=0), 300, 2600) * np.sin(np.pi * s / .9), 6.45, 1.1, .3, .8)      # rangido no teto
s = tt(1.3); poe(filtra(rng.normal(0, 1, len(s)), 350, 1300) * (.5 + .5 * np.sign(np.sin(2 * np.pi * 27 * s))) * np.sin(np.pi * s / 1.3), 6.4, .16, 0, .7)     # garganta
for k in range(5):
    q = 7.24 + k * .08
    for j in range(4): s = tt(.05); poe(filtra(rng.normal(0, 1, len(s)), 500, 6500) * np.exp(-s / .0045), q + rng.uniform(0, .03), .6, rng.uniform(-.4, .4), .5)
# ---- 7,72 a 8,17 s: ataque
d = .45; s = tt(d); g = np.zeros(len(s))
for fr, a in ((620, 1.), (655, .9), (931, .8), (1240, .6)): ph = np.cumsum(fr * (1 + .55 * s / d) * (1 + .05 * np.sin(2 * np.pi * 31 * s) + .03 * filtra(rng.normal(0, 1, len(s)), 20, 200))) / SR; g += a * (2 * (ph % 1) - 1)
g = norm(g) + .8 * norm(filtra(rng.normal(0, 1, len(s)), 900, 7000)); g = sum(filtra(g, c * .8, c * 1.25, 2) * k for c, k in ((950, 1.), (1700, 1.), (3100, .9), (4800, .5))); e = np.minimum(s / .012, 1) * (.75 + .25 * s / d)
poe(np.tanh(2.6 * norm(g)) * e, 7.72, .62, 0, .25); b = np.tanh(2 * np.sin(2 * np.pi * np.cumsum(70 - 60 * s) / SR)); poe(b * e, 7.72, .55, 0, .1); poe(pad([37, 38, 43, 44, 61, 62, 67, 68], d, .005, .01, 7000), 7.72, .55, rev=.1)
s = tt(.09); poe(filtra(rng.normal(0, 1, len(s)), 200, 9000) * np.minimum((.09 - s) / .01, 1), 8.17, .16, 0, 0)
# ---- 8,8 s: titulo
seco[int(8.27 * SR):] = 0; molh[int(8.27 * SR):] = 0
s = tt(1.2); poe(np.sin(2 * np.pi * 36.7 * s) * np.minimum(s / .05, 1) * np.exp(-s / .5), 8.8, .5, 0, .2); s = tt(.72); poe(norm(sum(np.sin(2 * np.pi * 60 * k * s) / k for k in (2, 4, 6, 10))) * np.minimum(s / .02, 1), 8.8, .07, 0, .2)
n = tt(.3); poe(filtra(rng.normal(0, 1, len(n)), 200, 5000) * np.exp(-n / .012), 9.52, 1., 0, 1.); s = tt(.5); poe(np.tanh(1.8 * np.sin(2 * np.pi * np.cumsum(34 + 60 * np.exp(-s / .05)) / SR)) * np.exp(-s / .25), 9.52, .85, 0, .2)
s = tt(.42); poe(sopro(.42, 2600, 1100, 1, .5) * np.sin(np.pi * s / .42) * (.5 + .5 * np.sin(2 * np.pi * 7 * s) ** 2), 9.56, .20, -.5, .2)

# reverb estereo por convolucao
n = int(2.6 * SR); T = np.arange(n) / SR; ir = np.stack([filtra(rng.normal(0, 1, n), 180, 6500, 1) * np.exp(-T / .52) * np.minimum(T / .012, 1) for _ in (0, 1)], 1); ir /= np.sqrt((ir ** 2).sum(0))
L = 1 << int(np.ceil(np.log2(len(molh) + n))); rev = np.fft.irfft(np.fft.rfft(molh, L, axis=0) * np.fft.rfft(ir, L, axis=0), L, axis=0)[:len(molh)]
T = np.arange(len(seco)) / SR; g = np.where(T < 8.18, .6, np.where(T < 8.78, 0., .5))
mix = seco + rev * g[:, None]
mix = np.tanh(mix[:N] * .85) ; mix *= .93 / np.abs(mix).max()
T = np.arange(N) / SR; mix *= (np.minimum(T / .15, 1) * np.clip((10 - T) / .45, 0, 1))[:, None]
with wave.open("audio.wav", "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype("<i2").tobytes())
for a, b in ((0, 2.5), (2.5, 4.4), (4.45, 5.2), (5.25, 6.4), (6.4, 7.7), (7.72, 8.17), (8.3, 8.75), (8.8, 9.5), (9.52, 9.9)):
    k = mix[int(a * SR):int(b * SR)]; print(f"{a:>4}-{b:<4} rms {20*np.log10(np.sqrt((k**2).mean())+1e-9):6.1f} dB  pico {np.abs(k).max():.2f}")
