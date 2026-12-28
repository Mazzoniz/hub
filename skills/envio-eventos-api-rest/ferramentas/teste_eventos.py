"""Prova que a fila aguenta tudo: python teste_eventos.py"""
import io, logging, os, sqlite3, tempfile, threading, time
import eventos as E
txt = io.StringIO(); logging.basicConfig(stream=txt, level='INFO'); os.environ['API_TOKEN'] = ' segredo-123\n'; d = tempfile.mkdtemp(); R = E.receptor(0, True); threading.Thread(target=R.serve_forever, daemon=True).start(); P = R.server_address[1]
C = dict(endereco=f'http://127.0.0.1:{P}/x', banco=d + '/f.db', tempo_limite=1, espera_inicial=.1, espera_maxima=1, limite_fila=9, pausa_maxima=.2); f = E.Fila(C)
t = time.time(); ids = {q: f.poe({'teste': q}) for q in ('200', '409', '422', 'falha2', '429', 'lento', 'cai', '500')}; assert time.time() - t < 1, 'poe() travou o programa'
f.comeca(); time.sleep(8); f.termina()
with f.bd() as b: S = dict(b.execute('SELECT id, estado FROM e'))
for q, e in (('200', 'enviado'), ('409', 'enviado'), ('422', 'recusado'), ('falha2', 'enviado'), ('429', 'pendente'), ('lento', 'pendente'), ('cai', 'pendente'), ('500', 'pendente')): assert S[ids[q]] == e, (q, S[ids[q]])
assert len(R.vistos[ids['422']]) == 1 and len(R.vistos[ids['200']]) == 1 and len(R.vistos[ids['falha2']]) == 3 and len(R.vistos[ids['429']]) <= 4, 'retentativa errada'
assert set(R.vistos) == set(ids.values()), 'identificador mudou'
g = E.Fila(C); assert g.estado()[0]['pendente'] == 4, 'a fila nao voltou apos reiniciar'      # reinicio
i = g.poe({'id': 'a', 'teste': '401'}); g.poe({'id': 'a', 'teste': '200'}); assert g.estado()[0]['pendente'] == 5, 'duplicou'
with g.bd() as b: b.execute('UPDATE e SET depois=9e9 WHERE id<>"a"')
assert g.passo() == 'credencial' and g.estado()[0]['pendente'] == 5, 'perdeu evento com token errado'
try: [g.poe({}) for _ in range(9)]; raise SystemExit('fila sem limite')
except OverflowError: pass
assert 'segredo-123' not in txt.getvalue(), 'token apareceu no log'
try: E.Fila(dict(endereco='http://exemplo.com', banco=d + '/g.db')); raise SystemExit('aceitou http')
except ValueError: pass
print('Tudo certo: 200, 409, 401, 422, 429, 500, lento, queda, reinicio, limite, repetido e token fora do log.')
