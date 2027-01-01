// Vale para o HUB e para os apps de dentro dele: baixar arquivo e manter a tela acesa passam pelo Android.
{
const cel=window.Cel;
// só termina quando a pessoa escolhe onde salvar; o Android responde na página de fora
const topo=parent===window?window:parent;let fim;
if(topo===window)window.__salvou=r=>{const f=fim;fim=null;f?.(r)},window.__espera=f=>{fim?.('desistiu');fim=f};
window.__salva=(b,nome)=>new Promise((s,n)=>{const r=new FileReader();r.onerror=n;r.onload=()=>{topo.__espera(x=>x==='ok'?s():n({code:x==='desistiu'?'declined':'unavailable'}));cel.salvar(nome,(b.type||'application/octet-stream').split(';')[0],r.result.slice(r.result.indexOf(',')+1))};r.readAsDataURL(b)});
// o Android não baixa blob: guarda cada um até o clique no link
const blobs=new Map(),cria=URL.createObjectURL,solta=URL.revokeObjectURL,clique=HTMLAnchorElement.prototype.click;
URL.createObjectURL=b=>{const u=cria.call(URL,b);if(b instanceof Blob)blobs.set(u,b);return u};
URL.revokeObjectURL=u=>{blobs.delete(u);solta.call(URL,u)};
HTMLAnchorElement.prototype.click=function(){const b=this.download&&blobs.get(this.href);if(b)window.__salva(b,this.download).catch(()=>{});else clique.call(this)};
Object.defineProperty(navigator,'wakeLock',{configurable:true,value:{request:async()=>{cel.acesa(true);return{release:async()=>cel.acesa(false)}}}});
if(parent!==window)window.claude={use:async n=>n==='downloads'?{save:({filename,data})=>window.__salva(data,filename)}:null};
}
