// Banco no próprio aparelho, para o link aberto a qualquer pessoa: cada uma tem o progresso dela, e nada é enviado.
{
const CH='estudos-2027',L=[];let docs;
const le=()=>{try{const d=JSON.parse(localStorage.getItem(CH));return d&&typeof d==='object'?d:null}catch{return null}};
docs=le()||JSON.parse(document.getElementById('inicio').textContent);
const guarda=()=>{try{localStorage.setItem(CH,JSON.stringify(docs))}catch{throw{code:'unavailable'}}};
const snap=c=>({docs:Object.entries(docs[c]||{}).map(([id,d])=>({id,exists:true,data:()=>d})),metadata:{fromCache:false}});
// lê de novo antes de mudar, para duas abas abertas não apagarem uma a outra
const muda=(c,f)=>{docs=le()||docs;const antes=structuredClone(docs);try{f(docs[c]??={});guarda()}catch(e){docs=antes;throw e}L.filter(l=>l.c===c).forEach(l=>l.f(snap(c)))};
const nid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const doc=p=>{const[c,id]=p.split('/');return{id,set:async d=>muda(c,C=>{C[id]={...d}}),update:async d=>muda(c,C=>{if(!C[id])throw{code:'invalid_argument'};C[id]={...C[id],...d}}),delete:async()=>muda(c,C=>{delete C[id]})}};
const db={doc,collection:c=>({add:async d=>{const r=doc(c+'/'+nid());await r.set(d);return r},onSnapshot:f=>{L.push({c,f});setTimeout(()=>f(snap(c)))}})};
window.claude={use:async n=>n==='db'?db:null};
addEventListener('storage',e=>{if(e.key===CH&&e.newValue){docs=le()||docs;L.forEach(l=>l.f(snap(l.c)))}});
document.addEventListener('click',e=>{if(!e.target.closest('#copia'))return;try{navigator.storage?.persist?.()}catch{}
  const t='<!DOCTYPE html><meta charset="utf-8"><title>Cópia do Estudos 2027</title><p>Esta é a cópia do seu progresso. Para usar, abra o Estudos 2027, entre em Assuntos e toque em Trazer minha cópia.</p><script type="application/json" id="dados">'+JSON.stringify({docs}).replace(/</g,'\\u003c')+'<\/script>';
  const u=URL.createObjectURL(new Blob([t],{type:'text/html'})),a=document.createElement('a');a.href=u;a.download='Estudos 2027 - minha copia.html';a.click();setTimeout(()=>URL.revokeObjectURL(u),9000)});
}
