// Anotações (texto e áudio) e calistenia. Uso: node ideias.cjs [pasta-das-fotos] [celular|pc|noite]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('assert');
const fotos=process.argv[2]||'/tmp/fotos';fs.mkdirSync(fotos,{recursive:true});
const falso=eval(/const falso=(\(\)=>\{[\s\S]*?\n const db=.*\n?)/.exec(fs.readFileSync(path.join(__dirname,'hub.cjs'),'utf8'))[1].trimEnd().replace(/;$/,''));
const pag=fs.readFileSync(path.join(__dirname,'../estudos.html'),'utf8');
// áudio de mentira, com a mesma interface do APK
const som=()=>{const u=claude.use;if(!localStorage.semSom)claude.use=async k=>k==='audio'?{grava:async()=>{window.gravando=1},para:async()=>{window.gravando=0;return{id:'a1',seg:32}},cancela:async()=>{window.gravando=0},url:()=>'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=',apaga:async id=>{window.apagou=id}}:u(k)};
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||undefined});
for(const[nome,w,h,tema]of[['celular',360,740,'light'],['pc',1280,800,'light'],['noite',390,844,'dark']].filter(x=>!process.argv[3]||x[0]===process.argv[3])){
 const p=await b.newPage({viewport:{width:w,height:h},colorScheme:tema,timezoneId:'America/Sao_Paulo'}),er=[];p.on('pageerror',e=>er.push(e.message));p.setDefaultTimeout(8000);
 await p.route('**/*',r=>new URL(r.request().url()).pathname==='/'?r.fulfill({contentType:'text/html',body:pag}):r.abort());
 await p.clock.install({time:new Date('2027-01-02T09:00:00-03:00')});await p.addInitScript(falso);await p.addInitScript(som);await p.goto('http://hub.test/');
 const T=()=>p.evaluate(()=>Object.values(B.ideias||{})),bt=n=>p.getByRole('button',{name:n}).first(),foto=async(n,f=true)=>{assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),nome+' passa da largura: '+n);await p.clock.runFor(1500);await p.waitForTimeout(300);await p.screenshot({path:`${fotos}/${nome}-id-${n}.png`,fullPage:f})};
 await p.locator('#ideia').fill('Ideia pela tela <b>Hoje</b>\nhttps://exemplo.com/a?b=1&c="2"');await p.reload();await p.locator('#ideia').waitFor();assert((await p.inputValue('#ideia')).startsWith('Ideia pela tela'),'rascunho');
 await p.locator('#ideia').click();await p.evaluate(()=>claude.use('db').then(d=>d.doc('config/perfil').set({nome:'Teste'})));assert.equal(await p.evaluate(()=>document.activeElement.id),'ideia');
 await bt('Guardar').click();await p.waitForFunction(()=>Object.keys(B.ideias||{}).length===1);await p.waitForFunction(()=>document.getElementById('ideia').value==='');
 await p.getByRole('button',{name:'Ver todas'}).first().click();await p.locator('.ida').waitFor();assert.equal(await p.locator('.ida b').count(),0);assert((await p.locator('.ida a').getAttribute('href')).startsWith('https://exemplo.com/a?b=1&c='));
 // áudio: grava, mostra o tempo, guarda; descartar não deixa nada
 await bt('Gravar áudio').click();await p.locator('.aur').waitFor();await p.clock.runFor(5200);assert.match(await p.textContent('.aur'),/0:0[56]/);await foto('gravando',false);await bt('Descartar').click();assert.equal((await T()).length,1);
 await bt('Gravar áudio').click();await p.locator('.aur').waitFor();await bt('Guardar áudio').click();await p.locator('.aup',{hasText:'0:32'}).waitFor();assert.equal((await T()).find(x=>x.au).seg,32);
 await bt('Gravar áudio').click();await p.locator('.aur').waitFor();await p.evaluate(()=>dispatchEvent(new Event('audio-parou')));await p.waitForFunction(()=>Object.values(B.ideias).filter(x=>x.au).length===2);await p.locator('#ideia').waitFor();
 // busca sem acento, editar, fixar, virar atividade, lixeira
 await p.locator('#ideia').fill('Música para aprender no violão');await bt('Guardar').click();await p.locator('.ida',{hasText:'Música'}).waitFor();await p.locator('#ideia').fill('Texto longo. '.repeat(60));await bt('Guardar').click();await p.getByText('Ler tudo').waitFor();await foto('tela');
 await p.locator('#iq').fill('MUSICA');await p.waitForFunction(()=>document.querySelectorAll('.ida').length===1);await p.locator('.ida').getByRole('button',{name:'Editar'}).click();await p.fill('#f-t','Música nova');await p.locator('#fm .fim .f').click();await p.locator('.ida',{hasText:'Música nova'}).waitFor();await p.getByText('editada').waitFor();
 await bt('Fixar no topo').click();await p.getByText('Fixadas').waitFor();await bt('Virar atividade').click();assert.equal(await p.inputValue('#f-nome'),'Música nova');await p.locator('#fm .fim .f').click();await p.waitForFunction(()=>Object.values(B.atividades||{}).some(x=>x.nome==='Música nova'));
 await bt('Apagar').click();await p.getByText('Nada com essa palavra').waitFor();await p.getByRole('button',{name:/^Lixeira/}).click();await bt('Trazer de volta').click();await p.getByText('A lixeira está vazia').waitFor();await bt('Voltar').click();
 // 30 dias na lixeira: some de vez, com o som
 await p.evaluate(()=>{const[i]=Object.entries(B.ideias).find(([,x])=>x.au);B.ideias[i].lixo=Date.now()-31*864e5;localStorage.B=JSON.stringify(B)});await p.reload();await p.waitForFunction(()=>window.apagou==='a1'&&Object.values(B.ideias).filter(x=>x.au).length===1);
 // no site, sem gravador
 await p.evaluate(()=>{localStorage.semSom=1});await p.reload();await p.evaluate(()=>{location.hash='ideias'});await p.getByText('guardado no celular').waitFor();assert.equal(await p.getByRole('button',{name:'Gravar áudio'}).count(),0);
 // calistenia: o assunto entra uma vez só, com aulas e escada
 assert(await p.evaluate(()=>!!B.assuntos.calistenia&&B.config.novos.calistenia===1));await p.evaluate(()=>{location.hash='hoje'});await p.locator('.mis li',{hasText:'Antes do primeiro treino'}).waitFor();await foto('hoje');
 await p.evaluate(()=>{location.hash='a-calistenia'});await p.locator('.un').first().waitFor();await foto('cal',false);await p.locator('.sub button',{hasText:'Flexões'}).click();await p.getByText('Seu próximo degrau: Flexão normal').waitFor();await bt('Já consigo: Flexão normal').click();await p.getByText('Seu próximo degrau: Lenta com pausa').waitFor();await p.locator('.fxs summary',{hasText:'Archer'}).click();await foto('flex');await bt('Desmarcar: Flexão normal').click();await p.getByText('Seu próximo degrau: Flexão normal').waitFor();
 await p.evaluate(()=>claude.use('db').then(d=>d.doc('assuntos/calistenia').delete()));await p.reload();await p.getByText('Missões de hoje').waitFor();await p.waitForTimeout(200);assert(!await p.evaluate(()=>!!B.assuntos.calistenia),'apagado não volta');
 assert.deepEqual(er,[]);console.log(nome,'ideias ok');await p.close()}
await b.close()})().catch(e=>{console.error(e);process.exit(1)});
