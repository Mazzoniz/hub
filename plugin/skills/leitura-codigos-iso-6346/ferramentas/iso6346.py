"""Codigo de conteiner ISO 6346: confere, corrige, vota e mede acerto. So usa a norma publica; nao tem dado nem codigo de cliente.
  python iso6346.py confere CSQU3054383 "MSCU 123456 7"
  python iso6346.py corrige "C5QU3O54383"                  troca letra por numero (O/0, I/1, S/5...) conforme a posicao
  python iso6346.py digito CSQU305438                      calcula o ultimo digito
  python iso6346.py vota CSQU3054383 CSQU3054883 CSOU3054383     varias leituras do mesmo conteiner, uma resposta
  python iso6346.py mede gabarito.csv leituras.csv [--erros erros.csv]     colunas: id;codigo[;cenario] e id;codigo
No programa: from iso6346 import valido, corrige, vota"""
import csv, re, sys, itertools, collections
VAL = dict(zip('0123456789', range(10))); _n = 10
for _c in 'ABCDEFGHIJKLMNOPQRSTUVWXYZ':
    _n += _n % 11 == 0; VAL[_c] = _n; _n += 1
LETRA = dict(zip('0156824', 'OISGBZA')); NUM = dict(O='0', Q='0', D='0', I='1', L='1', S='5', G='6', B='8', Z='2', A='4', T='7')
def limpa(t): return re.sub(r'[^A-Z0-9]', '', str(t).upper())
def digito(t): t = limpa(t)[:10]; return sum(VAL[c] << i for i, c in enumerate(t)) % 11 % 10
def formato(t): return bool(re.fullmatch(r'[A-Z]{3}[UJZ]\d{7}', t))
def valido(t): t = limpa(t); return formato(t) and digito(t) == int(t[10])
def corrige(t):
    """devolve (codigo, situacao): 'certo', 'corrigido', 'digito calculado', 'digito nao bate' ou 'ilegivel'"""
    o = limpa(t)
    if len(o) not in (10, 11): return o, 'ilegivel'
    c = ''.join(LETRA.get(x, x) if i < 4 else NUM.get(x, x) for i, x in enumerate(o))
    if c[3] not in 'UJZ': c = c[:3] + {'V': 'U', 'O': 'U', 'D': 'U', '1': 'J', 'I': 'J'}.get(c[3], c[3]) + c[4:]
    if not re.fullmatch(r'[A-Z]{3}[UJZ]\d{6,7}', c): return c, 'ilegivel'
    if len(c) == 10: return c + str(digito(c)), 'digito calculado'
    return c, ('certo' if c == o else 'corrigido') if valido(c) else 'digito nao bate'
def vota(leituras, pesos=None):
    """junta leituras do mesmo conteiner (pesos = confianca). Devolve (codigo, confianca de 0 a 1, situacao)"""
    pesos = pesos or [1] * len(leituras); pos = [collections.Counter() for _ in range(11)]; inteiros = collections.Counter()
    for t, p in zip(leituras, pesos):
        c, s = corrige(t)
        if s == 'ilegivel': continue
        if s != 'digito calculado': inteiros[c] += p * (2 if valido(c) else 1)
        for i, x in enumerate(c[:10] if s == 'digito calculado' else c): pos[i][x] += p
    if not all(pos[:10]): return None, 0, 'ilegivel'
    tot = [sum(p.values()) or 1 for p in pos]; op = [[(x, n / tot[i]) for x, n in p.most_common(3)] if p else [(None, 1)] for i, p in enumerate(pos)]; melhor = None
    for cb in itertools.islice(itertools.product(*op), 60000):    # entre as combinacoes plausiveis, prefere a que tem digito certo
        c = ''.join(x for x, _ in cb[:10]); d = cb[10][0] or str(digito(c)); c += d; s = 1
        for _, q in cb: s *= q
        v = s * (3 if valido(c) else 1) * (1 + inteiros[c] / (1 + sum(inteiros.values())))
        if melhor is None or v > melhor[0]: melhor = (v, c, cb)
    _, c, cb = melhor; return c, round(min(q for _, q in cb), 2), ('certo' if valido(c) else 'digito nao bate') if cb[10][0] else 'digito calculado'
def mede(gab, lei, arq_erros=None):
    def ler(f): t = open(f, encoding='utf-8-sig').read().splitlines(); return list(csv.DictReader(t, delimiter=max(';,\t', key=t[0].count)))
    G = ler(gab); L = collections.defaultdict(list); [L[r['id']].append(limpa(r['codigo'])) for r in ler(lei) if limpa(r['codigo'])]; T = collections.defaultdict(collections.Counter); E = []; troca = collections.Counter(); vistos = collections.defaultdict(list)
    ruins = [r['id'] for r in G if not valido(r['codigo'])]
    if ruins: print(f'Aviso: {len(ruins)} codigos do gabarito tem digito errado; confira na imagem: {", ".join(ruins[:8])}')
    for r in G: vistos[r['id']].append(limpa(r['codigo']))
    for r in G:
        c, l = limpa(r['codigo']), L.get(r['id'], []); res = 'acerto' if c in l else 'nao lido' if not l else 'falso'
        if res == 'falso' and len(vistos[r['id']]) > 1 and all(x in vistos[r['id']] for x in l): res = 'nao lido'    # leu so o outro conteiner da mesma passagem
        for k in ('TOTAL', r.get('cenario') or ''): 
            if k: T[k][res] += 1
        if res != 'acerto':
            m = min(l, key=lambda x: sum(a != b for a, b in itertools.zip_longest(x, c)), default=''); dif = [(a, b) for a, b in zip(c, m) if a != b] if len(m) == 11 else []; E.append((r['id'], r.get('cenario', ''), c, m, res))
            if len(dif) <= 3: troca.update(f'{a} lido como {b}' for a, b in dif)
    extra = sum(x not in vistos[i] for i in L for x in L[i]) if L else 0
    for k, v in T.items(): n = sum(v.values()); print(f'{k:22} {v["acerto"]:4} de {n:4} ({100 * v["acerto"] / n:5.1f}%)   falsos {v["falso"]:3}   nao lidos {v["nao lido"]:3}')
    print(f'Leituras que nao existem no gabarito: {extra}')
    if troca: print('Trocas mais comuns:', ', '.join(f'{k} ({n})' for k, n in troca.most_common(6)))
    if arq_erros:
        with open(arq_erros, 'w', newline='', encoding='utf-8-sig') as f: w = csv.writer(f, delimiter=';'); w.writerow(['id', 'cenario', 'certo', 'lido', 'tipo', 'causa']); w.writerows([*e, ''] for e in E)
        print('Erros para olhar na imagem:', arq_erros)
if __name__ == '__main__':
    a = sys.argv[1:]
    if len(a) < 2: sys.exit(__doc__)
    if a[0] == 'confere':
        for t in a[1:]: c = limpa(t); print(c, 'valido' if valido(c) else f'INVALIDO (o ultimo digito seria {digito(c)})' if formato(c) else 'INVALIDO (formato)')
        sys.exit(not all(valido(t) for t in a[1:]))
    elif a[0] == 'corrige': [print(*corrige(t)) for t in a[1:]]
    elif a[0] == 'digito': print(digito(a[1]))
    elif a[0] == 'vota': print(*vota(a[1:]))
    elif a[0] == 'mede' and len(a) > 2: mede(a[1], a[2], a[a.index('--erros') + 1] if '--erros' in a else None)
    else: sys.exit(__doc__)
