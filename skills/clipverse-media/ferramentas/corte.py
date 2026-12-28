"""Corta um trecho e deixa pronto para Shorts, Reels e TikTok (1080x1920, som nivelado).
  python corte.py video.mp4 12:30 13:05 saida.mp4 --credito "@canal" [--titulo "ELE NAO ESPERAVA"] [--legenda fala.srt] [--modo fundo|corta] [--centro 0.5]
modo fundo: video inteiro no meio e o fundo borrado. modo corta: enche a tela, centro 0 (esquerda) a 1 (direita).
A legenda usa os tempos do video original. So use video proprio ou autorizado. Precisa do ffmpeg."""
import argparse, json, os, re, subprocess, sys, tempfile
def seg(t):
    try: p = [float(x) for x in t.replace(',', '.').split(':')]
    except ValueError: sys.exit(f'Tempo invalido: {t}. Use 75, 1:15 ou 1:02:03')
    return sum(v * 60 ** i for i, v in enumerate(reversed(p)))
def quebra(t, n):
    linhas, l = [], ''
    for p in t.split():
        if l and len(l) + len(p) + 1 > n: linhas.append(l); l = p
        else: l = (l + ' ' + p).strip()
    return linhas + [l]
def ass(a, ini, dur):
    """titulo, credito e legenda num arquivo so, com letra grande e contorno"""
    limpa = lambda t: re.sub(r'<[^>]+>', '', t).replace('{', '(').replace('}', ')').replace('\\', '/')
    h = lambda s: f'{int(s // 3600)}:{int(s % 3600 // 60):02d}:{s % 60:05.2f}'; L = []
    ev = lambda i, f, est, t: L.append(f'Dialogue: 0,{h(i)},{h(f)},{est},,0,0,0,,{t}')
    if a.titulo: ev(0, dur, 'Titulo', '\\N'.join(quebra(limpa(a.titulo), 20)))
    ev(0, dur, 'Credito', limpa('Crédito: ' + a.credito))
    if a.legenda:
        n = 0
        for m in re.finditer(r'(\d+):(\d+):(\d+)[,.](\d+)\s*-->\s*(\d+):(\d+):(\d+)[,.](\d+)[^\n]*\n(.*?)(?=\n\s*\n|\Z)', open(a.legenda, encoding='utf-8-sig').read().replace('\r', ''), re.S):
            g = m.groups(); s = lambda k: int(g[k]) * 3600 + int(g[k + 1]) * 60 + int(g[k + 2]) + float('0.' + g[k + 3]); i, f = max(0, s(0) - ini), min(dur, s(4) - ini)
            if f > i: ev(i, f, 'Legenda', '\\N'.join(quebra(limpa(g[8].replace('\n', ' ')), 24))); n += 1
        if not n: print('Aviso: nenhuma fala da legenda cai nesse trecho.')
    est = lambda n, tam, cor, al, mv: f'Style: {n},Arial,{tam},&H00{cor},&H00000000,&H90000000,-1,1,{max(2, tam // 14)},0,{al},70,70,{mv},1'
    return '[Script Info]\nScriptType: v4.00+\nPlayResX: 1080\nPlayResY: 1920\n\n[V4+ Styles]\nFormat: Name,Fontname,Fontsize,PrimaryColour,OutlineColour,BackColour,Bold,BorderStyle,Outline,Shadow,Alignment,MarginL,MarginR,MarginV,Encoding\n' + '\n'.join([est('Titulo', 92, 'FFFFFF', 8, 210), est('Legenda', 76, '40E8FF', 2, 460), est('Credito', 38, 'FFFFFF', 2, 380)]) + '\n\n[Events]\nFormat: Layer,Start,End,Style,Name,MarginL,MarginR,MarginV,Effect,Text\n' + '\n'.join(L) + '\n'
def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); [p.add_argument(x) for x in ('video', 'inicio', 'fim', 'saida')]
    p.add_argument('--credito', required=True); p.add_argument('--titulo'); p.add_argument('--legenda'); p.add_argument('--modo', choices=('fundo', 'corta'), default='fundo'); p.add_argument('--centro', type=float, default=.5); a = p.parse_args()
    ini, fim = seg(a.inicio), seg(a.fim); info = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration:stream=codec_type', '-of', 'json', a.video], capture_output=True, text=True, check=True).stdout); total = float(info['format']['duration']); dur = min(fim, total) - ini
    if dur <= 0: sys.exit(f'Trecho vazio: o video tem {total:.0f} s.')
    if dur > 180: print('Aviso: passou de 3 minutos, o limite do Shorts.')
    d = tempfile.mkdtemp(); open(os.path.join(d, 't.ass'), 'w', encoding='utf-8').write(ass(a, ini, dur))
    v = ('[0:v]split[a][b];[a]scale=270:480:force_original_aspect_ratio=increase,crop=270:480,gblur=sigma=12,eq=brightness=-0.12,scale=1080:1920[f];[b]scale=1080:1920:force_original_aspect_ratio=decrease:force_divisible_by=2[g];[f][g]overlay=(W-w)/2:(H-h)/2' if a.modo == 'fundo'
         else f'[0:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920:(iw-1080)*{min(1, max(0, a.centro))}:(ih-1920)/2') + ',setsar=1,fps=30,ass=t.ass[v]'
    som = any(s['codec_type'] == 'audio' for s in info['streams'])
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(ini), '-t', str(dur), '-i', os.path.abspath(a.video), '-filter_complex', v, '-map', '[v]', *(['-map', '0:a:0', '-af', 'loudnorm=I=-14:TP=-1.5', '-ar', '48000', '-c:a', 'aac', '-b:a', '192k'] if som else []), '-c:v', 'libx264', '-crf', '19', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', os.path.abspath(a.saida)], check=True, cwd=d)
    print(f'Pronto: {a.saida} ({dur:.1f} s{"" if som else ", sem som no original"}). Assista antes de postar.')
if __name__ == '__main__': main()
