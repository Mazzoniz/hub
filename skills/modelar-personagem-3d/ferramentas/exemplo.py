"""Boneco simples de blocos, para provar que as ferramentas funcionam e servir de ponto de partida (o conferidor deixa 4 avisos leves de encaixe, de propósito).
  python exemplo.py boneco.json     grava boneco.json e boneco-ossos.json; depois rode o confere_modelo.py"""
import sys, json
from kit import *
sai = sys.argv[1]; PELE, PANO, CORO = '#c98f5a', '#3f5a7a', '#5a3d2a'
tora([(0, 1.75, 0, .42, .32), (0, 2.3, 0, .55, .4), (0, 2.95, 0, .72, .46), (0, 3.2, 0, .45, .34)], PANO, 'tronco', tremor=.02)
tora([(0, 3.1, .02, .26, .24), (0, 3.4, .04, .42, .4), (0, 3.95, .04, .4, .38), (0, 4.15, .02, .24, .24)], PELE, 'cabeca', tremor=.02)
O = {'B': [], 'P': []}
for k, n in ((-1, 'E'), (1, 'D')):
    B = [(k * .78, 3.0, 0), (k * .92, 2.35, -.02), (k * .95, 1.8, .06), (k * .95, 1.5, .08)]; P = [(k * .3, 1.85, 0), (k * .34, 1.05, .03), (k * .36, .28, 0), (k * .36, 0, .04)]
    tora([(k * .6, 3.0, 0, .2, .2), (*B[0], .25, .24), (*B[1], .19, .19), (*B[2], .19, .18), (*B[3], .2, .18)], PELE, f'braco{n}', tremor=.02, eixo=(0, -1, 0))
    tora([(*P[0], .28, .28), (*P[1], .23, .23), (*P[2], .2, .2), (k * .36, .12, .02, .22, .24)], PANO, f'perna{n}', tremor=.02, eixo=(0, -1, 0))
    tora([(k * .36, .32, .08, .2, .22), (k * .36, .12, .12, .26, .4), (k * .36, 0, .12, .27, .42)], CORO, f'perna{n}', tremor=.0, eixo=(0, -1, 0))
    O['B'].append(B); O['P'].append(P)
salva(sai); json.dump(O, open(sai.replace('.json', '-ossos.json'), 'w'))
