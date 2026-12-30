"""Folha para mostrar ao Mazoni: por família, as 3 evoluções de frente (tamanhos crescendo) e, embaixo, lado e costas.
python folha.py saida.png "Gelo|frente.png|lados.png|Fio,Gume,Invernal|360,520,640" ...   (lados pode ter 2 ou 3 vistas por bicho; frente e lados saem do ver.mjs com giros -.35 e -1.57,3.14)"""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../skills/modelar-personagem-3d/ferramentas'))
from PIL import Image, ImageDraw, ImageChops
from confere_modelo import letra
def rec(im): return im.crop(ImageChops.difference(im, Image.new('RGB', im.size, im.getpixel((2, 2)))).convert('L').point(lambda v: 255 * (v > 12)).getbbox())
def cabe(im, w, h): k = min(w / im.width, h / im.height); return im.resize((int(im.width * k), int(im.height * k)), Image.LANCZOS)
F = [a.split('|') for a in sys.argv[2:]]; H = 950; W = Image.new('RGB', (1900, H * len(F)), Image.open(F[0][1]).convert('RGB').getpixel((2, 2))); D = ImageDraw.Draw(W)
for r, (el, f, l, nomes, alt) in enumerate(F):
    A, L = Image.open(f).convert('RGB'), Image.open(l).convert('RGB'); y = r * H
    if r: D.line((40, y, 1860, y), fill=(110, 130, 152), width=3)
    D.text((40, y + 18), el, fill='white', font=letra(38))
    for i, cx in enumerate((300, 860, 1500)):
        c = cabe(rec(A.crop((640 * i, 0, 640 * i + 640, 760))), 700, int(alt.split(',')[i])); W.paste(c, (cx - c.width // 2, y + 650 - c.height)); D.text((cx, y + 664), nomes.split(',')[i], fill='white', font=letra(28), anchor='mt')
        m = L.width // 1920; S = [rec(L.crop((640 * (m * i + j), 0, 640 * (m * i + j) + 640, 760))) for j in range(m)]; k = min([215 / max(q.height for q in S)] + [560 / sum(q.width + 20 for q in S)]); x = cx - sum(q.width * k + 20 for q in S) / 2 + 10
        for q in S: q = q.resize((int(q.width * k), int(q.height * k)), Image.LANCZOS); W.paste(q, (int(x), y + 930 - q.height)); x += q.width + 20
W.save(sys.argv[1])
