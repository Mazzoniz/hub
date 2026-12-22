# Recorta as fotos originais no tamanho de impressao (300 pontos por polegada).
# Uso: python3 prepara_fotos.py pasta_das_originais   (cada original com o nome da lista abaixo; enderecos em CREDITOS.md)
import glob, sys, os
from multiprocessing import Pool
from PIL import Image, ImageOps, ImageChops
Image.MAX_IMAGE_PIXELS = 200_000_000
AQUI = os.path.dirname(os.path.abspath(__file__))
def original(nome): return glob.glob(os.path.join(sys.argv[1], nome + '.*'))[0]
os.makedirs(f'{AQUI}/fotos', exist_ok=True)
# nome: (centro x, centro y, largura do recorte (fracao da foto), larg mm, alt mm)
C = {
 'picole': (.5,.60,1,216,100), 'split': (.5,.45,.95,60,60), 'taca': (.50,.40,.50,60,51),
 'tacachoc': (.5,.47,.78,60,60), 'dupla': (.52,.50,.72,60,60), 'crocante': (.5,.5,1,60,60),
 'pistache': (.5,.60,.85,60,60),
 'limonada': (.55,.52,.72,96,303), 'morango': (.52,.47,.42,40,46), 'shakechoc': (.5,.58,.85,40,46),
 'gelado': (.365,.47,.42,40,46), 'refresco': (.52,.55,.80,40,46), 'manga': (.42,.52,.95,40,46), 'matcha': (.55,.63,.60,40,46),
 'chocolate': (.52,.62,1,216,150), 'cenoura': (.47,.66,.88,60,56), 'cheesecake': (.55,.5,.70,60,56), 'morangobolo': (.52,.5,.62,60,56),
 'petit': (.5,.72,.95,60,56), 'vermelhas': (.5,.62,.95,60,56), 'florestaneg': (.68,.55,.62,60,56),
 'cupcereja': (.5,.60,.72,88,80), 'macarons': (.42,.55,.85,88,80), 'velvet': (.5,.55,.86,42,42), 'brownie': (.5,.45,.92,42,42),
 'cookie': (.55,.52,.80,42,42), 'waffle': (.5,.48,.66,42,42),
 'latte': (.5,.5,1,216,142), 'espresso': (.17,.55,.42,46,46), 'longo': (.52,.52,.80,46,46), 'cappuccino': (.56,.47,.62,46,46),
 'comleite': (.5,.68,.88,46,46), 'mocha': (.36,.52,.62,46,46), 'chocquente': (.55,.70,.62,46,46),
 'sanduiche': (.5,.525,1,216,101), 'misto': (.5,.42,.95,40,40), 'tostado': (.68,.42,.60,40,40), 'croissant': (.24,.5,.50,40,40), 'bagel': (.5,.47,.85,40,40),
 'ovo': (.55,.5,.62,40,40), 'final': (.5,.52,1,216,205),
}
def faz(kv):
    nome,(cx,cy,w,mw,mh) = kv
    im = ImageOps.exif_transpose(Image.open(original(nome))).convert('RGB'); W,H = im.size
    lw = w*W; lh = lw*mh/mw
    if lh > H: lh = H; lw = lh*mw/mh
    if lw > W: lw = W; lh = lw*mh/mw
    x = min(max(cx*W-lw/2,0),W-lw); y = min(max(cy*H-lh/2,0),H-lh)
    im = im.crop((int(x),int(y),int(x+lw),int(y+lh)))
    alvo = (round(mw/25.4*300), round(mh/25.4*300)); ppp = im.width/(mw/25.4)
    if im.width > alvo[0]: im = im.resize(alvo, Image.LANCZOS)
    im.save(f'{AQUI}/fotos/{nome}.jpg', quality=90, subsampling=0)
    return f'{nome}: {ppp:.0f} ppp'
def recorta(nome, fundo, lado):
    # fundo liso vira transparente
    im = Image.open(original(nome)).convert('RGB'); im.thumbnail((lado,lado), Image.LANCZOS)
    r,g,b = ImageChops.difference(im, Image.new('RGB', im.size, fundo)).split()
    a = ImageChops.lighter(ImageChops.lighter(r,g),b).point(lambda v: 0 if v<4 else min(255,(v-4)*12))
    im.putalpha(a); im = im.crop(a.getbbox()); im.save(f'{AQUI}/fotos/{nome}.png'); return nome, im.size
if __name__ == '__main__':
    with Pool(3) as p: print('\n'.join(p.map(faz, C.items(), 4)))
    print(recorta('casquinha',(255,247,154),2935)); print(recorta('rosquinhas',(254,193,198),4652))
