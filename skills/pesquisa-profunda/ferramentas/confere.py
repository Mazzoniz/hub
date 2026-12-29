"""Confere a forma de um artigo da pesquisa profunda.
  python ferramentas/confere.py artigo.md            texto, citacoes e secoes finais
  python ferramentas/confere.py artigo.md --links    tambem abre cada link
Sai com 1 se houver algo a corrigir. Link que o site bloqueia para robos aparece como aviso: abra a mao."""
import os, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor

MULETAS = [r'no mundo atual', r'em um mundo cada vez mais', r'mergulhando n', r'desde os primórdios', r'é importante notar que',
    r'neste artigo,? vamos', r'em resumo\b', r'concluindo\b', r'para concluir\b', r'o futuro dirá', r'só o tempo dirá', r'\bcrucia(?:l|is)\b',
    r'\btapeçaria', r'ecossistemas? complexos?', r'\bdesvend\w+', r'\brobust[oa]s?\b', r'\bsinergias?\b', r'jornada fascinante',
    r'em constante evolução', r'\brevolucionári[oa]s?\b', r'game.changer']
GENERICOS = {'introdução', 'desenvolvimento', 'vantagens e desvantagens', 'conclusão', 'considerações finais'}

def abre(u):
    # curl usa os certificados do sistema; o Python do Windows costuma nao achar
    try: r = subprocess.run(['curl', '-sSL', '--proto', '=http,https', '--proto-redir', '=http,https', '-m', '25', '-A', 'Mozilla/5.0', '-o', os.devnull, '-w', '%{http_code}', '--', u], capture_output=True, text=True, errors='replace')
    except FileNotFoundError: return u, 'aviso', 'sem o curl para testar'
    c = r.stdout.strip()
    if r.returncode: return u, 'erro' if r.returncode == 6 else 'aviso', r.stderr.strip()[:80]
    return u, 'ok' if c[:1] == '2' else 'erro' if c in ('404', '410') else 'aviso', f'HTTP {c}'

def main():
    a = [x for x in sys.argv[1:] if x != '--links']
    if len(a) != 1: sys.exit(__doc__)
    t = open(a[0], encoding='utf-8-sig').read(); erros, avisos = [], []
    m = re.search(r'^#+ .*(?:referências|fontes).*$', t, re.I | re.M)
    corpo, refs = (t[:m.start()], t[m.end():]) if m else (t, '')
    if not m: erros.append('falta a seção de referências')
    for n, linha in enumerate(corpo.splitlines(), 1):
        for p in MULETAS:
            for x in re.finditer(p, linha, re.I): avisos.append(f'linha {n}: "{x[0]}" (troque, a não ser em citação ou com demonstração)')
        h = re.match(r'#+ +(.+)', linha)
        if h and h[1].strip(' *#:').lower() in GENERICOS: erros.append(f'linha {n}: subtítulo genérico "{h[1].strip()}"')
    # [1], [1, 2] e [1](link); na lista, o numero vale so no comeco da linha
    citadas = {int(k) for g in re.findall(r'\[(\d{1,3}(?:\s*,\s*\d{1,3})*)\]', corpo) for k in g.split(',')}
    listadas = {int(x or y) for x, y in re.findall(r'^\s*(?:[-*] +)?(?:\[(\d{1,3})\]|(\d{1,3})[.)] )', refs, re.M)}
    if not citadas: erros.append('nenhuma citação [1] no texto')
    if citadas - listadas: erros.append(f'citadas sem referência: {sorted(citadas - listadas)}')
    if listadas - citadas: erros.append(f'referências sem uso no texto: {sorted(listadas - citadas)}')
    if not re.search(r'data de corte', t, re.I): erros.append('falta a data de corte')
    if not re.search(r'limitaç(?:ão|ões)', t, re.I): erros.append('faltam as limitações')
    palavras = len(re.findall(r'\w+', re.sub(r'https?://\S+', '', corpo))); negritos = len(re.findall(r'\*\*[^*\n]+\*\*', corpo))
    if negritos > max(5, palavras / 150): avisos.append(f'{negritos} negritos em {palavras} palavras')
    links = sorted({u.rstrip('.,;') for u in re.findall(r'https?://(?:[^\s<>()\]"]|\([^\s<>()]*\))+', t)})
    if '--links' in sys.argv:
        with ThreadPoolExecutor(8) as ex:
            for u, s, d in ex.map(abre, links):
                if s != 'ok': (erros if s == 'erro' else avisos).append(f'link {u}: {d}')
    print(f'{palavras} palavras, {len(citadas)} fontes citadas, {len(links)} links.')
    for x in erros: print('CORRIGIR:', x)
    for x in avisos: print('AVISO:', x)
    if not erros and not avisos: print('Tudo certo na forma.')
    sys.exit(bool(erros))

if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8'); main()
