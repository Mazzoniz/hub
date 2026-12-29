"""Grava as falas do site com o Kokoro (Apache 2.0, uso comercial livre).

Uso: python gerar-voz.py PASTA_DO_MODELO [voz] [pacote]
Com o nome de um pacote (frases, notas, campo, hino ou tom), regrava só ele.
A pasta precisa ter kokoro-v1.0.onnx e voices-v1.0.bin, de
https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0
Precisa de: pip install kokoro-onnx soundfile, mais node e ffmpeg.
"""
import json, subprocess, sys, tempfile
from pathlib import Path
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

AQUI = Path(__file__).resolve().parent
SAIDA = AQUI.parent / "site" / "audio" / "voz"
modelo = Path(sys.argv[1])
voz = sys.argv[2] if len(sys.argv) > 2 else "pf_dora"
so = sys.argv[3] if len(sys.argv) > 3 else None
SR = 24000
FOLGA = int(0.25 * SR)

falas = json.loads(subprocess.check_output(["node", str(AQUI / "listar-falas.js")]))
k = Kokoro(str(modelo / "kokoro-v1.0.onnx"), str(modelo / "voices-v1.0.bin"))

def pacote(chave):
    raiz = chave.split(".")[0]
    if raiz in ("campo", "hino", "tom"): return raiz
    return "notas" if raiz in ("nota", "n1", "n2", "baixo", "ac") else "frases"

def fim_da_voz(a):
    """A voz às vezes solta um chiado depois da última vogal ("maior-s"). Acha onde a vogal acaba."""
    q = 240
    for i in range(len(a) - q, 0, -q):
        w = a[i:i + q]
        e = np.abs(np.fft.rfft(w * np.hanning(q))) ** 2
        if np.sqrt(np.mean(w ** 2)) > 0.012 and e[30:].sum() < 0.3 * e.sum():
            return i + q
    return len(a)

def limpa(a, texto):
    """Corta silêncio das pontas, iguala o volume e suaviza as bordas."""
    forte = np.where(np.abs(a) > 0.012)[0]
    fim = forte[-1] + 1900
    if texto.rstrip(".?!")[-1] not in "szx":
        fim = min(fim, fim_da_voz(a) + 240)
    a = a[max(0, forte[0] - 480): fim].astype(np.float64)
    rms = np.sqrt(np.mean(a[np.abs(a) > 0.02] ** 2))
    a *= 0.11 / rms
    pico = np.abs(a).max()
    if pico > 0.7: a *= 0.7 / pico
    n = 200
    a[:n] *= np.linspace(0, 1, n); a[-480:] *= np.linspace(1, 0, 480)
    return a

SAIDA.mkdir(parents=True, exist_ok=True)
trilhas, indice, pos = {}, {}, {}
if so:
    antes = json.loads((SAIDA / "indice.json").read_text())
    indice = {c: v for c, v in antes.items() if v[0] != so and c in falas}
    falas = {c: t for c, t in falas.items() if pacote(c) == so}
for chave, texto in falas.items():
    a, sr = k.create(texto, voice=voz, speed=0.92, lang="pt-br")
    assert sr == SR
    a = limpa(a, texto)
    p = pacote(chave)
    trilhas.setdefault(p, [np.zeros(FOLGA)]); pos.setdefault(p, FOLGA)
    indice[chave] = [p, round(pos[p] / SR, 3), round(len(a) / SR, 3)]
    trilhas[p] += [a, np.zeros(FOLGA)]; pos[p] += len(a) + FOLGA

with tempfile.TemporaryDirectory() as tmp:
    for p, partes in trilhas.items():
        w = f"{tmp}/{p}.wav"
        sf.write(w, np.concatenate(partes), SR, subtype="PCM_16")
        subprocess.check_call(["ffmpeg", "-v", "error", "-y", "-i", w, "-c:a", "libmp3lame", "-b:a", "48k", str(SAIDA / f"{p}.mp3")])
(SAIDA / "indice.json").write_text(json.dumps(indice, ensure_ascii=False, separators=(",", ":")))
print({p: round(v / SR) for p, v in pos.items()}, "segundos")
