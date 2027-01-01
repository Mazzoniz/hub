"""Julga o MOVIMENTO de um personagem 3D: massinha, pele puxada, pe que patina, tranco, balanco de boia, bracos gemeos,
golpe sem peso, peca que atravessa. O filme sai do filme.js.   python confere_movimento.py filme.json [--aceita regra,...]
Bicho com braco articulado aprovado: --aceita humano. Sai com erro (1) se houver defeito grave. So precisa de numpy. Zero defeitos nao e aprovacao: olhe a fita de quadros."""
import sys, json, argparse
import numpy as np
if hasattr(sys.stdout, 'reconfigure'): sys.stdout.reconfigure(encoding='utf-8')
LIM = dict(estica=1.07, puxa=1.5, patina=.10, afunda=.012, voa=.02, tranco=.055, boia=.93, gemeo=.97, entra=.25, aviso=.2, golpe=.16, pausa=.06, torto=.06, dobra=15, comprido=.24)
NOMES = dict(massinha='o corpo estica e amassa', puxada='pele puxada', patina='pé escorrega', afunda='pé entra no chão', voa='flutua', tranco='pulo seco entre quadros', emenda='o ciclo não fecha', boia='balança como boia, tudo no mesmo ritmo', gemeo='os dois braços fazem a mesma coisa ao mesmo tempo', atravessa='peça atravessa outra', golpe='golpe sem peso', humano='braço de gente, não de criatura', torto='cotovelo dobra para o lado errado', morto='parado demais')
def dentro(P, T):
    """pontos dentro da malha fechada, contando cruzamentos de um raio"""
    d = np.array([.5377, .7312, .4198]); d /= np.linalg.norm(d); e1, e2 = T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]; h = np.cross(d, e2); a = (e1 * h).sum(1); ok = abs(a) > 1e-12; f = np.where(ok, 1 / np.where(ok, a, 1), 0); out = []
    for p in P: s = p - T[:, 0]; u = f * (s * h).sum(1); q = np.cross(s, e1); v = f * (q @ d); t = f * (e2 * q).sum(1); out.append(((u >= 0) & (v >= 0) & (u + v <= 1) & (t > 1e-6) & ok).sum() % 2)
    return np.array(out, bool)
def julga(F):
    R = []; fps = F['fps']; PT = F['partes']; alt = max(np.array(p['P']).reshape(-1, 3)[:, 1].max() for p in PT.values()); tipo = lambda t: [k for k in PT if PT[k]['tipo'] == t]
    bruto = {k: np.array(PT[k]['P']).reshape(-1, 3)[np.array(PT[k]['I'])].reshape(-1, 3, 3) for k in PT}
    for a, A in F['anims'].items():
        Q = A['quadros']; n = len(Q); V = {k: np.array([q[k]['v'] for q in Q]).reshape(n, -1, 3) for k in PT}; M = {k: np.array([q[k]['m'] for q in Q]).reshape(n, 4, 4).transpose(0, 2, 1) for k in PT}
        alt = max(v[..., 1].max() - v[..., 1].min() for v in [np.concatenate([V[k][:1] for k in PT], 1)]); ac = A.get('aceita', []); diz = lambda r, g, t, de='': R.append((a, r, False, 'de propósito: ' + t) if f'{r}:{de}' in ac else (a, r, g, t))
        for k in PT:  # 1. forma: aresta que muda de tamanho = massinha
            b = np.array(PT[k]['base']).reshape(-1, 3, 3); w = V[k].reshape(n, -1, 3, 3); ar = lambda x: np.linalg.norm(x - np.roll(x, 1, axis=-2), axis=-1); L0 = ar(b); m = L0 > np.median(L0) * .3; r = ar(w)[:, m] / L0[m]; r = np.maximum(r, 1 / np.maximum(r, 1e-6)); p95 = np.percentile(r, 95, axis=1).max(); mx = np.percentile(r, 99.7, axis=1).max()
            if p95 > LIM['estica']: diz('massinha', True, f'{k} muda de forma até {p95 - 1:.0%} (até {LIM["estica"] - 1:.0%})')
            if mx > LIM['puxa']: diz('puxada', True, f'{k} tem pele esticada {mx:.1f} vezes')
        pes = tipo('pe'); chao = []
        for k in pes:  # 2. pes
            y = V[k][..., 1].min(1); apoiado = y < .012 * alt; chao.append(apoiado); c = np.stack([np.take_along_axis(V[k][..., e], V[k][..., 1].argsort(1)[:, :12], 1).mean(1) for e in (0, 2)], 1); sola = V[k][..., [0, 2]].mean(1); v = np.diff(sola, axis=0) * fps; v[:, 1] += A.get('vel', 0); s = apoiado[1:] & apoiado[:-1]
            if s.any() and (x := np.percentile(np.linalg.norm(v[s], axis=1), 85) / alt) > LIM['patina']: diz('patina', True, f'{k} escorrega no chão a {x:.2f} alturas por segundo (até {LIM["patina"]})')
            if y.min() < -LIM['afunda'] * alt: diz('afunda', True, f'{k} entra {-y.min() / alt:.1%} da altura no chão')
        if pes and A.get('tipo') not in ('pulo', 'golpe', 'festa') and not np.any(chao, axis=0).all(): diz('voa', True, f'nenhum pé no chão em {1 - np.any(chao, axis=0).mean():.0%} do tempo')
        C = {k: V[k].mean(1) for k in PT}
        for k in PT:  # 3. tranco: o quadro foge do caminho dos vizinhos
            d = np.linalg.norm(C[k][2:] - 2 * C[k][1:-1] + C[k][:-2], axis=1) / alt; i = d.argmax()
            if d[i] > LIM['tranco'] and not (A.get('tipo') == 'golpe' and d[i] < 2.2 * LIM['tranco']): diz('tranco', True, f'{k} dá um tranco em {(i + 1) / fps:.2f} s ({d[i]:.1%} da altura num quadro)')
            if A.get('ciclo') and (e := np.linalg.norm(V[k][-1] - V[k][0], axis=1).max() / alt) > .03: diz('emenda', True, f'{k} salta {e:.1%} da altura quando o ciclo recomeça')
        S = []  # 4. onda pura: tudo sobe e desce como relogio (passo e pendulo de verdade, entao ciclo curto nao conta)
        for k in PT:
            c = C[k][:-1] - C[k][:-1].mean(0); e = np.ptp(c, axis=0).argmax(); amp = np.ptp(c[:, e]) / alt; w = abs(np.fft.rfft(c[:, e])) ** 2
            if amp > .004: S.append(w[1:].max() / max(w[1:].sum(), 1e-12))
        if len(S) >= 2 and n / fps > 1.2 and np.mean(S) > LIM['boia']: diz('boia', True, f'{np.mean(S):.0%} do movimento é um vaivém só (até {LIM["boia"]:.0%})')
        if sum(np.linalg.norm(np.ptp(C[k], axis=0)) for k in PT) / alt < .01: diz('morto', False, 'quase nada se mexe')
        br = tipo('braco'); corpo = tipo('corpo')
        if len(br) == 2 and corpo:  # 5. bracos gemeos, vistos do corpo
            g = []
            for k, s in zip(br, (1, -1)): inv = np.linalg.inv(M[corpo[0]]); p = np.einsum('nij,nj->ni', inv, np.c_[C[k], np.ones(n)])[:, :3]; p[:, 0] *= np.sign(p[0, 0]); g.append(p - p.mean(0))
            z = np.linalg.norm(g[0]) * np.linalg.norm(g[1])
            if min(np.ptp(x, axis=0).max() for x in g) / alt > .02 and (c := (g[0] * g[1]).sum() / z) > LIM['gemeo']: diz('gemeo', True, f'braços {c:.0%} iguais, espelhados')
        casca = {k: bruto[k] for k in tipo('chapeu') + corpo}  # 6. atravessa mais do que na pose parada
        for k in br + tipo('antebraco') + tipo('pe'):
            for o in casca:
                if PT[k]['tipo'] == 'pe' and o in corpo: continue
                f0 = None; pior = 0
                for i in [0] + list(range(1, n, max(1, n // 14))):
                    p = np.c_[V[k][i][::13], np.ones(len(V[k][i][::13]))] @ np.linalg.inv(M[o][i]).T; f = dentro(p[:, :3], casca[o]).mean(); f0 = f if f0 is None else f0; pior = max(pior, f - f0)
                if pior > LIM['entra']: diz('atravessa', True, f'{k} entra em {o} ({pior:.0%} dele some)', k)
        if '_B' in Q[0]:  # 8. braco erguido: o cotovelo fica embaixo da linha ombro-mao, nunca em cima
            for j, B in enumerate(np.array([q['_B'] for q in Q]).transpose(1, 0, 2, 3)):
                s, e, w = B[:, 0], B[:, 1], B[:, 2]; L = np.linalg.norm(e - s, axis=1) + np.linalg.norm(w - e, axis=1); d = w - s; t = ((e - s) * d).sum(1) / np.maximum((d * d).sum(1), 1e-9); sobe = (e - s - t[:, None] * d)[:, 1] / L; alto = d[:, 1] > -.1 * L
                u, z = e - s, w - e; dob = np.degrees(np.arccos(np.clip((u * z).sum(1) / np.linalg.norm(u, axis=1) / np.linalg.norm(z, axis=1), -1, 1))).max()
                if dob > LIM['dobra']: diz('humano', True, f'braço {j} tem cotovelo (dobra {dob:.0f} graus, até {LIM["dobra"]})')
                if L.max() / alt > LIM['comprido']: diz('humano', True, f'braço {j} comprido ({L.max() / alt:.0%} da altura, até {LIM["comprido"]:.0%})')
                if alto.any() and (x := sobe[alto].max()) > LIM['torto']: diz('torto', True, f'braço {j} erguido com o cotovelo para cima ({x:.0%} do braço, até {LIM["torto"]:.0%}), parece quebrado')
        elif br: diz('torto', False, 'o filme veio sem as juntas: braço erguido NÃO foi conferido')
        if A.get('tipo') == 'golpe' and corpo:  # 7. aviso, golpe, pausa, volta
            k = (tipo('chapeu') or corpo)[0]; ex = A.get('eixo', 'z'); z = C[k][:, 'xyz'.index(ex[-1])] * (-1 if ex[0] == '-' else 1); i1 = z.argmax(); i0 = z[:i1 + 1].argmin(); ini = np.nonzero(abs(z - z[0]) > .006 * alt)[0]; ini = ini[0] if len(ini) else 0; segura = (z > z.max() - .03 * alt).sum() / fps; volta = (n - i1) / fps
            c = (z[i0:i1 + 1] - z[i0]) / max(z[i1] - z[i0], 1e-6); av, go = (i0 - ini) / fps, ((c > .9).argmax() - (c > .1).argmax()) / fps  # so o trecho rapido, de 10% a 90%
            if av < LIM['aviso']: diz('golpe', True, f'quase sem aviso antes de bater ({av:.2f} s, pelo menos {LIM["aviso"]})')
            if go > LIM['golpe']: diz('golpe', True, f'bate devagar ({go:.2f} s, até {LIM["golpe"]})')
            if segura < LIM['pausa']: diz('golpe', True, f'não segura a pancada ({segura:.2f} s, pelo menos {LIM["pausa"]})')
            if volta < go: diz('golpe', False, 'a volta devia ser a parte mais longa')
    return R
if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); p.add_argument('filme'); p.add_argument('--aceita', default=''); q = p.parse_args(); ok = set(filter(None, q.aceita.split(',')))
    F = json.load(open(q.filme)); R = [r for r in julga(F) if r[1] not in ok]
    for a in F['anims']:
        r = [x for x in R if x[0] == a]; print(f'{a}: ' + ('sem defeito' if not r else ''))
        for _, k, g, t in r: print('  DEFEITO' if g else '  olhar  ', f'[{k}] {NOMES[k]}:', t)
    print(f'{sum(r[2] for r in R)} defeitos em {len(F["anims"])} movimentos'); sys.exit(any(r[2] for r in R))
