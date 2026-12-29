"""Trilha e efeitos de "Última Ficha", 100% sintetizados (sem amostras). Gera audio.wav de 30 s."""
import numpy as np, wave
SR = 48000; N = SR * 30; rng = np.random.default_rng(7)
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

def chip(m, d, duty=.5, g=1.):          # onda quadrada de fliperama
    t = tt(d); fr = f(m) * (1 + .004 * np.sin(2 * np.pi * 5.5 * t) * np.minimum(t / .25, 1)); s = np.where((np.cumsum(fr) / SR) % 1 < duty, 1., -1.)
    return filtra(s, 80, 6500) * np.minimum(t / .004, 1) * (.45 + .55 * np.exp(-t / .18)) * np.clip((d - t) / .02, 0, 1) * g
def sino(m, d=1.8): t = tt(d); return sum(np.sin(2 * np.pi * f(m) * k * t) * np.exp(-t / (.55 / k)) * a for k, a in ((1, 1.), (2.76, .35), (5.4, .15))) * np.minimum(t / .002, 1)
def passo(q, g, pan=0., grama=False): s = tt(.16); poe(filtra(rng.normal(0, 1, len(s)), *((1200, 7000) if grama else (90, 900))) * np.exp(-s / (.045 if grama else .025)), q, g, pan, .15 if grama else .6)
def rugido(q, d, g):
    s = tt(d); x = sum(filtra(2 * ((np.cumsum(f(m) * (1 + .25 * np.sin(np.pi * s / d) + .03 * np.sin(2 * np.pi * 23 * s))) / SR) % 1) - 1, 40, 2600) for m in (28, 33.4, 40.3)) + filtra(rng.normal(0, 1, len(s)), 200, 2500)
    x = np.round(np.tanh(x * 1.6) * 7) / 7; poe(norm(x) * np.minimum(s / .05, 1) * np.clip((d - s) / .3, 0, 1), q, g, .2, .5)
def bateria(B, n, g=1.):               # n batidas a 120 bpm
    for k in range(n * 4):
        q = B + k * .125
        if k % 8 in (0, 3, 6): poe(bumbo(), q, .62 * g, 0, .05)
        if k % 8 == 4: poe(caixa(), q, .48 * g, 0, .35)
        poe(prato(.12), q, (.16 if k % 2 else .10) * g, .3, .1)
def graves(B, notas):                  # colcheias em oitava, 1 s por nota
    for i, m in enumerate(notas):
        for k in range(8): poe(baixo(m + 12 * (k % 2), .115), B + i + k * .125, .34, 0, .05)
def melodia(B, ns, g=.16, duty=.25, rev=.4):
    for m, q, d in ns: poe(chip(m, d, duty), B + q, g, .1, rev); poe(chip(m - 12, d, .5), B + q, g * .5, -.3, rev)

# 0-3 fliperama abandonado
poe(pad([28, 40, 47], 6.2, .8, .6, 420), 0, .26, rev=.5); s = tt(6.); poe(filtra(np.sign(np.sin(2 * np.pi * 60 * s)), 100, 900) * (.6 + .4 * np.sin(2 * np.pi * .4 * s)) * np.clip((6 - s) / .5, 0, 1), 0, .018, .4, .3)
for k in range(5): passo(.25 + k * .5, .34, -.5 + k * .15)
for q in (.7, .95, 1.1): s = tt(.12); poe(filtra(np.sign(np.sin(2 * np.pi * 120 * s)) * rng.random(len(s)), 800, 6000) * np.exp(-s / .03), q, .12, .3, .5)
for i, m in enumerate((64, 71, 76, 83)): poe(chip(m, .11), 1.55 + i * .09, .11, .4, .6)
# 3-4,5 pedido do Teo, letra por letra
for k in range(20): poe(chip(88 if k % 3 else 91, .025), 3.35 + k * .0325 * 1.0, .07, .3, .2)
for i, m in enumerate((76, 74, 71)): poe(chip(m, .24, .125), 3.0 + i * .12, .09, -.2, .5)
# 4,5-6 rosto: tema da lembranca na caixinha
TEMA = ((71, 0), (76, .25), (79, .5), (78, .75), (74, 1.), (71, 1.25))
for m, q in TEMA: poe(sino(m), 4.5 + q, .15, .2, 1.)
# 6-7,5 ficha
for k in range(6): poe(sino(98 + k % 2, .25), 6.05 + k * .13, .045 + .008 * k, (-1) ** k * .4, .6)
sobe(6.3, 1.2, .30); poe(sino(91, 1.4), 7.14, .26, 0, .8); s = tt(.12); poe(filtra(rng.normal(0, 1, len(s)), 500, 5000) * np.exp(-s / .02), 7.14, .5, 0, .4)
for i, m in enumerate((76, 80, 83, 88, 92, 95)): poe(chip(m, .07), 7.16 + i * .055, .14, 0, .5)
# 7,5-12 o mundo
boom(7.5, .55); poe(prato(3.), 7.5, .22, 0, .6); s = tt(4.6); poe(sopro(4.6, 500, 900, 1, .8) * np.minimum(s / .5, 1) * np.clip((4.6 - s) / .6, 0, 1), 7.5, .06, 0, .3)
for i, ac in enumerate(([43, 55, 62, 67, 71], [48, 55, 64, 67, 74], [50, 57, 62, 66, 69])): poe(pad(ac, 1.6, .15, .3, 2600), 7.5 + i * 1.5, .34, rev=.7); poe(pad(ac[2:], 1.6, .3, .3, 0, True), 7.5 + i * 1.5, .20, rev=.8)
melodia(7.5, ((71, 0, .24), (74, .25, .24), (79, .5, .7), (78, 1.25, .24), (76, 1.5, .48), (74, 2., .24), (76, 2.25, .7), (78, 3., .48), (74, 3.5, .24), (81, 3.75, .7)), .12)
for k in range(4): passo(10.2 + k * .5, .16, -.2 + k * .1, True)
# 12-15 monstro e golpe
boom(12., .7); s = tt(1.1); poe(filtra(rng.normal(0, 1, len(s)), 30, 320) * np.exp(-s / .5) * 2, 12, .7, .4, .4); rugido(12.85, 1.05, .52)
for k in range(8): poe(taiko(52, .6), 12 + k * .25, .34 + .03 * k, (-1) ** k * .3, .3); poe(metal([28, 40, 41], .11), 12 + k * .25, .22, 0, .3)
sobe(13.7, .72, .42); poe(metal([28, 40, 46], .4), 14., .4, 0, .4); boom(14.42, .95); poe(norm(rng.normal(0, 1, 3000)) * np.exp(-np.arange(3000) / 500), 14.42, .5, 0, .3)
for i, m in enumerate((79, 75, 71, 67, 63, 59)): poe(chip(m, .07), 14.44 + i * .07, .16, -.4, .5)
# 15-17 lembranca, desafina e apaga
poe(pad([55, 62, 66, 71], 2.0, .1, .6, 1500), 15, .20, rev=.8)
for i, (m, q) in enumerate(TEMA): z = sino(m - .5 * max(0, i - 3)); poe(z if i < 4 else np.round(z * 4) / 4, 15.05 + q * 1.1, .24 - .03 * max(0, i - 3), -.1, 1.)
for k in range(26): poe(chip(60 + rng.integers(0, 36), .03), 15.95 + k * .032, .05, rng.uniform(-.8, .8), .5)
# 17-18,5 lamina
sobe(17., .8, .42, 300, 9000); s = tt(.7); poe(norm(sopro(.7, 700, 5200, .4, .5)) * np.exp(-s / .22), 17.78, .5, -.5, .6); s = tt(5.); poe(filtra(2 * ((55 * s + .02 * np.sin(2 * np.pi * 7 * s)) % 1) - 1, 80, 1200) * np.minimum(s / .05, 1) * np.clip((5 - s) / .2, 0, 1), 17.8, .085, -.3, .2)
boom(17.8, .5); poe(metal([40, 52, 59, 64], .6), 17.8, .38, 0, .5)
for k in range(8): poe(caixa(.12), 18 + k * .0625, .14 + .03 * k, 0, .2)
# 18,5-22,75 perseguicao
boom(18.5, .6); poe(prato(), 18.5, .28, 0, .5); bateria(18.5, 8); graves(18.5, (28, 24, 31, 26))
for i, ac in enumerate(([40, 52, 59, 64], [36, 48, 55, 64], [43, 55, 59, 67], [38, 50, 57, 66])): poe(metal(ac, .42), 18.5 + i, .30, 0, .4); poe(metal(ac, .2), 18.5 + i + .625, .24, 0, .4)
melodia(18.5, ((71, 0, .24), (76, .25, .24), (79, .5, .36), (78, .875, .12), (76, 1., .36), (79, 1.375, .12), (84, 1.5, .48), (83, 2., .36), (79, 2.375, .12), (74, 2.5, .24), (79, 2.75, .24), (81, 3., .24), (78, 3.25, .24), (81, 3.5, .24), (86, 3.75, .24)), .19)
s = tt(2.); poe(filtra(rng.normal(0, 1, len(s)), 2500, 9000) * (.6 + .4 * np.sign(np.sin(2 * np.pi * 27 * s))) * np.clip((2 - s) / .1, 0, 1), 20, .10, -.6, .3)   # lamina riscando
rugido(21.9, .7, .30); sobe(22.0, .72, .5, 300, 9000)
# 22,75 impacto, respiro, quebra
boom(22.75, .9); poe(sopro(.25, 7000, 900, 1, .5), 22.75, .5, 0, .3); B = 23.; boom(B, 1.); poe(prato(3.), B, .36, 0, .6)
for k in range(34): q = rng.random() ** 1.6 * 1.7; poe(sino(rng.choice([79, 83, 86, 91, 95, 98]), .5), B + q, .06, rng.uniform(-.9, .9), .7)
for ac, q, d in (([43, 55, 62, 67, 71], 0, .98), ([48, 55, 64, 67, 72], 1., .48), ([50, 57, 62, 66, 74], 1.5, .95)): poe(metal(ac, d, .8), B + q, .42, 0, .5); poe(pad([m + 12 for m in ac[2:]], d + .1, .05, .2, 0, True), B + q, .30, rev=.8)
melodia(B, ((79, 0, .48), (83, .5, .48), (84, 1., .36), (83, 1.375, .12), (81, 1.5, .7)), .16)
for k in range(5): poe(bumbo(), B + k * .5, .5, 0, .1)
# 25,5-27,5 ela esquece: o tema para antes da ultima nota
poe(pad([40, 52, 59], 2.1, .3, .3, 700), 25.5, .16, rev=.8)
for m, q in TEMA[:4]: poe(sino(m), 25.55 + q * 1.15, .24, .1, 1.)
s = tt(.12); poe(sino(70, 1.2), 26.6, .10, -.2, 1.2); sobe(26.9, .6, .30)
# 27,5-30 titulo
B = 27.5; boom(B, .95); poe(prato(3.), B, .34, 0, .6); poe(metal([40, 52, 59, 64, 67], .5), B, .46, 0, .5); poe(metal([43, 55, 62, 67, 71], 1.5, .8), B + .5, .40, 0, .5); poe(pad([67, 71, 74], 1.9, .05, .8, 0, True), B + .5, .28, rev=.9)
melodia(B, ((71, 0, .12), (76, .125, .12), (79, .25, .12), (83, .375, .12), (86, .5, .9)), .17)
for q in (0, .5, .75, 1.): poe(bumbo(), B + q, .5, 0, .1)
for i, m in enumerate((83, 88)): poe(chip(m, .09), B + 1.6 + i * .09, .12, .3, .6)

# reverb estereo por convolucao
n = int(2.6 * SR); T = np.arange(n) / SR; ir = np.stack([filtra(rng.normal(0, 1, n), 180, 6500, 1) * np.exp(-T / .52) * np.minimum(T / .012, 1) for _ in (0, 1)], 1); ir /= np.sqrt((ir ** 2).sum(0))
L = 1 << int(np.ceil(np.log2(len(molh) + n))); rev = np.fft.irfft(np.fft.rfft(molh, L, axis=0) * np.fft.rfft(ir, L, axis=0), L, axis=0)[:len(molh)]
g = np.ones(len(seco)); T = np.arange(len(g)) / SR; g[(T >= 22.9) & (T < 23.)] = .15   # respiro antes da explosao
mix = (seco + rev * .55) * np.convolve(g, np.ones(480) / 480, "same")[:, None]
mix = np.tanh(mix[:N] * .72) ; mix *= .86 / np.abs(mix).max()
T = np.arange(N) / SR; mix *= (np.minimum(T / .15, 1) * np.clip((30 - T) / .45, 0, 1))[:, None]
with wave.open("audio.wav", "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype("<i2").tobytes())
for a, b in ((0, 3), (3, 6), (6, 7.5), (7.5, 12), (12, 15), (15, 17), (17, 18.5), (18.5, 22.7), (22.9, 22.99), (23, 25.5), (25.5, 27.4), (27.5, 29.5)):
    k = mix[int(a * SR):int(b * SR)]; print(f"{a:>4}-{b:<4} rms {20*np.log10(np.sqrt((k**2).mean())+1e-9):6.1f} dB  pico {np.abs(k).max():.2f}")
