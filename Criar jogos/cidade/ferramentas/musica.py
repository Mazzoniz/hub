#!/usr/bin/env python3
"""Monta a música e o som de fundo em sons/musica/. Só gravações e músicas prontas de uso livre (CC0), nada gerado aqui.
uso: python3 -I ferramentas/musica.py <pasta public/sounds do game-sound-effects> <pasta com as músicas>
     (músicas: npm pack @netforge/asset-library-files@0.2.0, pasta library/audio/music)
Música nova: ponha o arquivo na pasta das músicas, uma linha em MUSICA e o nome em MUSICAS (som.js). Os .mp3 ficam fora do hub."""
import sys, os, subprocess
import numpy as np
SR = 44100; SAI = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'sons', 'musica'); O, F = 'opengameart/', 'freesound/'
MUSICA = {'luta': 'battle_theme_a.mp3'}
# fundo: segundos e camadas (arquivo, quando entra, volume em dB, repete a cada tantos segundos ou None)
FUNDO = {
 'dia': (30, [(F + 'traffic-4', 0, -20, 13), (O + 'bird-1', 1, -8, None), (O + 'bird-3', 9, -10, None), (O + 'bird-5', 15, -11, None), (O + 'bird-2', 21, -9, None)]),
 'noite': (28, [(O + 'crickets-2', 0, -12, 13), (O + 'wind-4', 0, -19, 13)]),
 'mata': (28, [(O + 'forest-2', 0, -9, 13), (O + 'bird-4', 6, -14, None), (O + 'bird-1', 17, -13, None)]),
 'porto': (24, [(O + 'ocean_wave-1', 0, -8, 9), (O + 'ocean_wave-4', 4, -9, 8), (O + 'wind-4', 0, -20, 13)]),
 'usina': (26, [(O + 'water_flow-2', 0, -15, 7), (O + 'bubbles-1', 2, -12, 9), (O + 'bubbles-4', 8, -6, 13)]),
 'mina': (28, [(O + 'wind-4', 0, -11, 13), (O + 'wind-1', 5, -13, 11)]),
 'torcida': (28, [(O + 'crowd-1', 0, -10, 13)])}
def le(c):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', c, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(r, np.float32).copy()
def grava(nome, x, kb):
    os.makedirs(SAI, exist_ok=True); subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-i', '-', '-b:a', f'{kb}k', os.path.join(SAI, nome + '.mp3')], input=x.astype(np.float32).tobytes(), check=True)
sons, musicas = sys.argv[1], sys.argv[2]
for nome, arq in MUSICA.items():
    os.makedirs(SAI, exist_ok=True); subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', os.path.join(musicas, arq), '-map', '0:a', '-map_metadata', '-1', '-af', 'loudnorm=I=-18:TP=-2', '-ar', '44100', '-b:a', '112k', os.path.join(SAI, nome + '.mp3')], check=True); print(nome, arq)
for nome, (seg, cam) in FUNDO.items():
    N = seg * SR; y = np.zeros(N)
    for arq, em, db, cada in cam:
        x = le(os.path.join(sons, arq + '.mp3')); r = min(int(1.6 * SR), len(x) // 3); env = np.ones(len(x)); env[:r] = np.sin(np.linspace(0, np.pi / 2, r)); env[-r:] = np.cos(np.linspace(0, np.pi / 2, r)); x = x * env * 10 ** (db / 20)
        # as pontas se cruzam e o que passa do fim volta para o começo: a repetição não tem corte
        voltas = max(1, round(seg / cada)) if cada else 1
        for v in range(voltas): i = (int(em * SR) + int(v * N / voltas) + np.arange(len(x))) % N; np.add.at(y, i, x)
    y *= 10 ** (-28 / 20) / np.sqrt((y ** 2).mean()); y *= min(1, .85 / np.abs(y).max()); grava('f-' + nome, y, 64); print('f-' + nome, seg, 's', f'{20 * np.log10(np.sqrt((y ** 2).mean())):.1f} dB')
