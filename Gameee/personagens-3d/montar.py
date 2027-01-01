import base64,subprocess,cv2
# python montar.py  ->  personagens-3d.html nesta pasta (antes: npm install)
import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
subprocess.run('npx esbuild palco.js --bundle --minify --format=iife --outfile=out2.js --log-level=warning',shell=True,check=True)
def b(n):
    i=cv2.imread(f'desenhos/{n}.webp',-1);k=min(1,760/max(i.shape[:2]));i=cv2.resize(i,None,fx=k,fy=k,interpolation=cv2.INTER_AREA);return 'data:image/webp;base64,'+base64.b64encode(cv2.imencode('.webp',i,[cv2.IMWRITE_WEBP_QUALITY,88])[1]).decode()
L=[('cogumelo1','Cogumelo 1','cogumelo-1'),('cogumelo2','Cogumelo 2','cogumelo-2'),('cogumelo3','Cogumelo 3','cogumelo-3'),('vertebro1','Vértebro 1','vertebro'),('vertebro2','Vértebro 2','costelario'),('vertebro3','Vértebro 3','harpideo')]
js=open('out2.js',encoding='utf-8').read().replace('</script','<\\/script')
des='window.DES={'+','.join(f'{k}:["{b(a)}","{b(a+"-shiny")}"]' for k,_,a in L)+'}'
bt=''.join(f'<button data-c="{k}" aria-pressed="false">{n}</button>' for k,n,_ in L)
h=f'''<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Personagens em 3D</title><style>*{{box-sizing:border-box}}body{{margin:0;min-height:100vh;background:#ecebe6;color:#3a2a24;font:600 17px system-ui;display:flex;flex-direction:column}}main{{flex:1;display:grid;grid-template-columns:2fr 3fr;min-height:0}}figure{{margin:0;min-width:0;display:flex;flex-direction:column;align-items:center}}figcaption{{font-size:19px;padding-top:6px}}.q{{width:100%;height:min(62vh,96vw);position:relative}}canvas{{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;cursor:grab}}#des{{position:absolute;inset:8% 6%;width:88%;height:84%;object-fit:contain}}nav{{display:flex;flex-wrap:wrap;gap:9px;justify-content:center;padding:12px 12px 4px}}button{{font:inherit;min-height:44px;padding:0 16px;border-radius:9px;border:2px solid #6b3f31;background:#fff8ec;color:inherit;cursor:pointer}}button[aria-pressed=true]{{background:#c94f3d;color:#fff}}#quem button[aria-pressed=true]{{background:#6b3f31}}#shiny[aria-pressed=true]{{background:#4656a8;border-color:#2c3470}}button:focus-visible{{outline:3px solid #4656a8;outline-offset:2px}}p{{text-align:center;margin:6px 0 16px;font-weight:400}}@media(max-width:620px){{main{{grid-template-columns:1fr 2fr}}.q{{height:52vh}}button{{padding:0 12px;font-size:15px}}}}</style>
<nav id="quem">{bt}</nav><main><figure><figcaption>Desenho</figcaption><div class="q"><img id="des" alt=""></div></figure><figure><figcaption>3D</figcaption><div class="q"><canvas></canvas></div></figure></main>
<nav><span id="acoes" style="display:contents"></span><button id="shiny" aria-pressed="false">Shiny</button></nav><p>Arraste o boneco para girar.</p><script>{des}</script><script>{js}</script></html>'''
open('personagens-3d.html','w',encoding='utf-8').write(h);print(len(h));os.remove('out2.js')
