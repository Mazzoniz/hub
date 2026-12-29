"""Site de negocio local pronto em segundos, no padrao aprovado pelo Mazoni.
  python site.py setores                                        os ramos que ja tem cores, textos, fotos e itens
  python site.py novo "Barbearia" "Nome do negocio" pasta --whatsapp 41999999999 --bairro Centro --cidade Curitiba
         [--endereco "Rua X, 10"] [--avaliacoes 51] [--maps link] [--itens itens.csv] [--fotos pasta-de-fotos] [--cor "#B3122B"] [--final "Razao Social, CNPJ 00..."]
  python site.py lote leads.csv pasta                           um site para cada linha da lista (nome, segmento, telefone, bairro, cidade...)
  python site.py confere pasta                                  abre no Chrome, tira foto no PC e no celular e acusa erro
Sem --final sai como demonstracao, com aviso e fotos ilustrativas. Com --final, exige itens e fotos reais.
itens.csv: nome;descricao;preco. As fotos (6: topo, lateral e 4 do ambiente) entram em ordem alfabetica.
Para mudar textos, edite pasta/dados.json e rode: python site.py monta pasta"""
import argparse, csv, difflib, html, json, os, re, shutil, subprocess, sys, tempfile, unicodedata
from pathlib import Path
from urllib.parse import quote
AQUI = Path(__file__).resolve().parent.parent / 'modelo'
SETORES = json.loads((AQUI / 'setores.json').read_text(encoding='utf-8'))
COLUNAS = dict(nome='nome negocio empresa estabelecimento', setor='segmento ramo setor categoria tipo', wa='whatsapp telefone celular fone', aval='avaliacoes n_avaliacoes num_avaliacoes qtd_avaliacoes reviews total_avaliacoes', bairro='bairro', cidade='cidade municipio', uf='uf estado', end='endereco rua', maps='maps link_maps google_maps link_google')
APELIDOS = {'salao': 'Salão de beleza', 'cabeleireiro': 'Salão de beleza', 'manicure': 'Nail designer', 'unha': 'Nail designer', 'esmalteria': 'Nail designer', 'mecanica': 'Oficina mecânica', 'oficina': 'Oficina mecânica', 'lava': 'Estética automotiva', 'dentista': 'Estética', 'clinica': 'Estética', 'veterinari': 'Clínica veterinária', 'pet': 'Pet shop', 'acai': 'Açaíteria', 'pizza': 'Pizzaria', 'hamburg': 'Hamburgueria', 'burger': 'Hamburgueria', 'lanche': 'Lanchonete', 'restaurante': 'Marmitaria', 'churras': 'Espetinho', 'bolo': 'Confeitaria', 'doce': 'Confeitaria', 'padaria': 'Confeitaria', 'pastel': 'Pastelaria', 'sushi': 'Sushi', 'japones': 'Sushi', 'psico': 'Psicologia', 'massa': 'Massoterapia', 'advoga': 'Advocacia', 'contab': 'Contabilidade', 'imove': 'Imobiliária', 'arquitet': 'Arquitetura', 'pint': 'Pintura residencial', 'pedreiro': 'Reformas e construção', 'obra': 'Reformas e construção', 'eletric': 'Eletricista', 'encana': 'Encanador', 'ar condicionado': 'Ar-condicionado', 'academia': 'Academia', 'barb': 'Barbearia'}
AVISO = '"relative z-50 bg-ink px-10 py-2 text-center text-[13px] text-neu"'
def sai(m): sys.exit(m)
def sem(t): return unicodedata.normalize('NFD', str(t)).encode('ascii', 'ignore').decode().lower().strip()
def slug(t): return re.sub(r'[^a-z0-9]+', '-', sem(t)).strip('-') or 'site'
def acha(ramo):
    nomes = {sem(s): s for s in SETORES}; r = sem(ramo)
    if r in nomes: return nomes[r]
    for a, s in APELIDOS.items():
        if a in r: return s
    p = difflib.get_close_matches(r, nomes, 1, .75); return nomes[p[0]] if p else None
def fone(t):
    n = re.sub(r'\D', '', str(t)); n = n[2:] if n.startswith('55') and len(n) > 11 else n
    return n if len(n) in (10, 11) else ''
def troca(x, v):
    if isinstance(x, str): return re.sub(r'\{(nome|bairro|cidade)\}', lambda m: v[m[1]], x)
    if isinstance(x, list): return [troca(i, v) for i in x]
    return {k: troca(i, v) for k, i in x.items()} if isinstance(x, dict) else x
def dados(setor, nome, wa, bairro='', cidade='', uf='PR', end='', aval=0, maps='', cor=''):
    n = fone(wa)
    if not n: sai(f'{nome}: o WhatsApp precisa ter DDD e numero. Recebi "{wa}".')
    d = troca(json.loads(json.dumps(SETORES[setor])), dict(nome=nome, bairro=bairro, cidade=cidade)); lugar = f'{nome}, {bairro}, {cidade} - {uf}'
    d.update(nome=nome, bairro=bairro, cidade=cidade, uf=uf, tel=f'({n[:2]}) {n[2:-4]}-{n[-4:]}', wa='55' + n, aval=int(aval or 0), end=end, mapq=lugar, maps=maps or 'https://www.google.com/maps/search/?api=1&query=' + quote(lugar))
    if cor:
        if not re.fullmatch(r'#[0-9a-fA-F]{6}', cor): sai('A cor vai assim: #B3122B')
        d['pal'][2] = cor
    return d
def itens(arq):
    t = open(arq, encoding='utf-8-sig', newline='').read(); r = [[c.strip() for c in l] for l in csv.reader(t.splitlines(), delimiter=max(';,\t', key=t.split('\n')[0].count)) if any(l)]
    if r and sem(r[0][0]) in ('nome', 'item', 'servico', 'produto'): r = r[1:]
    ruim = [l for l in r if len(l) != 3 or not l[0]]
    if ruim or not r: sai(f'{arq}: cada linha precisa de nome;descricao;preco. Problema em: {ruim[:2] or "arquivo vazio"}')
    return r
def motor(final=''):
    js = (AQUI / 'motor/app.js').read_text(encoding='utf-8')
    # foto da loja (caminho de arquivo) passa direto; so codigo do Unsplash vira link do Unsplash
    js, n = re.subn(r'\((n,i(?:,o)?)\)=>`https://images\.unsplash\.com/photo-', r'(\1)=>/[.\/]/.test(n)?n:`https://images.unsplash.com/photo-', js)
    if n < 4 or AVISO not in js: sai('O motor mudou e este programa precisa ser ajustado.')
    if final:
        s = json.dumps(final, ensure_ascii=False)[1:-1].replace('`', '')
        js = js.replace(AVISO, '"hidden"').replace('children:"Site de demonstração"', 'children:""')
        js = re.sub(r'" feito por Mazoni com dados públicos do Google[^"]*"', '""', js)
        js = re.sub(r'\. Site de demonstração feito por Mazoni[^"]*"', lambda m: '. ' + s + '"', js)
        js = re.sub(r'children:"[^"]*(?:ilustrativ|para a demonstração|No site final)[^"]*"', 'children:""', js); js = re.sub(r'alt:"Foto ilustrativa[^"]*"', 'alt:""', js)
    return js
def pagina(d, js, css):
    e = html.escape; t = f"{d['nome']} | {d['lead'].rstrip('.')}"
    return f'''<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">{'' if d.get('_final') else '<meta name="robots" content="noindex,nofollow">'}
<title>{e(t)}</title><meta name="description" content="{e(d['nome'] + ': ' + d['lead'])}"><meta property="og:title" content="{e(d['nome'])}"><meta property="og:description" content="{e(d['lead'])}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Anton&family=Archivo:wght@400;500;600;800&display=swap" rel="stylesheet">
<script>window.__D={json.dumps({k: v for k, v in d.items() if k[0] != '_'}, ensure_ascii=False).replace('</', '<' + chr(92) + '/')}</script>
{css}</head><body><div id="root"></div>{js}</body></html>'''
def monta(p):
    p = Path(p); f = p / 'dados.json'
    if not f.exists(): sai(f'Nao achei {f}.')
    d = json.loads(f.read_text(encoding='utf-8')); css = (AQUI / 'motor/app.css').read_text(encoding='utf-8'); js = motor(d.get('_final', '')).replace('</script', '<\\/script')
    (p / 'index.html').write_text(pagina(d, f'<script type="module">{js}</script>', f'<style>{css}</style>'), encoding='utf-8'); print(f'Pronto: {(p / "index.html").resolve()}')
def novo(a):
    s = acha(a.setor); p = Path(a.pasta)
    if not s: sai(f'Ainda nao tenho o ramo "{a.setor}". Veja: python site.py setores')
    if (p / 'dados.json').exists(): sai(f'Ja existe um site em {p}. Edite o dados.json e rode "monta", ou use outra pasta.')
    if a.final and not (a.itens and a.fotos): sai('Site final precisa de --itens e --fotos reais do cliente, porque o que vem no modelo e so exemplo.')
    d = dados(s, a.nome, a.whatsapp, a.bairro, a.cidade, a.uf, a.endereco, a.avaliacoes, a.maps, a.cor)
    if a.itens: d['items'] = itens(a.itens)
    if a.final: d['_final'] = a.final
    fs = []
    if a.fotos:
        fs = sorted(x for x in Path(a.fotos).iterdir() if x.suffix.lower() in ('.jpg', '.jpeg', '.png', '.webp'))
        if not fs: sai(f'Nao achei foto em {a.fotos}.')
        if a.final and len(fs) < 6: sai(f'O site final usa 6 fotos e achei {len(fs)}.')
        (p / 'fotos').mkdir(parents=True, exist_ok=True)
        for i, x in enumerate(fs[:6]): shutil.copy(x, p / 'fotos' / f'{i + 1}{x.suffix.lower()}'); d['photos'][i] = f'fotos/{i + 1}{x.suffix.lower()}'
    p.mkdir(parents=True, exist_ok=True); (p / 'dados.json').write_text(json.dumps(d, ensure_ascii=False, indent=1), encoding='utf-8'); monta(p); print(f'Ramo: {s}. {len(d["items"])} itens{"" if a.itens else " de exemplo"}, {len(fs[:6])} fotos da loja.')
def lote(a):
    t = open(a.lista, encoding='utf-8-sig', newline='').read(); R = csv.DictReader(t.splitlines(True), delimiter=max(';,\t', key=t.split('\n')[0].count)); L = list(R); c = {sem(x).replace(' ', '_'): x for x in R.fieldnames or []}
    k = {q: next((c[v] for v in vs.split() if v in c), None) for q, vs in COLUNAS.items()}
    for q in ('nome', 'setor', 'wa'):
        if not k[q]: sai(f'A lista precisa de uma coluna de {dict(nome="nome", setor="segmento", wa="telefone")[q]}. Achei: {", ".join(c)}')
    p = Path(a.pasta); (p / 'motor').mkdir(parents=True, exist_ok=True); (p / 'motor/app.js').write_text(motor(), encoding='utf-8'); shutil.copy(AQUI / 'motor/app.css', p / 'motor/app.css'); n = 0; fora = []; usados = set()
    for l in L:
        g = lambda q: (l.get(k[q]) or '').strip() if k[q] else ''
        s = acha(g('setor')); cid = g('cidade') or a.cidade
        if not g('nome') or not s or not fone(g('wa')) or not cid or not g('bairro'): fora.append((g('nome') or '(sem nome)', 'ramo sem modelo: ' + g('setor') if not s else 'telefone sem DDD ou vazio' if not fone(g('wa')) else 'falta a cidade' if not cid else 'falta o bairro' if not g('bairro') else 'falta o nome')); continue
        d = dados(s, g('nome'), g('wa'), g('bairro'), cid, g('uf') or 'PR', g('end'), re.sub(r'\D', '', g('aval')) or 0, g('maps')); b = u = slug(f"{g('nome')} {g('bairro')}"); i = 2
        while u in usados: u = f'{b}-{i}'; i += 1
        usados.add(u); (p / u).mkdir(exist_ok=True); (p / u / 'index.html').write_text(pagina(d, '<script type="module" src="../motor/app.js"></script>', '<link rel="stylesheet" href="../motor/app.css">'), encoding='utf-8'); n += 1
    print(f'{n} sites em {p.resolve()}. Para ver, publique a pasta ou rode "confere" em um deles.')
    for x, y in fora: print(f'  ficou de fora: {x} ({y})')
def chrome():
    for c in (os.environ.get('CHROME'), 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', shutil.which('google-chrome'), shutil.which('chromium')):
        if c and os.path.exists(c): return c
    sai('Nao achei o Chrome para conferir.')
OLHA = '''<script>window.__E=[];addEventListener('error',e=>{if(e.message&&!/ResizeObserver/.test(e.message))__E.push('erro: '+e.message)},true);addEventListener('load',()=>setTimeout(()=>{const r=[...__E],q=document.querySelector('#root');if(!q||!q.children.length)r.push('a pagina ficou vazia');
if(document.documentElement.scrollWidth>innerWidth+2)r.push('passa da largura da tela');const t=document.body.innerText;if(/undefined|NaN|\\{nome\\}/.test(t))r.push('texto quebrado na pagina');if(FINAL&&/demonstra|ilustrativ/i.test(t))r.push('sobrou texto de demonstracao');
if(!document.querySelector('a[href*="wa.me"],button'))r.push('sem botao de WhatsApp');document.documentElement.setAttribute('data-r',btoa(unescape(encodeURIComponent(JSON.stringify(r)))))},2500))</script>'''
def confere(a):
    import base64, functools, http.server, threading, time
    p = Path(a.pasta).resolve(); h = (p / 'index.html').read_text(encoding='utf-8'); fim = '"_final"' in ((p / 'dados.json').read_text(encoding='utf-8') if (p / 'dados.json').exists() else ''); mau = []
    f = p / '_confere.html'; f.write_text(h.replace('<head>', '<head>' + OLHA.replace('FINAL', str(fim).lower()) + '<script>if(location.search=="?foto")document.write(\'<img src="/espera" hidden>\')</script>', 1), encoding='utf-8')
    class H(http.server.SimpleHTTPRequestHandler):
        def log_message(s, *x): pass
        def do_GET(s):  # segura a pagina ate as animacoes de entrada acabarem
            if s.path == '/espera': time.sleep(3.5); s.send_response(204); s.end_headers()
            else: super().do_GET()
    sv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=str(p.parent))); threading.Thread(target=sv.serve_forever, daemon=True).start(); u = f'http://127.0.0.1:{sv.server_port}/{quote(p.name)}/_confere.html'
    try:
        for nome, w, alt in (('pc', 1440, 900), ('celular', 500, 844)):
            b = [chrome(), '--headless=new', '--disable-gpu', '--hide-scrollbars', f'--window-size={w},{alt}', f'--user-data-dir={tempfile.mkdtemp()}'] + (['--no-sandbox'] if sys.platform == 'linux' else [])
            o = subprocess.run(b + ['--virtual-time-budget=9000', '--dump-dom', u], capture_output=True, text=True, encoding='utf-8', timeout=120).stdout; m = re.search(r'data-r="([^"]+)"', o)
            mau += [f'{nome}: {x}' for x in (json.loads(base64.b64decode(m[1])) if m else ['a pagina nao terminou de abrir'])]
            subprocess.run(b + [f'--screenshot={p / ("previa-" + nome + ".png")}', u + '?foto'], capture_output=True, timeout=120)
    finally: sv.shutdown(); f.unlink()
    print('\n'.join(mau) or 'Sem erros.'); print(f'Fotos em {p}: previa-pc.png e previa-celular.png. Olhe as duas antes de entregar.'); sys.exit(bool(mau))
def main():
    q = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); s = q.add_subparsers(dest='acao', required=True); s.add_parser('setores'); n = s.add_parser('novo')
    for x in ('setor', 'nome', 'pasta'): n.add_argument(x)
    n.add_argument('--whatsapp', required=True); n.add_argument('--cidade', required=True); n.add_argument('--bairro', required=True); n.add_argument('--avaliacoes', type=int, default=0); n.add_argument('--uf', default='PR')
    for x in ('endereco', 'maps', 'itens', 'fotos', 'cor', 'final'): n.add_argument('--' + x, default='')
    l = s.add_parser('lote'); l.add_argument('lista'); l.add_argument('pasta'); l.add_argument('--cidade', default='')
    for x in ('monta', 'confere'): s.add_parser(x).add_argument('pasta')
    a = q.parse_args()
    if a.acao == 'setores': print('\n'.join(f'{x}: {len(v["items"])} itens, cor {v["pal"][2]}' for x, v in SETORES.items()))
    else: dict(novo=novo, lote=lote, monta=lambda a: monta(a.pasta), confere=confere)[a.acao](a)
if __name__ == '__main__': main()
