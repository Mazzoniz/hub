// Prepara os apps que rodam dentro do Estudos 2027, a partir das pastas deles no hub. Não muda os originais.
// node montar-apps.cjs pasta      copia para a pasta, para subir com o site (pasta/ouvido, pasta/matematica, pasta/gastos)
// montar-arquivo.cjs usa "unico": o app inteiro em um HTML só. Precisa do esbuild: npm i esbuild@0.25.10, com NODE_PATH apontando para ele
const fs=require('fs'),path=require('path');
const HUB=path.join(__dirname,'../..'),PONTE=fs.readFileSync(path.join(__dirname,'ponte.js'),'utf8');
const APPS={ouvido:{pasta:'Tocar de Ouvido/site',chave:'tocar-de-ouvido'},matematica:{pasta:'Site de Matematica/site',chave:'degrau.v1'}};
// Controle de Gastos: um HTML só, sem módulo. Aqui o script espera o estado chegar; avisos do navegador, que não abrem dentro do site, viram o aviso do próprio programa (dá para desfazer)
const GASTOS=path.join(HUB,'Softwares/Controle de Gastos.html'),CHG='planilha-gastos-v2';
// as abas do HUB escolhem a tela do programa, e o programa avisa em que tela está
const dentro=`{const eu=()=>modal?'parc':view==='inicio'||view==='dash'?view:'mes',r=render;let ult='';render=()=>{const v=eu();document.body.dataset.v=v;r();if(v!==ult){ult=v;parent.postMessage({ponte:1,tipo:'onde',v},'*');const o=document.querySelector('.nav.on');if(v==='mes'&&o)o.parentNode.parentNode.scrollLeft=o.offsetLeft-(innerWidth<641?146:60)}};
gStart=innerWidth<900?curYM:addM(curYM,-1);
addEventListener('message',e=>{if(e.source!==parent||!e.data||e.data.tipo!=='ir')return;const{v,mes,tema:tm}=e.data;if(tm){tema=tm;applyTema()}if(!v)return;modal=v==='parc';if(v==='mes'){view=mes||curYM;ano=ymP(view).y}else if(v!=='parc')view=v;markMode=menuOpen=false;newForm=salForm=null;ult='';render();scrollTo(0,0)})}`;
function gastos(ponte){let h=fs.readFileSync(GASTOS,'utf8');const i=h.lastIndexOf('<script>'),f=h.lastIndexOf('</script>');if(i<0||!h.slice(i).includes(CHG))throw Error('O Controle de Gastos mudou de formato');
  const js=h.slice(i+8,f),antes='const alert=m=>toast(m),confirm=()=>true,prompt=(_,v)=>v;';
  h=h.replace(/<link href="https:\/\/fonts\.googleapis\.com[^>]*>/,'<link href="https://fonts.googleapis.com/css2?family=Onest:wght@400;500;600;700;800&display=swap" rel="stylesheet">');
  const pos=h.indexOf('</style>'),k=h.lastIndexOf('<script>');
  return h.slice(0,pos)+fs.readFileSync(path.join(__dirname,'gastos-dentro.css'),'utf8')+h.slice(pos,k)+ponte+`<script>window.__app=()=>{${antes}${js}\n${dentro}}</script>`+h.slice(h.lastIndexOf('</script>')+9)}
const FORA=/^(sw\.js|manifest\.webmanifest|icones\/)/;
const lista=(d,b='')=>fs.readdirSync(path.join(d,b),{withFileTypes:true}).flatMap(x=>x.isDirectory()?lista(d,b+x.name+'/'):[b+x.name]);
const troca=(h,a,b)=>{if(!h.includes(a))throw Error('Não achei: '+a);return h.replace(a,()=>b)};
const APP='<script type="module" src="js/app.js"></script>';
const limpa=h=>h.replace(/<link rel="(manifest|icon|apple-touch-icon)"[^>]*>\n?/g,'').replace(/<meta (name="(claude:search|robots|description)"|property="og:)[^\n]*\n/g,'');
function copia(para){fs.cpSync(path.join(__dirname,'../mascotes'),path.join(para,'mascotes'),{recursive:true});for(const[id,a]of Object.entries(APPS)){const de=path.join(HUB,a.pasta),d=path.join(para,id);fs.rmSync(d,{recursive:true,force:true});
  for(const f of lista(de)){if(FORA.test(f))continue;fs.mkdirSync(path.dirname(path.join(d,f)),{recursive:true});fs.copyFileSync(path.join(de,f),path.join(d,f))}
  fs.writeFileSync(path.join(d,'ponte.js'),PONTE);
  fs.writeFileSync(path.join(d,'index.html'),troca(limpa(fs.readFileSync(path.join(de,'index.html'),'utf8')),APP,`<script src="ponte.js" data-chave="${a.chave}" data-app="js/app.js"></script>`))}
  const d=path.join(para,'gastos');fs.rmSync(d,{recursive:true,force:true});fs.mkdirSync(d,{recursive:true});fs.writeFileSync(path.join(d,'ponte.js'),PONTE);fs.writeFileSync(path.join(d,'index.html'),gastos(`<script src="ponte.js" data-chave="${CHG}"></script>`))}
function unico(id){if(id==='gastos')return gastos(`<script data-chave="${CHG}">${PONTE}</script>`);const a=APPS[id],de=path.join(HUB,a.pasta),le=f=>fs.readFileSync(path.join(de,f));
  const js=require('esbuild').buildSync({entryPoints:[path.join(de,'js/app.js')],bundle:true,format:'iife',minify:true,write:false,charset:'utf8',legalComments:'none'}).outputFiles[0].text;
  const arq={};for(const f of lista(de))if(/^(audio|objetos|lib)\//.test(f)&&!/\.txt$/.test(f))arq[f]=le(f).toString('base64');
  const TIPO={mp3:'audio/mpeg',webp:'image/webp',js:'text/javascript',json:'application/json'};
  // os arquivos do app ficam aqui dentro: fetch, imagens e scripts passam a buscar neles
  const dentro=`window.__arq=${JSON.stringify(arq)};{const T=${JSON.stringify(TIPO)},U={},A=u=>Object.hasOwn(__arq,u),B=u=>new Blob([Uint8Array.from(atob(__arq[u]),c=>c.charCodeAt(0))],{type:T[u.split('.').pop()]}),url=u=>U[u]??=URL.createObjectURL(B(u));
const f=window.fetch;window.fetch=async(u,o)=>typeof u==='string'&&A(u)?new Response(B(u)):f(u,o);
for(const C of[HTMLImageElement,HTMLScriptElement]){const d=Object.getOwnPropertyDescriptor(C.prototype,'src');Object.defineProperty(C.prototype,'src',{...d,set(v){d.set.call(this,A(v)?url(v):v)}})}
const troca=e=>{const v=e.getAttribute('src');if(v&&A(v))e.src=v};new MutationObserver(l=>{for(const m of l){if(m.type==='attributes')troca(m.target);for(const n of m.addedNodes)if(n.nodeType===1){if(n.tagName==='IMG')troca(n);n.querySelectorAll('img').forEach(troca)}}}).observe(document,{subtree:true,childList:true,attributes:true,attributeFilter:['src']})}`;
  const css=le('estilo.css').toString().replace(/url\((fontes\/[^)]+)\)/g,(_,f)=>`url(data:font/woff2;base64,${le(f).toString('base64')})`);
  const seguro=s=>s.replace(/<\/script/gi,'<\\/script').replace(/<!--/g,'<\\!--');
  let h=limpa(le('index.html').toString()).replace(/<link rel="preload"[^>]*>\n?/g,'');
  h=troca(h,'<link rel="stylesheet" href="estilo.css">',`<style>${css}</style><script>${seguro(dentro)}</script>`);
  return troca(h,APP,`<script>window.__app=()=>{${seguro(js)}}</script><script data-chave="${a.chave}">${PONTE}</script>`)}
module.exports={APPS,copia,unico};
if(require.main===module){if(!process.argv[2]){console.error('uso: node montar-apps.cjs pasta');process.exit(1)}copia(process.argv[2]);console.log('apps prontos em '+process.argv[2])}
