"""Jogo antigo: descobre como foi feito e deixa pronto para abrir com dois cliques.
  python jogo.py analisa arquivo.swf|.apk|.xapk|pasta       tecnologia, se depende de servidor e o proximo passo
  python jogo.py flash jogo.swf pasta --ruffle pasta-do-ruffle [--nome "Nome"] [--porta 8791]
        monta a pasta do jogo: abre em janela propria, guarda o progresso em saves/ e restaura se o navegador perder
O Ruffle (versao "self hosted") a pessoa baixa de ruffle.rs. Precisa so do Python."""
import argparse, collections, io, lzma, os, re, shutil, struct, sys, zipfile, zlib
OFICIAL = re.compile(rb'(?:https?|wss?|rtmp|rtmpe)://[A-Za-z0-9.-]+\.[A-Za-z]{2,}(?::\d+)?[^\s"\'<>\\\x00-\x1f\x7f-\xff]{0,90}')
ANUNCIO = re.compile(r'doubleclick|googlesyndication|google-analytics|googleadservices|mochi(ads|bot|media)|admob|flurry|unity3d\.com|unityads|crashlytics|appsflyer|adjust\.|chartboost|vungle|applovin|cpmstar|kongregate\.com/flash|facebook\.com/tr|gameanalytics'); NORMA = re.compile(r'(^|\.)(w3|adobe|macromedia|openxmlformats|xmlsoap|apache|android|purl|xml|mozilla|example|digicert|verisign|thawte|symantec)\.')
LOGIN = re.compile(rb'(?i)login|session_?(?:id|key|token)|accessToken|signed_request|NetConnection|connect\.facebook|matchmak|XMLSocket|FMS')
def abre_swf(b):
    s = b[:3]
    if s == b'FWS': return b
    if s == b'CWS': return b[:8] + zlib.decompressobj().decompress(b[8:])
    if s == b'ZWS': return b[:8] + lzma.decompress(b[12:17] + struct.pack('<Q', struct.unpack('<I', b[4:8])[0] - 8) + b[17:], format=lzma.FORMAT_ALONE)
def info_swf(c):
    n = c[8] >> 3; bits = ''.join(f'{x:08b}' for x in c[8:8 + 18]); v = [int(bits[5 + i * n:5 + (i + 1) * n] or '0', 2) for i in range(4)]; p = 8 + (5 + 4 * n + 7) // 8; q = c[p + 1] + c[p] / 256; r = dict(versao=c[3], largura=(v[1] - v[0]) // 20, altura=(v[3] - v[2]) // 20, quadros=round(q, 1), as3=False); p += 4
    while p + 2 <= len(c):
        h, = struct.unpack_from('<H', c, p); p += 2; t, l = h >> 6, h & 63
        if l == 63: l, = struct.unpack_from('<I', c, p); p += 4
        if t == 69 and p < len(c): r['as3'] = bool(c[p] & 8)
        if t == 0: break
        p += l
    return r
def rede(blocos):
    end, login = collections.Counter(), 0
    for b in blocos:
        for u in OFICIAL.findall(b): end[re.sub(r'^(\w+://[^/]+).*', r'\1', u.decode('latin1'))] += 1
        login += len(set(LOGIN.findall(b)))
    host = lambda u: u.split('//')[1]; r = dict(jogo=[], anuncio=[])
    for u in end:
        if NORMA.search(host(u)): continue
        r['anuncio' if ANUNCIO.search(u) else 'jogo'].append(u)
    return r, login
def analisa(a):
    fl, blocos, tec, prox = [], [], [], []; nome = os.path.basename(os.path.normpath(a))
    def olha(n, pega, tam):
        m = n.lower(); fl.append((m, tam))
        if m.endswith('.swf'):
            c = abre_swf(pega())
            if c: blocos.append(c); i = info_swf(c); print(f'  {n}: Flash versao {i["versao"]}, {i["largura"]}x{i["altura"]}, {i["quadros"]} quadros/s, {"ActionScript 3" if i["as3"] else "ActionScript 1 ou 2"}')
        elif m.endswith(('.dex', 'global-metadata.dat', '.js', '.json', '.xml', '.html', '.dll', '.lua', '.properties', 'resources.arsc')) and tam < 80e6: blocos.append(pega())
        elif m.endswith('.apk') and not a.lower().endswith('.apk'): zipa(io.BytesIO(pega()), n + '/')
    def zipa(z, pre=''):
        with zipfile.ZipFile(z) as z:
            for i in z.infolist():
                if not i.is_dir(): olha(pre + i.filename, lambda i=i: z.read(i), i.file_size)
    print(nome)
    if os.path.isdir(a):
        for d, _, fs in os.walk(a):
            for f in fs: p = os.path.join(d, f); olha(os.path.relpath(p, a), lambda p=p: open(p, 'rb').read(), os.path.getsize(p))
    elif zipfile.is_zipfile(a): zipa(a)
    else: olha(nome, lambda: open(a, 'rb').read(), os.path.getsize(a))
    tem = lambda *x: any(any(y in n for y in x) for n, _ in fl); abi = sorted({m[1] for n, _ in fl if (m := re.search(r'lib/([^/]+)/[^/]+\.so$', n))})
    if tem('libil2cpp.so', 'global-metadata.dat'): tec.append('Unity (IL2CPP)'); prox.append('Codigo compilado: Il2CppDumper mostra os nomes, mas mudar as regras e dificil. Para jogar: emulador Android.')
    elif tem('assembly-csharp.dll'): tec.append('Unity (Mono)'); prox.append('Da para ler e mudar as regras com dnSpy ou ILSpy no Assembly-CSharp.dll.')
    if tem('libcore.so') and tem('.swf') or tem('meta-inf/air'): tec.append('Adobe AIR'); prox.append('Abra o SWF de dentro no JPEXS (ffdec).')
    elif tem('.swf'): tec.append('Flash'); prox.append('Use "jogo.py flash" com o Ruffle.')
    for x, y in (('libcocos', 'Cocos2d'), ('libgdx', 'libGDX'), ('libunreal', 'Unreal'), ('libue4', 'Unreal'), ('libgodot', 'Godot'), ('libyoyo', 'GameMaker'), ('assets/www/', 'HTML5 embrulhado')):
        if tem(x): tec.append(y)
    if not tec: tec.append('nao reconhecida')
    r, login = rede(blocos); print('Tecnologia:', ', '.join(tec))
    if abi: print('Processador:', ', '.join(abi), '' if any('x86' in x for x in abi) else '(so celular: precisa de emulador que traduza ARM)')
    print('Enderecos do jogo:', ', '.join(sorted(r['jogo'])[:12]) or 'nenhum'); print('So anuncio e estatistica (podem falhar):', ', '.join(sorted(r['anuncio'])[:8]) or 'nenhum')
    print('Servidor:', 'provavelmente depende. Confirme jogando sem internet; se travar, use a skill reviver-jogo-com-servidor-morto.' if r['jogo'] and login >= 2 else 'tem enderecos, mas sem sinal claro de login. Teste sem internet.' if r['jogo'] else 'nao parece depender.')
    for p in prox: print('Proximo passo:', p)
SERVIDOR = '''"""Abre o jogo. O progresso fica no navegador e uma copia vai para saves/ (as 10 ultimas)."""
import datetime, glob, http.server, json, os, shutil, socket, subprocess, sys, threading, time, webbrowser
A = os.path.dirname(os.path.abspath(__file__)); PORTA = @PORTA@; S = os.path.join(A, 'saves'); os.makedirs(S, exist_ok=True)
class H(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, '.wasm': 'application/wasm', '.js': 'text/javascript', '.swf': 'application/x-shockwave-flash'}
    def __init__(s, *a, **k): super().__init__(*a, directory=os.path.join(A, 'site'), **k)
    def log_message(s, *a): pass
    def certo(s): return s.headers.get('Host') == f'127.0.0.1:{PORTA}' and s.headers.get('Origin', f'http://127.0.0.1:{PORTA}') == f'http://127.0.0.1:{PORTA}'
    def fala(s, c, t): b = t.encode(); s.send_response(c); s.send_header('Content-Type', 'application/json'); s.send_header('Content-Length', str(len(b))); s.end_headers(); s.wfile.write(b)
    def do_GET(s):
        if not s.certo(): return s.fala(403, '{}')
        if s.path == '/save': f = sorted(glob.glob(S + '/*.json')); return s.fala(200, open(f[-1], encoding='utf-8').read() if f else '{}')
        super().do_GET()
    def do_POST(s):
        n = int(s.headers.get('Content-Length', 0))
        if not s.certo() or s.path != '/save' or n > 2e7: return s.fala(403, '{}')
        t = s.rfile.read(n).decode(); d = json.loads(t); f = sorted(glob.glob(S + '/*.json'))
        if isinstance(d, dict) and d and not (f and open(f[-1], encoding='utf-8').read() == t):
            tmp = S + '/novo.tmp'; open(tmp, 'w', encoding='utf-8').write(t); os.replace(tmp, f'{S}/{datetime.datetime.now():%Y-%m-%d_%H-%M-%S}.json')
            for v in sorted(glob.glob(S + '/*.json'))[:-10]: os.remove(v)
        s.fala(200, '{}')
def abre():
    u = f'http://127.0.0.1:{PORTA}/'; c = [os.path.join(os.environ.get(v, ''), p) for v in ('PROGRAMFILES', 'PROGRAMFILES(X86)', 'LOCALAPPDATA') for p in ('Google/Chrome/Application/chrome.exe', 'BraveSoftware/Brave-Browser/Application/brave.exe', 'Microsoft/Edge/Application/msedge.exe')] + ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome']
    p = next((x for x in c if os.path.isfile(x)), None)
    subprocess.Popen([p, '--app=' + u]) if p else webbrowser.open(u)
if __name__ == '__main__':
    http.server.ThreadingHTTPServer.allow_reuse_address = os.name != 'nt'
    try: srv = http.server.ThreadingHTTPServer(('127.0.0.1', PORTA), H)
    except OSError: abre(); sys.exit()      # ja estava aberto
    if '--sem-janela' not in sys.argv: abre()
    srv.serve_forever()
'''
PAGINA = '''<!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>@NOME@</title><style>html,body{margin:0;height:100%;background:#000;overflow:hidden}#j{width:100vw;height:100vh}</style><div id="j"></div>
<script>window.RufflePlayer={config:{autoplay:'on',unmuteOverlay:'hidden',letterbox:'on',splashScreen:false,scale:'showAll',allowNetworking:'internal'}}</script><script src="ruffle/ruffle.js"></script>
<script>(async()=>{const tudo=()=>Object.fromEntries(Object.keys(localStorage).sort().map(k=>[k,localStorage[k]]));
if(!Object.keys(tudo()).length)try{for(const[k,v]of Object.entries(await(await fetch('/save')).json()))localStorage[k]=v}catch(e){}
let ultimo=JSON.stringify(tudo());const guarda=()=>{const t=JSON.stringify(tudo());if(t!==ultimo&&t!=='{}'){ultimo=t;fetch('/save',{method:'POST',body:t,keepalive:t.length<60000}).catch(()=>ultimo='')}};setInterval(guarda,20000);addEventListener('pagehide',guarda);
const p=window.RufflePlayer.newest().createPlayer();p.style.cssText='width:100%;height:100%';document.getElementById('j').append(p);p.load('jogo.swf')})()</script></html>'''
def flash(a):
    b = open(a.swf, 'rb').read(); c = abre_swf(b)
    if not c: sys.exit('Esse arquivo nao e um SWF.')
    if not a.ruffle or not os.path.exists(os.path.join(a.ruffle, 'ruffle.js')): sys.exit('Falta o Ruffle: baixe a versao "self hosted" em ruffle.rs, extraia e passe a pasta com --ruffle.')
    if os.path.exists(a.pasta): sys.exit('A pasta ja existe. Nao vou mexer num jogo que pode ter progresso salvo.')
    nome = a.nome or os.path.splitext(os.path.basename(a.swf))[0]; s = os.path.join(a.pasta, 'site'); os.makedirs(s); shutil.copy(a.swf, s + '/jogo.swf'); shutil.copytree(a.ruffle, s + '/ruffle'); i = info_swf(c); e = lambda t: t.replace('&', '&amp;').replace('<', '&lt;')
    open(s + '/index.html', 'w', encoding='utf-8').write(PAGINA.replace('@NOME@', e(nome))); open(a.pasta + '/jogar.pyw', 'w', encoding='utf-8').write(SERVIDOR.replace('@PORTA@', str(a.porta)))
    open(a.pasta + '/RELATORIO.md', 'w', encoding='utf-8').write(f'# {nome}\n- Flash versao {i["versao"]}, {i["largura"]}x{i["altura"]}, {"ActionScript 3" if i["as3"] else "ActionScript 1 ou 2"}\n- Abrir: dois cliques em `jogar.pyw`\n- Progresso: no navegador (endereco fixo, porta {a.porta}: nao mudar) e copia em `saves/`\n')
    print(f'Pronto: {a.pasta}. Dois cliques em jogar.pyw. Jogue uma partida, feche e abra para ver se o progresso voltou.')
if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); s = p.add_subparsers(dest='c', required=True); x = s.add_parser('analisa'); x.add_argument('arquivo'); x = s.add_parser('flash'); x.add_argument('swf'); x.add_argument('pasta'); x.add_argument('--ruffle'); x.add_argument('--nome'); x.add_argument('--porta', type=int, default=8791); a = p.parse_args()
    analisa(a.arquivo) if a.c == 'analisa' else flash(a)
