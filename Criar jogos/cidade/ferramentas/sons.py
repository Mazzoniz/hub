#!/usr/bin/env python3
"""Monta os sons do jogo a partir de gravações livres (CC0). Cada som é uma receita: camadas de gravações, sem nada gerado por computador.
uso: python3 -I ferramentas/sons.py <pasta public/sounds do pacote game-sound-effects> [nome ...]
     (baixar: npm pack game-sound-effects@0.2.6 --ignore-scripts, e abrir o .tgz)
Sem nomes, refaz todos e apaga os antigos. No fim mostra os pares parecidos demais. Os .mp3 ficam fora do hub.
Som novo: uma linha em RECEITA e outra em SONS (som.js)."""
import sys, os, subprocess, glob
import numpy as np
SR = 44100; AQUI = os.path.dirname(os.path.abspath(__file__)); SAI = os.path.join(AQUI, '..', 'sons')
P = {'R': 'rpg-audio', 'I': 'impact-sounds', 'C': 'casino-audio', 'O': 'opengameart', 'F': 'freesound'}
def c(arq, em=0, db=0, vel=1, de=0, dur=None, grave=None, agudo=None): return (arq, em, db, vel, de, dur, grave, agudo)  # em: quando entra (s); vel: velocidade e tom; grave/agudo: corta acima/abaixo (Hz)
n = lambda s: 2 ** (s / 12)
i3 = lambda nome, k=3: [f'I/{nome}_00{q}' for q in range(k)]
def notas(arq, tons, passo, db=0, **k): return [c(arq, q * passo, db, n(t), **k) for q, t in enumerate(tons)]
SINO, VIDRO = 'I/impactBell_heavy_000', 'I/impactGlass_light_001'
RECEITA = {
 # ---- telas e botões: madeira, papel e cartas, sempre curtos
 'botao': [[c(f'I/impactWood_light_00{q}', vel=1.25, dur=.12)] for q in (0, 1, 2)],
 'abre': [[c('C/card-fan-1', vel=1.1)], [c('C/card-fan-2', vel=1.1)]],
 'fecha': [[c('C/card-slide-3', vel=.8), c('R/bookClose', .1, -4, .9, dur=.3)]],
 'vira': [[c('O/page_turn-1', dur=.6)], [c('O/page_turn-3', dur=.6)]],
 'marca': [[c('C/card-place-1')], [c('C/card-place-2')], [c('C/card-place-3')]],
 'nega': [[c('I/impactPlank_medium_000', vel=.8, dur=.12), c('I/impactPlank_medium_001', .13, -1, .7, dur=.16)]],
 'cortina': [[c('R/cloth1', vel=.8), c('O/whoosh-4', 0, -8, 1.2)], [c('R/cloth3', vel=.8), c('O/whoosh-4', 0, -8, 1.1)]],
 'porta': [[c('R/doorOpen_1'), c('O/bell-2', .16, -7)]],
 'mapa': [[c('O/paper-1', vel=1.1, dur=.8)]],
 'bueiro': [[c('I/impactPlate_heavy_003', vel=.6), c('O/dig-1', .05, -5, .7)]],
 # ---- cidade
 'passo': [[c(f'O/squish-{q}', vel=1.15, dur=.22, agudo=120)] for q in (1, 3, 4, 5)],
 'moeda': [[c('R/handleCoins2', de=d, vel=1.2, dur=.3), c(VIDRO, 0, -7, n(t), dur=.3)] for d, t in ((0, 7), (.08, 9), (.16, 12))],
 'achou': [notas(VIDRO, (0, 5, 9), .07, -4) + [c('R/handleCoins', .12)]],
 'compra': [[c('R/handleCoins2'), c('F/gavel-1', .3, -3, 1.1, dur=.3)]],
 'vende': [[c('C/chips-stack-1'), c('C/chips-stack-3', .14), c('R/handleCoins', .3, -2)]],
 'fechado': [[c('O/chain-1', dur=.7), c('I/impactMetal_medium_000', .03, -5, .8, dur=.3)]],
 'encontro': [[c('I/impactPlank_medium_002', vel=.5), c('I/impactPlank_medium_003', .16, 0, .62)]],
 'amanhece': [[c('O/ding-3', vel=.75), c('O/ding-3', .35, -3, .75 * n(4))]],
 # ---- Zits: comprar, crescer e evoluir
 'surge': [[c('O/whoosh-4', vel=1.3)] + notas('O/ding-1', (0, 4, 7), .09, -2) + [c('F/tambourine-3', .27, -5)]],
 'caixa': [[c('C/cards-pack-open-1'), c('I/impactWood_heavy_002', .22, 0, .9), c('O/wood_chop-3', .24, -3, .8)]],
 'solta': [[c('O/pop-1')], [c('O/pop-2')]],
 'engole': [[c('O/drink-1', vel=.75, dur=.7)], [c('O/drink-5', vel=.75, dur=.7)]],
 'evolui': [[c('O/drumroll-1', 0, -3, dur=1.5)] + [c('F/tambourine-4', 1.45, -4)] + [c(SINO, 1.45 + q * .11, -2, n(t)) for q, t in enumerate((0, 4, 7, 12))]],
 'nivel': [notas(SINO, (0, 4, 7), .12, 0, dur=.8)],
 'melhora': [[c('O/hammer-3', vel=1.2), c('O/hammer-4', .13, 0, 1.35)]],
 'chip': [[c('R/metalLatch', vel=1.2), c('R/metalClick', .12, 0, 1.4)]],
 'missao': [[c('F/tambourine-1'), c('F/tambourine-2', .14), c('R/handleCoins', .22, -4)]],
 'fervura': [[c('O/bubbles-1', dur=1.1)]],
 'pronto': [[c('O/ding-2'), c('O/ding-2', .2, 0, n(5))]],
 'falhou': [[c('F/porcelain-2', vel=.8), c('F/porcelain-4', .1, -2, .7)]],
 # ---- luta
 'conta': [[c('I/impactSoft_heavy_001', vel=.7), c('I/impactPlank_medium_001', 0, -7, .6)]],
 'ja': [[c(SINO, vel=.8), c('I/impactPunch_heavy_001', 0, -2, .7)]],
 'entra': [[c('O/whoosh-4', vel=1.5, dur=.35), c('O/ground_slam-1', .26)], [c('O/whoosh-4', vel=1.35, dur=.35), c('O/ground_slam-2', .26)]],
 'bote': [[c('O/whip-1', vel=.8, dur=.4)], [c('O/wing_flap-2', vel=.9)]],
 'lanca': [[c('O/arrow-1', vel=.9, dur=.5)], [c('O/arrow-2', vel=.9, dur=.5)]],
 'especial': [[c('O/drumroll-1', 0, 0, 1.15, dur=.8), c('O/wind-3', 0, -4, 1.2, dur=.9)]],
 'golpe': [[c(f'I/impactPunch_heavy_00{q}')] for q in range(4)],
 'pancada': [[c('I/impactPunch_heavy_004', vel=.8), c('O/ground_slam-4', .02, -1, .75)], [c('I/impactPunch_heavy_002', vel=.75), c('O/ground_slam-5', .02, -1, .75)]],
 'cheio': [[c('I/impactPunch_heavy_003'), c('O/clang-4', 0, -2, 1.2), c('F/tambourine-3', .05, -5)]],
 'fraco': [[c('I/impactSoft_medium_001', vel=.9)], [c('I/impactSoft_medium_003', vel=.9)]],
 'desvia': [[c('O/whoosh-2', vel=.6)], [c('O/whoosh-5', vel=.6)]],
 'cai': [[c('O/ground_slam-3', .0, -5, .9), c('I/impactSoft_heavy_003', .2, 0, .55), c('O/ground_slam-1', .22, -2, .55), c('O/leaves-3', .3, -12, .7)]],
 'energia': [[c('F/lighter-4', vel=1.2, dur=.3)]],
 'vitoria': [[c('F/tambourine-1', 0, -5), c('F/tambourine-2', .3, -5)] + [c(SINO, a, 0, n(t)) for a, t in ((0, 0), (.15, 0), (.3, 4), (.5, 7), (.8, 12))] + [c('O/applause-1', .6, -8, de=1.5, dur=2.4)]],
 'derrota': [[c(SINO, 0, 0, .7), c(SINO, .32, 0, .7 * n(-3)), c(SINO, .7, 0, .7 * n(-7)), c('I/impactSoft_heavy_002', .7, -3, .5)]],
 # ---- efeitos que ficam no Zit
 'ef_escudo': [[c('I/impactPlate_medium_000', vel=.8), c('I/impactMetal_heavy_002', .05, -4, .7)]],
 'ef_raiz': [notas('F/porcelain-5', (0, 5, 9, 12), .1) + [c('O/pour-1', 0, -5, 1.2, dur=.9)]],
 'ef_furia': [[c('I/impactPlank_medium_000', q * .1, -4 + q, .5 * n(q * 2)) for q in range(5)]],
 'ef_veneno': [[c('O/bubbles-4', vel=.75, dur=.9), c('O/hiss-2', 0, -9, .8)]],
 'ef_queima': [[c('F/matchstick-4', vel=.85), c('O/campfire-2', .25, -2, dur=.9)]],
 'ef_confuso': [[c('O/spring-1'), c('O/spring-4', .2, -4, 1.3)]],
 'ef_isca': [[c('O/zipper-1', vel=.8, dur=.4), c('I/impactTin_medium_001', .3, 0, .8)]],
 'ef_lento': [[c('O/hiss-3', vel=.7)]],
 'ef_dreno': [[c('O/drink-3', vel=.6, dur=.8), c('O/squish-2', .05, -4, .7)]],
 # ---- a matéria de cada elemento, por cima da pancada
 'el_terra': [[c(f'I/impactMining_00{q}', vel=.7), c('O/dig-1', .06, -7, .8, dur=.5)] for q in range(3)],
 'el_gelo': [[c(f'F/porcelain-{p}', vel=1.5, agudo=700), c(f'I/impactGlass_medium_00{q}', .02, -2, 1.2)] for q, p in ((0, 2), (1, 3), (2, 4))],
 'el_cristal': [[c(f'I/impactGlass_heavy_00{q}', vel=.7), c(f'I/impactGlass_light_00{q}', .07, -5, .8), c(f'I/impactGlass_light_00{q}', .14, -8, 1)] for q in range(3)],
 'el_mata': [[c(f'O/wood_chop-{p}', vel=.85), c(f'O/twig_snap-{t}', .03, -2, .9), c('O/leaves-3', .08, -9)] for p, t in ((3, 1), (4, 2), (5, 1))],
 'el_veneno': [[c(f'O/squish-{q}', vel=.55), c('O/bubbles-5', .12, -3, .7)] for q in (1, 2, 3)],
 'el_agua': [[c(f'O/splash-{q}', vel=v)] for q, v in ((1, .9), (2, .85), (5, .85))],
 'el_luz': [[c(f'F/matchstick-{q}', vel=1.3, dur=.7), c('F/tambourine-4', .03, -5, 1.4), c('I/impactGlass_light_003', .05, -3, 1.6)] for q in (5, 4)],
 'el_sucata': [[c(f'I/impactPlate_heavy_00{q}', vel=.85), c(f'O/clang-{k}', 0, -6, .8, dur=.7)] for q, k in ((0, 1), (1, 2), (2, 3))],
 # ---- a voz de cada família, feita do material do corpo; no jogo a 1ª forma soa mais fina e a 3ª mais grossa
 'voz_talha': [[c('O/dig-1', vel=.6, dur=.7), c('I/impactMining_003', .28, 0, .55), c('I/impactMining_004', .42, -2, .5)]],
 'voz_gume': [[c('R/drawKnife1', vel=1.1), c('F/porcelain-1', .22, -4, 1.6)]],
 'voz_lodo': [[c('O/squish-2', vel=.45), c('O/squish-5', .32, -2, .5), c('O/squish-3', .5, -3, .6)]],
 'voz_sonda': [[c('O/bubbles-1', de=.6, dur=.7, vel=.7), c('R/metalPot2', .1, -6, .6, grave=900)]],
 'voz_nucleo': [notas('I/impactGlass_medium_003', (0, 3, -2, 5), .09, 0, dur=.4)],
 'voz_facho': [[c('F/lighter-3', vel=.9, dur=.6), c('O/campfire-3', .2, 0, .9, dur=.8)]],
 'voz_cerne': [[c('R/creak1', vel=.75, dur=.8), c('O/twig_snap-2', .4, -3, .8)]],
 'voz_morro': [[c('R/creak3', vel=.4, dur=.9, grave=1500), c('O/ground_slam-2', .45, 0, .5)]],
 'voz_agulha': [[c('R/knifeSlice', vel=1.3), c('R/knifeSlice2', .16, 0, 1.6), c('O/whoosh-5', .0, -3, .8)]],
 'voz_fundo': [[c('O/drink-2', vel=.45, dur=.9), c('O/splash-4', .5, -3, .7)]],
 'voz_caldo': [[c('O/bubbles-2', q * .11, -q, .7 * n(q * 3)) for q in range(5)] + [c('R/metalPot1', .5, -8, 1.3, dur=.3)]],
 'voz_goela': [[c('I/impactMining_001', q * .08, -q * 2, 1.4 - q * .15) for q in range(5)] + [c('I/impactGlass_heavy_004', .35, -4, .5)]],
 'voz_vitral': [notas(VIDRO, (12, 7, 10, 3, 5), .07, 0, dur=.3) + [c('F/tambourine-3', .3, -6, 1.5)]],
 'voz_vigia': [[c(f'I/impactWood_light_00{q % 5}', q * .055 + (.12 if q > 3 else 0), 0, 1.5 + (q % 3) * .15, dur=.08) for q in range(8)] + [c('O/leaves-5', .1, -8, 1.3, dur=.5)]],
 'voz_brasa': [[c('O/wrench-1', vel=.8, dur=.5), c('O/hiss-1', .3, -2, 1.1, dur=.6), c('O/clang-4', .3, -6, .6)]],
}
def le(base, camada):
    arq, em, db, vel, de, dur, grave, agudo = camada; pasta, nome = arq.split('/'); f = f'{base}/{P[pasta]}/{nome}.mp3'
    if not os.path.exists(f): sys.exit('falta ' + f)
    flt = ','.join(x for x in ('silenceremove=start_periods=1:start_threshold=-45dB', f'asetrate={int(SR * vel)},aresample={SR}' if vel != 1 else '', f'lowpass=f={grave}' if grave else '', f'highpass=f={agudo or 45}') if x)
    b = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(de), '-i', f, '-af', 'aresample=%d,' % SR + flt, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(b, np.float32).copy()
    if dur and len(x) > dur * SR: x = x[:int(dur * SR)]; k = min(len(x), int(SR * max(.04, dur * .35))); x[-k:] *= np.linspace(1, 0, k) ** 1.5
    pico = np.abs(x).max() or 1; return int(em * SR), x / pico * 10 ** (db / 20)
def forte(x):  # volume percebido: média do trecho de 60 ms mais alto
    j = int(.06 * SR); e = np.convolve(x ** 2, np.ones(j) / j, 'same') if len(x) > j else x ** 2; return float(np.sqrt(e.max()))
def monta(base, camadas):
    L = [le(base, q) for q in camadas]; y = np.zeros(max(a + len(x) for a, x in L)); 
    for a, x in L: y[a:a + len(x)] += x
    fim = np.nonzero(np.abs(y) > np.abs(y).max() * .004)[0][-1] + 1; y = y[:fim]; k = min(len(y), int(.012 * SR)); y[-k:] *= np.linspace(1, 0, k)
    return y * min(.17 / forte(y), .85 / np.abs(y).max())
def retrato(y):  # 24 faixas de altura x 8 momentos, para comparar um som com outro
    y = np.pad(y, (0, max(0, 2048 - len(y)))); f = np.fft.rfftfreq(2048, 1 / SR); bordas = np.geomspace(60, 16000, 25); T = []
    for a in range(0, min(len(y) - 2047, int(1.2 * SR)), 1024):
        s = np.abs(np.fft.rfft(y[a:a + 2048] * np.hanning(2048))) ** 2; T.append([np.log10(1e-6 + s[(f >= bordas[q]) & (f < bordas[q + 1])].sum()) for q in range(24)])
    T = np.array(T); alvo = np.full((52, 24), -6.0); alvo[:len(T)] = T[:52]; return (alvo.reshape(13, 4, 24).mean(1)).ravel()
if __name__ == '__main__':
    base, so = sys.argv[1], sys.argv[2:]; os.makedirs(SAI, exist_ok=True)
    if not so: [os.remove(f) for f in glob.glob(SAI + '/*.mp3')]
    R = {}; usados = set(); faz = [(nome, q, cam) for nome, t in RECEITA.items() if not so or nome in so for q, cam in enumerate(t, 1)]
    from concurrent.futures import ThreadPoolExecutor as Fila
    with Fila(4) as fila:
        for (nome, q, cam), y in zip(faz, fila.map(lambda t: monta(base, t[2]), faz)):
            usados |= {x[0] for x in cam}
            if q == 1: R[nome] = (retrato(y), len(y) / SR)
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '80k', f'{SAI}/{nome}{q}.mp3'], input=y.astype(np.float32).tobytes(), check=True)
    if not so:
        open(SAI + '/ORIGEM.md', 'w').write('# De onde vêm os sons\nGravações de uso livre (CC0 1.0: pode usar e vender, crédito não é obrigatório), juntadas por `ferramentas/sons.py`. Os .mp3 não ficam no hub.\nPacote [game-sound-effects 0.2.6](https://github.com/ChrisWu132/game-sfx): sons de Kenney (kenney.nl), autores do OpenGameArt e do Freesound (coleção FSD50K).\n\nArquivos usados (R rpg-audio, I impact-sounds, C casino-audio, O opengameart, F freesound):\n' + ', '.join(sorted(usados)) + '\n')
    # o jogo lê um arquivo só: tamanho do índice (4 bytes), índice {nome: [começo, tamanho]} e os mp3 em seguida
    import json; corpo, ind = b'', {}
    for f in sorted(glob.glob(SAI + '/*.mp3')): b = open(f, 'rb').read(); ind[os.path.basename(f)[:-4]] = [len(corpo), len(b)]; corpo += b
    j = json.dumps(ind).encode(); open(SAI + '/todos.bin', 'wb').write(len(j).to_bytes(4, 'little') + j + corpo)
    N = list(R); M = np.array([R[k][0] for k in N]); pares = sorted((float(np.sqrt(((M[a] - M[b]) ** 2).mean())), N[a], N[b]) for a in range(len(N)) for b in range(a))
    print(len(N), 'sons,', sum(len(v) for v in RECEITA.values()), 'arquivos'); print('mais parecidos:', *[f'{d:.2f} {a}={b}' for d, a, b in pares[:10]], sep='\n  '); print('duração:', ' '.join(f'{k}:{v[1]:.2f}' for k, v in R.items()))
