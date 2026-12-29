"""Fila do dia e mensagens prontas para vender site. Nao envia nada: quem envia e o Mazoni.
  python leads.py fila lista.csv [outra.csv] [-n 12] [--html fila.html]   quem chamar hoje, na melhor ordem, com botao de abrir o WhatsApp
  python leads.py lead lista.csv "nome ou final do telefone"              em que passo esta e a proxima mensagem
  python leads.py marca lista.csv "nome" enviado|respondeu|link|recusou|fechou
  python leads.py preco                                                   preco valido hoje
As listas ficam so no PC, nunca no Git."""
import argparse, csv, datetime, html, os, re, shutil, sys, unicodedata, urllib.parse
HOJE = datetime.date.today()
AP = dict(nome='nome negocio empresa estabelecimento', fone='whatsapp telefone celular fone', aval='avaliacoes n_avaliacoes num_avaliacoes qtd_avaliacoes reviews total_avaliacoes', ramo='ramo segmento setor categoria tipo', site='tem_site site', demo='demo link_demo link url_demo', env='whatsapp_enviado enviado', etapa='etapa status resposta', dono='dono grupo')
def sem(t): return unicodedata.normalize('NFD', str(t)).encode('ascii', 'ignore').decode().lower().strip()
def num(t): return int(re.sub(r'\D', '', str(t).split(',')[0]) or 0)
class Lista:
    def __init__(s, arq):
        s.arq = arq; t = open(arq, encoding='utf-8-sig', newline='').read(); s.sep = max(';,\t', key=t.split('\n')[0].count); r = csv.DictReader(t.splitlines(True), delimiter=s.sep); s.linhas = list(r); s.cols = list(r.fieldnames); c = {sem(x).replace(' ', '_'): x for x in s.cols}
        s.k = {a: next((c[v] for v in vs.split() if v in c), None) for a, vs in AP.items()}
        if not s.k['nome'] or not s.k['fone']: sys.exit(f'{arq}: preciso de uma coluna de nome e uma de telefone. Achei: {", ".join(s.cols)}')
    def v(s, l, a): return (l.get(s.k[a]) or '').strip() if s.k[a] else ''
    def grava(s):
        shutil.copy(s.arq, s.arq + '.antes')
        with open(s.arq, 'w', encoding='utf-8-sig', newline='') as f: w = csv.DictWriter(f, s.cols, delimiter=s.sep, extrasaction='ignore'); w.writeheader(); w.writerows(s.linhas)
def fone(t): n = re.sub(r'\D', '', t); n = n[2:] if n.startswith('55') and len(n) > 11 else n; return '55' + n if len(n) == 11 and n[2] == '9' else ''
def acao(r):
    r = sem(r)
    if re.search(r'pizza|lanch|hamburg|restaur|comida|acai|sorvet|padar|cafe|doce|confeit|marmit|pastel|sushi|churras', r): return 'escolher o que quer e pedir', 'o cardápio'
    if re.search(r'barbe|salao|cabel|estet|pet|unha|manicure|beleza|spa|tatu', r): return 'escolher o serviço e pedir o horário', 'os serviços'
    return 'escolher o serviço e pedir orçamento', 'os serviços'
def artigo(n): return 'a' if re.match(r'(barbearia|pizzaria|lanchonete|padaria|oficina|clinica|estetica|mecanica|hamburgueria|confeitaria|sorveteria|casa|loja|cafeteria|pastelaria|auto (eletrica|mecanica|pecas)|funilaria|borracharia|marmitaria|doceria|esmalteria|petshop da)', sem(n)) else 'o'
def msg_link(nome, aval, demo, ramo):
    a, o = acao(ramo + ' ' + nome); av = f'tem {aval} avaliações no Google, mas ainda não tem' if aval else 'ainda não tem'
    return f'Meu nome é Mazoni, trabalho com criação de sites aqui na região de Curitiba.\nVi que {artigo(nome)} {nome} {av} um site próprio. Então montei um modelo pra vocês verem como poderia ficar:\n{demo or "[FALTA O LINK DA DEMO]"}\nEle já tem um botão pro cliente {a} direto no WhatsApp de vocês. Se fizer sentido, ajusto com as fotos, {o} e os preços reais. O que acha?'
def preco(d=HOJE):
    if d <= datetime.date(2026, 12, 31): return 'Que bom que curtiu! Por fora um site assim sai entre R$ 800 e R$ 1.500. Comigo, como oferta de fim de ano, sai de R$ 469 por R$ 297 fechando até 31/12, já com o endereço próprio (tipo nomedoseunegocio.com.br) e a hospedagem do primeiro ano. Depois a renovação é R$ 147 por ano. Eu coloco as fotos e os preços de vocês e fica no ar em até 24h depois que eu receber o material.'
    return 'Que bom que curtiu! Por fora um site assim sai entre R$ 800 e R$ 1.500. Comigo fica R$ 469, já com o endereço próprio (tipo nomedoseunegocio.com.br) e a hospedagem do primeiro ano. Depois a renovação é R$ 147 por ano. Eu coloco as fotos e os preços de vocês e fica no ar em até 24h depois que eu receber o material.'
def etapa(L, l):
    e = sem(L.v(l, 'etapa'))
    for a, b in (('fech', 'fechou'), ('recus', 'recusou'), ('nao tem interesse', 'recusou'), ('link', 'link'), ('respond', 'respondeu')):
        if a in e: return b
    v = sem(L.v(l, 'env')); return 'enviado' if v and v not in ('nao', 'n', '0', 'false', 'pendente') else 'novo'
def tem_site(t): t = sem(t); return t in ('sim', 's', 'true', '1') or t.startswith('http') and not re.search(r'instagram|facebook|ifood|linktr|wa\.me|goomer|anota', t)
def fila(a):
    vistos, cand, fora = set(), [], dict(site=0, celular=0, contato=0, repetido=0)
    for arq in a.listas:
        L = Lista(arq)
        for l in L.linhas:
            f = fone(L.v(l, 'fone')); n = L.v(l, 'nome'); dono = sem(L.v(l, 'dono'))
            if etapa(L, l) != 'novo': fora['contato'] += 1; vistos |= {f, dono} - {''}; continue
            if tem_site(L.v(l, 'site')): fora['site'] += 1; continue
            if not f: fora['celular'] += 1; continue
            r = L.v(l, 'ramo'); av = num(L.v(l, 'aval')); s = sem(r + ' ' + n); p = (2 if av >= 500 else 1 if av >= 100 else 0) + (1 if re.search(r'auto|mecan|oficina|pneu|guincho|pet|reforma|eletric|encan|servic', s) else 0) - (2 if 'estet' in s else 0); cand.append((-p, -av, n, r, f, L.v(l, 'demo'), dono))
    cand.sort(); lista = []
    for c in cand:
        if c[4] in vistos or c[6] and c[6] in vistos: fora['repetido'] += 1; continue
        vistos |= {c[4], c[6]} - {''}; lista.append(c)
    n = min(a.n, 15)
    if a.n > 15: print('Limitei a 15: o numero ja foi bloqueado por mandar demais.')
    dia = lista[:n]; print(f'{len(dia)} para hoje, {len(lista) - len(dia)} esperando. Fora: {fora["contato"]} ja contatados, {fora["site"]} com site, {fora["celular"]} sem celular, {fora["repetido"]} repetidos.\nMelhor horario: 15h as 17h, com varios minutos entre um e outro.\n')
    for i, c in enumerate(dia, 1): print(f'{i:2}. {c[2]} | {c[3]} | {-c[1]} avaliações | {c[4]}' + ('' if c[5] else ' | SEM DEMO'))
    if a.html:
        w = lambda f, t: f'https://wa.me/{f}?text={urllib.parse.quote(t)}'; b = ''.join(f'<li id="l{c[4]}"><h2>{html.escape(c[2])}</h2><p>{html.escape(c[3])}, {-c[1]} avaliações{"" if c[5] else ". <b>Falta a demo: faça antes de chamar.</b>"}</p><a href="{html.escape(w(c[4], "Oi, tudo bem?"))}" target="_blank">1. Oi, tudo bem?</a><a class="b" href="{html.escape(w(c[4], msg_link(c[2], -c[1] or "", c[5], c[3])))}" target="_blank">2. Mandar o link (só depois que responder)</a><label><input type="checkbox">feito</label></li>' for c in dia)
        open(a.html, 'w', encoding='utf-8').write('<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Fila do dia</title><style>body{font:17px/1.45 system-ui;max-width:680px;margin:0 auto;padding:20px;background:#f4f5f2;color:#17201a}ol{padding:0;list-style:none}li{background:#fff;border-radius:16px;padding:18px;margin:14px 0}h2{font-size:20px;margin:0}p{margin:4px 0 12px}a{display:block;background:#12804a;color:#fff;text-decoration:none;padding:13px 16px;border-radius:11px;margin:8px 0;font-weight:600}a.b{background:#e4efe8;color:#0d5c36}input{width:20px;height:20px;vertical-align:-4px;margin-right:8px}li:has(:checked){opacity:.45}</style>' + f'<h1>Fila de {HOJE:%d/%m}</h1><ol>{b}</ol><script>document.querySelectorAll("li").forEach(l=>{{const c=l.querySelector("input"),k="fila-"+l.id;try{{c.checked=localStorage[k]==1;c.onchange=()=>localStorage[k]=+c.checked}}catch(e){{}}}})</script></html>'); print('\nPagina com os botoes:', a.html)
def acha(L, q):
    d = re.sub(r'\D', '', q); r = [l for l in L.linhas if sem(q) in sem(L.v(l, 'nome')) or len(d) >= 4 and d == re.sub(r'\D', '', q.strip()) and not re.search('[a-z]', sem(q)) and re.sub(r'\D', '', L.v(l, 'fone')).endswith(d)]
    ex = [l for l in r if sem(L.v(l, 'nome')) == sem(q)]; r = ex if len(ex) == 1 else r
    if len(r) != 1: sys.exit('Nao achei esse lead.' if not r else 'Mais de um. Qual deles?\n' + '\n'.join(f'- {L.v(l, "nome")} ({L.v(l, "fone")})' for l in r[:10]))
    return r[0]
def lead(a):
    L = Lista(a.lista); l = acha(L, a.quem); e = etapa(L, l); n = L.v(l, 'nome'); print(f'{n}: ' + dict(novo='ainda nao foi chamado. Mande so isto:', enviado='ja recebeu o "Oi". Quando responder, mande:', respondeu='respondeu. Mande:', link='ja recebeu o link. Se perguntar o preco:', recusou='recusou. Nao chamar de novo; tirar a demo do ar.', fechou='fechou. Peca o material:')[e] + '\n')
    if e == 'recusou': return
    print({'novo': 'Oi, tudo bem?', 'link': preco(), 'fechou': 'Fechado! Me manda: 1) fotos do lugar e do trabalho de vocês, 2) serviços ou cardápio com preços, 3) horário, 4) links do Instagram e do iFood, se tiver, 5) CPF ou CNPJ e e-mail pra registrar o domínio no nome de vocês.'}.get(e) or msg_link(n, num(L.v(l, 'aval')) or '', L.v(l, 'demo'), L.v(l, 'ramo')))
    if e in ('enviado', 'respondeu'): print('\nConfira antes: "a" ou "o" na frente do nome, e se o link abre.')
def marca(a):
    L = Lista(a.lista); l = acha(L, a.quem)
    for c, n in (('env', 'whatsapp_enviado'), ('etapa', 'etapa')):
        if not L.k[c]: L.k[c] = n; L.cols.append(n)
    if not L.v(l, 'env'): l[L.k['env']] = f'{HOJE:%Y-%m-%d}'
    l[L.k['etapa']] = a.que; L.grava(); print(f'{L.v(l, "nome")}: {a.que}. Copia da lista antiga em {a.lista}.antes')
def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); s = p.add_subparsers(dest='c', required=True); f = s.add_parser('fila'); f.add_argument('listas', nargs='+'); f.add_argument('-n', type=int, default=12); f.add_argument('--html')
    f = s.add_parser('lead'); f.add_argument('lista'); f.add_argument('quem'); f = s.add_parser('marca'); f.add_argument('lista'); f.add_argument('quem'); f.add_argument('que', choices=('enviado', 'respondeu', 'link', 'recusou', 'fechou')); s.add_parser('preco'); a = p.parse_args()
    if a.c == 'preco': print(preco())
    else: dict(fila=fila, lead=lead, marca=marca)[a.c](a)
if __name__ == '__main__': main()
