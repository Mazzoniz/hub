"""Prepara as vozes do coro. Uso: gerar-coro.py PASTA_COM_AAHS_JS PASTA_DOS_ABC

aahs.js: choir_aahs-mp3.js da FluidR3 GM (github.com/gleitz/midi-js-soundfonts).
ABC: partituras a quatro vozes do Open Hymnal Project (domínio público).
Escreve site/audio/coro/*.mp3 e site/js/vozes.js. Precisa de numpy e ffmpeg.
"""
import base64, glob, json, os, re, subprocess, sys
import numpy as np

SR = 24000
SITE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'site')
SEMI = dict(C=0, Db=1, D=2, Eb=3, E=4, F=5, Gb=6, G=7, Ab=8, A=9, Bb=10, B=11)
NAT = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)


def afinar(x, m):
    """Desvio em centésimos de semitom: média ponderada ao redor da altura certa."""
    f = 440 * 2 ** ((m - 69) / 12)
    seg = x[int(.4 * SR):int(2.7 * SR)]
    e = np.abs(np.fft.rfft(seg * np.hanning(len(seg)), 1 << 18)) ** 2
    fr = np.fft.rfftfreq(1 << 18, 1 / SR)
    tot = peso = 0
    for h in (1, 2, 3):
        k = (fr > f * h * .955) & (fr < f * h * 1.047)
        tot += (e[k] * 1200 * np.log2(fr[k] / (f * h))).sum(); peso += e[k].sum()
    return tot / peso


def amostras(pasta):
    os.makedirs(f'{SITE}/audio/coro', exist_ok=True)
    js = open(f'{pasta}/aahs.js').read()
    for nome, b in re.findall(r'"([A-G]b?\d)": "data:audio/mp3;base64,([^"]+)"', js):
        m = SEMI[nome[:-1]] + 12 * (int(nome[-1]) + 1)
        if m % 4 or not 40 <= m <= 80:
            continue
        x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', '-', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                                         input=base64.b64decode(b), capture_output=True, check=True).stdout, dtype='<f4').astype(float)
        c = afinar(x, m)
        n = np.arange(0, len(x) - 1, 2 ** (-c / 1200))
        x = np.interp(n, np.arange(len(x)), x)
        # A gravação dura 3 s. Repete o miolo com emenda suave para chegar a 5 s.
        a, z, f = int(.7 * SR), int(2.7 * SR), int(.5 * SR)
        r = np.linspace(0, np.pi / 2, f)
        y = x[:z].copy()
        while len(y) < 5 * SR:
            y[-f:] = y[-f:] * np.cos(r) + x[a:a + f] * np.sin(r)
            y = np.concatenate([y, x[a + f:z]])
        y = y[:5 * SR]
        y *= .055 / np.sqrt((y[int(.3 * SR):int(2 * SR)] ** 2).mean())
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame',
                        '-b:a', '48k', '-map_metadata', '-1', f'{SITE}/audio/coro/{m}.mp3'], input=y.astype('<f4').tobytes(), check=True)
        print(m, 'corrigido', round(c), 'centésimos; pico', round(np.abs(y).max(), 2))


HINOS = {
    'noite-feliz': 'Silent_Night', 'santo': 'Holy_Holy_Holy', 'preciosa-graca': 'Amazing_Grace',
    'alegria': 'Joyful_Joyful_We_Adore_Thee', 'doxologia': 'Awake_My_Soul_And_With_The_Sun', 'bondoso-amigo': 'What_A_Friend_We_Have_In_Jesus',
    'sou-feliz': 'It_Is_Well_With_My_Soul', 'seguranca': 'Blessed_Assurance', 'mais-perto': 'Nearer_My_God_To_Thee',
    'deus-velara': 'God_Will_Take_Care_Of_You', 'castelo-forte': 'A_Mighty_Fortress_Is_Our_God', 'rocha-eterna': 'Rock_of_Ages',
    'demos-gloria': 'To_God_Be_the_Glory', 'chamada': 'When_the_Roll_is_Called_Up_Yonder', 'cristo-me-ama': 'Jesus_Loves_Me', 'comigo-habita': 'Abide_With_Me',
}
ALT = {'C': {}, 'G': {'F': 1}, 'D': {'F': 1, 'C': 1}, 'F': {'B': -1}, 'Bb': {'B': -1, 'E': -1},
       'Eb': dict.fromkeys('BEA', -1), 'Ab': dict.fromkeys('BEAD', -1), 'Db': dict.fromkeys('BEADG', -1), 'A': dict.fromkeys('FCG', 1)}
TONICA = {'C': 60, 'G': 67, 'D': 62, 'F': 65, 'Bb': 70, 'Eb': 63, 'Ab': 68, 'Db': 61, 'A': 69}


def voz(txt, qual, tom):
    corpo = ' '.join(l.split(']', 1)[1] for l in txt.splitlines() if l.startswith(f'[V: {qual}]'))
    corpo = re.sub(r'\[[A-Z]:[^\]]*\]|![^!]*!|"[^"]*"|%.*', ' ', corpo)
    corpo = re.sub(r"\[([\^=_]?[A-Ga-g][,']*\d*/*\d*)[^\]|]*\]", r'\1', corpo)  # duas notas na mesma voz: fica a primeira
    assert '[' not in corpo.replace('|]', '').replace('[|', ''), (qual, corpo)
    notas, liga, acid = [], False, {}
    for k in re.finditer(r"([\^=_]?)([A-Ga-gzx])([,']*)(\d*)(/*)(\d*)|(-)|(\|)", corpo):
        if k[8]: acid = {}; continue
        if k[7]: liga = True; continue
        ac, l, o, n, b, d = k.groups()[:6]
        dur = int(n or 1) / ((int(d) if d else 2 ** len(b)) if b else 1)
        if l in 'zx': notas.append([None, dur]); liga = False; continue
        chave = l + o
        if ac: acid[chave] = {'^': 1, '_': -1, '=': 0}[ac]
        m = 60 + NAT[l.upper()] + 12 * l.islower() + 12 * o.count("'") - 12 * o.count(',') + acid.get(chave, ALT[tom].get(l.upper(), 0))
        if liga and notas and notas[-1][0] == m - TONICA[tom]: notas[-1][1] += dur
        else: notas.append([m - TONICA[tom], dur])
        liga = False
    return notas


def separar(txt):
    """Partitura com duas vozes por pauta, escritas como acordes [grave aguda]: vira uma linha por voz."""
    N = r"[\^=_]?[A-Ga-g][,']*\d*/*\d*"
    linhas = []
    for l in txt.splitlines():
        k = re.match(r'\[V: (S[12])\]', l)
        if not k: linhas.append(l); continue
        for v, qual in ((1, 2), (2, 1)):
            linhas.append(re.sub(rf'\[({N})({N})\]', lambda m: m[qual], l).replace(k[0], f'[V: {k[1]}V{v}]', 1))
    return '\n'.join(linhas)


def partituras(pasta):
    saida = {}
    for id_, nome in HINOS.items():
        txt = open(sorted(glob.glob(f'{pasta}/{nome}/*.abc'))[0], encoding='latin-1').read()
        assert 'copyright: public domain' in txt
        if '[V: S1V1]' not in txt: txt = separar(txt)
        tom = re.search(r'^K: *(\w+)', txt, re.M)[1]
        vs = [voz(txt, v, tom) for v in ('S1V1', 'S1V2', 'S2V1', 'S2V2')]
        print(id_, tom, re.search(r'^M: *(\S+)', txt, re.M)[1], re.findall(r'Q: *([^\]\s]+)', txt)[:3], [round(sum(d for _, d in v), 3) for v in vs], [(min(m for m, _ in v if m is not None), max(m for m, _ in v if m is not None)) for v in vs],
              'fim', [v[-1][0] for v in vs])
        saida[id_] = {'tom': TONICA[tom], 'vozes': [' '.join(f"{'p' if m is None else m}:{d:g}" for m, d in v) for v in vs]}
    with open(f'{SITE}/js/vozes.js', 'w', encoding='utf-8') as f:
        f.write('// Gerado por ferramentas/gerar-coro.py. Hinos a quatro vozes, das partituras em domínio público do Open Hymnal Project.\n'
                '// vozes: soprano, contralto, tenor e baixo. Cada nota é a distância da tônica em semitons : tempos ("p" é pausa).\n'
                'export const VOZES = ' + json.dumps(saida, indent=2, ensure_ascii=False) + ';\n')


if __name__ == '__main__':
    if sys.argv[1] != '-': amostras(sys.argv[1])  # '-' refaz só as partituras
    partituras(sys.argv[2])
