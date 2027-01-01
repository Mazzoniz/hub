// Abre os dois apps dentro do sistema, no site e no arquivo, e confere progresso, tempo e imagens. Uso: node apps.cjs arquivo.html
const{chromium}=require('playwright'),fs=require('fs'),http=require('http'),path=require('path'),assert=require('assert'),os=require('os');
const P=fs.mkdtempSync(os.tmpdir()+'/apps-');require('../ferramentas/montar-apps.cjs').copia(P);fs.copyFileSync(path.join(__dirname,'../estudos.html'),P+'/index.html');
const falso=()=>{if(parent!==window)return;let B={};try{B=JSON.parse(sessionStorage.B)}catch{B={assuntos:{teclado:{nome:'Teclado',ordem:1,cor:1},vi:{nome:'Violão',ordem:2,cor:2}}}}const L=[],snap=c=>({docs:Object.entries(B[c]||{}).map(([id,d])=>({id,data:()=>d})),metadata:{fromCache:false}}),av=c=>{sessionStorage.B=JSON.stringify(B);L.filter(l=>l.c===c).forEach(l=>l.f(snap(c)))};window.B=B;
 const doc=p=>{const[c,id]=p.split('/');return{set:async d=>{(B[c]??={})[id]=d;av(c)},update:async d=>{B[c][id]={...B[c][id],...d};av(c)},delete:async()=>{delete B[c]?.[id];av(c)}}};window.claude={use:async()=>({doc,collection:c=>({onSnapshot:f=>{L.push({c,f});setTimeout(()=>f(snap(c)))}})})}};
const T={html:'text/html',js:'text/javascript',css:'text/css',json:'application/json',mp3:'audio/mpeg',webp:'image/webp',woff2:'font/woff2'};
(async()=>{const faltou=[],srv=http.createServer((q,r)=>{if(q.url==='/favicon.ico'){r.writeHead(204);return r.end()}const f=path.join(P,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'));if(!fs.existsSync(f)){if(!/favicon/.test(q.url))(faltou.push(q.url),console.log('falta',q.url));r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[f.split('.').pop()]||'application/octet-stream'});r.end(fs.readFileSync(f))}).listen(0);
const b=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--autoplay-policy=no-user-gesture-required','--enable-unsafe-swiftshader']});
const vias=[['site','http://localhost:'+srv.address().port+'/',1280,800],['site-celular','http://localhost:'+srv.address().port+'/',360,740],...(process.argv[2]?[['arquivo','file://'+path.resolve(process.argv[2]),1280,800]]:[])];
await Promise.all(vias.map(async([nome,url,w,h])=>{const c=await b.newContext({viewport:{width:w,height:h},timezoneId:'America/Sao_Paulo'}),p=await c.newPage(),erros=[];p.setDefaultTimeout(12000);p.on('pageerror',e=>erros.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/favicon|salvos/.test(m.text()+m.location().url))erros.push('console: '+m.text())});
 if(nome!=='arquivo')await p.addInitScript(falso);await p.goto(url);
 const cart=t=>p.locator('.du button',{hasText:t}).first(),volta=async()=>{await p.locator('#treino header button').click();await p.locator('#treino').waitFor({state:'hidden'})};
 await cart('Matemática').click();const f=p.frameLocator('#treino iframe');await f.locator('.niveis button').first().waitFor();await p.waitForTimeout(1500);
 const q=()=>p.frames().find(x=>x!==p.mainFrame());
 assert(await q().evaluate(()=>[...document.images].every(i=>!i.complete||i.naturalWidth>0)),nome+' imagem quebrada');
 await p.screenshot({path:'/tmp/fotos/app-mat-'+nome+'.png'});
 // progresso de verdade: muda a meta da semana na tela do app
 await f.locator('#abas a',{hasText:'Progresso'}).click();await f.locator('#ma').click();await volta();
 const cfg=async id=>nome==='arquivo'?p.evaluate(()=>{const k=Object.keys(localStorage).find(k=>localStorage[k].includes('"docs"'));return JSON.parse(localStorage[k]).docs.config}):p.evaluate(()=>B.config);
 assert.equal(JSON.parse((await cfg())['app-matematica'].valor).meta,4,nome);
 await cart('Matemática').click();await f.locator('#abas a',{hasText:'Progresso'}).click();await f.locator('#ma').waitFor();assert.equal(await q().evaluate(()=>JSON.parse(localStorage.getItem('degrau.v1')).meta),4);await volta();
 await cart('Treino de ouvido').click();await f.locator('[data-ir]').first().waitFor();await p.waitForTimeout(700);await p.screenshot({path:'/tmp/fotos/app-ouv-'+nome+'.png'});
 // responde uma pergunta com o som carregado de verdade
 await q().evaluate(()=>{location.hash='treino-igual'});await f.locator('button.b, .opcao, [data-r]').first().waitFor();await p.waitForTimeout(2500);await p.screenshot({path:'/tmp/fotos/app-per-'+nome+'.png'});
 // o tempo entra no assunto
 await q().evaluate(()=>{for(let i=0;i<3;i++)parent.postMessage({ponte:1,tipo:'tempo',seg:50},'*')});await p.getByText('2 min hoje').waitFor();
 // mensagem de outra janela não vale
 await p.evaluate(()=>postMessage({ponte:1,tipo:'tempo',seg:60},'*'));
 if(w>900){await p.locator('#abas button',{hasText:'Assuntos'}).click();await p.locator('#treino').waitFor({state:'hidden'});await p.locator('h1',{hasText:'Assuntos'}).waitFor()}else await volta();
 assert.equal(await p.locator('#treino iframe').count(),0);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 if(erros.length)console.log(erros);assert.equal(erros.length,0,nome);console.log(nome,'ok')}));
assert.deepEqual(faltou.filter(x=>!x.includes('salvos')),[]);await b.close();srv.close();fs.rmSync(P,{recursive:true})})().catch(e=>{console.error(e);process.exit(1)});
