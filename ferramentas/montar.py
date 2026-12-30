"""Junta cada skill com os modelos que ela usa e deixa tudo pronto para instalar no Claude.
  python ferramentas/montar.py            refaz a pasta plugin/ (e o que o Claude instala direto do GitHub)
  python ferramentas/montar.py confere    so diz se a pasta plugin/ esta atrasada
  python ferramentas/montar.py pacotes    alem disso, gera em ferramentas/pacotes os arquivos para subir a mao
Rode sempre que mudar algo em skills/ ou em um modelo, antes do commit. So entra arquivo liberado no .gitignore."""
import filecmp, json, os, re, shutil, subprocess, sys, tempfile, zipfile
HUB = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SAIDA = os.path.join(HUB, 'plugin')
# skill: pastas do hub que vao dentro dela, e o que fica de fora
MODELOS = {
    'anime-por-codigo': ['Anime Curtas'],
    'cardapio-digital-3d': ['Cardapio Digital/site'],
    'cardapio-impresso': ['Cardapio Digital/impresso'],
    'modelar-personagem-3d': ['Criar jogos/mecha/blender', 'Criar jogos/mecha/esboco'],
    'one-block-supremo': ['One Block Supremo'],
    'site-audio-maos-livres': ['Tocar de Ouvido'],
    'site-de-matematica': ['Site de Matematica/site', 'Site de Matematica/ferramentas', 'Site de Matematica/testes', 'Site de Matematica/package.json'],
}
FORA = re.compile(r'\.pdf$|/prontos/')
NOTA = '''
> **Pasta desta skill:** `${CLAUDE_SKILL_DIR}` (se o nome aparecer sem trocar, e a pasta onde esta este arquivo). Os comandos `ferramentas/...` e as pastas de modelo citadas abaixo ficam dentro dela. Rode pelo caminho completo, a partir da pasta de trabalho, e salve o resultado na pasta de trabalho, nunca aqui dentro. No Linux e no Mac, troque `python` por `python3`.
'''
def git(*a): return [x for x in subprocess.run(['git', '-c', 'core.quotepath=off', '-C', HUB, 'ls-files', '-z', '--cached', '--others', '--exclude-standard', '--', *a], capture_output=True, check=True).stdout.decode().split('\0') if x and os.path.exists(os.path.join(HUB, x))]
def copia(de, para): os.makedirs(os.path.dirname(para), exist_ok=True); shutil.copy(os.path.join(HUB, de), para)
def monta(d):
    nomes = sorted(x for x in os.listdir(f'{HUB}/skills') if os.path.exists(f'{HUB}/skills/{x}/SKILL.md'))
    for s in nomes:
        for f in git('skills/' + s): copia(f, f'{d}/{f}')
        for m in MODELOS.get(s, []):
            fs = [f for f in git(m) if not FORA.search(f)]
            if not fs: sys.exit(f'{s}: nao achei "{m}" no hub.')
            for f in fs: copia(f, f'{d}/skills/{s}/{f}')
            open(f'{d}/skills/{s}/{"/".join(m.split("/")[:2]) if m.startswith("Cardapio") else m.split("/")[0]}/.pacote', 'w').close()
        p = f'{d}/skills/{s}/SKILL.md'; t = open(p, encoding='utf-8-sig').read().replace('\r\n', '\n'); m = re.match(r'---\n(.*?)\n---\n', t, re.S)
        n = m and re.search(r'^name: *"?([\w-]+)"?$', m[1], re.M); q = m and re.search(r'^description: *(.+)$', m[1], re.M)
        if not n or n[1] != s or not q or len(q[1]) > 1026: sys.exit(f'{s}: confira o nome e a descricao no topo do SKILL.md.')
        i = t.find('\n# '); i = t.find('\n', i + 1) if i >= 0 else m.end(); open(p, 'w', encoding='utf-8', newline='\n').write(t[:i] + '\n' + NOTA + t[i:])
        falta = [c for c in re.findall(r'`(?:python|node) (ferramentas/[\w./-]+)', t) if not os.path.exists(f'{d}/skills/{s}/{c}')]
        if falta: sys.exit(f'{s}: o SKILL.md cita um comando que nao existe: {falta}')
    os.makedirs(f'{d}/.claude-plugin'); json.dump({'name': 'mazoni', 'description': f'{len(nomes)} ferramentas do Mazoni: sites, cardapios, vendas, videos, jogos, estudos e programas.', 'author': {'name': 'Mazoni'}}, open(f'{d}/.claude-plugin/plugin.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
    return nomes
def arqs(d): return {os.path.relpath(os.path.join(r, f), d) for r, _, fs in os.walk(d) for f in fs if '__pycache__' not in r}
def zipa(z, d, raiz=''):
    with zipfile.ZipFile(z, 'w', zipfile.ZIP_DEFLATED) as Z:
        for f in sorted(arqs(d)): Z.write(os.path.join(d, f), os.path.join(raiz, f))
if __name__ == '__main__':
    acao = sys.argv[1] if len(sys.argv) > 1 else ''
    if acao not in ('', 'confere', 'pacotes'): sys.exit(__doc__)
    t = tempfile.mkdtemp(); d = t + '/plugin'
    try:
        N = monta(d); a, b = arqs(d), arqs(SAIDA) if os.path.exists(SAIDA) else set(); igual = a == b and all(filecmp.cmp(f'{d}/{f}', f'{SAIDA}/{f}', False) for f in a)
        if acao == 'confere': print('Em dia.' if igual else 'A pasta plugin/ esta atrasada. Rode: python ferramentas/montar.py'); sys.exit(not igual)
        if not igual: shutil.rmtree(SAIDA, ignore_errors=True); shutil.copytree(d, SAIDA)
        if acao == 'pacotes':
            p = f'{HUB}/ferramentas/pacotes'; shutil.rmtree(p, ignore_errors=True); os.makedirs(p); zipa(f'{p}/mazoni-plugin.zip', d)
            for s in N: zipa(f'{p}/{s}.zip', f'{d}/skills/{s}', s)
        print(f'{len(N)} skills em plugin/, {sum(os.path.getsize(f"{SAIDA}/{f}") for f in a) / 1e6:.0f} MB.')
    finally: shutil.rmtree(t, ignore_errors=True)
