"""Trilha e efeitos do curta, 100% sintetizados (sem amostras). Gera audio.wav de 10 s."""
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

# ---- 0 a 2,8 s: noite, vento, agua, koto
t = tt(5.1); ven = sopro(5.1, 420, 620, 1, .6) * (.55 + .45 * np.sin(2 * np.pi * .33 * t - .6)) * np.minimum(t / .8, 1) * np.where(t > 4.9, (5.1 - t) / .2, 1)
poe(ven, 0, .10, -.3, .4); poe(np.roll(ven, 9000), 0, .08, .4, .4)
poe(pad([26, 38, 45], 5.1, 1.2, .05, 420), 0, .16, rev=.5)
for q, m, g, p in ((.35, 74, .30, -.3), (.95, 69, .26, .25), (1.45, 70, .28, -.1), (2.05, 62, .34, .3), (2.06, 50, .30, -.2)):
    poe(corda(m), q, g, p, .8)
for q, fr in ((.7, 1480), (1.75, 1760), (2.5, 1320)):
    s = tt(.25); poe(np.sin(2 * np.pi * fr * s * (1 + .25 * s)) * np.exp(-s / .035), q, .05, rng.uniform(-.7, .7), 1.6)
# ---- 2,8 a 4,3 s: olho
for q, g in ((2.82, .55), (3.02, .35), (3.62, .6), (3.80, .4)): poe(taiko(44, .7), q, g, 0, .15)
s = tt(.35); poe(sopro(.35, 900, 3800, 1, .5) * np.sin(np.pi * s / .35) ** 2, 3.08, .10, 0, .6)          # abre
s = tt(1.6); g = sum(np.sin(2 * np.pi * h * s) * np.exp(-s / (.7 / k)) / k for k, h in enumerate((1174.7, 2637, 4186, 5919), 1)); poe(norm(g) * np.minimum(s / .004, 1), 3.80, .22, 0, 1.2)  # brilho
s = tt(2.28); poe(sopro(2.28, 180, 5200, 1.7, .45) * (s / 2.28) ** 2.6, 2.82, .26, 0, .3)                # tensao
s = tt(2.28); poe(norm(np.sin(2 * np.pi * np.cumsum(73.4 * 2 ** (2 * (s / 2.28) ** 2)) / SR) + .4 * np.sin(4 * np.pi * np.cumsum(73.4 * 2 ** (2 * (s / 2.28) ** 2)) / SR)) * (s / 2.28) ** 2, 2.82, .16, 0, .3)
# ---- 4,3 s: espada saindo da bainha
s = tt(.62); poe(sopro(.62, 2600, 7800, .8, .28) * np.minimum(s / .03, 1) * (1 - s / .62) ** .4, 4.31, .34, -.2, .5)
s = tt(1.0); a = sum(np.sin(2 * np.pi * h * s + k) * np.exp(-s / d) for k, (h, d) in enumerate(((3130, .30), (4270, .22), (5480, .18), (7120, .12), (8890, .08)))); poe(norm(a) * np.minimum(s / .01, 1), 4.34, .17, .3, .9)
poe(norm(a) * np.minimum(s / .004, 1), 4.78, .13, -.3, 1.)
for q in (4.30, 4.50, 4.70, 4.85, 4.96): poe(taiko(80 + 60 * (q - 4.3), .4), q, .30, 0, .2)
# ---- 5,1 s: o corte, e quase silencio
s = tt(.42); poe(sopro(.42, 7500, 500, .6, .7) * np.exp(-s / .10), 5.09, .95, .1, .5)
poe(taiko(52, 1.1), 5.10, .85, 0, .25); poe(norm(rng.normal(0, 1, 2400)) * np.exp(-np.arange(2400) / 380), 5.10, .5, 0, .4)
s = tt(1.1); poe((np.sin(2 * np.pi * 2349.3 * s) + .5 * np.sin(2 * np.pi * 2353.8 * s) + .3 * np.sin(2 * np.pi * 6270 * s) * np.exp(-s / .2)) * np.exp(-s / .45) * np.minimum(s / .01, 1), 5.30, .10, 0, 1.4)
s = tt(.55); poe(sopro(.55, 200, 4200, 1.4, .5) * (s / .55) ** 3, 5.55, .34, 0, .2)                      # puxada antes da explosao
# ---- 6,1 s: a noite se abre
B = 6.1
s = tt(2.4); sub = np.sin(2 * np.pi * np.cumsum(34 + 62 * np.exp(-s / .13)) / SR) * np.exp(-s / .75); poe(np.tanh(sub * 1.8), B, .80, 0, .1)
s = tt(2.2); poe(filtra(rng.normal(0, 1, len(s)), 50, 1500) * np.exp(-s / .38), B, 1.1, 0, .6); poe(sopro(2.2, 5200, 700, .7, .8) * np.exp(-s / .55), B, .34, .2, .7)
for q, g, h in ((0, 1., 50), (.75, .55, 60), (1.125, .5, 60), (1.5, .85, 52), (2.25, .5, 60), (2.4375, .4, 66), (2.625, .55, 60), (3.0, 1., 50)): poe(taiko(h, 1.5), B + q, .62 * g, rng.uniform(-.25, .25), .45)
for ac, q, d in (([38, 50, 57, 62, 65, 69], 0, 1.75), ([34, 46, 58, 62, 65, 70], 1.5, 1.75), ([38, 50, 57, 62, 66, 69, 74], 3.0, 2.2)):
    poe(pad(ac, d, .10 if q == 0 else .16, .30 if q < 3 else 1.3, 3400), B + q, .40, rev=.5); poe(pad([m + 12 for m in ac[3:]], d, .22, .4 if q < 3 else 1.3, 0, True), B + q, .34, rev=.8)
for i, m in enumerate((74, 77, 81, 86, 84, 81, 77, 81, 74, 77, 82, 86, 89, 86, 82, 77, 78)): poe(corda(m, 1.8, .7), B + i * .1875, .21 + (.1 if i % 4 == 0 else 0), (-1) ** i * .4, .7)
for q, m, g in ((0, 81, .5), (.75, 86, .55), (1.5, 89, .6), (2.25, 88, .5), (2.625, 86, .5), (3.0, 90, .65)): poe(corda(m, 2.2, .85), B + q, g * .55, 0, .9); poe(corda(m - 12, 2.2, .6), B + q, g * .5, 0, .7)

# reverb estereo por convolucao
n = int(2.6 * SR); T = np.arange(n) / SR; ir = np.stack([filtra(rng.normal(0, 1, n), 180, 6500, 1) * np.exp(-T / .52) * np.minimum(T / .012, 1) for _ in (0, 1)], 1); ir /= np.sqrt((ir ** 2).sum(0))
L = 1 << int(np.ceil(np.log2(len(molh) + n))); rev = np.fft.irfft(np.fft.rfft(molh, L, axis=0) * np.fft.rfft(ir, L, axis=0), L, axis=0)[:len(molh)]
# quase silencio entre o corte e a explosao
g = np.ones(len(seco)); T = np.arange(len(g)) / SR; g *= 1 - .8 * np.clip((T - 5.12) / .1, 0, 1) * (T < B - .5) - 0; g[(T >= B - .5) & (T < B)] = np.interp(T[(T >= B - .5) & (T < B)], [B - .5, B - .02], [.2, .75])
mix = seco + rev * .62 * g[:, None]
mix = np.tanh(mix[:N] * 1.05) ; mix *= .93 / np.abs(mix).max()
T = np.arange(N) / SR; mix *= (np.minimum(T / .15, 1) * np.clip((10 - T) / .45, 0, 1))[:, None]
with wave.open("audio.wav", "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype("<i2").tobytes())
for a, b in ((0, 2.8), (2.8, 4.3), (4.3, 5.1), (5.1, 5.35), (5.4, 6.05), (6.1, 7.5), (7.5, 9.5)):
    k = mix[int(a * SR):int(b * SR)]; print(f"{a:>4}-{b:<4} rms {20*np.log10(np.sqrt((k**2).mean())+1e-9):6.1f} dB  pico {np.abs(k).max():.2f}")
