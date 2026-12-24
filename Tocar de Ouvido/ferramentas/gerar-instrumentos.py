"""Prepara os sons dos instrumentos. Uso: gerar-instrumentos.py PASTA_COM_OS_JS

Os .js são *-mp3.js da FluidR3 GM (github.com/gleitz/midi-js-soundfonts), licença CC BY 3.0.
Escreve site/audio/inst/*.mp3: um arquivo por instrumento, com uma nota a cada 4 semitons,
em fatias de 3,2 s com 0,1 s de silêncio antes. As notas de cada um estão em site/js/instrumentos.js.
"""
import base64, os, re, subprocess, sys
import numpy as np
from concurrent.futures import ThreadPoolExecutor

SR, FATIA, ANTES = 24000, 3.2, 0.1
SITE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'site')
SEMI = dict(C=0, Db=1, D=2, Eb=3, E=4, F=5, Gb=6, G=7, Ab=8, A=9, Bb=10, B=11)
# nome: (arquivo de origem, nota mais grave, nota mais aguda, corda dedilhada?)
LISTA = {
    'violao': ('acoustic_guitar_nylon', 40, 84, True), 'aco': ('acoustic_guitar_steel', 52, 96, True),
    'guitarra': ('electric_guitar_clean', 40, 84, True), 'baixo': ('electric_bass_finger', 28, 64, True),
    'violino': ('violin', 48, 88, False), 'violoncelo': ('cello', 28, 76, False),
    'flauta-doce': ('recorder', 52, 96, False), 'flauta': ('flute', 52, 96, False), 'gaita': ('harmonica', 52, 96, False),
    'sax': ('alto_sax', 40, 84, False), 'trompete': ('trumpet', 40, 84, False), 'sanfona': ('accordion', 40, 84, False),
}


def ler(b):
    return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', '-', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                                        input=b, capture_output=True, check=True).stdout, dtype='<f4').astype(float)


def afinar(x, m):
    """Desvio em centésimos de semitom, pela fundamental e primeiros harmônicos."""
    f = 440 * 2 ** ((m - 69) / 12)
    seg = x[int(.3 * SR):int(1.8 * SR)]
    e = np.abs(np.fft.rfft(seg * np.hanning(len(seg)), 1 << 18)) ** 2
    fr = np.fft.rfftfreq(1 << 18, 1 / SR)
    tot = peso = 0
    for h in (1, 2, 3):
        k = (fr > f * h * .972) & (fr < f * h * 1.029)
        tot += (e[k] * 1200 * np.log2(np.maximum(fr[k], 1) / (f * h))).sum(); peso += e[k].sum()
    return tot / peso


def fazer(pasta, nome):
    origem, a, z, dedilhada = LISTA[nome]
    notas = {SEMI[n[:-1]] + 12 * (int(n[-1]) + 1): b for n, b in
             re.findall(r'"([A-G]b?\d)": "data:audio/mp3;base64,([^"]+)"', open(f'{pasta}/{origem}.js').read())}
    fatias, desvios = [], []
    for m in range(a, z + 1, 4):
        x = ler(base64.b64decode(notas[m]))
        x = x[np.argmax(np.abs(x) > np.abs(x).max() * .02):]
        c = afinar(x, m); desvios.append(round(c))
        x = np.interp(np.arange(0, len(x) - 1, 2 ** (-c / 1200)), np.arange(len(x)), x)
        n = int((FATIA - ANTES - .02) * SR)
        if len(x) < n and not dedilhada:  # sopros e arcos: repete o miolo para a nota não acabar antes
            f = int(.3 * SR); ini = int(.6 * SR); fim = min(len(x) - 1, int(2.2 * SR)); r = np.linspace(0, np.pi / 2, f)
            y = x[:fim].copy()
            while len(y) < n:
                y[-f:] = y[-f:] * np.cos(r) + x[ini:ini + f] * np.sin(r); y = np.concatenate([y, x[ini + f:fim]])
            x = y
        x = np.pad(x[:n], (0, max(0, n - len(x))))
        x *= (.085 if dedilhada else .06) / np.sqrt((x[:int(1.2 * SR)] ** 2).mean())
        p = np.abs(x).max()
        if p > .62: x *= .62 / p
        s = int(.12 * SR); x[-s:] *= np.linspace(1, 0, s)
        fatias.append(np.concatenate([np.zeros(int(ANTES * SR)), x, np.zeros(int(FATIA * SR) - int(ANTES * SR) - len(x))]))
    y = np.concatenate(fatias)
    destino = f'{SITE}/audio/inst/{nome}.mp3'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '48k',
                    '-map_metadata', '-1', destino], input=y.astype('<f4').tobytes(), check=True)
    return nome, len(fatias), os.path.getsize(destino) // 1000, desvios


if __name__ == '__main__':
    os.makedirs(f'{SITE}/audio/inst', exist_ok=True)
    with ThreadPoolExecutor(4) as t:
        for r in t.map(lambda n: fazer(sys.argv[1], n), LISTA): print(*r)
