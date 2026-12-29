"""Transforma um video em folhas de quadros para estudar sem perder nada, e guarda o que foi aprendido.
  python reel.py folhas video.mp4 [pasta]     um quadro em cada troca de cena e a cada 1 s, com o tempo escrito
  python reel.py guarda referencias.md --titulo "..." --autor "..." --link "..." --resumo "a;b;c" --aplicar "a;b"
  python reel.py procura referencias.md palavra-ou-link
Precisa do ffmpeg, numpy e pillow."""
import argparse, datetime, os, re, subprocess, sys
def folhas(a):
    import numpy as np; from PIL import Image, ImageDraw, ImageFont
    W, FPS = 270, 6; w, h = map(int, subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0:s=x', a.video], capture_output=True, text=True, check=True).stdout.strip().split('x')[:2])
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', a.video, '-vf', f'fps={FPS},scale={W}:-2', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
    H = next((c for c in (round(W * h / w / 2) * 2, round(W * w / h / 2) * 2) if len(r) % (W * c * 3) == 0), None)    # video de celular pode vir deitado com rotacao
    if not H: sys.exit('Nao entendi o tamanho do video.')
    q = np.frombuffer(r, np.uint8).reshape(-1, H, W, 3); m = q[:, ::6, ::6].astype(np.int16); dif = np.r_[0, np.abs(np.diff(m, axis=0)).mean((1, 2, 3))]
    viz = [np.median(np.r_[dif[max(1, i - 4):i], dif[i + 1:i + 5]]) if len(dif) > 2 else 0 for i in range(len(dif))]    # corte = salto bem maior que o movimento em volta
    cortes = [i for i in range(1, len(q)) if dif[i] > 18 and dif[i] > 1.8 * viz[i]]; pega = sorted(set(range(0, len(q), FPS)) | set(cortes)); pasta = a.pasta or os.path.splitext(a.video)[0] + '-folhas'; os.makedirs(pasta, exist_ok=True); fo = ImageFont.load_default(22)
    C, L = 6, 3
    for k in range(0, len(pega), C * L):
        lote = pega[k:k + C * L]; im = Image.new('RGB', (C * W, -(-len(lote) // C) * H))
        for j, i in enumerate(lote):
            f = Image.fromarray(q[i]); d = ImageDraw.Draw(f); t = f'{i / FPS:.1f}s' + (' corte' if i in cortes else ''); d.rectangle((0, 0, 14 + 12 * len(t), 28), fill=(0, 0, 0)); d.text((6, 1), t, font=fo, fill=(255, 230, 90)); im.paste(f, (j % C * W, j // C * H))
        im.save(f'{pasta}/folha-{k // (C * L) + 1:02d}.jpg', quality=88)
    print(f'{len(q) / FPS:.0f} s, {len(cortes)} trocas de cena, {len(pega)} quadros em {-(-len(pega) // (C * L))} folhas: {pasta}')
def procura(txt, x): return [b for b in re.split(r'(?m)^(?=## )', txt) if x.lower() in b.lower()]
def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); s = p.add_subparsers(dest='acao', required=True)
    f = s.add_parser('folhas'); f.add_argument('video'); f.add_argument('pasta', nargs='?'); g = s.add_parser('guarda'); g.add_argument('arquivo'); [g.add_argument('--' + n, required=True) for n in ('titulo', 'autor', 'link', 'resumo', 'aplicar')]
    b = s.add_parser('procura'); b.add_argument('arquivo'); b.add_argument('termo'); a = p.parse_args()
    if a.acao == 'folhas': return folhas(a)
    txt = open(a.arquivo, encoding='utf-8').read() if os.path.exists(a.arquivo) else '# Reels estudados\n'
    if a.acao == 'procura': r = procura(txt, a.termo); return print('\n'.join(r) if r else 'Ainda nao foi estudado.')
    base = a.link.split('?')[0].rstrip('/')
    if procura(txt, base): sys.exit('Esse link ja esta guardado.')
    it = lambda t: '\n'.join('- ' + x.strip() for x in t.split(';') if x.strip())
    open(a.arquivo, 'w', encoding='utf-8').write(txt.rstrip() + f'\n\n## {a.titulo}\n{a.autor}, {base}, visto em {datetime.date.today():%d/%m/%Y}\n\n{it(a.resumo)}\n\n**O que aplicar**\n{it(a.aplicar)}\n'); print('Guardado em', a.arquivo)
if __name__ == '__main__': main()
