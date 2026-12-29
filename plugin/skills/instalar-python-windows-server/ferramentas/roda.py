"""Roda o programa sem deixar abrir duas copias, com log que nao cresce sem fim e reabertura se cair."""
import collections, json, logging, logging.handlers, os, subprocess, sys, time
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); C = json.load(open(os.path.join(R, 'ferramentas', 'pacote.json'), encoding='utf-8-sig')); L = os.path.join(R, 'logs'); os.makedirs(L, exist_ok=True)
def trava():
    f = open(os.path.join(L, 'rodando.trava'), 'a+')
    try:
        if os.name == 'nt': import msvcrt; f.seek(0); msvcrt.locking(f.fileno(), msvcrt.LK_NBLCK, 1)
        else: import fcntl; fcntl.flock(f, fcntl.LOCK_EX | fcntl.LOCK_NB)
    except OSError: return None
    return f
def main():
    t = trava()
    if not t: print('Ja esta rodando.'); return 3
    h = logging.handlers.RotatingFileHandler(os.path.join(L, 'programa.log'), maxBytes=5_000_000, backupCount=5, encoding='utf-8'); h.setFormatter(logging.Formatter('%(asctime)s %(message)s')); log = logging.getLogger('p'); log.setLevel('INFO'); log.addHandler(h); quedas = collections.deque(maxlen=5)
    while True:
        log.info('=== iniciado'); p = subprocess.Popen([sys.executable, '-u', os.path.join(R, 'programa', C['principal'])], cwd=R, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, env={**os.environ, 'PYTHONIOENCODING': 'utf-8', 'PASTA_CONFIG': os.path.join(R, C['config'])}); open(os.path.join(L, 'pid'), 'w').write(str(p.pid))
        for l in p.stdout: log.info(l.decode('utf-8', 'replace').rstrip())
        c = p.wait(); log.info(f'=== terminou com codigo {c}')
        if c == 0: return 0
        quedas.append(time.time())
        if len(quedas) == 5 and quedas[-1] - quedas[0] < 300: log.info('=== caiu 5 vezes em 5 minutos; parei'); return 1
        time.sleep(float(os.environ.get('ESPERA_REINICIO', 10)))
if __name__ == '__main__': sys.exit(main())
