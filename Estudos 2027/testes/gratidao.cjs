// 3 motivos para agradecer. Uso: node gratidao.cjs [pasta-das-fotos] [celular|pc|noite]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('assert');
const fotos=process.argv[2]||'/tmp/fotos';fs.mkdirSync(fotos,{recursive:true});
const falso=eval(/const falso=(\(\)=>\{[\s\S]*?\n const db=.*\n?)/.exec(fs.readFileSync(path.join(__dirname,'hub.cjs'),'utf8'))[1].trimEnd().replace(/;$/,''));
const pag=fs.readFileSync(path.join(__dirname,'../estudos.html'),'utf8');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||undefined});
for(const[nome,w,h,tema]of[['celular',360,740,'light'],['pc',1280,800,'light'],['noite',390,844,'dark']].filter(x=>!process.argv[3]||x[0]===process.argv[3])){
 const p=await b.newPage({viewport:{width:w,height:h},colorScheme:tema,timezoneId:'America/Sao_Paulo'}),er=[];p.on('pageerror',e=>er.push(e.message));p.setDefaultTimeout(8000);
 await p.route('**/*',r=>new URL(r.request().url()).pathname==='/'?r.fulfill({contentType:'text/html',body:pag}):r.abort());
 await p.clock.setFixedTime(new Date('2027-01-02T20:00:00-03:00'));await p.addInitScript(falso);await p.goto('http://hub.test/');
 const g=d=>p.evaluate(d=>B.gratidao?.[d],d),foto=async(n,f=true)=>{assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),nome+' passa da largura: '+n);await p.waitForTimeout(1400);await p.screenshot({path:`${fotos}/${nome}-gr-${n}.png`,fullPage:f})};
 const c=i=>p.locator('#gr-t-'+i);await c(0).waitFor();await c(0).click();await c(0).pressSequentially('Minha família <b>');await p.waitForFunction(()=>B.gratidao?.['2027-01-02']?.m1==='Minha família <b>');
 // outra mudança chega no meio da escrita: nem o texto nem o cursor se perdem
 await c(0).pressSequentially(' e');await p.evaluate(()=>claude.use('db').then(d=>d.doc('config/perfil').set({nome:'Teste'})));await c(0).pressSequentially(' amigos');assert.equal(await c(0).inputValue(),'Minha família <b> e amigos');assert.equal(await p.evaluate(()=>document.activeElement.id),'gr-t-0');
 await c(1).fill('Ter saúde');await c(2).fill('O café da manhã');await p.getByText('Os 3 estão guardados.').waitFor();await p.locator('h1',{hasText:'Teste'}).count();await p.evaluate(()=>document.activeElement.blur());await p.locator('h1',{hasText:'Teste'}).waitFor();
 let x=await g('2027-01-02');assert.deepEqual([x.m1,x.m2,x.m3],['Minha família <b> e amigos','Ter saúde','O café da manhã']);await c(0).scrollIntoViewIfNeeded();await foto('hoje',false);await foto('hojetudo');
 // sair da tela logo depois de digitar não perde nada
 await c(1).click();await p.keyboard.press('End');await c(1).pressSequentially(' e paz');await p.getByRole('button',{name:'Ver todos'}).click();await p.locator('.grl').waitFor();await p.waitForFunction(()=>B.gratidao['2027-01-02'].m2==='Ter saúde e paz');await p.locator('.grl .hj',{hasText:'Ter saúde e paz'}).waitFor();
 // dia que passou
 await p.getByRole('button',{name:/^Escrever .*1 jan/}).click();await p.locator('#gr-d-0').fill('Ano novo');await foto('janela',false);await p.getByRole('button',{name:'Pronto'}).click();await p.locator('#dlg').waitFor({state:'hidden'});await p.locator('.topo',{hasText:'4 motivos em 2 dias, 2 dias seguidos.'}).waitFor();assert.equal((await g('2027-01-01')).m1,'Ano novo');
 await foto('tela');await p.locator('.meses button',{hasText:'fev'}).click();await p.getByText('Esse mês ainda não chegou.').waitFor();
 // falha ao salvar: avisa e guarda o texto
 await p.evaluate(()=>claude.use('db').then(d=>{window.velho=d.doc;d.doc=()=>({set:async()=>{throw{code:'x'}}})}));await c(2).fill('Chuva');await p.locator('.grs',{hasText:'Ainda não salvou'}).waitFor();await p.evaluate(()=>claude.use('db').then(d=>{d.doc=window.velho;dispatchEvent(new Event('online'))}));await p.waitForFunction(()=>B.gratidao['2027-01-02'].m3==='Chuva');
 // apagar tudo de um dia
 await p.locator('.meses button',{hasText:'jan'}).click();await p.getByRole('button',{name:/^Editar .*1 jan/}).click();await p.locator('#gr-d-0').fill('');await p.getByRole('button',{name:'Pronto'}).click();await p.waitForFunction(()=>!B.gratidao['2027-01-01']);
 // fim do ano
 await p.evaluate(()=>{const B=window.B;for(let i=0;i<365;i++){const d=new Date(2027,0,1+i,12).toISOString().slice(0,10);if(i%5)B.gratidao[d]={m1:'Motivo um do dia '+(i+1),m2:'Um texto mais comprido, para ver como fica quando a pessoa escreve bastante sobre o dia dela',m3:i%2?'Três':'',em:1}}localStorage.B=JSON.stringify(B)});
 await p.clock.setFixedTime(new Date('2027-12-31T20:00:00-03:00'));await p.reload();await p.locator('.meses .tudo').click();await p.locator('.gmt').nth(11).waitFor();assert.equal(await p.locator('.gmt').count(),12);assert.equal(await p.locator('.grl li:not(.gmt)').count(),await p.evaluate(()=>Object.keys(B.gratidao).length));await foto('ano',false);await p.locator('.grl').scrollIntoViewIfNeeded();await p.evaluate(()=>document.querySelector('.grl').scrollIntoView());await foto('anolista',false);
 // cópia dos dados, no formato que o Trazer lê
 await p.evaluate(()=>{const u=claude.use;claude.use=async k=>k==='downloads'?{save:async x=>{window.copia=x}}:u(k)});
 assert.equal(await p.locator('[data-a=leva]').count(),0);await p.addInitScript(()=>{const u=claude.use;claude.use=async k=>k==='downloads'?{save:async x=>{window.copia=x}}:u(k)});await p.reload();await p.evaluate(()=>{location.hash='assuntos'});await p.getByRole('button',{name:'Guardar uma cópia'}).click();const cp=await p.evaluate(async()=>{while(!window.copia)await new Promise(r=>setTimeout(r,20));return copia});assert(/\.html$/.test(cp.filename));const da=JSON.parse(/id="dados">([\s\S]*?)<\/script>/.exec(cp.data)[1]).docs;assert.equal(da.gratidao['2027-01-02'].m1,(await g('2027-01-02')).m1);assert(da.assuntos.ingles);
 await p.evaluate(()=>claude.use('db').then(d=>d.doc('gratidao/2027-01-02').delete()));await p.setInputFiles('#arq',{name:'c.html',mimeType:'text/html',buffer:Buffer.from(cp.data)});await p.waitForFunction(()=>B.gratidao['2027-01-02']);await foto('copia');
 assert.deepEqual(er,[]);console.log(nome,'gratidao ok');await p.close()}
await b.close()})().catch(e=>{console.error(e);process.exit(1)});
