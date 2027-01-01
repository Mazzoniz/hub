# Junta num arquivo só os sons que o jogo usa. uso: juntar_sons.py <efeitos> <musica> <saida>
import sys, os, json, glob, re, shutil
USA = 'botao abre fecha marca nega cortina porta mapa passo achou compra vende fechado encontro amanhece surge evolui missao pronto falhou ja entra bote especial golpe pancada cheio fraco cai energia vitoria derrota ef_escudo ef_furia ef_queima ef_lento ef_dreno el_terra el_mata el_agua el_luz'.split()
fx, mus, sai = sys.argv[1:4]; os.makedirs(sai, exist_ok=True); corpo, ind = b'', {}
arq = [f for f in sorted(glob.glob(fx + '/*.mp3')) if re.sub(r'\d+$', '', os.path.basename(f)[:-4]) in USA] + [f'{mus}/{n}.mp3' for n in ('luta', 'f-dia', 'f-noite', 'f-mata', 'f-porto', 'f-mina')]
falta = set(USA) - {re.sub(r'\d+$', '', os.path.basename(f)[:-4]) for f in arq}; assert not falta, falta
for f in arq: b = open(f, 'rb').read(); ind[os.path.basename(f)[:-4]] = [len(corpo), len(b)]; corpo += b
j = json.dumps(ind).encode(); open(sai + '/jogo.bin', 'wb').write(len(j).to_bytes(4, 'big') + j + corpo); shutil.copy(fx + '/ORIGEM.md', sai); print(len(ind), 'sons', round(len(corpo) / 1e6, 1), 'MB')
