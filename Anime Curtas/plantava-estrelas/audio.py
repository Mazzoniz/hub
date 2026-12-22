"""Trilha e efeitos de "O Homem que Plantava Estrelas", 100% sintetizados (sem amostras). Gera audio.wav de 15 s."""
import numpy as np, wave
SR = 48000; N = SR * 15; rng = np.random.default_rng(7)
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



def caixinha(m, d=2.2):                 # caixinha de musica: lamina com parciais inarmonicos
    t = tt(d); q = f(m); s = np.sin(2*np.pi*q*t)*np.exp(-t/.75) + .32*np.sin(2*np.pi*q*3.01*t)*np.exp(-t/.22) + .14*np.sin(2*np.pi*q*6.2*t)*np.exp(-t/.07)
    return s * np.minimum(t/.002, 1) * np.minimum((d-t)/.2, 1)
def piano(m, d=2.8, v=1.):              # piano de feltro
    t = tt(d); s = sum(np.sin(2*np.pi*f(m)*k*(1+.0004*k*k)*t + k)*np.exp(-t*(.55+.45*k))/k**1.9 for k in range(1, 8))
    b = filtra(rng.normal(0, 1, len(t)), 150, 900)*np.exp(-t/.02)*.10
    return (s + b)*np.minimum(t/.008, 1)*np.minimum((d-t)/.4, 1)*v
def terra(d, lo, hi, dec): t = tt(d); return norm(filtra(rng.normal(0, 1, len(t)), lo, hi)*np.minimum(t/.012, 1)*np.exp(-t/dec)*(.6+.4*np.abs(filtra(rng.normal(0, 1, len(t)), 5, 45))/.02).clip(0, 2))

# ambiente: noite, grilos distantes, brisa
amb = np.stack([filtra(rng.normal(0, 1, N), 120, 700), filtra(rng.normal(0, 1, N), 120, 700)], 1); poe(norm(amb), 0, .035, rev=0)
for t0, p_, q in [(x + rng.uniform(-.08, .08), rng.uniform(-.8, .8), rng.uniform(3900, 4500)) for x in np.arange(.2, 6, .62)]:
    t = tt(.34); poe(np.sin(2*np.pi*q*t)*np.maximum(np.sin(2*np.pi*22*t), 0)**2*np.sin(np.pi*t/.34), t0, .011, p_, .5)
# passos, joelho, pa, tapinhas
for k in range(1, 40):
    x = (k*np.pi - 600*.062)/((836-600)/1.25*.062)
    if 0 <= x < 1.3: poe(terra(.16, 250, 2600, .045), x, .10, -.3 + .2*x, .15)
for x in (3.12, 3.38, 3.64): poe(terra(.16, 200, 2000, .045), x, .08, 0, .15)
poe(terra(.45, 150, 1800, .14), 2.14, .13, -.1, .2); poe(sopro(.5, 500, 1400), 2.6, .05, 0, .2)
for x in (4.04, 4.42): poe(terra(.34, 350, 5200, .10), x, .24, .1, .2); poe(taiko(95, .25), x, .05, .1, .1); poe(terra(.4, 500, 4500, .12), x + .30, .08, .4, .25)
poe(terra(.5, 300, 3200, .16), 5.08, .14, .1, .2)
for x in (5.48, 5.66, 5.84): poe(taiko(82, .3), x, .10, .1, .15); poe(terra(.14, 200, 1500, .035), x, .12, .1, .15)
# estrela: brilho fraco pulsando
for x, g in ((.35, .035), (.95, .045), (1.42, .10), (1.95, .05), (2.5, .09), (3.3, .04)): poe(caixinha(95 if g > .05 else 90, 1.6), x, g, .25, .9)
poe(caixinha(88, 1.5), 4.98, .07, .15, .9); poe(sopro(.45, 2600, 700), 5.02, .02, .1, .5)
# musica (sol maior / mi menor)
P = [(0, [40, 55, 59], .34), (1.5, [48, 55, 64], .30), (3.0, [43, 55, 59], .34), (3.75, [50, 57, 62], .30), (4.5, [52, 59, 67], .30), (5.25, [48, 60, 64], .30),
     (7.1, [43, 55, 62], .42), (7.95, [50, 57, 66], .44), (8.8, [52, 59, 67], .46), (9.4, [48, 60, 67], .46), (10.0, [43, 55, 59, 67], .62), (10.75, [50, 57, 66], .52), (11.5, [48, 55, 64], .44), (12.25, [48, 57, 64], .34),
     (12.95, [43, 55], .22), (13.6, [48, 60, 64], .34), (14.1, [43, 50, 59, 67], .46)]
for x, ms, g in P:
    for i, m in enumerate(ms): poe(piano(m, 3.4), x + i*.018, g*.24, -.25 + i*.15, .5)
for x, m, g in [(.75, 71, .16), (1.42, 74, .2), (2.25, 72, .16), (2.62, 76, .2), (3.0, 79, .2), (3.375, 78, .14), (3.75, 74, .18), (4.5, 71, .16), (4.875, 72, .16), (5.25, 76, .2)]: poe(piano(m, 2.6), x, g, .15, .6)
# nasce: silencio, luz sobe, arvore abre em arpejo
poe(pad([67, 74, 79], 1.6, 1.2, .4, 3800), 6.15, .09, rev=.7); poe(sopro(.95, 400, 5200), 6.15, .04, 0, .6)
for i, m in enumerate([79, 83, 86, 91]): poe(caixinha(m), 6.56 + i*.11, .10, .1, .8)
esc = [67, 71, 74, 78, 79, 83, 86, 90, 91, 95]
for i in range(30): u = i/29; poe(caixinha(esc[min(9, int(u*8 + rng.random()*2.2))], 1.8), 7.35 + u*1.35 + rng.uniform(-.015, .015), .035 + .03*u, rng.uniform(-.5, .8), .8)
poe(pad([43, 55, 62, 67, 71], 5.0, 1.8, 2.2, 1900), 7.6, .19, rev=.6); poe(pad([55, 62, 67, 74, 79], 3.0, .5, 1.9, 2800), 9.9, .15, rev=.6); poe(taiko(48, 1.6), 10.0, .10, 0, .4)
for x, m, g in [(8.8, 79, .28), (9.4, 78, .22), (9.7, 76, .22), (10.0, 83, .36), (10.375, 81, .26), (10.75, 78, .30), (11.125, 74, .24), (11.5, 76, .28), (12.25, 72, .2)]: poe(piano(m, 3), x, g, .1, .6)
# foto: so a caixinha de musica, a lembranca
poe(terra(.3, 900, 6000, .09), 12.36, .06, .1, .2)
for x, m in [(12.95, 83), (13.11, 86), (13.27, 91), (13.43, 90)]: poe(caixinha(m), x, .17, .05, .7)
# brisa e acorde final
v = sopro(1.5, 350, 1100, .7, .6); poe(np.stack([v, np.roll(v, 900)], 1)*np.sin(np.pi*np.linspace(0, 1, len(v)))[:, None], 13.6, .10, rev=.3)
for i, m in enumerate([79, 86, 83, 91, 95]): poe(caixinha(m), 13.86 + i*.13, .11, -.4 + i*.2, .9)
poe(piano(71, 3), 14.1, .3, .1, .6); poe(pad([43, 55, 59, 67, 74], 2.4, .5, 1.6, 1700), 13.6, .13, rev=.6)
# reverberacao e saida
t = tt(2.6); ir = np.stack([filtra(rng.normal(0, 1, len(t)), 180, 5200)*np.exp(-t/.62)*np.minimum(t/.02, 1) for _ in range(2)], 1); ir /= np.sqrt((ir**2).sum(0))
L = len(seco) + len(ir); mix = seco + .55*np.fft.irfft(np.fft.rfft(molh, L, axis=0)*np.fft.rfft(ir, L, axis=0), L, axis=0)[:len(seco)]
mix = filtra(mix[:N], 32, 17000); mix *= 1.0/np.abs(mix).max(); mix = np.tanh(mix)*.92
e = np.ones(N); e[:960] = np.linspace(0, 1, 960); e[-14400:] = np.linspace(1, 0, 14400)**1.5
w = wave.open("audio.wav", "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix*e[:, None]*32767).astype("<i2").tobytes()); w.close()
print("rms por segundo (dB):", [round(20*np.log10(np.sqrt((mix[i*SR:(i+1)*SR]**2).mean())+1e-9), 1) for i in range(15)])
