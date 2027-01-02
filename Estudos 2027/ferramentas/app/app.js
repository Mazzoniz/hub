// Dentro do app do celular: o banco é um arquivo do próprio aparelho, gravado a cada mudança. Cel é a ponte com o Android (Tela.java).
{
const L=[],inicio=()=>JSON.parse(document.getElementById('inicio').textContent);let docs;
// arquivo ilegível nunca é tratado como vazio: isso apagaria o progresso na primeira gravação
const lido=Cel.ler();if(lido){docs=JSON.parse(lido).docs;if(!docs||typeof docs!=='object')throw Error('dados ilegíveis')}else docs=inicio();
// lembretes, e atividades com data, às 9h do dia
let dito='';const lembra=()=>{const l=JSON.stringify([
  ...Object.entries(docs.lembretes||{}).filter(([,l])=>!l.feito&&l.dia).map(([id,l])=>({id,texto:l.texto||'Lembrete',dia:l.dia,hora:l.hora||'',repete:l.repete||'',sub:docs.assuntos?.[l.assunto]?.nome||'Lembrete do HUB',tela:'lembretes'})),
  ...Object.entries(docs.atividades||{}).filter(([,a])=>!a.feita&&a.prazo).map(([id,a])=>({id:'atividade-'+id,texto:a.nome||'Atividade',dia:a.prazo,hora:'',repete:'',sub:'Atividade para concluir hoje',tela:'atividades'})),
  ...(docs.config?.ano?.liga===false||!Cel.anoLista()?[]:[{id:'ano',texto:'Grave o seu segundo de hoje',dia:'2027-01-01',hora:docs.config?.ano?.hora||'20:00',repete:'dia',sub:'1 segundo por dia',tela:'ano'}])]);
  if(l!==dito){dito=l;Cel.lembretes(l)}};
const snap=c=>({docs:Object.entries(docs[c]||{}).map(([id,d])=>({id,exists:true,data:()=>d})),metadata:{fromCache:false}});
const muda=(c,f)=>{const antes=docs[c],C={...antes};f(C);docs[c]=C;if(!Cel.gravar(JSON.stringify({docs}))){docs[c]=antes;throw{code:'unavailable'}}if(c==='lembretes'||c==='atividades'||c==='config')lembra();L.filter(l=>l.c===c).forEach(l=>l.f(snap(c)))};
const nid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const doc=p=>{const[c,id]=p.split('/');return{id,set:async d=>muda(c,C=>{C[id]={...d}}),update:async d=>muda(c,C=>{if(!C[id])throw{code:'invalid_argument'};C[id]={...C[id],...d}}),delete:async()=>muda(c,C=>{delete C[id]})}};
const db={doc,collection:c=>({add:async d=>{const r=doc(c+'/'+nid());await r.set(d);return r},onSnapshot:f=>{L.push({c,f});setTimeout(()=>f(snap(c)))}})};
const falas={};let nf=0;
window.__falou=(id,ok)=>{const f=falas[id];delete falas[id];if(f)ok?f[0]():f[1]({code:'parou'})};
const voz={speak:(t,o={})=>new Promise((s,n)=>{const id='f'+ ++nf;falas[id]=[s,n];Cel.falar(id,String(t),o.language||'en',o.rate||1)}),stop:()=>Cel.calar()};
const baixa={save:({filename,data})=>window.__salva(data instanceof Blob?data:new Blob([data],{type:'text/html'}),filename)};
// áudios das anotações: um pedido por vez, na ordem
let fimA=null,filaA=Promise.resolve();window.__audio=r=>{const f=fimA;fimA=null;f?.(r)};
const pedeA=a=>filaA=filaA.catch(()=>{}).then(()=>new Promise((s,n)=>{fimA=r=>/^(declined|unavailable)$/.test(r)?n({code:r}):s(r);Cel.audio(a)}));
const audio={grava:()=>pedeA('grava').then(()=>{}),para:()=>pedeA('para').then(r=>{const[id,seg]=r.split(' ');return{id,seg:Number(seg)}}),cancela:()=>pedeA('cancela').then(()=>{}),url:id=>'audio/'+encodeURIComponent(id),apaga:async id=>Cel.apagaAudio(String(id))};
// 1 segundo por dia: os vídeos ficam na galeria; aqui só passam os pedidos, um por vez
let fimV=null,verV=Date.now();window.__ano=r=>{const f=fimV;fimV=null;f?.(r)};
const pedeV=(...a)=>new Promise((s,n)=>{if(fimV)return n({code:'unavailable'});fimV=r=>{verV++;/^(declined|unavailable)$/.test(r)?n({code:r}):s(r)};Cel.ano(...a)});
const ano={lista:async()=>JSON.parse(Cel.anoLista()||'[]').map(dia=>({dia})),grava:d=>pedeV('grava',d,'').then(dia=>({dia})),traz:d=>pedeV('traz',d,'').then(dia=>({dia})),
  monta:(de,ate)=>pedeV('monta',de,ate).then(r=>{const[,n,...x]=r.split(':');return{nome:x.join(':'),pulados:Number(n)}}),ve:()=>Cel.anoVe(),para:()=>Cel.anoPara(),capa:d=>'ano/'+d+'.jpg?'+verV,url:d=>'ano/'+d+'.mp4?'+verV,
  apaga:async d=>{verV++;if(!Cel.anoApaga(d))throw{code:'unavailable'}}};
// agenda do celular: lida na hora, nunca guardada aqui
let fimG=null,filaG=Promise.resolve();window.__agenda=r=>{const f=fimG;fimG=null;f?.(r)};
const agenda={pode:()=>!!Cel.agendaPode(),ler:(de,ate)=>filaG=filaG.catch(()=>{}).then(()=>new Promise((s,n)=>{fimG=r=>/^(declined|unavailable)$/.test(r)?n({code:r}):s(JSON.parse(r));Cel.agendaLe(de,ate)})),
  nova:e=>Cel.agendaTela(JSON.stringify(e),0,0,0),abre:(id,ini,fim)=>Cel.agendaTela('',Number(id),Number(ini),Number(fim))};
const avisos={marca:(id,ms,t,x='',tela='hoje')=>Cel.marca(String(id),Number(ms),String(t),String(x),String(tela)),tira:id=>Cel.tira(String(id))};
window.claude={use:async n=>n==='db'?db:n==='tts'?voz:n==='downloads'?baixa:n==='audio'?audio:n==='avisos'?avisos:n==='agenda'?agenda:n==='ano'&&Cel.anoLista()?ano:null};
lembra();

// botão voltar do celular: fecha o que estiver por cima, depois sobe um nível, e só no Início sai do app
window.__volta=()=>{const $=i=>document.getElementById(i),v=i=>$(i)&&!$(i).hidden;
  if($('dlg').open){const f=$('dlg').querySelector('[data-a=fecha]');f?f.click():$('dlg').close();return true}
  if(v('aula')){if(history.state?.aula)history.back();else $('aula').querySelector('[data-a=saiaula]')?.click();return true}
  const m=v('foco')&&$('foco').querySelector('[data-a=menor]');if(m&&m.offsetWidth){m.click();return true}
  const a=v('treino')&&$('treino').querySelector('[data-a=appfecha]');if(a&&a.offsetWidth){a.click();return true}
  const h=location.hash.slice(1);if(h&&h!=='hoje'){location.hash=h.startsWith('a-')?'assuntos':'hoje';return true}
  return false};

// barras do Android na cor da tela
let ult='';const barras=()=>{const c=getComputedStyle(document.getElementById('abas')).backgroundColor;if(c===ult)return;ult=c;const[r,g,b,a=1]=(c.match(/[\d.]+/g)||[]).map(Number);if(a)Cel.cor(r<<16|g<<8|b,r*.3+g*.59+b*.11>140)};
addEventListener('load',barras);matchMedia('(prefers-color-scheme:dark)').addEventListener('change',()=>setTimeout(barras,400));
new MutationObserver(()=>setTimeout(barras,400)).observe(document.documentElement,{attributes:true});
}
