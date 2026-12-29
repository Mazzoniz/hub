"""Leads de visao computacional (leitura de conteiner). Nao envia nada.
  python leads.py confere leads.csv                       repetidos, sem contato, motivo generico
  python leads.py proximos leads.csv [-n 5]               quem chamar agora, na ordem certa, com mensagem e link
  python leads.py marca leads.csv "empresa" email|whatsapp|recusou ["anotacao"]
  python leads.py resumo leads.csv                        contatos por segmento e o que falta
A lista fica so no PC, nunca no Git."""
import csv, datetime, re, shutil, sys, unicodedata, urllib.parse
ORDEM = ['depot', 'transportadora', 'porto seco', 'clia', 'terminal', 'operador', 'integrador']
def sem(t): return unicodedata.normalize('NFD', str(t or '')).encode('ascii', 'ignore').decode().lower().strip()
def ler(a): t = open(a, encoding='utf-8-sig', newline='').read(); sep = max(';,\t', key=t.split('\n')[0].count); r = csv.DictReader(t.splitlines(True), delimiter=sep); l = list(r); return l, list(r.fieldnames), sep
def grava(a, l, c, sep):
    shutil.copy(a, a + '.antes')
    with open(a, 'w', encoding='utf-8-sig', newline='') as f: w = csv.DictWriter(f, c, delimiter=sep, extrasaction='ignore'); w.writeheader(); w.writerows(l)
def base(n): return re.sub(r'\b(ltda|s/?a|eireli|me|epp|transportes?|transportadora|logistica|terminais|terminal|grupo|do brasil)\b|[^a-z0-9 ]', '', sem(n)).split()
def dominio(l): return re.sub(r'^https?://(www\.)?|/.*$', '', sem(l.get('site')))
def feito(l): v = sem(l.get('email_enviado')); return bool(v) and v not in ('nao', 'n', '0', 'false') or 'recus' in sem(l.get('observacao')) or 'enviado' in sem(l.get('whatsapp_pendente'))
def recusou(l): return 'recus' in sem(l.get('observacao'))
def ordem(l): s = sem(l.get('segmento')); return (next((i for i, x in enumerate(ORDEM) if x in s), 9), {'alta': 0, 'media': 1, 'baixa': 2}.get(sem(l.get('prioridade')), 1))
def repetidos(L):
    v, r = {}, []
    for l in L:
        for k in {('nome', ' '.join(base(l.get('empresa')))), ('site', dominio(l)), ('fone', re.sub(r'\D', '', l.get('telefone') or '')[-8:])}:
            if len(k[1]) < 4: continue
            if k in v and v[k] is not l: r.append((v[k]['empresa'], l['empresa'], k[0]))
            v.setdefault(k, l)
    return sorted(set(r))
def mensagem(l):
    if 'integrador' in sem(l.get('segmento')) or 'cftv' in sem(l.get('segmento')): return 'Oi, tudo bem? Meu nome é Mazoni, trabalho com visão computacional aqui na região de Curitiba.\nVocês já instalam as câmeras. Eu desenvolvo um sistema que usa essas câmeras para ler o código do contêiner, confere o dígito verificador e manda pro sistema do cliente. Vira um serviço a mais para vocês oferecerem.\nJá tenho um rodando em produção em um terminal da região. Vocês têm clientes que recebem contêiner?'
    return 'Oi, tudo bem? Meu nome é Mazoni, trabalho com visão computacional aqui na região de Curitiba.\nHoje, na entrada de contêiner, muita empresa ainda digita o código na mão, e um dígito errado vira retrabalho. Eu desenvolvo um sistema que lê o código pela câmera, confere o dígito verificador e manda pro sistema de vocês.\nJá tenho um rodando em produção em um terminal da região. Como vocês fazem esse registro hoje?'
def main():
    a = sys.argv[1:]
    if len(a) < 2 or a[0] not in ('confere', 'proximos', 'marca', 'resumo'): return print(__doc__)
    L, C, sep = ler(a[1])
    if 'empresa' not in C: sys.exit('A lista precisa da coluna "empresa". Achei: ' + ', '.join(C))
    if a[0] == 'confere':
        for x, y, k in repetidos(L): print(f'repetido ({k}): {x} / {y}')
        for l in L:
            p = [t for t, r in (('sem contato', not any((l.get(c) or '').strip() for c in ('telefone', 'email_publico', 'linkedin'))), ('sem fonte do contato', not (l.get('fonte_contato') or l.get('fonte') or '').strip()), ('motivo vazio ou generico', len(sem(l.get('por_que_e_lead'))) < 40)) if r]
            if p: print(f'{l["empresa"]}: {", ".join(p)}')
        print(len(L), 'empresas conferidas.')
    elif a[0] == 'proximos':
        n = int(a[a.index('-n') + 1]) if '-n' in a else 5; ruins = {y for x, y, _ in repetidos(L)}; F = [l for l in L if not feito(l) and l['empresa'] not in ruins and any((l.get(c) or '').strip() for c in ('telefone', 'email_publico'))]
        for l in sorted(F, key=ordem)[:n]:
            f = re.sub(r'\D', '', l.get('telefone') or ''); f = f[2:] if f.startswith('55') and len(f) > 11 else f; m = mensagem(l); print(f'== {l["empresa"]} ({l.get("segmento")}, {l.get("cidade")})\nMotivo: {l.get("por_que_e_lead")}')
            if l.get('email_publico'): print('E-mail:', l['email_publico'])
            if len(f) == 11 and f[2] == '9': print('WhatsApp: https://wa.me/55' + f + '?text=' + urllib.parse.quote(m))
            print('\n' + m + '\n')
        print(f'{len(F)} ainda sem contato. Adapte a primeira frase ao motivo e mostre ao Mazoni antes de enviar.')
    elif a[0] == 'marca' and len(a) >= 4 and a[3] in ('email', 'whatsapp', 'recusou'):
        r = [l for l in L if sem(a[2]) in sem(l['empresa'])]
        if len(r) != 1: sys.exit('Nao achei.' if not r else 'Mais de uma: ' + ', '.join(l['empresa'] for l in r))
        for c in ('email_enviado', 'whatsapp_pendente', 'observacao'):
            if c not in C: C.append(c)
        l = r[0]; h = f'{datetime.date.today():%Y-%m-%d}'
        if a[3] == 'email': l['email_enviado'] = h
        elif a[3] == 'whatsapp': l['whatsapp_pendente'] = 'enviado ' + h
        l['observacao'] = '; '.join(x for x in ((l.get('observacao') or '').strip(), f'{h} {a[3]}' + (': ' + a[4] if len(a) > 4 else '')) if x); grava(a[1], L, C, sep); print(l['empresa'] + ':', l['observacao'])
    elif a[0] == 'resumo':
        s = {}
        for l in L: k = l.get('segmento') or 'sem segmento'; x = s.setdefault(k, [0, 0, 0]); x[0] += 1; x[1] += feito(l); x[2] += recusou(l)
        for k, (t, f, r) in sorted(s.items(), key=lambda q: -q[1][0]): print(f'{k}: {t} empresas, {f} contatadas, {r} recusaram')
    else: print(__doc__)
if __name__ == '__main__': main()
