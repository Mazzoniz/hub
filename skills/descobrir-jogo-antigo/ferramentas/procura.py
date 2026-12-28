"""Lista de jogos antigos para bater o olho, direto do acervo do Internet Archive.
  python procura.py "robot battle" "turn based robots" [--de 2006 --ate 2013] [--celular] [--descarta "Chrome Wars 2" ...] [--html lista.html]
Use varias buscas curtas em ingles: genero + tema. Precisa de internet com acesso a archive.org (no PC funciona; na nuvem costuma ser bloqueado)."""
import argparse, html, json, re, sys, time, urllib.error, urllib.parse, urllib.request
def busca(q, a):
    col = '(collection:apkarchive OR collection:android_apps OR subject:android)' if a.celular else '(collection:softwarelibrary_flash OR subject:flash OR subject:"flash game")'
    p = [('q', f'({q}) AND mediatype:software AND {col}' + (f' AND year:[{a.de} TO {a.ate}]' if a.de else '')), ('rows', '40'), ('output', 'json'), ('sort[]', 'downloads desc')] + [('fl[]', c) for c in ('identifier', 'title', 'year', 'description', 'downloads')]
    with urllib.request.urlopen(urllib.request.Request('https://archive.org/advancedsearch.php?' + urllib.parse.urlencode(p), headers={'User-Agent': 'busca-de-jogos/1.0'}), timeout=40) as r: return json.load(r)['response']['docs']
def junta(listas, descarta=()):
    """quem aparece em mais buscas vem primeiro; tira repetidos e os ja descartados"""
    f = lambda t: re.sub(r'[^a-z0-9]', '', str(t).lower()); fora = {f(d) for d in descarta}; r = {}
    for l in listas:
        for d in l:
            k = f(d.get('title')); 
            if not k or k in fora: continue
            x = r.setdefault(k, dict(d, n=0, ids=set())); x['ids'].add(id(l)); x['n'] = len(x['ids'])
    return sorted(r.values(), key=lambda d: (-d['n'], -int(d.get('downloads') or 0)))
def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); p.add_argument('buscas', nargs='+'); p.add_argument('--de', type=int); p.add_argument('--ate', type=int, default=2020); p.add_argument('--celular', action='store_true'); p.add_argument('--descarta', nargs='*', default=[]); p.add_argument('--html'); p.add_argument('-n', type=int, default=20); a = p.parse_args(); L = []
    for i, q in enumerate(a.buscas):
        if i: time.sleep(2)     # o archive.org bloqueia quem pede rapido demais
        try: L.append(busca(q, a))
        except (urllib.error.URLError, TimeoutError) as e: sys.exit(f'Nao consegui abrir o archive.org ({e}). Rode no PC ou use a busca da internet.')
    R = junta(L, a.descarta)[:a.n]; txt = lambda d: re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', d if isinstance(d, str) else ' '.join(d or []))).strip()[:140]
    for d in R: print(f'- {d["title"]} ({d.get("year", "ano ?")}): {txt(d.get("description"))}\n  https://archive.org/details/{d["identifier"]}')
    print(len(R), 'jogos.' if R else 'jogos. Tente palavras mais simples.')
    if a.html: e = html.escape; open(a.html, 'w', encoding='utf-8').write('<!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>Qual era o jogo?</title><style>body{font:16px system-ui;margin:24px;background:#15171c;color:#eee}div{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:16px}a{color:inherit;text-decoration:none}img{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:10px;background:#333}</style><h1>Reconhece algum?</h1><div>' + ''.join(f'<a href="https://archive.org/details/{e(d["identifier"])}" target="_blank"><img loading="lazy" alt="" src="https://archive.org/services/img/{e(d["identifier"])}"><b>{e(str(d["title"]))}</b> {e(str(d.get("year", "")))}</a>' for d in R) + '</div></html>'); print('Pagina com fotos:', a.html)
if __name__ == '__main__': main()
