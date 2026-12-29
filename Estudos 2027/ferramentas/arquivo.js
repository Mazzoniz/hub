// Banco dentro do próprio arquivo: faz o papel do banco do site e grava o HTML inteiro por cima dele mesmo.
{
const $=i=>document.getElementById(i),el=$('dados'),NOME='Estudos 2027.html';
const meus=new Set([...document.head.children,...document.body.children]);
const est=JSON.parse(el.textContent),L=[];
let revBase=est.rev,sujo=false,alca=null,gravando=false,espera=0,dePropria=0;
const CH='estudos-'+est.arquivo;
const guarda=()=>{try{localStorage.setItem(CH,JSON.stringify({base:revBase,docs:est.docs}))}catch{}};
const solta=()=>{try{localStorage.removeItem(CH)}catch{}};
try{const r=JSON.parse(localStorage.getItem(CH));if(r&&r.base===revBase){est.docs=r.docs;sujo=true}else if(r)solta()}catch{}

const snap=c=>({docs:Object.entries(est.docs[c]||{}).map(([id,d])=>({id,exists:true,data:()=>d})),metadata:{fromCache:false}});
const mudou=c=>{dePropria++;sujo=true;guarda();L.filter(l=>l.c===c).forEach(l=>l.f(snap(c)));mostra();if(alca){clearTimeout(espera);espera=setTimeout(()=>salvar(false),1200)}};
const nid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const doc=p=>{const[c,id]=p.split('/'),C=()=>est.docs[c]??={};return{id,
  set:async d=>{C()[id]={...d};mudou(c)},update:async d=>{if(!C()[id])throw{code:'invalid_argument'};C()[id]={...C()[id],...d};mudou(c)},delete:async()=>{delete C()[id];mudou(c)}}};
const db={doc,collection:c=>({add:async d=>{const r=doc(c+'/'+nid());await r.set(d);return r},onSnapshot:f=>{L.push({c,f});setTimeout(()=>f(snap(c)))}})};
window.claude={use:async n=>n==='db'?db:null};

function texto(rev){
  const h=document.documentElement.cloneNode(true),o=[...document.head.children,...document.body.children],k=[...h.querySelector('head').children,...h.querySelector('body').children];
  o.forEach((e,i)=>{if(!meus.has(e)&&!/^(tela|dlg|aviso|foco|treino)$/.test(e.id)&&e.tagName!=='SCRIPT')k[i].remove()});
  const q=i=>h.querySelector('#'+i);
  for(const i of['marca','abas','lat','pe','foco','treino','tela','dlg','aviso'])q(i).innerHTML='';
  q('dlg').removeAttribute('open');q('dlg').removeAttribute('style');q('foco').hidden=true;q('treino').hidden=true;q('treino').className='';q('treino').removeAttribute('style');q('foco').removeAttribute('style');q('foco').removeAttribute('data-ch');q('tela').className='';h.querySelector('body').className='';h.removeAttribute('style');q('aviso').hidden=true;q('estado').hidden=false;q('estado').firstElementChild.textContent='Abrindo seus dados…';q('sv').textContent='';q('conflito').hidden=true;
  q('dados').textContent=JSON.stringify({...est,rev}).replace(/</g,'\\u003c');
  return'<!DOCTYPE html>\n'+h.outerHTML;
}
const leRev=t=>{const m=t.match(/<script type="application\/json" id="dados">([\s\S]*?)<\/script>/);if(!m)return null;try{return JSON.parse(m[1])}catch{return null}};
function mostra(m){$('sv').textContent=m||(sujo?'Alterações não salvas':alca?'Salvo':'Tudo salvo no arquivo')}

// lembra qual é o arquivo entre uma abertura e outra
const caixa=()=>new Promise((s,n)=>{const r=indexedDB.open('estudos',1);r.onupgradeneeded=()=>r.result.createObjectStore('a');r.onsuccess=()=>s(r.result);r.onerror=()=>n(r.error)});
const lembra=async v=>{try{const b=await caixa(),t=b.transaction('a',v?'readwrite':'readonly').objectStore('a'),r=v?t.put(v,CH):t.get(CH);return await new Promise(s=>{r.onsuccess=()=>s(r.result);r.onerror=()=>s(null)})}catch{return null}};

async function escolhe(){
  let a=await lembra();
  if(a){try{if(await a.requestPermission({mode:'readwrite'})==='granted'){await a.getFile();return a}}catch{}}
  $('conflito').hidden=false;$('ct').textContent='Na janela que vai abrir, escolha este mesmo arquivo. Depois disso, ele salva sozinho.';
  const ok=await new Promise(r=>{$('cs').textContent='Escolher arquivo';$('cs').onclick=()=>r(true);$('cn').onclick=()=>r(false)});
  $('conflito').hidden=true;if(!ok)return null;
  [a]=await showOpenFilePicker({types:[{description:'Estudos 2027',accept:{'text/html':['.html']}}]});
  const d=leRev(await(await a.getFile()).text());
  if(d?.arquivo!==est.arquivo){mostra('Esse não é o arquivo dos seus estudos. Nada foi mudado.');return null}
  if(await a.requestPermission({mode:'readwrite'})!=='granted'){mostra('Sem permissão para salvar.');return null}
  lembra(a);return a;
}
async function salvar(clique){
  if(gravando)return;gravando=true;clearTimeout(espera);
  try{
    if(!window.showOpenFilePicker){
      if(!clique)return;
      const rev=revBase+1,u=URL.createObjectURL(new Blob([texto(rev)],{type:'text/html'})),a=document.createElement('a');a.href=u;a.download=NOME;a.click();setTimeout(()=>URL.revokeObjectURL(u),9000);
      mostra('Cópia nova baixada. Troque a antiga por ela.');return}
    if(!alca){if(!clique)return;const a=await escolhe();if(!a){if(sujo&&!$('sv').textContent)mostra();return}alca=a}
    const la=leRev(await(await alca.getFile()).text());
    if(!la||la.rev!==revBase){
      if(!clique){mostra('O arquivo mudou em outro lugar. Toque em Salvar.');return}
      $('ct').textContent='O arquivo foi mudado em outro lugar depois que você abriu aqui. Salvar por cima apaga aquelas mudanças.';$('conflito').hidden=false;
      const ok=await new Promise(r=>{$('cs').textContent='Salvar por cima';$('cs').onclick=()=>r(true);$('cn').onclick=()=>r(false)});
      $('conflito').hidden=true;if(!ok){mostra();return}
    }
    const n=dePropria,rev=Math.max(revBase,la?.rev||0)+1;mostra('Salvando…');
    const w=await alca.createWritable();await w.write(texto(rev));await w.close();
    revBase=est.rev=rev;
    if(n===dePropria){sujo=false;solta();mostra('Salvo às '+new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}))}
    else{guarda();espera=setTimeout(()=>salvar(false),800)}
  }catch(e){if(e?.name==='AbortError')mostra();else mostra('Não salvou. Toque em Salvar de novo.')}
  finally{gravando=false}
}
$('salvar').onclick=()=>salvar(true);
addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){e.preventDefault();salvar(true)}});
addEventListener('beforeunload',e=>{if(sujo)e.preventDefault()});
mostra(sujo?'Recuperei alterações que não tinham sido salvas':'');
}
