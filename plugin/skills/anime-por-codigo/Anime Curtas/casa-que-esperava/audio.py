"""Som de "A Casa que Ainda Esperava", so com gravacoes reais (ver ../sons/FONTES.md). Gera audio.wav."""
import numpy as np, subprocess, wave, re, glob, os
SR = 48000; DUR = 41.0; N = int(SR*DUR); S = "../sons/"; rng = np.random.default_rng(5)
def ler(f): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", S+f, "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, "<f4").reshape(-1, 2).astype(float)
def filtra(s, lo, hi, q=2.):
    F = np.fft.rfft(s, axis=0); w = np.fft.rfftfreq(len(s), 1/SR) + 1e-9
    return np.fft.irfft(F*(1/(1+(lo/w)**(2*q))/(1+(w/hi)**(2*q)))[:, None], len(s), axis=0)
db = lambda x: 10**(x/20)
bus = {k: np.zeros((N+SR*6, 2)) for k in ("amb", "passos", "roupa", "objetos", "musica")}
FO = {n: ler(f"foley/{n}.mp3") for n in "casaco respiro papel noite vento xicara balanco varanda rangido pano porta1 porta2 tarde".split()}
LOG = []
def corta(n, a, d, lo=110, hi=16000, fi=.006, fo=.08):
    s = filtra(FO[n][int(max(0, a-.2)*SR):int((a+d+.2)*SR)], lo, hi); i = int(min(a, .2)*SR); s = s[i:i+int(d*SR)]
    t = np.arange(len(s))/SR; return s*(np.minimum(t/fi, 1)*np.minimum((t[-1]-t)/fo, 1))[:, None]
def poe(b, s, T, nivel=None, pan=0., g=1.):                     # nivel = pico em dBFS
    if nivel is not None: s = s/np.abs(s).max()*db(nivel)
    a = (pan+1)*np.pi/4; s = s*np.array([np.cos(a), np.sin(a)])*1.414*g; i = int(T*SR); s = s[:len(bus[b])-i]; bus[b][i:i+len(s)] += s
def faz(n, a, d, T, nivel, b="objetos", pan=0., **k): poe(b, corta(n, a, d, **k), T, nivel, pan); LOG.append((round(T, 2), b, n))

# 1. ambiente: fim de tarde (grilo e passaros) que vira noite; tudo se cala quando ela aparece
tt = np.arange(N)/SR; env = lambda x, y: db(np.interp(tt, x, y))[:, None]
ta = filtra(FO["tarde"][1*SR:1*SR+N], 220, 11000); ta = ta/np.sqrt((ta**2).mean())*db(-39)
ta *= env([0, .8, 5.5, 5.8, 7.1, 7.4, 9.7, 10, 12.9, 13.2, 15.4, 16.2, 22.2, 22.9, 30, 36, 41], [-24, 0, 0, 3, 3, 0, 0, -5, -5, 0, 0, -20, -20, -2, -3, -8, -10]); bus["amb"][:N] += ta
no = filtra(FO["noite"][1*SR:1*SR+N], 180, 11000); no = no/np.sqrt((no**2).mean())*db(-42); no *= env([0, 28, 36.4, 38, 40, 41], [-60, -40, -6, 0, 0, -30]); bus["amb"][:N] += no
ve = filtra(FO["vento"][int(30.6*SR):int(30.6*SR)+N], 140, 8000); ve = ve/np.sqrt((ve[14*SR:16*SR]**2).mean())*db(-30)   # a rajada da gravacao (46 s) cai na cortina (15,5 s)
ve *= env([0, 1, 5.4, 5.8, 7.2, 7.8, 8.3, 9.4, 13, 14.9, 15.5, 16.1, 17.2, 22.2, 23, 37.6, 38.3, 39.6, 41], [-26, -9, -9, -4, -7, -3, -2, -12, -14, -6, 0, -4, -20, -22, -13, -12, -5, -9, -30]); bus["amb"][:N] += ve
P = dict(b="roupa", lo=230, hi=7500, fi=.12, fo=.45); faz("pano", 5.75, 1.7, 7.55, -26, pan=.15, **P); faz("pano", 5.35, 2.3, 14.75, -19, pan=.25, **P)

# 2. xicaras: a segunda pousa no comeco; no fim ela volta mais devagar
faz("xicara", 1.02, .75, 1.03, -21, pan=.2, lo=180, hi=9000, fo=.3); faz("xicara", 5.33, .3, 1.42, -34, pan=.2, lo=250, hi=8000)
faz("xicara", 6.36, .45, 24.72, -28, pan=.1, lo=220, hi=8000, fo=.2); faz("xicara", 9.74, .6, 28.06, -23, pan=.1, lo=180, hi=8000, fo=.3); faz("xicara", 13.42, .3, 28.30, -36, pan=.1, lo=250, hi=8000)

# 3. madeira: portao ao longe, a cadeira dela, a cadeira dele, a porta e os passos
faz("rangido", 2.06, .75, 5.75, -36, lo=300, hi=2600, fi=.05, fo=.4)
K_ = dict(pan=.35, lo=170, hi=6500, fi=.12, fo=.35)
faz("balanco", 2.12, 1.15, 13.62, -23, **K_); faz("balanco", 3.55, 1.0, 14.62, -27, **K_); faz("balanco", 5.62, 1.1, 22.62, -30, **K_); faz("balanco", 14.7, 1.0, 38.0, -26, **K_); faz("balanco", 9.45, .9, 39.05, -32, **K_)
faz("rangido", 3.0, .95, 31.62, -25, pan=-.1, lo=130, hi=6000, fi=.04, fo=.3); faz("rangido", 5.1, .6, 24.1, -34, pan=-.1, lo=150, hi=5000, fi=.05, fo=.3)
faz("porta2", .85, 1.15, 33.05, -24, pan=-.35, lo=130, hi=7000, fo=.3)
for T, a, n in ((32.45, 3.16, -27), (33.93, 1.94, -23), (34.31, 3.76, -24), (34.70, 4.80, -25), (35.09, 5.90, -23), (35.42, 6.88, -28)): faz("varanda", a, .36, T-.02, n, "passos", -.25, lo=95, hi=5200, fo=.14)
faz("porta1", 1.88, .75, 36.42, -21, pan=-.35, lo=90, hi=5000, fo=.35)

# 4. roupa e papel
R = dict(b="roupa", lo=260, hi=8500, fi=.09, fo=.22)
for a, d, T, n in ((12.40, .8, .25, -35), (13.22, .5, 1.45, -37), (6.15, .6, 2.6, -40), (9.80, .7, 8.95, -34), (8.10, .6, 10.35, -36), (12.75, .45, 14.1, -39), (10.40, .75, 23.95, -33), (12.40, .85, 25.05, -34),
                   (13.62, .45, 26.95, -37), (14.10, .7, 27.35, -35), (7.55, .55, 28.3, -38), (9.25, .5, 30.22, -35), (11.00, .7, 30.78, -34), (4.10, .75, 31.5, -30), (6.15, .6, 32.1, -34), (17.00, .5, 33.3, -36)): faz("casaco", a, d, T, n, pan=-.15, **R)
faz("papel", 6.80, .3, 9.55, -36, lo=300, fo=.12); faz("papel", 9.78, .5, 11.0, -36, pan=.1, lo=350, hi=7000, fi=.12, fo=.25); faz("papel", 10.35, .7, 11.7, -37, pan=.1, lo=350, hi=7000, fi=.15, fo=.3)
faz("papel", 4.24, .45, 30.62, -29, lo=300, fo=.18); faz("papel", 9.45, .4, 31.2, -37, lo=300, fo=.15)

# 5. respiracao
Q = dict(lo=200, hi=5500); faz("respiro", 3.60, 1.15, 4.35, -36, fi=.06, fo=.5, **Q); faz("respiro", 2.55, .9, 20.0, -36, fi=.15, fo=.3, **Q); faz("respiro", 5.97, 1.2, 21.35, -34, fi=.08, fo=.5, **Q); faz("respiro", 8.36, 1.2, 26.4, -33, fi=.08, fo=.5, **Q)

# 6. musica: ele (piano) chama com quatro notas; ela (kalimba) responde so enquanto a lembranca dura
PC = {n: i for i, n in enumerate("C C# D D# E F F# G G# A A# B".split())}; BK = {}
for ins, pad in (("piano", "piano/*.flac"), ("kal", "kalimba/*.wav"), ("glo", "glock/glock_soft*.wav")):
    for f in glob.glob(S+pad): m = re.search(r"([A-G]#?)(-?\d)(?=[_.])", os.path.basename(f)); BK.setdefault(ins, {})[(int(m[2])+2)*12+PC[m[1]]] = f[len(S):]
MEM = {}
def amostra(ins, m):
    b = min(BK[ins], key=lambda k: (abs(k-m), k)); 
    if (ins, b) not in MEM:
        s = ler(BK[ins][b]); i = np.argmax(np.abs(s).max(1) > .03*np.abs(s).max()); s = s[max(0, i-90):]
        y = s[2400:2400+SR].mean(1); F = np.abs(np.fft.rfft(y*np.hanning(len(y)), 2**19)); w = np.fft.rfftfreq(2**19, 1/SR); f0 = 440*2**((b-69)/12)
        j = (w > f0*2**(-.6/12)) & (w < f0*2**(.6/12)); c = 12*np.log2(w[j][F[j].argmax()]/f0); MEM[ins, b] = (s/np.abs(s).max(), c)
    s, c = MEM[ins, b]; r = 2**((m-b-c)/12); x = np.arange(0, len(s)-1, r); return np.stack([np.interp(x, np.arange(len(s)), s[:, k]) for k in (0, 1)], 1)
def nota(ins, T, m, g, d=4., pan=0.):
    s = amostra(ins, m)[:int(d*SR)]; t = np.arange(len(s))/SR; T += rng.uniform(-.012, .012)
    poe("musica", s*(np.minimum(t/.002, 1)*np.minimum((t[-1]-t)/min(.8, d/2), 1))[:, None], max(0, T), pan=pan, g=g*{"piano": .20, "kal": .15, "glo": .055}[ins])
def acorde(T, ms, g, d=4.):
    for i, m in enumerate(ms): nota("piano", T+i*.03, m, g*(1 if i == 0 else .75), d, -.2+i*.12)
def chama(T, g=.7, p=.5, ns=(66, 69, 71, 69)):
    for i, m in enumerate(ns): nota("piano", T+i*p, m, g*(1, .82, .95, .72)[i], 3.6, -.12)
def responde(T, g=.95, p=.5, ns=(74, 78, 76, 74)):
    for i, m in enumerate(ns): nota("kal", T+i*p, m, g*(1, .9, .85, .75)[i], 3.2, .3)
acorde(2.45, [50, 57], .5); chama(2.75, .62, .56)                        # e ninguem responde
acorde(6.0, [47, 54], .45, 3.5); nota("piano", 6.7, 66, .5); nota("piano", 7.3, 69, .42)
acorde(9.95, [43, 50, 59], .55); chama(10.3, .6, .56, (66, 69, 71, 74)); acorde(11.95, [45, 52, 61], .42, 2.4)
acorde(15.95, [38, 50, 57, 66], .95, 5); responde(16.0, 1.); chama(16.05, .55, .5, (57, 62, 66, 62))
acorde(17.95, [43, 50, 59], .8); chama(18.0, .72, .46, (67, 71, 74, 71)); responde(18.05, .9, .46, (79, 78, 76, 78))
acorde(19.75, [47, 54, 62], .75); chama(19.8, .7, .42); responde(20.2, .85, .42, (78, 81, 78, 74))
acorde(21.3, [40, 52, 59], .6, 2.); nota("kal", 21.55, 76, .7, 1.6, .3)      # corta sem resolver: a cor foi embora
nota("glo", 16.1, 90, .6, pan=.3); nota("glo", 18.4, 93, .45, pan=.4)
nota("piano", 29.0, 66, .4, 3.)
acorde(30.75, [43, 50], .42); chama(31.15, .52, .62); acorde(33.6, [45, 52], .42, 4); nota("piano", 34.3, 64, .42); nota("piano", 35.0, 61, .38)
acorde(37.25, [50, 57], .5, 4); chama(37.6, .6, .6)                          # ele chama outra vez
acorde(40.15, [38, 50], .32, 2)

# mistura: sala grande so na musica, ar livre no resto
def rev(s, d, dec, lo, hi, q):
    t = np.arange(int(d*SR))/SR; ir = filtra(rng.normal(0, 1, (len(t), 2)), lo, hi)*(np.exp(-t/dec)*np.minimum(t/.012, 1))[:, None]; ir /= np.sqrt((ir**2).sum(0)); L = len(s)+len(ir)
    return s + q*np.fft.irfft(np.fft.rfft(s, L, axis=0)*np.fft.rfft(ir, L, axis=0), L, axis=0)[:len(s)]
bus["musica"] = rev(bus["musica"], 2.6, .55, 200, 5000, .42); bus["objetos"] = rev(bus["objetos"], .5, .09, 300, 5000, .16); bus["passos"] = rev(bus["passos"], .5, .09, 300, 5000, .14)
G = dict(amb=db(4), passos=db(9), roupa=db(7), objetos=db(9), musica=db(-3)); mix = sum(bus[k]*G[k] for k in bus)[:N]
mix = filtra(mix, 34, 18000); mix *= db(float(os.environ.get("GANHO", "9.5"))); mix = np.where(np.abs(mix) > .6, np.sign(mix)*(.6+.28*np.tanh((np.abs(mix)-.6)/.28)), mix)
e = np.ones(N); e[-int(.7*SR):] = np.linspace(1, 0, int(.7*SR))**1.4
w = wave.open("audio.wav", "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix*e[:, None]*32767).astype("<i2").tobytes()); w.close()
nv = lambda s: int(round(20*np.log10(np.sqrt((s**2).mean())+1e-7)))
for k in bus: print(f"{k:8}", *[f"{nv(G[k]*bus[k][i*SR:(i+1)*SR]):4}" for i in range(41)])
print("eventos:", *[f"{a}:{b[:3]}/{c}" for a, b, c in sorted(LOG)])
