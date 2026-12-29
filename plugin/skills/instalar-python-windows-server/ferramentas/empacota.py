"""Pacote pronto para instalar um programa Python em Windows ou Windows Server.
  python empacota.py pasta-do-programa principal.py saida.zip --nome "Leitor" [--config config] [--teste teste.py]
O pacote leva: 1-instalar, 2-testar, 3-ligar-com-o-windows, diagnostico, atualizar e desligar (.bat, dois cliques).
Fica de fora: senhas, .env, bancos, logs, ambiente virtual e tudo do Git. Confere antes se ha token no codigo."""
import argparse, ast, fnmatch, json, os, re, sys, zipfile
AQUI = os.path.dirname(os.path.abspath(__file__)); FORA = ['.git', '.venv', 'venv', 'env', '__pycache__', 'node_modules', 'logs', 'backup-*', '.env*', '*.log', '*.db', '*.db-*', '*.sqlite*', '*.pyc', '*.key', '*.pfx', '*.zip', '.idea', '.vscode']; SEGREDO = re.compile(r'''(?i)["']?\b(senha|password|passwd|token|secret|api_?key)\w*["']?\s*[:=]\s*["']([^"'\s]{6,})["']'''); LIVRE = re.compile(r'(?i)^(api_token|token|senha|password|bearer|x+|\*+|<.*>|\{.*\}|.*(exemplo|preench|variavel|your|example).*)$')
def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); [p.add_argument(x) for x in ('pasta', 'principal', 'saida')]; p.add_argument('--nome', required=True); p.add_argument('--config', default='config'); p.add_argument('--teste', default=''); a = p.parse_args(); erros, avisos, arq = [], [], []
    if not re.fullmatch(r'[\w -]{2,40}', a.nome): sys.exit('Nome: so letras, numeros, espaco e hifen.')
    for d, ds, fs in os.walk(a.pasta):
        ds[:] = [x for x in ds if not any(fnmatch.fnmatch(x.lower(), f) for f in FORA)]
        for f in fs:
            c = os.path.join(d, f); r = os.path.relpath(c, a.pasta).replace(os.sep, '/')
            if any(fnmatch.fnmatch(f.lower(), x) for x in FORA) or os.path.abspath(c) == os.path.abspath(a.saida): continue
            arq.append((c, r))
            if f.endswith(('.py', '.json', '.ini', '.toml', '.yaml', '.yml', '.txt', '.cfg')) and os.path.getsize(c) < 5e6:
                t = open(c, encoding='utf-8-sig', errors='replace').read()
                for m in SEGREDO.finditer(t):
                    if not LIVRE.match(m[2]): erros.append(f'{r}, linha {t[:m.start()].count(chr(10)) + 1}: parece ter {m[1]} escrito')
                if f.endswith('.py'):
                    try: ast.parse(t)
                    except SyntaxError as e: erros.append(f'{r}: {e}')
                    if re.search(r'["\'](?:[A-Z]:[\\/]|/home/|/Users/)', t): avisos.append(f'{r}: caminho fixo de outro computador')
                    if re.search(r'open\([^)]*\.json[^)]*encoding=["\']utf-?8["\']', t): avisos.append(f'{r}: leia JSON com utf-8-sig, o Bloco de Notas pode mudar o arquivo')
    nomes = {r for _, r in arq}
    for x in filter(None, (a.principal, a.teste)):
        if x not in nomes: erros.append(f'nao achei {x} na pasta')
    if 'requirements.txt' not in nomes: avisos.append('sem requirements.txt: nada sera instalado alem do Python')
    else:
        for l in open(os.path.join(a.pasta, 'requirements.txt'), encoding='utf-8-sig'):
            l = l.split('#')[0].strip()
            if l and not l.startswith('-') and '==' not in l and ' @ ' not in l: erros.append(f'requirements.txt: "{l}" sem versao fixa (use nome==1.2.3)')
    for x in avisos: print('aviso', x)
    if erros: sys.exit('Nao gerei o pacote:\n' + '\n'.join('- ' + e for e in erros))
    raiz = re.sub(r'\s+', '-', a.nome); C = json.dumps(dict(nome=a.nome, principal=a.principal, config=a.config, teste=a.teste), ensure_ascii=False)
    with zipfile.ZipFile(a.saida, 'w', zipfile.ZIP_DEFLATED) as z:
        for c, r in arq: z.write(c, f'{raiz}/{"" if r.split("/")[0] == a.config else "programa/"}{r}')
        z.writestr(f'{raiz}/ferramentas/pacote.json', C); ps = open(os.path.join(AQUI, 'gerencia.ps1'), encoding='utf-8-sig').read().replace('\r\n', '\n').replace('\n', '\r\n'); z.writestr(f'{raiz}/ferramentas/gerencia.ps1', '\ufeff' + ps); z.write(os.path.join(AQUI, 'roda.py'), f'{raiz}/ferramentas/roda.py')
        for b, x in (('1-instalar', 'instalar'), ('2-testar', 'testar'), ('3-ligar-com-o-windows', 'ligar'), ('diagnostico', 'diagnostico'), ('atualizar', 'atualizar'), ('desligar', 'desligar')): z.writestr(f'{raiz}/{b}.bat', f'@echo off\r\nchcp 65001 >nul\r\npowershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0ferramentas\\gerencia.ps1" {x}\r\npause\r\n')
        z.writestr(f'{raiz}/LEIA-ME.txt', '\ufeff' + f'{a.nome}\r\n\r\n1. Extraia esta pasta no lugar definitivo (ex.: C:\\{raiz}).\r\n2. Dois cliques em 1-instalar.\r\n3. Preencha a pasta "{a.config}" (senhas e enderecos). Nao mande print das senhas.\r\n4. Dois cliques em 2-testar.\r\n5. Botao direito em 3-ligar-com-o-windows, Executar como administrador.\r\n6. Botao direito em diagnostico, Executar como administrador: tem que dizer FUNCIONANDO.\r\n\r\nAtualizar: ponha o zip novo nesta pasta e execute atualizar como administrador. A configuracao e mantida; se der errado, volta sozinho.\r\n')
    print(f'Pronto: {a.saida}, {len(arq)} arquivos do programa. Teste numa pasta limpa do Windows antes de entregar.')
if __name__ == '__main__': main()
