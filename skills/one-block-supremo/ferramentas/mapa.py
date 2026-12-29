"""Gera e testa o One Block Supremo.
  python mapa.py testa [n]            abre n baus de cada tipo (padrao 3000) e mostra as chances reais, com exemplos
  python mapa.py gera                 sobe a versao, testa e monta as duas versoes (com e sem missoes) em prontos/
  python mapa.py gera --mesma-versao  so remonta
Precisa de pillow e do node. Testa so a conta dos baus e se os programas carregam; o jogo de verdade quem testa e o Mazoni."""
import glob, importlib.util, json, os, re, shutil, subprocess, sys, tempfile, uuid
def raiz():
    for ini in (os.environ.get('HUB'), os.path.dirname(os.path.abspath(__file__)), os.getcwd(), 'C:/Outros/Claude Code'):
        d = ini and os.path.abspath(ini)
        while d:
            if os.path.exists(os.path.join(d, 'One Block Supremo', 'build.py')): return os.path.join(d, 'One Block Supremo')
            d = None if os.path.dirname(d) == d else os.path.dirname(d)
    sys.exit('Nao achei "One Block Supremo". Defina HUB com o caminho do hub.')
R = raiz()
if os.path.exists(os.path.join(R, '.pacote')):  # instalada como skill: trabalha numa copia na pasta atual, sem mexer no modelo
    d = os.path.join(os.getcwd(), 'One Block Supremo')
    if not os.path.exists(d): shutil.copytree(R, d, ignore=shutil.ignore_patterns('.pacote')); print('Copia de trabalho em', d)
    R = d
QUESTS = ('quests.js', 'quests_data.js', 'quests_names.js')
# imita o pedaco da API do Minecraft que os scripts usam
MOCK = '''const nada=()=>new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>0:k===Symbol.iterator?function*(){}:nada(),apply:()=>nada(),construct:()=>nada(),set:()=>true});
export class ItemStack{constructor(id,n=1){if(typeof id!=='string')throw Error('item sem id');if(!(n>=1&&n<=64))throw Error('quantidade invalida: '+id+' '+n);this.typeId=id;this.amount=n;this.enc=[]}getComponent(c){return /enchantable/.test(c)?{addEnchantment:e=>this.enc.push([e.type.id,e.level])}:undefined}}
export const EnchantmentTypes={get:id=>({id,maxLevel:5})};export const world=nada(),system=nada(),BlockTypes=nada(),EntityTypes=nada(),ItemTypes=nada(),EquipmentSlot=nada(),BlockPermutation=nada(),ActionFormData=nada(),ModalFormData=nada(),MessageFormData=nada(),GameMode=nada(),Player=nada();'''
TESTE = '''import {PHASES} from './phases.js';import {TIERS,rollTierChest,rollPhaseChest,rollSurvivalChest,fillContainer} from './loot.js';
const N=+process.argv[2],erros=new Set(),nome=i=>i.typeId.replace('minecraft:','')+(i.amount>1?' x'+i.amount:'')+(i.enc.length?' ['+i.enc.map(e=>e.join(' ')).join(', ')+']':'');
PHASES.forEach((f,i)=>{if(!f.blocks.length||f.blocks.some(b=>!(b[1]>0)))erros.add(`fase ${i+1}: bloco com peso errado`);for(const l of[f.chest.common,f.chest.rare])for(const[id,a,b,w]of l)if(!(a>=1&&b>=a&&b<=64&&w>0))erros.add(`fase ${i+1}: item com quantidade ou peso errado: ${id}`);if(rollPhaseChest(f).length<3)erros.add(`fase ${i+1}: bau de fim de fase vazio`)});
console.log(PHASES.length+' fases, '+PHASES.reduce((a,f)=>a+f.len,0)+' blocos no tamanho Normal');
for(const[t,d]of Object.entries(TIERS)){let enc=0,eq=0,itens=0;const c={};for(let k=0;k<N;k++){const f=PHASES[k%PHASES.length],l=rollTierChest(t,f);itens+=l.length;if(!l.length)erros.add(t+': bau vazio');let e=0;for(const x of l){if(d.extra){c[x.typeId]=(c[x.typeId]||0)+1}if(x.enc.length)e=1}enc+=e}
console.log(`\\n${d.label}: 1 a cada ${Math.round(1/d.chance)} blocos, ${(itens/N).toFixed(1)} itens por bau, ${(100*enc/N).toFixed(0)}% trazem algo encantado`);for(let k=0;k<3;k++){const f=PHASES[(k*6)%PHASES.length];console.log(`  ${f.name}: ${rollTierChest(t,f).map(nome).join(', ')}`)}}
console.log('\\nBau de sobrevivencia: '+rollSurvivalChest().map(nome).join(', '));for(const e of erros)console.log('ERRO '+e);
try{await import('./main.js')}catch(e){console.log('ERRO main.js nao carrega: '+e.message);erros.add('x')}process.exit(erros.size?1:0)'''
def testa(bp, n=3000):
    d = tempfile.mkdtemp(); 
    for f in glob.glob(f'{bp}/scripts/*.js'): shutil.copy(f, d)
    for m in ('server', 'server-ui'): p = f'{d}/node_modules/@minecraft/{m}'; os.makedirs(p); open(p + '/index.js', 'w', encoding='utf-8').write(MOCK); open(p + '/package.json', 'w').write('{"type":"module","main":"index.js"}')
    open(d + '/package.json', 'w').write('{"type":"module"}'); open(d + '/teste.mjs', 'w', encoding='utf-8').write(TESTE); r = subprocess.run(['node', d + '/teste.mjs', str(n)], capture_output=True, text=True, encoding='utf-8'); shutil.rmtree(d); return r.returncode == 0, r.stdout + r.stderr
def sem_missoes(d):
    """tira livro, sacolas e missoes; se o programa mudou e algo nao bate, para em vez de entregar mapa quebrado"""
    f = f'{d}/BP/scripts/main.js'; s = open(f, encoding='utf-8').read()
    for rx, n in ((r'^import \{[^}]*\} from "\./quests\.js";\n', 1), (r'^\s*checkQuestItems\(\);\n', 1), (r'^\s*giveBookOnce\(\w+\);\n', None), (r'^.*openQuestBook\(player\).*\n', 1), (r'^initQuests\(\{.*?^\}\);\n?', 1)):
        s, k = re.subn(rx, '', s, flags=re.M | re.S if 'initQuests' in rx else re.M)
        if not k or n and k != n: sys.exit(f'Nao consegui tirar as missoes ({rx}): o main.js mudou. Ajuste sem_missoes() em mapa.py.')
    if re.search(r'uest', re.sub(r'request|Request', '', s)): print('Aviso: ainda ha a palavra "quest" no main.js sem missoes; confira.')
    open(f, 'w', encoding='utf-8').write(s)
    for q in QUESTS: os.remove(f'{d}/BP/scripts/{q}')
    for i in glob.glob(f'{d}/BP/items/bag_*.json') + [f'{d}/BP/items/quest_book.json']: os.remove(i)
    f = f'{d}/RP/textures/item_texture.json'; j = json.load(open(f, encoding='utf-8')); j['texture_data'] = {k: v for k, v in j['texture_data'].items() if 'bag_' not in k and 'quest' not in k}; json.dump(j, open(f, 'w', encoding='utf-8'), indent=2)
    # identidade propria, para as duas versoes conviverem no jogo
    t = [open(f'{d}/{p}/manifest.json', encoding='utf-8').read() for p in ('BP', 'RP')]
    for u in set(re.findall(r'[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}', ''.join(t))): t = [x.replace(u, str(uuid.uuid5(uuid.UUID(u), 'sem missoes'))) for x in t]
    for p, x in zip(('BP', 'RP'), t): open(f'{d}/{p}/manifest.json', 'w', encoding='utf-8').write(x)
def monta(origem, nome, mundo, sem=False):
    d = tempfile.mkdtemp(); shutil.copytree(origem, d + '/m', ignore=shutil.ignore_patterns('prontos', '*.mcworld')); d += '/m'
    if sem: sem_missoes(d)
    ok, txt = testa(d + '/BP', 300)
    if not ok: sys.exit('O teste falhou, nada foi entregue:\n' + txt)
    e = importlib.util.spec_from_file_location('b' + str(sem), d + '/build.py'); b = importlib.util.module_from_spec(e); e.loader.exec_module(b); b.OUT = nome; b.WORLD_NAME = mundo; b.main(); return nome
def versao(sobe):
    ms = [f'{R}/{p}/manifest.json' for p in ('BP', 'RP')]; v = json.load(open(ms[0], encoding='utf-8'))['header']['version']; n = v[:2] + [v[2] + 1] if sobe else v
    if sobe:
        for m in ms:
            t = open(m, encoding='utf-8').read(); j = json.loads(t)
            for x in [j['header']] + j['modules'] + [d for d in j.get('dependencies', []) if 'uuid' in d]:
                if x['version'] != v: sys.exit(f'As versoes nao batem em {m}: {x["version"]} e {v}. Acerte antes.')
                x['version'] = n
            json.dump(j, open(m, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
    return '.'.join(map(str, n))
if __name__ == '__main__':
    a = sys.argv[1:]
    if a[:1] == ['testa']: ok, t = testa(R + '/BP', int(a[1]) if len(a) > 1 else 3000); print(t); sys.exit(not ok)
    elif a[:1] == ['gera']:
        ok, t = testa(R + '/BP')
        if not ok: sys.exit('Tem erro, a versao nao subiu:\n' + t)
        v = versao('--mesma-versao' not in a); s = f'{R}/prontos'; shutil.rmtree(s, ignore_errors=True); os.makedirs(s); m = '§b§lOne Block §6Supremo'
        monta(R, f'{s}/One Block Supremo v{v} (com missões).mcworld', m); monta(R, f'{s}/One Block Supremo v{v} (sem missões).mcworld', m + ' §7(sem missões)', True); print(f'\nVersao {v} pronta em {s}. Falta: conferir a tabela HTML, copiar para Downloads e testar no jogo.')
    else: print(__doc__)
