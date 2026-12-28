"""Le a receita (o que muda de um video para outro) e completa o que faltar."""
import json, os, hashlib
FPS = 24
# instante em que cada cena comeca e acaba na historia
CENAS = {'atras': (0, 3.2), 'roda': (3.2, 5.3), 'dupla': (5.3, 8.0), 'lado': (8.0, 10.0), 'final': (10.0, 12.0)}
CORES = dict(laranja='#f35917', azul='#174dc3', verde='#27ae44', amarelo='#edba1a', vermelho='#c8101a', preto='#101114', branco='#f1f1ee', prata='#a7adb3', roxo='#6a24b8', rosa='#ec4a8d', ciano='#12a7c4', dourado='#c08a2c')
TELAS = {'vertical': (720, 1280), 'horizontal': (1280, 720), 'quadrado': (960, 960)}
QUAL = {'rascunho': (.45, 4), 'boa': (.6, 6), 'cinema': (.75, 9), 'maxima': (1., 24)}    # tamanho e capricho da luz
HORAS = {
    'por do sol': dict(sol_lado=(.93, .30, .13), sol=(1.6, .12, (1, .50, .22)), postes=1, luz=(.35, 1.0, .85, .70, .85),
        ceu=[(0, (.018, .040, .085)), (.45, (.045, .085, .165)), (.66, (.075, .055, .11)), (.82, (.42, .10, .045)), (1, (1.9, .52, .10))],
        neblina=((.028, .055, .10), (.055, .055, .085), (.30, .095, .035)), agua=((.10, .135, .20), (.50, .20, .085), (.8, .36, .12))),
    'noite': dict(sol_lado=(.85, .35, .40), sol=(.10, .05, (.60, .75, 1)), postes=1.15, luz=(1.0, 1.15, 1.0, .95, 1.0),
        ceu=[(0, (.006, .011, .026)), (.45, (.011, .021, .048)), (.70, (.020, .034, .072)), (1, (.050, .075, .13))],
        neblina=((.010, .019, .040), (.014, .025, .050), (.028, .044, .080)), agua=((.05, .07, .11), (.05, .07, .11), (.05, .07, .10))),
    'amanhecer': dict(sol_lado=(.93, .28, .09), sol=(1.3, .15, (1, .62, .50)), postes=.7, luz=(.40, .75, .65, .55, .65),
        ceu=[(0, (.05, .08, .17)), (.45, (.12, .13, .27)), (.66, (.30, .17, .30)), (.82, (.75, .30, .28)), (1, (1.7, .85, .45))],
        neblina=((.07, .09, .16), (.17, .13, .19), (.42, .22, .19)), agua=((.16, .17, .25), (.42, .22, .20), (.7, .40, .28))),
    'dia nublado': dict(sol_lado=(.60, .45, .66), sol=(.7, .6, (1, .97, .92)), postes=.12, luz=(-.55, -.40, -.45, -.50, -.45),
        ceu=[(0, (.30, .34, .39)), (.45, (.42, .46, .51)), (.70, (.62, .65, .68)), (1, (1.0, 1.0, .98))],
        neblina=((.34, .38, .42), (.40, .43, .46), (.50, .52, .53)), agua=((.42, .46, .50), (.12, .12, .12), (.10, .10, .10)))}
PADRAO = dict(carros=[dict(cor='laranja', faixa='branco', numero='27'), dict(cor='azul', faixa='branco', numero='08'), dict(cor='verde', faixa='preto', numero='51'), dict(cor='amarelo', faixa='preto', numero='63')],
              hora='por do sol', chuva=1, formato='vertical', qualidade='cinema', cenas=['atras', 'roda', 'dupla', 'lado', 'final'])
class Erro(Exception): pass
def cor(c):
    h = CORES.get(str(c).lower(), str(c)).lstrip('#')
    if len(h) != 6 or any(x not in '0123456789abcdefABCDEF' for x in h): raise Erro(f'cor "{c}" desconhecida. Use {", ".join(CORES)} ou um codigo como #c8101a')
    v = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]; return tuple(x / 12.92 if x < .04045 else ((x + .055) / 1.055) ** 2.4 for x in v)
def escolhe(nome, v, opcoes):
    if v not in opcoes: raise Erro(f'{nome} "{v}" nao existe. Opcoes: {", ".join(opcoes)}')
    return opcoes[v]
def le(d):
    sobra = set(d) - set(PADRAO)
    if sobra: raise Erro(f'campo desconhecido: {", ".join(sorted(sobra))}. Campos: {", ".join(PADRAO)}')
    d = {**PADRAO, **d}; ca = d['carros']
    if not 1 <= len(ca) <= 4: raise Erro('ponha de 1 a 4 carros')
    # o primeiro e o principal, o segundo e o rival; o carro ganha o nome do lugar que ocupa na historia
    carros = [(lugar, cor(c.get('cor', 'laranja')), cor(c.get('faixa', 'branco')), str(c.get('numero', '1'))[:2]) for lugar, c in zip(('laranja', 'azul', 'verde', 'amarelo'), ca)]
    chuva = float(d['chuva'])
    if not 0 <= chuva <= 1: raise Erro('chuva vai de 0 (seco) a 1 (temporal)')
    tempos, cortes = [], []
    for c in d['cenas']:
        nome, seg = (c, None) if isinstance(c, str) else c; a, b = escolhe('cena', nome, CENAS); seg = seg or b - a; n = round(seg * FPS)
        if n < 1: raise Erro('cena curta demais')
        passo = min(1, (b - a) * FPS / n) / FPS       # mais longa que a original vira camera lenta
        cortes.append((nome, len(tempos), n)); tempos += [round(a + i * passo, 4) for i in range(n)]
    if not tempos: raise Erro('escolha pelo menos uma cena')
    esc, am = escolhe('qualidade', d['qualidade'], QUAL)
    return dict(carros=carros, ar=escolhe('hora', d['hora'], HORAS), chuva=chuva, tela=escolhe('formato', d['formato'], TELAS), esc=esc, am=am, tempos=tempos, cortes=cortes)
def atual():
    c = os.environ.get('RECEITA'); return le(json.load(open(c, encoding='utf-8')) if c else {})
def chave(R, esc, am):
    """muda so quando a imagem muda: trocar a ordem ou o tempo das cenas reaproveita os quadros"""
    return hashlib.md5(json.dumps([R['carros'], R['ar'], R['chuva'], R['tela'], esc, am]).encode()).hexdigest()[:8]
def arquivo(pasta, t): return os.path.join(pasta, f'{round(t * 10000):06d}.jpg')
