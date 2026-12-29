// Liga um app que roda dentro do Estudos 2027 ao sistema: o progresso dele é guardado junto com o resto.
// O app não muda: ele continua usando o localStorage, que aqui é trocado por um que avisa o sistema.
{
const eu=document.currentScript,chave=eu.dataset.chave,mem={},toca=new Set(),manda=m=>parent.postMessage({ponte:1,...m},'*');
let abriu=false,toque=Date.now(),antes=Date.now();
const abre=()=>{if(abriu)return;abriu=true;if(window.__app)return window.__app();const s=document.createElement('script');s.type='module';s.src=eu.dataset.app;document.body.append(s)};
if(parent===window)addEventListener('DOMContentLoaded',abre);
else{
  const loja={getItem:k=>Object.hasOwn(mem,k)?mem[k]:null,setItem(k,v){v=String(v);if(mem[k]===v)return;mem[k]=v;if(k===chave)manda({tipo:'salva',valor:v})},removeItem(k){delete mem[k]}};
  Object.defineProperty(window,'localStorage',{configurable:true,value:loja});
  try{delete Navigator.prototype.serviceWorker}catch{}
  if(location.protocol==='https:'&&!window.claude)window.claude={use:async()=>null};
  const play=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){toca.add(this);return play.call(this)};
  for(const t of['pointerdown','keydown'])addEventListener(t,()=>{toque=Date.now()},true);
  // conta o tempo só com uso de verdade: mexeu há pouco com a tela aberta, ou há som tocando
  setInterval(()=>{const h=Date.now(),s=Math.min(60,(h-antes)/1000);antes=h;if((!document.hidden&&h-toque<18e4)||[...toca].some(a=>!a.paused&&!a.ended))manda({tipo:'tempo',seg:s})},5000);
  addEventListener('message',e=>{if(e.source!==parent||!e.data?.ponte)return;
    if(e.data.tipo==='estado'){if(typeof e.data.valor==='string')mem[chave]=e.data.valor;abre()}
    if(e.data.tipo==='fecha'){dispatchEvent(new Event('pagehide'));for(const a of toca)a.pause();manda({tipo:'tchau'})}});
  addEventListener('DOMContentLoaded',()=>manda({tipo:'abre'}));
}
}
