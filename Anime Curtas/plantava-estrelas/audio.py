"""Som de "O Homem que Plantava Estrelas" so com gravacoes reais (CC0/dominio publico, ver ../sons/FONTES.md). Gera audio.wav.
Os tempos saem da tabela RT do cena.html: se o ritmo do filme mudar, o som acompanha."""
import numpy as np, subprocess, wave, re, glob, os
SR = 48000; DUR = 25.5; N = int(SR*DUR); S = "../sons/"; rng = np.random.default_rng(5)
RT = np.array(eval(re.search(r"const RT=(\[\[.*?\]\]);", open("cena.html", encoding="utf-8").read())[1]))
quando = lambda t: float(np.interp(t, RT[:, 1], RT[:, 0]))      # tempo da pose -> tempo do filme
def ler(f): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", S+f, "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, "<f4").reshape(-1, 2).astype(float)
def filtra(s, lo, hi, q=2.):
    F = np.fft.rfft(s, axis=0); w = np.fft.rfftfreq(len(s), 1/SR) + 1e-9
    return np.fft.irfft(F*(1/(1+(lo/w)**(2*q))/(1+(w/hi)**(2*q)))[:, None], len(s), axis=0)
db = lambda x: 10**(x/20)
bus = {k: np.zeros((N+SR*6, 2)) for k in ("amb", "passos", "roupa", "objetos", "musica")}
FO = {n: ler(f"foley/{n}.mp3") for n in "passos casaco pa maos_terra respiro papel sininhos noite vento".split()}
LOG = []
def corta(n, a, d, lo=110, hi=16000, fi=.006, fo=.08):
    s = filtra(FO[n][int(max(0, a-.2)*SR):int((a+d+.2)*SR)], lo, hi); i = int(min(a, .2)*SR); s = s[i:i+int(d*SR)]
    t = np.arange(len(s))/SR; return s*(np.minimum(t/fi, 1)*np.minimum((t[-1]-t)/fo, 1))[:, None]
def poe(b, s, T, nivel=None, pan=0., g=1.):                     # nivel = pico em dBFS
    if nivel is not None: s = s/np.abs(s).max()*db(nivel)
    a = (pan+1)*np.pi/4; s = s*np.array([np.cos(a), np.sin(a)])*1.414*g; i = int(T*SR); s = s[:len(bus[b])-i]; bus[b][i:i+len(s)] += s
def faz(n, a, d, T, nivel, b="objetos", pan=0., **k): poe(b, corta(n, a, d, **k), T, nivel, pan); LOG.append((round(T, 2), b, n))

# 1. ambiente: a noite inteira na mesma gravacao; quase some no escuro e na foto
no = filtra(FO["noite"][2*SR:2*SR+N], 150, 12000); no = no/np.sqrt((no**2).mean())*db(-41); tt = np.arange(N)/SR
no *= db(np.interp(tt, [0, .8, 9.2, 9.7, 11, 13.2, 15, 19.1, 19.6, 21.2, 21.8, 24.6, 25.4], [-20, 0, 0, -9, -5, -5, -3, -3, -13, -13, -5, -5, -30]))[:, None]; bus["amb"][:N] += no
ve = filtra(FO["vento"][24*SR:24*SR+N], 130, 9000)              # a rajada real da gravacao (46 s) cai no filme em 22 s
ve = ve/np.sqrt((ve[int(21.5*SR):int(23*SR)]**2).mean())*db(-31); ve *= db(np.interp(tt, [0, 1, 14.8, 16, 19, 19.6, 21, 21.6, 24.4, 25.4], [-30, -7, -5, -1, -3, -14, -10, 0, -1, -26]))[:, None]; bus["amb"][:N] += ve

# 2. passos: um passo diferente da gravacao para cada contato do pe
P = iter([(5.62, .42), (6.52, .4), (7.40, .4), (4.95, .4), (16.80, .42), (9.70, .4), (14.32, .42), (16.02, .4), (18.44, .42), (22.48, .4)])
for w0, vw, t0, t1, pan, niv in ((600, 188.8, 0, 1.25, -.3, -25), (520, 197.3, 3, 3.75, -.2, -29)):
    for k in range(200):
        t = (k*np.pi/.062 - w0)/vw + t0
        if t0+.03 <= t <= t1: a, d = next(P); T = quando(t); faz("passos", a, d, T-.03, niv+rng.uniform(-2, 1.5), "passos", pan, hi=7000)
faz("passos", 28.5, .5, quando(1.42)-.05, -29, "passos", -.1, hi=6000)

# 3. roupa: casaco grosso, mais sentida do que ouvida
R = dict(b="roupa", lo=260, hi=9000, fi=.09, fo=.22)
for (a, d), t, n, pan in (((3.45, .55), .30, -41, -.3), ((5.05, .55), .92, -41, -.2), ((12.40, .85), 1.86, -31, -.1), ((6.15, .6), 2.22, -34, 0), ((8.10, .7), 2.56, -34, 0), ((9.25, .5), 3.3, -40, 0),
                         ((12.75, .45), 3.86, -34, 0), ((13.22, .5), 4.02, -35, .05), ((13.62, .45), 4.26, -35, 0), ((10.40, .8), 4.56, -34, .05), ((16.62, .4), 5.03, -36, 0), ((17.00, .6), 5.40, -37, 0),
                         ((7.55, .6), 7.45, -40, -.2), ((9.80, .8), 10.22, -33, -.1), ((4.10, .7), 12.0, -33, 0), ((14.10, .6), 12.34, -34, .05), ((11.00, .7), 13.95, -39, -.3)): faz("casaco", a, d, quando(t), n, pan=pan, **R)

# 4. objetos: joelho, pa, terra, tapinhas, papel, respiracao, sininhos
faz("passos", 32.75, .5, quando(2.24)-.04, -23, pan=-.1, lo=80, hi=2600); faz("passos", 32.75, .5, quando(3.75)+.02, -28, pan=-.1, lo=80, hi=2600)
faz("pa", 3.20, 1.05, quando(3.98)-.03, -17, pan=.1, lo=75, hi=9000); faz("pa", 4.94, 1.0, quando(4.36)-.03, -16, pan=.1, lo=75, hi=9000)
faz("maos_terra", 8.05, .3, quando(3.98+.27), -30, pan=.3, hi=7000); faz("maos_terra", 6.12, .4, quando(4.36+.25), -30, pan=.3, hi=7000)
faz("maos_terra", 9.08, .55, quando(5.05), -26, pan=.1, hi=6500, fi=.03, fo=.15); faz("maos_terra", 1.94, .5, quando(5.24), -27, pan=.1, hi=6500, fi=.03, fo=.15)
for t, a, n in ((5.48, 13.36, -21), (5.66, 15.68, -23), (5.84, 11.24, -22)): faz("maos_terra", a, .2, quando(t)-.02, n, pan=.1, lo=70, hi=1900, fo=.12)
faz("maos_terra", 16.6, .5, quando(6.56), -34, lo=300, hi=7000, fi=.1, fo=.2)
faz("respiro", 2.55, .9, 13.55, -37, lo=200, hi=6000, fi=.15, fo=.3); faz("respiro", 3.60, 1.15, 14.62, -35, lo=200, hi=6000, fi=.05, fo=.5); faz("respiro", 5.97, 1.2, 20.35, -36, lo=200, hi=6000, fi=.08, fo=.5)
faz("papel", 4.22, .6, quando(12.36), -27, pan=.1, lo=300, fi=.02, fo=.2); faz("papel", 6.80, .35, 19.55, -34, lo=300, fo=.15); faz("papel", 9.45, .5, 21.45, -39, pan=-.2, lo=300, fo=.2)
faz("sininhos", 9.45, 1.6, quando(1.36), -34, pan=.3, lo=500, fo=1.2)
faz("sininhos", 27.3, 5.2, 10.9, -26, pan=.3, lo=500, fi=1.2, fo=2.4); faz("sininhos", 36.3, 5.5, 20.0+1.3, -29, pan=.3, lo=500, fi=.8, fo=2.2)

# 5. musica: piano Steinway tocado baixinho, kalimba (a menina) e glockenspiel (as estrelas)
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
nota("glo", quando(1.36), 86, .8, pan=.3); nota("glo", quando(2.5), 91, .7, pan=.2)
acorde(3.62, [55, 62], .55); acorde(4.95, [48, 64], .55, 3); acorde(7.62, [52, 67], .5, 3.2)
for T, m, g in ((3.95, 71, .6), (4.42, 74, .7), (5.35, 72, .5)  ): nota("piano", T, m, g, 3)
for T, m in ((9.98, 67), (10.28, 71), (10.58, 74), (10.95, 79)): nota("kal", T, m, .75, 3, .1)
acorde(11.2, [43, 59], .7)
for i, m in enumerate((62, 67, 71, 74, 71, 74, 79, 83, 86)): nota("piano", 11.42+i*.215, m, .42+.035*i, 2.6, .1)
for i in range(13): u = i/12; nota("glo", 11.75+1.6*u+rng.uniform(-.05, .05), (79, 83, 86, 91, 95)[min(4, int(u*3.4+rng.random()*1.8))], .4+.35*u, 3, rng.uniform(-.4, .7))
acorde(13.4, [48, 60, 67], .75); acorde(15.1, [43, 50, 59, 67], 1.05, 5); acorde(16.25, [50, 57, 66], .85); acorde(17.4, [52, 59, 67], .75); acorde(18.35, [48, 55, 64], .62, 2.4)
for T, m, g in ((13.45, 79, .75), (14.02, 78, .6), (14.55, 76, .6), (15.13, 83, 1.05), (15.7, 81, .8), (16.28, 78, .85), (16.85, 74, .7), (17.43, 76, .7), (18.0, 74, .5), (18.4, 72, .5)): nota("piano", T, m, g, 3.4, .12)
for T, m, g in ((19.55, 74, 1.), (19.95, 79, 1.), (20.35, 78, .85), (20.85, 71, .8)): nota("kal", T, m, g*1.4, 3, .05)
acorde(21.45, [48, 60], .6); acorde(22.55, [50, 57], .62); acorde(23.55, [43, 50, 59], .72, 3)
for T, m, g in ((21.5, 64, .6), (22.0, 67, .62), (22.6, 66, .7), (23.05, 69, .62), (23.6, 67, .78)): nota("piano", T, m, g, 3, .1)
nota("glo", 24.1, 91, .6, pan=.3); nota("glo", 24.45, 95, .5, pan=.4)

# mistura: sala grande so na musica, ar livre no resto
def rev(s, d, dec, lo, hi, q):
    t = np.arange(int(d*SR))/SR; ir = filtra(rng.normal(0, 1, (len(t), 2)), lo, hi)*(np.exp(-t/dec)*np.minimum(t/.012, 1))[:, None]; ir /= np.sqrt((ir**2).sum(0)); L = len(s)+len(ir)
    return s + q*np.fft.irfft(np.fft.rfft(s, L, axis=0)*np.fft.rfft(ir, L, axis=0), L, axis=0)[:len(s)]
bus["musica"] = rev(bus["musica"], 2.6, .55, 200, 5000, .42); bus["objetos"] = rev(bus["objetos"], .5, .09, 300, 5000, .16); bus["passos"] = rev(bus["passos"], .5, .09, 300, 5000, .14)
bus['musica'][:N] *= db(np.interp(tt, [0, 5.3, 6.2, 7.4, 7.6, 25.5], [0, 0, -20, -20, 0, 0]))[:, None]   # ele cava sem musica
G = dict(amb=db(4), passos=db(9), roupa=db(7), objetos=db(9), musica=db(-3)); mix = sum(bus[k]*G[k] for k in bus)[:N]
mix = filtra(mix, 34, 18000); mix *= db(float(os.environ.get("GANHO", "7"))); mix = np.where(np.abs(mix) > .6, np.sign(mix)*(.6+.28*np.tanh((np.abs(mix)-.6)/.28)), mix)
e = np.ones(N); e[-int(.7*SR):] = np.linspace(1, 0, int(.7*SR))**1.4
w = wave.open("audio.wav", "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix*e[:, None]*32767).astype("<i2").tobytes()); w.close()
nv = lambda s: int(round(20*np.log10(np.sqrt((s**2).mean())+1e-7)))
for k in bus: print(f"{k:8}", *[f"{nv(G[k]*bus[k][i*SR:(i+1)*SR]):4}" for i in range(25)])
print("eventos:", *[f"{a}:{b[:3]}/{c}" for a, b, c in sorted(LOG)])
