// Cria a base de um sistema: menu, telas com transição, lista que marca, progresso e botão de animações.
// node novo.cjs "Nome" "Hoje,Tarefas,Metas" saida.html
const fs=require('fs'),path=require('path');const[,,nome,telas,saida]=process.argv;
if(!saida){console.error('uso: node novo.cjs "Nome" "Hoje,Tarefas,Metas" saida.html');process.exit(1)}
if(fs.existsSync(saida)){console.error('já existe: '+saida);process.exit(1)}
const le=f=>fs.readFileSync(path.join(__dirname,f),'utf8'),e=s=>s.replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
const js=v=>JSON.stringify(v).replace(/</g,'\\u003c');
fs.writeFileSync(saida,`<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>${e(nome)}</title>
<style>
:root{--bg:#efefeb;--sup:#fff;--ink:#141a17;--mut:#58625d;--acc:#12805c;--dom:#101815;color-scheme:light dark}
@media(prefers-color-scheme:dark){:root{--bg:#0a0f0d;--sup:#161e1a;--ink:#f1f4f2;--mut:#a0aba5;--acc:#3bb98c}}
*{box-sizing:border-box;margin:0}body{font:16px/1.5 system-ui,sans-serif;background:var(--bg);color:var(--ink)}button{font:inherit;color:inherit;border:0;background:none;cursor:pointer}
:focus-visible{outline:3px solid var(--acc);outline-offset:2px}
nav{position:fixed;inset:0 auto 0 0;width:240px;background:var(--dom);color:#c3ccc7;padding:20px 12px;display:flex;flex-direction:column;gap:4px;z-index:5}
nav b{color:#fff;font-size:18px;padding:0 12px 16px}nav button{display:flex;gap:12px;align-items:center;padding:0 12px;border-radius:12px}nav [aria-current=true]{background:#1f2a25;color:#fff}#mov{margin-top:auto}
svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
main{margin-left:240px;padding:28px 24px;display:grid;gap:16px;max-width:1100px}.p{background:var(--sup);border-radius:18px;padding:20px}
.p li{list-style:none;display:flex;align-items:center;gap:8px;padding:6px 0}.p ul{padding:0}.ck{width:44px;display:grid;place-items:center}.ck svg{border:2px solid var(--mut);border-radius:9px;width:28px;height:28px;padding:3px;stroke:transparent;stroke-width:3.5;stroke-dasharray:24}
.ck[aria-pressed=true] svg{background:var(--acc);border-color:var(--acc);stroke:var(--sup)}
@media(max-width:800px){nav{inset:auto 0 0;width:auto;flex-direction:row;padding:6px 8px calc(6px + env(safe-area-inset-bottom))}nav b{display:none}nav button{flex:1;min-width:0;flex-direction:column;gap:2px;font-size:13px;padding:6px 0;justify-content:center}#mov{margin:0}main{margin:0;padding:18px 16px 96px}}
${le('movimento.css')}</style></head><body>
<nav aria-label="Menu"></nav><main id="tela"></main>
<script>
${le('movimento.js')}
const NOME=${js(nome)},TELAS=${js(telas.split(',').map(s=>s.trim()).filter(Boolean))};
// ícones: troque por Lucide (lucide.dev, licença livre), um por tela
const IC=['<path d="M3 11l9-8 9 8v10H3z"/>','<path d="M4 6h16M4 12h16M4 18h16"/>','<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/>','<path d="M4 20V10M12 20V4M20 20v-7"/>','<path d="M6 9a6 6 0 0 1 12 0c0 6 3 7 3 7H3s3-1 3-7M10 20h4"/>'];
const ico=i=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+IC[i%IC.length]+'</svg>',E=s=>s.replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
let atual=0,itens=['Primeiro item','Segundo item','Terceiro item'].map(n=>({n,ok:false}));
const N=document.querySelector('nav'),T=document.getElementById('tela');
function desenha(nova,ag){Mov.redesenha(()=>{
  N.innerHTML='<b>'+E(NOME)+'</b>'+TELAS.map((t,i)=>'<button data-t="'+i+'" aria-current="'+(i===atual)+'" class="'+(nova&&i===atual?'vai':'')+'">'+ico(i)+E(t)+'</button>').join('')+'<button id="mov" aria-pressed="'+Mov.ligado()+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2 7 7 2-7 2-2 7-2-7-7-2 7-2z"/></svg>Animações</button>';
  const f=itens.filter(x=>x.ok).length;
  T.innerHTML='<h1>'+E(TELAS[atual])+'</h1><section class="p" style="--i:0"><p>'+f+' de '+itens.length+' feitos</p><div class="barra"><i data-v="geral" style="--v:'+f/itens.length*100+'"></i></div></section><section class="p" style="--i:1"><ul>'+itens.map((x,i)=>'<li><button class="ck'+(ag===i?' agora':'')+'" data-i="'+i+'" aria-pressed="'+x.ok+'" aria-label="'+E(x.n)+'"><svg viewBox="0 0 24 24"><path d="M5 12l5 5L20 7"/></svg></button>'+E(x.n)+'</li>').join('')+'</ul></section>'});
  T.classList.toggle('entra',!!nova)}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.id==='mov'){Mov.alterna();desenha()}
  else if(b.dataset.t){const v=+b.dataset.t,d=v>=atual?1:-1;atual=v;Mov.troca(()=>desenha(1),d)}
  else if(b.dataset.i){const x=itens[b.dataset.i];x.ok=!x.ok;desenha(0,x.ok?+b.dataset.i:-1);if(x.ok)Mov.festa()}});
desenha(1);
</script></body></html>`);console.log('criado: '+saida);
