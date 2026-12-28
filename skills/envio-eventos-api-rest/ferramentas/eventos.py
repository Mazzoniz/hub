"""Envia eventos JSON para uma API sem perder nenhum. Copie este arquivo para o projeto; so usa o Python.
  python eventos.py novo config.json            cria a configuracao (endereco e certificado; o token fica em variavel de ambiente)
  python eventos.py poe config.json evento.json guarda um evento na fila
  python eventos.py envia config.json [--so 5]  envia os pendentes agora e mostra o resultado
  python eventos.py estado config.json          quantos enviados, pendentes e recusados
  python eventos.py diagnostico config.json     acha onde para: configuracao, nome, porta, certificado ou resposta (nao envia evento)
  python eventos.py receptor [porta]            API de mentira para testar: responde 200, 409, 401, 422, 500, lento...
No programa:  fila = Fila('config.json'); fila.comeca(); fila.poe({...})   # poe() so grava no disco, nunca trava"""
import json, os, random, socket, sqlite3, ssl, sys, threading, time, urllib.error, urllib.parse, urllib.request, uuid, datetime, logging, email.utils
PADRAO = dict(endereco='', metodo='POST', variavel_do_token='API_TOKEN', cabecalho='Authorization', prefixo='Bearer ', campo_id='id', campo_hora='', cabecalho_id='', certificado='', tempo_limite=15, espera_inicial=5, espera_maxima=900, pausa_maxima=30, limite_fila=100000, banco='fila.db')
log = logging.getLogger('eventos')
def le_config(arq):
    c = {**PADRAO, **json.load(open(arq, encoding='utf-8-sig'))}; c['endereco'] = c['endereco'].strip(); b = os.path.dirname(os.path.abspath(arq))
    for k in ('banco', 'certificado'):
        if c[k] and not os.path.isabs(c[k]): c[k] = os.path.join(b, c[k])
    return c
class SemRedirecionar(urllib.request.HTTPRedirectHandler):
    def redirect_request(s, *a): return None      # nao leva o token para outro endereco
class Fila:
    def __init__(s, conf):
        s.c = le_config(conf) if isinstance(conf, str) else {**PADRAO, **conf}; s.para = threading.Event(); s.acorda = threading.Event(); s.trava = threading.Lock(); s.seguidas = 0; s.fio = None
        u = urllib.parse.urlparse(s.c['endereco']); local = u.hostname in ('127.0.0.1', 'localhost')
        if u.scheme != 'https' and not (u.scheme == 'http' and local): raise ValueError('O endereco precisa comecar com https:// (http so no teste local).')
        if not u.hostname: raise ValueError('Falta o endereco da API na configuracao.')
        ctx = ssl.create_default_context(cafile=s.c['certificado'] or None); s.rede = urllib.request.build_opener(SemRedirecionar, urllib.request.HTTPSHandler(context=ctx))
        with s.bd() as b: b.execute('PRAGMA journal_mode=WAL'); b.execute('CREATE TABLE IF NOT EXISTS e(n INTEGER PRIMARY KEY AUTOINCREMENT, id TEXT UNIQUE, corpo TEXT, estado TEXT DEFAULT "pendente", tentativas INT DEFAULT 0, depois REAL DEFAULT 0, motivo TEXT DEFAULT "", criado REAL)'); b.execute('CREATE INDEX IF NOT EXISTS i ON e(estado, depois)')
    def bd(s):
        import contextlib
        @contextlib.contextmanager
        def c():
            b = sqlite3.connect(s.c['banco'], timeout=20)
            try:
                with b: yield b
            finally: b.close()
        return c()
    def token(s): return os.environ.get(s.c['variavel_do_token'], '').strip()
    def poe(s, ev):
        """grava e devolve o identificador; ele nao muda nas retentativas"""
        ev = dict(ev); i = str(ev.setdefault(s.c['campo_id'], str(uuid.uuid4())))
        if s.c['campo_hora']: ev.setdefault(s.c['campo_hora'], datetime.datetime.now().astimezone().isoformat(timespec='milliseconds'))
        with s.trava, s.bd() as b:
            if b.execute('SELECT COUNT(*) FROM e WHERE estado="pendente"').fetchone()[0] >= s.c['limite_fila']: log.error('FILA CHEIA: evento %s nao foi guardado', i); raise OverflowError('fila cheia')
            b.execute('INSERT OR IGNORE INTO e(id, corpo, criado) VALUES(?,?,?)', (i, json.dumps(ev, ensure_ascii=False), time.time()))
        s.acorda.set(); return i
    def manda(s, corpo, i):
        """devolve (codigo ou 0, espera pedida, texto)"""
        h = {'Content-Type': 'application/json; charset=utf-8', 'Accept': 'application/json'}; t = s.token()
        if t: h[s.c['cabecalho']] = s.c['prefixo'] + t
        if s.c['cabecalho_id']: h[s.c['cabecalho_id']] = i
        try:
            with s.rede.open(urllib.request.Request(s.c['endereco'], corpo.encode(), h, method=s.c['metodo']), timeout=s.c['tempo_limite']) as r: return r.status, 0, ''
        except urllib.error.HTTPError as e:
            ra = e.headers.get('Retry-After') or '0'
            try: ra = float(ra)
            except ValueError:
                try: ra = max(0, email.utils.parsedate_to_datetime(ra).timestamp() - time.time())
                except (TypeError, ValueError): ra = 0
            return e.code, ra, e.read(300).decode('utf-8', 'replace')
        except (OSError, ValueError) as e: return 0, 0, str(getattr(e, 'reason', e))
    def passo(s, forca=False):
        """envia o proximo da vez. Devolve None (nada), 'enviado', 'recusado', 'credencial' ou 'espera'"""
        with s.bd() as b: r = b.execute('SELECT n, id, corpo, tentativas FROM e WHERE estado="pendente"' + ('' if forca else ' AND depois<=?') + ' ORDER BY depois, n LIMIT 1', () if forca else (time.time(),)).fetchone()
        if not r: return None
        n, i, corpo, k = r; cod, ra, txt = s.manda(corpo, i); t = s.token(); txt = (txt.replace(t, '***') if t else txt)[:200]
        if 200 <= cod < 300 or cod == 409: res, est, d = 'enviado', 'enviado', 0
        elif cod in (401, 403): res, est, d = 'credencial', 'pendente', time.time() + 60; log.error('Credencial recusada (%s). Corrija o token; nada foi perdido.', cod)
        elif 300 <= cod < 500 and cod not in (408, 425, 429): res, est, d = 'recusado', 'recusado', 0; log.error('Evento %s recusado (%s): %s', i, cod, txt)
        else: res, est, d = 'espera', 'pendente', time.time() + max(ra, min(s.c['espera_maxima'], s.c['espera_inicial'] * 2 ** min(k, 20)) * random.uniform(.8, 1.2)); log.warning('Evento %s espera nova tentativa (%s) %s', i, cod or 'sem conexao', txt)
        with s.bd() as b: b.execute('UPDATE e SET estado=?, tentativas=tentativas+1, depois=?, motivo=? WHERE n=?', (est, d, '' if est == 'enviado' else f'{cod} {txt}', n))
        return res
    def comeca(s):
        if s.fio and s.fio.is_alive(): return
        s.para.clear(); s.fio = threading.Thread(target=s._laco, daemon=True); s.fio.start()
    def _laco(s):
        while not s.para.is_set():
            s.acorda.clear()
            try: r = s.passo()
            except Exception: log.exception('Erro na fila'); r = 'espera'
            if r == 'credencial': s.para.wait(60)
            elif r == 'espera': s.seguidas += 1; s.para.wait(min(s.c['pausa_maxima'], .2 * 2 ** min(s.seguidas, 12)))    # servidor fora do ar: nao insiste sem parar
            elif r: s.seguidas = 0
            else: s.acorda.wait(1)
    def termina(s): s.para.set(); s.acorda.set(); s.fio and s.fio.join(s.c['tempo_limite'] + 2)
    def estado(s):
        with s.bd() as b: return dict(b.execute('SELECT estado, COUNT(*) FROM e GROUP BY estado')), b.execute('SELECT id, motivo, tentativas FROM e WHERE motivo<>"" ORDER BY n DESC LIMIT 5').fetchall()
def diagnostico(arq):
    ok = lambda t: print('  ok   ', t)
    def ruim(t, faz): print('  PAROU', t); print('        O que fazer:', faz); return 1
    try: c = le_config(arq)
    except Exception as e: return ruim(f'configuracao: {e}', 'corrija o arquivo de configuracao')
    try: f = Fila(c); est = f.estado()[0]; ok(f'fila: {est or "vazia"}')
    except ssl.SSLError as e: return ruim(f'certificado do arquivo: {e}', 'confira se e o .crt ou .cer publico, em texto (PEM)')
    except Exception as e: return ruim(f'configuracao: {e}', 'corrija o endereco, o banco ou o certificado')
    u = urllib.parse.urlparse(c['endereco']); porta = u.port or (443 if u.scheme == 'https' else 80); ok(f'endereco: {u.scheme}://{u.hostname}:{porta}{u.path}'); print('  ok    token configurado' if f.token() else f'  AVISO token vazio: defina a variavel {c["variavel_do_token"]}')
    try: ip = sorted({x[4][0] for x in socket.getaddrinfo(u.hostname, porta)}); ok('nome encontrado: ' + ', '.join(ip[:3]))
    except OSError: return ruim(f'o nome {u.hostname} nao foi encontrado', 'pode ser um endereco interno: teste no computador onde o programa roda, ou peca o DNS a TI')
    try: s = socket.create_connection((u.hostname, porta), 10); ok(f'porta {porta} aberta')
    except OSError as e: return ruim(f'a porta {porta} nao abre: {e}', 'peca a TI para liberar a saida para esse endereco e porta')
    with s:
        if u.scheme == 'https':
            try:
                with ssl.create_default_context(cafile=c['certificado'] or None).wrap_socket(s, server_hostname=u.hostname) as t: ok('certificado aceito, vale ate ' + t.getpeercert()['notAfter'])
            except ssl.SSLCertVerificationError as e: return ruim(f'certificado recusado: {e.verify_message}', 'peca a TI o certificado publico da autoridade (.crt ou .cer), salve em texto e aponte em "certificado". Nunca desligue a verificacao')
            except OSError as e: return ruim(f'conexao segura falhou: {e}', 'pode haver um filtro de rede no caminho; fale com a TI')
    print('  Rede ok. Para saber se o conteudo e o token sao aceitos, envie um evento de teste com autorizacao.'); return 0
def receptor(porta=8099, silencio=False):
    """responde o que o evento pedir no campo "teste": 200, 409, 401, 422, 500, 429, lento, cai ou falha2 (falha 2 vezes e depois aceita)"""
    import http.server; vistos = {}
    class H(http.server.BaseHTTPRequestHandler):
        def log_message(s, *a): pass
        def do_POST(s):
            t = s.rfile.read(int(s.headers.get('Content-Length', 0)))
            try: e = json.loads(t)
            except ValueError: e = {}
            i = str(e.get('id')); q = str(e.get('teste', '200')); vistos.setdefault(i, []).append(q); n = len(vistos[i]); c = 200
            if q == 'lento': time.sleep(4)
            elif q == 'cai': return s.connection.close()
            elif q == 'falha2': c = 503 if n <= 2 else 200
            elif q.isdigit(): c = int(q)
            if not silencio: print(f'{c}  {i}  tentativa {n}', flush=True)
            try:
                s.send_response(c); s.send_header('Content-Length', '2')
                if c == 429: s.send_header('Retry-After', '3')
                s.end_headers(); s.wfile.write(b'{}')
            except OSError: pass
    r = http.server.ThreadingHTTPServer(('127.0.0.1', porta), H); r.vistos = vistos; return r
def main():
    a = sys.argv[1:]; logging.basicConfig(level='INFO', format='%(levelname)s %(message)s')
    if a[:1] == ['receptor']: p = int(a[1]) if len(a) > 1 else 8099; print(f'API de mentira em http://127.0.0.1:{p}. No evento, use "teste": 200, 409, 401, 422, 500, 429, lento, cai ou falha2.', flush=True); return receptor(p).serve_forever()
    if len(a) < 2: sys.exit(__doc__)
    if a[0] == 'novo':
        if os.path.exists(a[1]): sys.exit('Ja existe.')
        json.dump({**PADRAO, 'endereco': 'https://'}, open(a[1], 'w', encoding='utf-8'), indent=2); return print('Criado:', a[1])
    if a[0] == 'diagnostico': sys.exit(diagnostico(a[1]))
    f = Fila(a[1])
    if a[0] == 'poe': e = json.load(open(a[2], encoding='utf-8-sig')); [print(f.poe(x)) for x in (e if isinstance(e, list) else [e])]
    elif a[0] == 'envia':
        n = int(a[a.index('--so') + 1]) if '--so' in a else 10 ** 9; r = {}
        with f.bd() as b: tot = b.execute('SELECT COUNT(*) FROM e WHERE estado="pendente"').fetchone()[0]
        for _ in range(min(n, tot)):
            x = f.passo(forca=True); r[x] = r.get(x, 0) + 1
            if x in (None, 'credencial'): break
        print('Resultado:', r or 'nada pendente')
    elif a[0] == 'estado': e, u = f.estado(); print(e or 'fila vazia'); [print(f'  {i}: {m} ({t} tentativas)') for i, m, t in u]
    else: sys.exit(__doc__)
if __name__ == '__main__': main()
