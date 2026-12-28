"""Cardapio de papel sem mexer em codigo.
  python cardapio.py novo pasta                copia o modelo de 8 paginas (as fotos entram depois)
  python cardapio.py textos pasta              tira nomes, precos e descricoes para pasta/textos.json
  python cardapio.py aplica pasta              devolve o textos.json editado para o cardapio
  python cardapio.py confere pasta             paginas, fotos que faltam, foto pequena demais, texto que vaza
  python cardapio.py pdf pasta nome            confere e gera nome-grafica.pdf (com sobra de 3 mm) e nome-A4.pdf
Precisa do Chrome, pypdf e pillow."""
import glob, html, json, os, re, shutil, subprocess, sys, tempfile
def chrome():
    for c in (os.environ.get('CHROME'), 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', shutil.which('google-chrome'), shutil.which('chromium')):
        if c and os.path.exists(c): return [c, '--headless=new', '--allow-file-access-from-files', '--disable-gpu'] + (['--no-sandbox'] if sys.platform == 'linux' else [])
    sys.exit('Nao achei o Chrome.')
def url(p): from pathlib import Path; return Path(p).resolve().as_uri()
def modelo():
    for ini in (os.environ.get('HUB'), os.path.dirname(os.path.abspath(__file__)), os.getcwd(), 'C:/Outros/Claude Code'):
        d = ini and os.path.abspath(ini)
        while d:
            m = os.path.join(d, 'Cardapio Digital', 'impresso')
            if os.path.exists(m): return m
            d = None if os.path.dirname(d) == d else os.path.dirname(d)
    sys.exit('Nao achei "Cardapio Digital/impresso". Defina HUB com o caminho do hub.')
ITEM = re.compile(r'(<h3[^>]*>)((?:(?!</h3>).)*)(</h3>\s*<span class="p"[^>]*>)((?:(?!</span>).)*)(</span>(?:\s*</div>)?)(\s*<p[^>]*>(?:(?!</p>).)*</p>)?', re.S); PAG = re.compile(r'<section.*?</section>', re.S)
def ler(p): return open(f'{p}/cardapio.html', encoding='utf-8').read()
def itens(h): return [m.groups() for m in ITEM.finditer(h)]
limpa = lambda t: html.unescape(re.sub(r'<br\s*/?>', '\n', t or '')).strip(); miolo = lambda t: re.sub(r'^\s*<p[^>]*>|</p>\s*$', '', t or '')
suja = lambda t: html.escape(t, quote=False).replace('\n', '<br>')
def textos(p):
    d = [dict(nome=limpa(i[1]), preco=limpa(i[3]), descricao=limpa(miolo(i[5]))) for i in itens(ler(p))]; json.dump(d, open(f'{p}/textos.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1); print(len(d), 'itens em', f'{p}/textos.json')
def aplica(p):
    d = json.load(open(f'{p}/textos.json', encoding='utf-8')); h = ler(p); n = len(itens(h))
    if len(d) != n: sys.exit(f'O textos.json tem {len(d)} itens e o cardapio tem {n}. Mude os textos, sem tirar nem por linhas.')
    it = iter(d); muda = [0]
    def f(m):
        x = next(it); g = m.groups(); r = g[0] + suja(x['nome']) + g[2] + suja(x['preco']) + g[4] + (re.sub(r'(<p[^>]*>).*?(</p>)', lambda k: k[1] + suja(x['descricao']) + k[2], g[5], flags=re.S) if g[5] else ''); muda[0] += r != m[0]; return r
    h2 = ITEM.sub(f, h); shutil.copy(f'{p}/cardapio.html', f'{p}/cardapio-antes.html'); open(f'{p}/cardapio.html', 'w', encoding='utf-8').write(h2); print(muda[0], 'itens mudaram. A versao anterior ficou em cardapio-antes.html')
OLHA = '''<script>addEventListener('load',async()=>{await document.fonts.ready;const r=[],mm=96/25.4;[...document.querySelectorAll('section')].forEach((s,i)=>{const S=s.getBoundingClientRect();
const T=[...s.querySelectorAll('h1,h2,h3,p,.p')].filter(e=>e.textContent.trim()).map(e=>{const g=document.createRange();g.selectNodeContents(e);const q=g.getBoundingClientRect(),k=Math.min(q.height*.22,parseFloat(getComputedStyle(e).fontSize)*.22);return[e,{left:q.left,right:q.right,top:q.top+k,bottom:q.bottom-k}]});
for(const[e,b]of T)if(b.left<S.left+4*mm||b.right>S.right-4*mm||b.top<S.top+4*mm||b.bottom>S.bottom-4*mm)r.push(['texto',i+1,e.textContent.trim().slice(0,40)]);
for(let a=0;a<T.length;a++)for(let c=a+1;c<T.length;c++){const[x,A]=T[a],[y,B]=T[c];if(x.contains(y)||y.contains(x))continue;const w=Math.min(A.right,B.right)-Math.max(A.left,B.left),h=Math.min(A.bottom,B.bottom)-Math.max(A.top,B.top);if(w>4&&h>6)r.push(['junto',i+1,x.textContent.trim().slice(0,25)+' / '+y.textContent.trim().slice(0,25)])}
for(const m of s.querySelectorAll('img')){const b=m.getBoundingClientRect();for(const[e,B]of T)if(!s.matches('.capa')&&Math.min(B.right,b.right)-Math.max(B.left,b.left)>4&&Math.min(B.bottom,b.bottom)-Math.max(B.top,b.top)>4)r.push(['sobre',i+1,e.textContent.trim().slice(0,40)+' / '+m.getAttribute('src')]);const k=Math.max(b.width/(m.naturalWidth||1),b.height/(m.naturalHeight||1));if(!m.naturalWidth)r.push(['falta',i+1,m.getAttribute('src')]);else if(96/k<200)r.push(['fraca',i+1,m.getAttribute('src')+' ('+Math.round(96/k)+' pontos)'])}});
document.body.innerHTML='<pre id=R>'+btoa(unescape(encodeURIComponent(JSON.stringify([document.querySelectorAll('section').length,r]))))+'</pre>'})</script>'''
def confere(p):
    import base64; h = ler(p); n = len(PAG.findall(h)); f = f'{p}/_confere.html'; open(f, 'w', encoding='utf-8').write(h.replace('</body>', OLHA + '</body>'))
    try: o = subprocess.run(chrome() + ['--window-size=900,1200', '--virtual-time-budget=20000', '--dump-dom', url(f)], capture_output=True, text=True).stdout
    finally: os.remove(f)
    m = re.search(r'<pre id="R">([^<]+)', o)
    if not m: sys.exit('O Chrome nao conseguiu abrir o cardapio.')
    r = json.loads(base64.b64decode(m[1]))[1]; nome = dict(texto='texto perto demais da borda', junto='textos encostando', sobre='texto em cima de foto', falta='foto que nao existe', fraca='foto pequena para impressao')
    if n % 4: print(f'aviso: {n} paginas. Para grampear, precisa ser multiplo de 4.')
    for t, pg, q in r: print(f'pagina {pg}: {nome[t]}: {q}')
    print(f'{n} paginas, {len(itens(h))} itens, {len(r)} pontos para olhar.'); return not any(t == 'falta' for t, *_ in r)
def pdf(p, nome):
    from pypdf import PdfReader, PdfWriter; from pypdf.generic import RectangleObject
    if not confere(p): sys.exit('Ponha as fotos que faltam antes de gerar o PDF.')
    mm = 72 / 25.4; tmp = os.path.join(tempfile.mkdtemp(), 'x.pdf'); subprocess.run(chrome() + ['--no-pdf-header-footer', f'--print-to-pdf={tmp}', url(f'{p}/cardapio.html')], check=True, stderr=subprocess.DEVNULL); titulo = limpa(re.search(r'<title>(.*?)</title>', ler(p), re.S)[1])
    for fim, corta in (('grafica', False), ('A4', True)):
        w = PdfWriter()
        for q in PdfReader(tmp).pages:
            W, H = float(q.mediabox.width), float(q.mediabox.height); c = RectangleObject([3 * mm, 3 * mm, W - 3 * mm, H - 3 * mm]); q.trimbox = c; q.bleedbox = RectangleObject([0, 0, W, H])
            if corta: q.mediabox = q.cropbox = q.bleedbox = q.artbox = c
            w.add_page(q)
        w.compress_identical_objects(); w.add_metadata({'/Title': titulo}); s = f'{p}/{nome}-{fim}.pdf'; w.write(s); print('Pronto:', s, len(w.pages), 'paginas')
if __name__ == '__main__':
    a = sys.argv[1:]
    if len(a) < 2 or a[0] not in ('novo', 'textos', 'aplica', 'confere', 'pdf') or a[0] == 'pdf' and len(a) < 3: sys.exit(__doc__)
    if a[0] == 'novo':
        if os.path.exists(a[1]): sys.exit('A pasta ja existe.')
        shutil.copytree(modelo(), a[1], ignore=shutil.ignore_patterns('*.pdf')); textos(a[1]); print('Fotos esperadas em fotos/:', ', '.join(sorted(set(re.findall(r'src="fotos/([^"]+)"', ler(a[1]))))))
    elif a[0] == 'pdf': pdf(a[1], a[2])
    else: {'textos': textos, 'aplica': aplica, 'confere': confere}[a[0]](a[1])
