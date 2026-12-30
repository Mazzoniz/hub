"""Folha de lendário: o bicho grande na noite cósmica, com brilho em volta, e as 3 vistas embaixo.
python cena.py saida.png frente.png vistas.png "Nome" "frase" "#brilho" [semente]   (frente: VAZIO=1 ESCALA=2 node ver.mjs, um giro; vistas: VAZIO=1, giros 0,1.57,3.14)"""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../skills/modelar-personagem-3d/ferramentas'))
import numpy as np; from PIL import Image, ImageDraw, ImageFilter, ImageColor
from confere_modelo import letra
out, fr, vi, nome, frase, cor = sys.argv[1:7]; W, H = 1500, 1500; c = np.array(ImageColor.getrgb(cor), float); rg = np.random.default_rng(int((sys.argv + ['1'])[7]))
y, x = np.mgrid[0:H, 0:W].astype(float); d = np.hypot((x - W / 2) / 900, (y - 560) / 760); f = np.clip(1 - d, 0, 1)[..., None] ** 1.5
nev = np.zeros((H, W))
for k in range(1, 5): g = rg.random((4 * k + 2, 4 * k + 2)); nev += np.asarray(Image.fromarray((g * 255).astype('uint8')).resize((W, H), Image.BICUBIC), float) / 255 / k
nev = np.clip((nev - 1.0) * 1.3, 0, 1)[..., None]; im = np.array([15, 13, 38.]) + f * c * .42 + nev * c * .22 * (.4 + f); im = Image.fromarray(np.clip(im, 0, 255).astype('uint8')).convert('RGBA'); D = ImageDraw.Draw(im)
for _ in range(260): px, py, r = rg.integers(0, W), rg.integers(0, H), rg.random() ** 5 * 3.2 + .7; D.ellipse((px - r, py - r, px + r, py + r), fill=(255, 250, 230, int(120 + 135 * rg.random())))
for _ in range(14):
    px, py, r = rg.integers(40, W - 40), rg.integers(30, 1050), rg.integers(7, 17); D.polygon([(px, py - r), (px + r * .2, py - r * .2), (px + r, py), (px + r * .2, py + r * .2), (px, py + r), (px - r * .2, py + r * .2), (px - r, py), (px - r * .2, py - r * .2)], fill=(255, 250, 225, 235))
def poe(b, cx, base, w, h, brilho):
    b = b.crop(b.getchannel('A').point(lambda v: 255 * (v > 20)).getbbox()); k = min(w / b.width, h / b.height); b = b.resize((int(b.width * k), int(b.height * k)), Image.LANCZOS); p = (int(cx - b.width / 2), int(base - b.height)); a = Image.new('L', im.size); a.paste(b.getchannel('A'), p)
    for r, q in ((brilho * 3, .55), (brilho, .75), (max(2, brilho // 7), .9)): g = Image.new('RGBA', im.size, tuple(int(v) for v in np.clip(c * .7 + 80, 0, 255)) + (0,)); g.putalpha(a.filter(ImageFilter.GaussianBlur(r)).point(lambda v, q=q: int(v * q))); im.alpha_composite(g)
    im.alpha_composite(b, p)
poe(Image.open(fr), W / 2, 1040, 1380, 990, 26); D = ImageDraw.Draw(im); D.text((W / 2, 1062), nome, fill='white', font=letra(64), anchor='mt'); D.text((W / 2, 1140), frase, fill=(214, 210, 236), font=letra(30), anchor='mt')
V = Image.open(vi); w = V.width // 3
for i in range(3): poe(V.crop((w * i, 0, w * (i + 1), V.height)), 280 + 470 * i, 1475, 440, 275, 8)
im.convert('RGB').save(out)
