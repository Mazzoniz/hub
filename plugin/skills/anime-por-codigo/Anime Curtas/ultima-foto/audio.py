"""Trilha e efeitos de "A Última Foto", 100% sintetizados (sem amostras). Gera audio.wav de 10 s."""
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


def vibra(ms, d=2.4):
    t = tt(d); return norm(sum((np.sin(2 * np.pi * f(m) * t) + .28 * np.sin(2 * np.pi * 4 * f(m) * t) * np.exp(-t / .12)) * (1 + .3 * np.sin(2 * np.pi * 5.2 * t)) for m in ms)) * np.exp(-t / .8) * np.minimum(t / .004, 1) * np.minimum((d - t) / .2, 1)
def contrabaixo(m, d=.75):
    t = tt(d); fr = f(m) * (1 + .012 * np.exp(-t / .03)); ph = 2 * np.pi * np.cumsum(fr) / SR; return np.tanh(1.5 * (np.sin(ph) + .45 * np.sin(2 * ph) * np.exp(-t / .2) + .2 * np.sin(3 * ph) * np.exp(-t / .08))) * np.exp(-t / .4) * np.minimum(t / .006, 1) * np.minimum((d - t) / .05, 1)
def piano(ms, d=2.):
    t = tt(d); return norm(sum(sum(np.sin(2 * np.pi * f(m) * k * (1 + .0004 * k * k) * t + k) * np.exp(-t * (.9 + .45 * k)) / k ** 1.1 for k in range(1, 10)) for m in ms) + filtra(rng.normal(0, 1, len(t)), 200, 2500) * np.exp(-t / .012) * .6)
def tique(g=1.): t = tt(.09); return (np.sin(2 * np.pi * 2600 * t) + .7 * np.sin(2 * np.pi * 4170 * t)) * np.exp(-t / .008) * g
def obturador(q, g=1.):
    for a, b in ((0, 1.), (.055, .7), (.08, .45)): t = tt(.06); poe(filtra(rng.normal(0, 1, len(t)), 900, 7000) * np.exp(-t / .007), q + a, .8 * g * b, .1, .3)
def flash(q, g=1.):
    obturador(q, g); t = tt(.5); poe(filtra(rng.normal(0, 1, len(t)), 200, 9000) * np.exp(-t / .05), q, .9 * g, 0, .6); t = tt(1.6); poe(np.tanh(1.7 * np.sin(2 * np.pi * np.cumsum(38 + 70 * np.exp(-t / .07)) / SR)) * np.exp(-t / .4), q, .7 * g, 0, .3)
    t = tt(.95); poe(np.sin(2 * np.pi * np.cumsum(3800 + 5200 * (t / .95) ** 1.5) / SR) * np.minimum(t / .1, 1) * np.minimum((.95 - t) / .2, 1), q + .1, .018 * g, .3, .5)
# ---- chuva
t = tt(10.); ch = filtra(rng.normal(0, 1, (len(t), 2)), 700, 9000, 1.) * .5 + filtra(rng.normal(0, 1, (len(t), 2)), 90, 500, 1.) * .8
vol = np.interp(t, [0, .5, 2.25, 2.4, 5.9, 6.3, 8.5, 9.2, 10], [0, 1, 1, .22, .22, .3, .05, .5, .6]); poe(ch * vol[:, None], 0, .16, rev=.15)
for i in range(60): q = rng.uniform(.1, 2.3); s = tt(.05); poe(np.sin(2 * np.pi * rng.uniform(900, 2600) * s * (1 + 3 * s)) * np.exp(-s / .008), q, rng.uniform(.02, .07), rng.uniform(-.9, .9), .5)
s = tt(2.3); poe(filtra(rng.normal(0, 1, len(s)), 35, 160, 2) * np.exp(-((s - .9) / .6) ** 2) * 2, 0, .5, -.4, .8)          # trovao
# ---- 0 a 2,3 s: jazz noturno
for q, m in ((.1, 38), (.65, 41), (1.2, 45), (1.75, 49)): poe(contrabaixo(m), q, .55, -.1, .25)
poe(vibra([65, 69, 73, 76]), .1, .26, .3, .9); poe(vibra([64, 68, 73, 77]), 1.2, .26, .35, .9); poe(vibra([81]), 1.75, .12, -.3, 1.2)
for q in (.65, 1.475, 1.75): s = tt(.4); poe(filtra(rng.normal(0, 1, len(s)), 4000, 12000) * np.exp(-s / .1), q, .10, .4, .3)
# ---- 2,3 a 5,9 s: o fio vermelho
for q, ms, g in ((2.3, [26, 38, 45], .6), (3.15, [27, 39, 46], .6), (3.85, [28, 40, 47], .65), (4.45, [29, 41, 48], .7), (5.12, [30, 42, 48, 54], .8)): poe(piano(ms), q, .62 * g, 0, .6); poe(vibra([ms[0] + 48, ms[0] + 55, ms[0] + 59], 1.2), q, .16, .4, .9); obturador(q, .28)
for q, d, p in ((2.78, .37, -.6), (3.5, .35, .6), (4.15, .3, -.6), (4.78, .34, .6)): s = tt(d); poe(sopro(d, 500, 3200, 1, .5) * np.sin(np.pi * s / d) ** 2, q, .26, p, .4)
q = 2.3; k = 0
while q < 6.35: poe(tique(), q, .20 + .02 * k, (-1) ** k * .3, .5); q += .35 if q < 4.4 else .175 if q < 5.4 else .0875 if q < 5.9 else .45; k += 1
s = tt(3.6); poe(norm(sum(np.sin(2 * np.pi * np.cumsum(f(m) * 2 ** (.33 * (s / 3.6) ** 2)) / SR) for m in (62, 63, 69))) * (s / 3.6) ** 2, 2.3, .13, 0, .6)
s = tt(.8); poe(sopro(.8, 200, 6000, 1.4, .5) * (s / .8) ** 3 , 5.12, .5, 0, .3)
# ---- 5,9 a 8,5 s: ele esta atras de voce
poe(pad([26, 27, 38], 2.6, .8, .1, 300), 5.9, .20, rev=.4)
s = tt(.7); poe(sopro(.7, 700, 1500, 1, .7) * np.sin(np.pi * s / .7) ** 2, 5.95, .10, .1, .3)
flash(6.7, .9)
for q in (7.0, 7.16, 7.42, 7.58): poe(taiko(42, .5), q, .5, 0, .1)
flash(7.75, .8); poe(pad([61, 62, 67, 68], .5, .01, .3, 5200), 7.75, .30, rev=.7)
flash(8.2, 1.); poe(pad([61, 62, 67, 68, 73, 74], .32, .01, .02, 7000), 8.2, .5, rev=.4); poe(piano([25, 26, 37], 1.), 8.2, .6, 0, .3)
# ---- 8,5 a 10 s: a foto cai
s = tt(.2); poe(filtra(np.sign(np.sin(2 * np.pi * 118 * s)), 200, 2600) * np.minimum(s / .02, 1) * np.minimum((.2 - s) / .02, 1), 8.5, .16, 0, .3)
s = tt(.25); poe(filtra(rng.normal(0, 1, len(s)), 150, 2200) * np.exp(-s / .025), 8.71, .9, -.3, .5); poe(filtra(rng.normal(0, 1, len(s)), 400, 3500) * np.exp(-s / .015), 8.80, .35, -.3, .5)
poe(contrabaixo(26, 1.1), 9.2, .75, 0, .3); poe(piano([38, 45], 1.5), 9.2, .35, 0, .6); poe(vibra([65, 69, 73, 76, 80], 1.6), 9.2, .34, .2, 1.)

# reverb estereo por convolucao
n = int(2.6 * SR); T = np.arange(n) / SR; ir = np.stack([filtra(rng.normal(0, 1, n), 180, 6500, 1) * np.exp(-T / .52) * np.minimum(T / .012, 1) for _ in (0, 1)], 1); ir /= np.sqrt((ir ** 2).sum(0))
L = 1 << int(np.ceil(np.log2(len(molh) + n))); rev = np.fft.irfft(np.fft.rfft(molh, L, axis=0) * np.fft.rfft(ir, L, axis=0), L, axis=0)[:len(molh)]
T = np.arange(len(seco)) / SR; g = np.where((T > 8.5) & (T < 8.7), .25, .6)
mix = seco + rev * g[:, None]
mix = np.tanh(mix[:N] * .95) ; mix *= .78 / np.abs(mix).max()
T = np.arange(N) / SR; mix *= (np.minimum(T / .15, 1) * np.clip((10 - T) / .45, 0, 1))[:, None]
with wave.open("audio.wav", "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype("<i2").tobytes())
for a, b in ((0, 2.3), (2.3, 5.1), (5.1, 5.9), (5.9, 6.65), (6.7, 7.3), (7.75, 8.5), (8.5, 9.15), (9.2, 9.9)):
    k = mix[int(a * SR):int(b * SR)]; print(f"{a:>4}-{b:<4} rms {20*np.log10(np.sqrt((k**2).mean())+1e-9):6.1f} dB  pico {np.abs(k).max():.2f}")
