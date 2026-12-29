"""Som de "Ate Amanhecer", so com gravacoes reais (ver ../sons/FONTES.md). Gera audio.wav."""
import numpy as np, subprocess, wave, re, glob, os
SR = 48000; DUR = 15.0; N = int(SR*DUR); S = "../sons/"; rng = np.random.default_rng(5)
def ler(f): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", S+f, "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, "<f4").reshape(-1, 2).astype(float)
def filtra(s, lo, hi, q=2.):
    F = np.fft.rfft(s, axis=0); w = np.fft.rfftfreq(len(s), 1/SR) + 1e-9
    return np.fft.irfft(F*(1/(1+(lo/w)**(2*q))/(1+(w/hi)**(2*q)))[:, None], len(s), axis=0)
db = lambda x: 10**(x/20)
bus = {k: np.zeros((N+SR*6, 2)) for k in ("amb", "roupa", "golpes", "voz", "musica")}
FO = {n: ler(f"foley/{n}.mp3") for n in "casaco respiro vento rangido pano passos tarde porta1".split()}
PASSO = (5.64, 8.77, 9.43, 7.41, 6.70, 5.02)
FO.update({n: ler(f"foley/luta/{n}.mp3") for n in "espadas facas raspa swing swoosh corte rugidos rosnado pedra7 pedra9 corpo1 corpo2 pano1 pano2 fogo timpano cello".split()})
LOG = []
def corta(n, a, d, lo=110, hi=16000, fi=.006, fo=.08):
    s = filtra(FO[n][int(max(0, a-.2)*SR):int((a+d+.2)*SR)], lo, hi); i = int(min(a, .2)*SR); s = s[i:i+int(d*SR)]
    t = np.arange(len(s))/SR; return s*(np.minimum(t/fi, 1)*np.minimum((t[-1]-t)/fo, 1))[:, None]
def poe(b, s, T, nivel=None, pan=0., g=1.):                     # nivel = pico em dBFS
    if nivel is not None: s = s/np.abs(s).max()*db(nivel)
    a = (pan+1)*np.pi/4; s = s*np.array([np.cos(a), np.sin(a)])*1.414*g; i = int(T*SR); s = s[:len(bus[b])-i]; bus[b][i:i+len(s)] += s
def faz(n, a, d, T, nivel, b="golpes", pan=0., **k): poe(b, corta(n, a, d, **k), T, nivel, pan); LOG.append((round(T, 2), b, n))

def vel(s, f): x = np.arange(0, len(s)-1, f); return np.stack([np.interp(x, np.arange(len(s)), s[:, k]) for k in (0, 1)], 1)   # f<1 = mais grave e lento
def bicho(n, a, d, T, nivel, f=1., b="voz", pan=0., **k): poe(b, vel(corta(n, a, d*f, **k), f), T, nivel, pan); LOG.append((round(T, 2), b, n))
tt = np.arange(N)/SR; env = lambda x, y: db(np.interp(tt, x, y))[:, None]

# 1. ambiente: vento na igreja vazia; some antes do corte da corda; de manha, passaros
ve = filtra(FO["vento"][int(33*SR):int(33*SR)+N], 90, 5000); ve = ve/np.sqrt((ve**2).mean())*db(-33)
ve *= env([0, .6, 2.5, 4.8, 8.9, 9.6, 10.6, 10.75, 11.3, 11.4, 12, 13.3, 15], [-14, 0, -3, -8, -4, 0, -2, -22, -22, -50, -20, -16, -20]); bus["amb"][:N] += ve
ta = filtra(FO["tarde"][1*SR:1*SR+N], 400, 11000); ta = ta/np.sqrt((ta**2).mean())*db(-34); ta *= env([0, 12.9, 13.9, 15], [-90, -90, -2, 0]); bus["amb"][:N] += ta

# 2. antes: olhos acendem, a mao aperta o cabo, o vampiro abre as garras
bicho("rugidos", 19.70, 1.3, 1.28, -27, .62, lo=60, hi=1800, fi=.25, fo=.6)
R = dict(b="roupa", lo=240, hi=8000, fi=.06, fo=.2)
faz("respiro", 3.60, 1.0, 2.52, -31, "voz", lo=200, hi=5500, fi=.08, fo=.4); faz("casaco", 12.40, .6, 2.70, -26, **R); faz("casaco", 13.22, .4, 3.02, -23, **R)
faz("raspa", 9.0, .9, 3.10, -29, lo=900, hi=12000, fi=.12, fo=.4); faz("casaco", 9.80, .5, 3.25, -27, **R)
bicho("rugidos", 26.25, .6, 3.95, -25, .7, lo=60, hi=3000, fi=.1, fo=.3); faz("rangido", 3.0, .35, 4.22, -28, pan=-.2, lo=500, hi=7000, fi=.01, fo=.12); faz("rangido", 5.1, .3, 4.36, -31, pan=.2, lo=600, hi=7000, fi=.01, fo=.1)
faz("pano2", 11.45, .4, 4.66, -21, **R); faz("pano2", 12.66, .35, 4.79, -13, "roupa", lo=120); bicho("rosnado", .05, 1.0, 4.76, -14, .85, pan=.2, lo=70, hi=9000, fo=.3)

# 3. a troca de golpes: vento do golpe antes, contato no quadro exato
def golpe(T, nivel, f=1., pan=0.): poe("golpes", vel(corta("swing", .02, .6, lo=90, hi=12000, fo=.2), f), T-.14/f, nivel, pan)
for T, a, n in ((4.98, 0, -24), (5.12, 1, -22), (5.45, 2, -21), (5.90, 3, -20), (6.36, 4, -22), (6.52, 5, -20)): faz("passos", (.0, .0, .0, .0, .0, .0)[a]+PASSO[a], .3, T-.02, n, "roupa", 0, lo=90, hi=6500, fo=.12)
golpe(5.25, -12, 1.15, .1); faz("pano2", 12.88, .2, 5.22, -18, **R); golpe(5.62, -11, 1.0, -.1); faz("pano2", 14.25, .25, 5.60, -18, **R)
golpe(5.95, -11, 1.35); faz("facas", 1.85, .5, 5.95, -16, "golpes", lo=500, fi=.001, fo=.2); faz("pano2", 12.68, .22, 5.965, -14, "golpes", lo=300, fi=.002); faz("corpo2", .33, .25, 5.96, -16, "golpes", lo=60, hi=4000, fi=.002)
bicho("rugidos", 28.26, .55, 6.0, -17, .95, pan=.3, lo=90, hi=9000, fi=.02, fo=.25); faz("pano2", 15.27, .35, 6.52, -15, **R)
faz("espadas", 61.08, .9, 6.62, -6, "golpes", lo=150, fi=.002, fo=.4); faz("facas", 19.27, .8, 6.65, -11, "golpes", lo=300, fi=.002, fo=.4); faz("corpo2", .33, .3, 6.66, -13, "golpes", lo=45, hi=1500, fi=.002)

# 4. laminas presas: o aco range e o vampiro empurra
for a, d, T, n, p in ((5.77, .75, 7.02, -20, .1), (8.58, .4, 7.58, -21, -.1), (6.74, .42, 7.84, -18, .1)): faz("raspa", a, d, T, n, "golpes", p, lo=400, hi=12000, fi=.05, fo=.15)
bicho("rugidos", 30.59, 1.0, 7.1, -19, .8, pan=.25, lo=70, hi=5000, fi=.15, fo=.3); faz("respiro", 2.55, .7, 7.45, -25, "voz", -.25, lo=250, hi=6000, fi=.1, fo=.2)

# 5. o chute, o voo e a pedra
golpe(8.26, -13, .9); faz("corpo2", .33, .5, 8.265, -5, "golpes", lo=40, hi=7000, fi=.002, fo=.2); faz("corpo1", 4.15, .5, 8.26, -8, "golpes", lo=38, hi=2500, fi=.004, fo=.25)
faz("pano2", 17.55, .45, 8.36, -18, **R); faz("corpo1", 2.88, .4, 8.75, -11, "golpes", lo=50, hi=6000, fi=.004); faz("pedra7", 0, .98, 8.83, -6, "golpes", lo=45, fi=.002, fo=.3); faz("pedra9", 0, .98, 8.88, -9, "golpes", -.2, lo=60, fi=.002, fo=.3); faz("corpo1", 7.88, .5, 8.84, -8, "golpes", lo=38, hi=2500, fi=.003)
faz("espadas", 98.95, .4, 8.98, -23, "golpes", -.2, lo=700, fi=.002); faz("respiro", 5.97, .8, 9.12, -21, "voz", -.15, lo=220, hi=6000, fi=.03, fo=.4)

# 6. o ultimo salto, o silencio e a corda
for T, a in ((9.68, 1), (9.94, 3)): faz("passos", PASSO[a], .3, T, -25, "roupa", .1, lo=80, hi=4500, fo=.14)
faz("pano2", 14.04, .4, 10.17, -12, "roupa", lo=100); bicho("rugidos", 8.19, 1.5, 10.2, -9, 1.0, lo=80, hi=10000, fi=.05, fo=.07); golpe(10.55, -18, .7)
faz("respiro", 3.60, .5, 10.80, -22, "voz", lo=220, hi=6000, fi=.05, fo=.2)
golpe(11.45, -9, 1.3); faz("facas", 8.63, .4, 11.435, -11, "golpes", lo=600, fi=.001, fo=.2); faz("pano2", 12.67, .2, 11.44, -12, "golpes", -.2, lo=500, fi=.001, fo=.08); faz("porta1", 1.88, .5, 11.46, -14, "golpes", lo=60, hi=3000, fi=.002, fo=.25)

# 7. a cortina cai, o sol entra, ele queima
faz("pano2", 17.96, .7, 11.50, -14, "roupa", lo=90); faz("pano1", 0, 1.5, 11.95, -11, "roupa", lo=60, fi=.003, fo=.5); faz("corpo1", 2.88, .5, 12.07, -12, "golpes", lo=40, hi=1500, fi=.004)
bicho("fogo", 1.15, 1.9, 11.98, -11, .8, "golpes", lo=60, hi=9000, fi=.12, fo=.9)
bicho("rugidos", 34.18, 1.5, 12.0, -13, .8, lo=100, hi=7000, fi=.03, fo=1.0)

# 8. depois
faz("respiro", 8.3, 1.1, 13.75, -26, "voz", lo=200, hi=5500, fi=.15, fo=.5); faz("casaco", 9.25, .5, 13.5, -32, **R)

# 9. musica: cello e timpano para ele; o piano so fica bonito quando o sol entra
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
TI = {62: (27.23, 62.2), 57: (88.95, 56.76), 50: (119.80, 52.54)}
def timp(T, m, g):
    t0, p = TI[m]; s = FO["timpano"][int((t0-.03)*SR):int((t0+2.6)*SR)]; s = vel(s/np.abs(s).max(), 2**((m-p)/12)); t = np.arange(len(s))/SR
    poe("musica", s*np.minimum((t[-1]-t)/1.2, 1)[:, None], max(0, T-.02), g=g*.42)
CE = (34.0, 56.55)                                                              # (inicio, nota medida)
def cello(T, m, d, g, fi=.4, fo=.5):
    f = 2**((m-CE[1])/12); s = FO["cello"][int(CE[0]*SR):int((CE[0]+d*f+.1)*SR)]; s = vel(filtra(s, 40, 6000), f)[:int(d*SR)]; t = np.arange(len(s))/SR
    poe("musica", s/np.abs(s).max()*(np.minimum(t/fi, 1)*np.minimum((t[-1]-t)/fo, 1))[:, None], T, g=g*.30)
cello(0, 38, 4.9, .55, 1.2, .1); cello(3.6, 39, 1.25, .35, 1.1, .05)      # re e mi bemol: aperto
timp(1.30, 50, .35); timp(2.5, 50, .25); timp(3.7, 50, .4); timp(4.25, 57, .3); timp(4.80, 50, .9)
for i in range(10): nota("piano", 4.90+i*.1775, (38, 38, 39, 38, 41, 38, 39, 38, 36, 38)[i]-12*(i % 2), (.75, .5, .85, .5, .8, .5, .95, .55, .8, .7)[i], .5)
cello(4.88, 38, 1.8, .7, .05, .05); timp(5.25, 57, .55); timp(5.62, 50, .65); timp(5.96, 62, .7); timp(6.67, 50, 1.1)
cello(6.95, 38, 1.32, .6, .2, .03); cello(7.2, 44, 1.07, .55, .8, .03)    # tritono crescendo
for i in range(8): timp(7.25+i*.125, 50 if i % 2 else 57, .12+.05*i)
timp(8.28, 50, 1.25); timp(8.86, 50, .8)
cello(9.5, 38, 1.18, .5, .8, .04); timp(9.70, 50, .3); timp(9.95, 50, .4); timp(10.18, 57, .8)
nota("piano", 10.98, 81, .35, 1.)                                         # uma nota so: ele viu a corda
for i, m in enumerate((38, 50, 57, 62, 66, 69, 74)): nota("piano", 11.60+i*.05, m, .95-.05*i, 4., -.2+i*.07)
timp(11.62, 50, .9); cello(11.55, 38, 2.6, .6, .25, 1.4); cello(11.7, 45, 2.3, .5, .4, 1.2); cello(11.8, 54, 2.2, .42, .5, 1.2)
for T, m, g in ((12.35, 78, .6), (12.75, 76, .5), (13.35, 74, .55), (13.85, 69, .45), (14.3, 66, .4)): nota("piano", T, m, g, 2.4, .1)
acorde(13.35, [43, 50, 59], .45, 2.); nota("glo", 12.4, 90, .5, pan=.3); nota("glo", 14.3, 93, .3, pan=.3)

# mistura: sala grande so na musica, ar livre no resto
def rev(s, d, dec, lo, hi, q):
    t = np.arange(int(d*SR))/SR; ir = filtra(rng.normal(0, 1, (len(t), 2)), lo, hi)*(np.exp(-t/dec)*np.minimum(t/.012, 1))[:, None]; ir /= np.sqrt((ir**2).sum(0)); L = len(s)+len(ir)
    return s + q*np.fft.irfft(np.fft.rfft(s, L, axis=0)*np.fft.rfft(ir, L, axis=0), L, axis=0)[:len(s)]
bus["musica"] = rev(bus["musica"], 2.6, .55, 200, 5000, .42); bus["golpes"] = rev(bus["golpes"], 1.8, .38, 180, 5000, .20); bus["voz"] = rev(bus["voz"], 1.8, .40, 200, 4500, .26); bus["roupa"] = rev(bus["roupa"], 1.4, .30, 250, 5000, .15)
G = dict(amb=db(1), roupa=db(7), golpes=db(7), voz=db(3), musica=db(-4)); mix = sum(bus[k]*G[k] for k in bus)[:N]
mix = filtra(mix, 34, 18000); mix *= db(float(os.environ.get("GANHO", "-0.5"))); mix = np.where(np.abs(mix) > .6, np.sign(mix)*(.6+.28*np.tanh((np.abs(mix)-.6)/.28)), mix)
e = np.ones(N); e[-int(.7*SR):] = np.linspace(1, 0, int(.7*SR))**1.4
w = wave.open("audio.wav", "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix*e[:, None]*32767).astype("<i2").tobytes()); w.close()
nv = lambda s: int(round(20*np.log10(np.sqrt((s**2).mean())+1e-7)))
for k in bus: print(f"{k:8}", *[f"{nv(G[k]*bus[k][i*SR:(i+1)*SR]):4}" for i in range(15)])
print("eventos:", *[f"{a}:{b[:3]}/{c}" for a, b, c in sorted(LOG)])
