// Mascotes em cada lugar: 3D de pé, fala, esconder, aula que passa e que não passa. Uso: node mascotes.cjs [pasta-das-fotos] [celular|pc|noite]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert');
const fotos=process.argv[2]||'/tmp/fotos';fs.mkdirSync(fotos,{recursive:true});
const site=fs.mkdtempSync('/tmp/masc-');require('../ferramentas/montar-apps.cjs').copia(site);fs.copyFileSync(path.join(__dirname,'../estudos.html'),site+'/index.html');
const TIPO={html:'text/html',js:'text/javascript',css:'text/css',webp:'image/webp'},srv=http.createServer((q,r)=>{let f=decodeURIComponent(q.url.split('?')[0]);if(f.endsWith('/'))f+='index.html';f=path.join(site,f);if(!f.startsWith(site)||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':TIPO[f.split('.').pop()]||'application/octet-stream'});r.end(fs.readFileSync(f))});
const falso=eval(/const falso=(\(\)=>\{[\s\S]*?\n const db=.*\n?)/.exec(fs.readFileSync(path.join(__dirname,'hub.cjs'),'utf8'))[1].trimEnd().replace(/;$/,''));
(async()=>{await new Promise(r=>srv.listen(0,r));const U='http://localhost:'+srv.address().port+'/',b=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--enable-unsafe-swiftshader']});
for(const[nome,w,h,tema]of[['celular',360,740,'light'],['pc',1280,800,'light'],['noite',390,844,'dark']].filter(x=>!process.argv[3]||x[0]===process.argv[3])){
 const p=await b.newPage({viewport:{width:w,height:h},colorScheme:tema,timezoneId:'America/Sao_Paulo'}),er=[];p.on('pageerror',e=>er.push(e.message));p.on('console',m=>/Mascote em imagem/.test(m.text())&&er.push(m.text()));p.setDefaultTimeout(9000);
 await p.addInitScript(falso);await p.goto(U);
 const de3=()=>p.waitForFunction(()=>[...document.querySelectorAll('.ms canvas')].some(c=>c.style.opacity==='1'),null,{timeout:20000}),larga=async q=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),nome+' passa da largura: '+q),
  foto=async n=>{await de3();await larga(n);await p.waitForTimeout(1300);const tampa=await p.evaluate(()=>{const m=document.querySelector('#tela .cm>.ms');if(!m)return'';const b=m.getBoundingClientRect(),n={left:b.left+b.width*.14,right:b.right-b.width*.1,top:b.top+b.height*.25,bottom:b.bottom-b.height*.08};return[...document.querySelectorAll('.cm button:not(.ms),.cm h1,.cm h2,.cm b')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&r.left<n.right&&r.right>n.left&&r.top<n.bottom&&r.bottom>n.top}).map(e=>e.textContent||e.ariaLabel).join()});if(tampa)console.log(nome,n,'encosta em:',tampa);await p.screenshot({path:`${fotos}/${nome}-mc-${n}.png`})},vai=async id=>{await p.evaluate(x=>{location.hash=x},id)};
 await p.locator('.ini .ms').waitFor();await foto('hoje');assert.equal(await p.locator('.mascote').count(),1);
 for(const id of['biblia','metas','lembretes','gratidao','a-ingles','a-libras','a-japones','a-inteligencia','a-instrumentos','a-teclado','a-violino']){await vai(id);await p.locator('.cm>.ms').waitFor();assert((await p.textContent('.bal p')).length>5,id);if(nome==='celular'||/biblia|ingles|metas|lembretes|gratidao/.test(id))await foto(id);assert.equal(await p.locator('.mascote').count()<=1,true)}
 // esconder guarda a escolha, e dá para trazer de volta
 await vai('biblia');await p.getByRole('button',{name:'Esconder Lume'}).click();await p.getByRole('button',{name:'Mostrar Lume'}).waitFor();await p.reload();await p.getByRole('button',{name:'Mostrar Lume'}).click();await p.locator('.cm>.ms').waitFor();
 // Byte fala os números da tela
 const d=await p.evaluate(()=>{const h=new Date(),i=h.getFullYear()+'-'+String(h.getMonth()+1).padStart(2,'0'),S={config:{diaInicio:1,metaNome:'Viagem',metaValor:100},notas:'',guardado:0,blocos:[],meses:{[i]:{entradas:[{nome:'a',valor:1000,recebido:true}],gastos:[{categoria:'🧺 Mercado',forma:'Crédito',valor:200,data:i+'-01'}],contas:[{nome:'Luz',planejado:90,valor:90,pago:false}],reservas:[]}}};return claude.use('db').then(x=>x.doc('config/app-gastos').set({valor:JSON.stringify(S),em:1}))});
 await vai('gastos');await p.locator('.bal p',{hasText:'Falta 1 conta'}).waitFor();assert((await p.textContent('.bal p')).includes('90,00'));await foto('gastos');await p.getByRole('button',{name:/^Próxima conta/}).click();await p.locator('.bal p',{hasText:'200,00'}).waitFor();
 await p.getByLabel('Paga: Luz').click();await p.waitForFunction(()=>!document.querySelector('.bal p').textContent.includes('conta,'));await larga('pago');
 // fim de aula
 await p.evaluate(()=>{location.hash='hoje'});await vai('a-instrumentos');await p.locator('#tela [data-a=aula]').first().click();await p.locator('#aula').waitFor();
 for(let i=0;i<90&&!await p.locator('.fimA').isVisible();i++){const ok=await p.evaluate(()=>{const q=s=>document.querySelector('#aula '+s),x=q('footer .f:not([disabled])')||q('.ops button:not([disabled])')||q('.pcs button:not([disabled])')||q('footer button');x?.click();return!!x});assert(ok,'aula travada');await p.waitForTimeout(40)}
 await p.locator('.fimA .ms').waitFor();await foto('aula');await p.locator('#aula button',{hasText:'Terminar'}).click();
 // animações desligadas: fica a pose, sem andar
 await vai('biblia');await p.evaluate(()=>document.querySelector('[data-a=mov]').click());await de3();await larga('parado');
 // sem o 3D, a imagem segura
 await p.route('**/mascotes.js',r=>r.abort());await p.reload();await p.locator('.cm>.ms img').waitFor();await vai('a-ingles');await p.locator('.bal p').waitFor();
 assert.deepEqual(er,[]);console.log(nome,'mascotes ok');await p.close()}
await b.close();srv.close()})().catch(e=>{console.error(e);process.exit(1)});
