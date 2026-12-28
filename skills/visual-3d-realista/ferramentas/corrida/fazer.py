"""Video de corrida pronto a partir de uma receita.
  python fazer.py nova minha.json          cria uma receita para editar
  python fazer.py amostra minha.json       uma foto de cada cena, em poucos minutos
  python fazer.py video minha.json         o video inteiro (se parar, rode de novo: continua de onde estava)
  python fazer.py horas minha.json         mesma cena nas quatro horas do dia
Precisa de: pip install bpy numpy scipy scikit-image opencv-python-headless pillow, e do ffmpeg."""
import sys, os, json, subprocess, shutil, time, tempfile
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, AQUI)
import receita
def diz(*a): print(*a, flush=True)
def folha(fotos, saida, larg=420):
    import cv2; im = [cv2.imread(f) for f in fotos]; h = round(larg * im[0].shape[0] / im[0].shape[1]); cv2.imwrite(saida, cv2.hconcat([cv2.resize(i, (larg, h), interpolation=cv2.INTER_AREA) for i in im]))
def main():
    if len(sys.argv) < 3 or sys.argv[1] not in ('nova', 'amostra', 'video', 'horas'): return diz(__doc__)
    acao, arq = sys.argv[1], os.path.abspath(sys.argv[2])
    if acao == 'nova':
        if os.path.exists(arq): return diz('Ja existe:', arq)
        d = dict(receita.PADRAO, cenas=[[n, round(b - a, 1)] for n, (a, b) in receita.CENAS.items()]); json.dump(d, open(arq, 'w', encoding='utf-8'), ensure_ascii=False, indent=2); return diz('Receita criada:', arq)
    bruto = json.load(open(arq, encoding='utf-8')); R = receita.le(bruto); base = os.path.splitext(arq)[0]
    if acao == 'horas':
        fotos = []
        for h in receita.HORAS:
            a = os.path.join(tempfile.mkdtemp(), 'h.json'); json.dump({**bruto, 'hora': h, 'cenas': [R['cortes'][0][0]]}, open(a, 'w')); subprocess.run([sys.executable, __file__, 'amostra', a], check=True); fotos.append(a[:-5] + '-amostra.jpg')
        folha(fotos, base + '-horas.jpg'); return diz('Pronto:', base + '-horas.jpg', list(receita.HORAS))
    os.environ['RECEITA'] = arq; esc, am = (R['esc'], R['am']) if acao == 'video' else (.6, 9)
    pasta = os.path.join(base + '-quadros', receita.chave(R, esc, am)); T = R['tempos']; ini = time.time()
    if acao == 'amostra': T = [R['tempos'][i + n // 2] for _, i, n in R['cortes']]
    diz(f'{len(set(T))} quadros, {len(R["tempos"]) / receita.FPS:.1f} s de video.')
    import cena, pos
    cena.grava(pasta, T, esc, am, diz); sai = os.path.join(base + '-quadros', 'final'); shutil.rmtree(sai, ignore_errors=True); os.makedirs(sai)
    diz('Chuva, brilho e cor...'); pos.todos([(receita.arquivo(pasta, t), sai, i, t) for i, t in enumerate(T)])
    if acao == 'amostra': folha([f'{sai}/{i:04d}.jpg' for i in range(len(T))], base + '-amostra.jpg'); diz('Pronto:', base + '-amostra.jpg')
    else:
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', str(receita.FPS), '-i', f'{sai}/%04d.jpg', '-c:v', 'libx264', '-crf', '21', '-maxrate', '16M', '-bufsize', '24M', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', base + '.mp4'], check=True); diz('Pronto:', base + '.mp4')
    shutil.rmtree(sai); diz(f'Levou {(time.time() - ini) / 60:.1f} min.')
if __name__ == '__main__':
    try: main()
    except receita.Erro as e: diz('Receita com erro:', e); sys.exit(1)
