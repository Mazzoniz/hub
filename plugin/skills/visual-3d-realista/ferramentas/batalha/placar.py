"""Poe as barras de vida do jogo por cima dos quadros gravados. Uso: python placar.py quadros saida"""
import sys, os, json, numpy as np
from PIL import Image, ImageDraw, ImageFont
from multiprocessing import Pool
ent, sai = sys.argv[1:3]; W, H = 1080, 1920; V = json.load(open(ent + '/vidas_0.json')); fo = next((ImageFont.truetype(f, 40) for f in ('/usr/share/fonts/opentype/inter/Inter-Bold.otf', '/System/Library/Fonts/Supplemental/Arial Bold.ttf', 'C:/Windows/Fonts/arialbd.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf') if os.path.exists(f)), None) or ImageFont.load_default(40)
def barra(d, x, y, w, f, a, b):
    h, k = 20, 9; q = lambda w: [(x + k, y), (x + w + k, y), (x + w, y + h), (x, y + h)]; d.polygon(q(w), fill=(0, 0, 0, 150), outline=(255, 255, 255, 70)); n = int(w * f)
    if n > 2: 
        for i in range(n): t = i / w; d.line([(x + k + i, y + 1), (x + i, y + h - 1)], fill=tuple(int(p + (r - p) * t) for p, r in zip(a, b)) + (255,), width=2)
def um(i):
    im = Image.open(f'{ent}/{i:04d}.jpg').resize((W, H), Image.LANCZOS); u = [V[str(max(0, i - k))] for k in range(5)]; al = sum('luta' in q[3].split() for q in u) / 5
    if al: 
        c = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(c); d.text((W / 2, 168), 'Aranha robô', font=fo, fill=(243, 233, 216, 255), anchor='mm', stroke_width=2, stroke_fill=(0, 0, 0, 120)); barra(d, 150, 200, 780, sum(q[1] for q in u) / 1000, (216, 19, 12), (255, 90, 60))
        d.text((90, 1650), 'Homem-urso', font=fo, fill=(243, 233, 216, 255), anchor='lm', stroke_width=2, stroke_fill=(0, 0, 0, 120)); barra(d, 90, 1682, 430, sum(q[0] for q in u) / 500, (255, 138, 43), (255, 210, 122)); c.putalpha(c.getchannel('A').point(lambda x: int(x * al))); im.paste(c, (0, 0), c)
    im.save(f'{sai}/{i:04d}.jpg', quality=95)
if __name__ == '__main__':
    os.makedirs(sai, exist_ok=True)
    with Pool(4) as p: p.map(um, sorted(int(f[:4]) for f in os.listdir(ent) if f.endswith('.jpg')))
