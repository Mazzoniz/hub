# Gera os dois PDFs: grafica (com sangria de 3 mm) e A4 comum. Precisa do Chrome e do pypdf.
import subprocess, os
from pypdf import PdfReader, PdfWriter
from pypdf.generic import RectangleObject
A = os.path.dirname(os.path.abspath(__file__)); mm = 72/25.4
g = f'{A}/cardapio-cereja-grafica.pdf'
subprocess.run(['google-chrome','--headless','--no-sandbox','--allow-file-access-from-files','--no-pdf-header-footer',f'--print-to-pdf={g}',f'file://{A}/cardapio.html'],check=True,stderr=subprocess.DEVNULL)
for nome,corta in (('grafica',False),('A4',True)):
    r = PdfReader(g); w = PdfWriter()
    for p in r.pages:
        W,H = float(p.mediabox.width),float(p.mediabox.height)
        c = RectangleObject([3*mm,3*mm,W-3*mm,H-3*mm])
        p.trimbox = c; p.bleedbox = RectangleObject([0,0,W,H])
        if corta: p.mediabox = p.cropbox = p.bleedbox = p.artbox = c
        w.add_page(p)
    w.compress_identical_objects(); w.add_metadata({'/Title':'Cereja, cardápio'})
    saida = f'{A}/cardapio-cereja-{nome}.pdf'; w.write(saida + '.tmp'); 
    if nome == 'A4': os.replace(saida+'.tmp', saida)
os.replace(g+'.tmp', g)
