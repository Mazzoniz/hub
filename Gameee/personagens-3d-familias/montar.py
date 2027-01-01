import base64,subprocess,os,cv2,numpy as np
# python montar.py  ->  familias-3d.html nesta pasta (antes: npm install)
os.chdir(os.path.dirname(os.path.abspath(__file__)));D='.'
subprocess.run('npx esbuild palco_c.js --bundle --minify --format=iife --outfile=out4.js --log-level=warning',shell=True,check=True)
from lista_c import L
IM={}
def b(r):
    f,x,y,a,c=r
    if f not in IM:
        I=cv2.imread('ref/'+f);IM[f]=(I,np.array([np.percentile(I[...,k],80) for k in range(3)]))
    I,w=IM[f];i=I[y:c,x:a];k=620/max(i.shape[:2]);i=cv2.resize(i,None,fx=k,fy=k,interpolation=cv2.INTER_CUBIC);i=cv2.addWeighted(i,1.35,cv2.GaussianBlur(i,(0,0),3),-.35,0);i=np.clip(i.astype(float)*255/(w-3),0,255).astype('uint8');return 'data:image/webp;base64,'+base64.b64encode(cv2.imencode('.webp',i,[cv2.IMWRITE_WEBP_QUALITY,86])[1]).decode()
js=open('out4.js',encoding='utf-8').read().replace('</script','<\\/script')
des='window.DES={'+','.join(f'{k}:["{b(a)}","{b(z or a)}"]' for _,F in L for k,_n,a,z in F)+'}'
fam=''.join(f'<button data-f="{i}" aria-pressed="{"true" if i==0 else "false"}">{n}</button>' for i,(n,_) in enumerate(L))
bt=''.join(f'<span data-g="{i}"{"" if i==0 else " hidden"}>'+''.join(f'<button data-c="{k}" aria-pressed="false">{n}</button>' for k,n,*_ in F)+'</span>' for i,(_,F) in enumerate(L))
extra="document.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-f]').forEach(x=>x.setAttribute('aria-pressed',x==b));document.querySelectorAll('[data-g]').forEach(g=>g.hidden=g.dataset.g!=b.dataset.f);document.querySelector(`[data-g=\"${b.dataset.f}\"] button`).click()});"
h=f'''<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Famílias novas em 3D</title><style>*{{box-sizing:border-box}}[hidden]{{display:none!important}}body{{margin:0;min-height:100vh;background:#ecebe6;color:#3a2a24;font:600 17px system-ui;display:flex;flex-direction:column}}main{{flex:1;display:grid;grid-template-columns:2fr 3fr;min-height:0}}figure{{margin:0;min-width:0;display:flex;flex-direction:column;align-items:center}}figcaption{{font-size:19px;padding-top:6px}}.q{{width:100%;height:min(60vh,96vw);position:relative}}canvas{{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;cursor:grab}}#des{{position:absolute;inset:8% 6%;width:88%;height:84%;object-fit:contain;mix-blend-mode:multiply}}nav,nav span{{display:flex;flex-wrap:wrap;gap:9px;justify-content:center}}nav{{padding:10px 12px 2px}}button{{font:inherit;min-height:44px;padding:0 16px;border-radius:9px;border:2px solid #6b3f31;background:#fff8ec;color:inherit;cursor:pointer}}button[aria-pressed=true]{{background:#c94f3d;color:#fff}}#fam button[aria-pressed=true],#quem button[aria-pressed=true]{{background:#6b3f31}}#shiny[aria-pressed=true]{{background:#4656a8;border-color:#2c3470}}button:focus-visible{{outline:3px solid #4656a8;outline-offset:2px}}p{{text-align:center;margin:6px 0 16px;font-weight:400}}@media(max-width:620px){{main{{grid-template-columns:1fr 2fr}}.q{{height:46vh}}button{{padding:0 11px;font-size:14px}}}}</style>
<nav id="fam">{fam}</nav><nav id="quem">{bt}</nav><main><figure><figcaption>Desenho</figcaption><div class="q"><img id="des" alt=""></div></figure><figure><figcaption>3D</figcaption><div class="q"><canvas></canvas></div></figure></main>
<nav><span id="acoes" style="display:contents"></span><button id="shiny" aria-pressed="false">Shiny</button></nav><p>Arraste o boneco para girar.</p><script>{des}</script><script>{js}</script><script>{extra}</script></html>'''
open(f'{D}/familias-3d.html','w',encoding='utf-8').write(h);print(len(h));os.remove('out4.js')
