// Abre a página com um banco de mentira e passa pelas funções principais. Uso: node tela.cjs [pasta-das-fotos]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('assert');
const fotos=process.argv[2]||'/tmp/fotos';fs.mkdirSync(fotos,{recursive:true});
const html=fs.readFileSync(path.join(__dirname,'../estudos.html'),'utf8');
const falso=()=>{const B={},L=[];let n=0;const snap=c=>({docs:Object.entries(B[c]||{}).map(([id,d])=>({id,exists:true,data:()=>d})),metadata:{fromCache:false}});
 const av=c=>L.filter(l=>l.c===c).forEach(l=>l.f(snap(c)));window.B=B;
 const doc=p=>{const[c,id]=p.split('/');return{id,set:async d=>{(B[c]??={})[id]=d;av(c)},update:async d=>{if(!B[c]?.[id])throw{code:'invalid_argument'};B[c][id]={...B[c][id],...d};av(c)},delete:async()=>{delete B[c]?.[id];av(c)}}};
 const db={doc,collection:c=>({add:async d=>{const r=doc(c+'/n'+ ++n);await r.set(d);return r},onSnapshot:f=>{L.push({c,f});setTimeout(()=>f(snap(c)),5)}})};
 window.claude={use:async()=>db}};
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||undefined});
for(const[nome,w,h,tema]of[['celular',360,740,'light'],['pc',1280,850,'dark']]){
 const p=await b.newPage({viewport:{width:w,height:h},colorScheme:tema,timezoneId:'America/Sao_Paulo'});const erros=[];p.on('pageerror',e=>erros.push(e.message));
 await p.clock.install({time:new Date('2027-03-10T12:00:00-03:00')});
 await p.addInitScript(falso);await p.route('http://teste.local/',r=>r.fulfill({contentType:'text/html',body:html}));
 await p.goto('http://teste.local/');const bt=(t,o={})=>p.getByRole('button',{name:t,exact:true,...o}).first();
 const largo=async q=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),nome+' passa da largura: '+q);
 await bt('Registrar estudo').waitFor();await p.screenshot({path:fotos+'/'+nome+'-vazio.png'});
 for(const a of['Assunto <b>um</b>','Assunto dois']){await bt('+ Assunto').click();await p.fill('#f-nome',a);await bt('Salvar').click();await p.locator('h1',{hasText:a}).waitFor()}
 await bt('Novo tópico').click();await p.fill('#f-nome','Parte A\nParte B\n\nParte C');await bt('Salvar').click();
 await p.locator('li').nth(2).waitFor();const ck=p.locator('.ck').first();await ck.click();await ck.click();
 let t=await p.evaluate(()=>Object.values(B.topicos));assert.equal(t.length,3);assert.equal(t[0].estado,2);assert.equal(t[0].prox,'2027-03-11');
 await bt('Registrar estudo').click();await bt('Salvar').click();assert(await p.locator('#erro').isVisible());await bt('45').click();await bt('Salvar').click();await p.locator('#dlg').waitFor({state:'hidden'});
 await p.evaluate(()=>{for(let i=0;i<60;i++)if(i%4)(B.sessoes)['s'+i]={assunto:i%3?'n1':'n2',min:20+i*7%120,dia:new Date(Date.UTC(2027,2,9)-i*864e5).toISOString().slice(0,10),nota:''}});
 for(const s of['Estudos','Metas','Lembretes','Materiais','Anotações']){await p.locator('.sub button',{hasText:s}).click();await largo(s)}
 await p.fill('#notas','oi');await bt('Salvar').click();assert.equal(await p.evaluate(()=>B.assuntos.n2.notas),'oi');
 await p.locator('.sub button',{hasText:'Metas'}).click();await bt('Nova meta').click();await p.fill('#f-titulo','Cinco horas');await p.fill('#f-alvo','5');await bt('Salvar').click();await p.getByText('Cinco horas').waitFor();
 await p.locator('.sub button',{hasText:'Lembretes'}).click();await bt('Novo lembrete').click();await p.fill('#f-texto','Praticar & rever');await p.fill('#f-hora','19:30');await p.selectOption('#f-repete','dia');await bt('Salvar').click();
 const u=await p.getByText('Pôr na agenda').getAttribute('href');assert(u.includes('20270310T193000%2F20270310T200000')&&u.includes('DAILY')&&u.includes('%26'),u);
 await p.screenshot({path:fotos+'/'+nome+'-assunto.png'});
 await p.getByLabel('Concluir lembrete').click();assert.equal(Object.values(await p.evaluate(()=>B.lembretes))[0].dia,'2027-03-11');
 await bt('Iniciar cronômetro').click();await p.clock.fastForward(25*60000);await p.getByRole('button',{name:/Parar/}).click();assert.equal(await p.inputValue('#f-min'),'25');await bt('Salvar').click();await p.locator('#dlg').waitFor({state:'hidden'});assert.equal(await p.evaluate(()=>Object.keys(B.config||{}).length),0);
 await bt('Painel').click();await largo('painel');await p.screenshot({path:fotos+'/'+nome+'-painel.png',fullPage:true});
 await p.clock.setFixedTime(new Date('2027-03-11T12:00:00-03:00'));await bt('Metas').click();await bt('Painel').click();await bt('Revisei').click();assert.equal((await p.evaluate(()=>Object.values(B.topicos)))[0].prox,'2027-03-18');
 await p.locator('#abas .cor').nth(1).click();await bt('Editar assunto').click();await bt('Apagar').click();await p.getByText('Toque de novo').click();await p.locator('#dlg').waitFor({state:'hidden'});
 assert.equal(await p.evaluate(()=>Object.values(B.topicos).length+Object.values(B.metas).length),0);assert.equal(await p.locator('#abas .cor').count(),1);
 assert.deepEqual(erros,[]);console.log(nome,'ok');await p.close()}
await b.close()})().catch(e=>{console.error(e);process.exit(1)});
