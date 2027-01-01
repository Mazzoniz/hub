// Atividades a concluir, menu Mais e assunto retirado. Uso: node atividades.cjs [pasta-das-fotos] [celular|pc|noite]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('assert');
const fotos=process.argv[2]||'/tmp/fotos';fs.mkdirSync(fotos,{recursive:true});
const falso=eval(/const falso=(\(\)=>\{[\s\S]*?\n const db=.*\n?)/.exec(fs.readFileSync(path.join(__dirname,'hub.cjs'),'utf8'))[1].trimEnd().replace(/;$/,''));
const pag=fs.readFileSync(path.join(__dirname,'../estudos.html'),'utf8');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||undefined});
for(const[nome,w,h,tema]of[['celular',360,740,'light'],['pc',1280,800,'light'],['noite',390,844,'dark']].filter(x=>!process.argv[3]||x[0]===process.argv[3])){
 const p=await b.newPage({viewport:{width:w,height:h},colorScheme:tema,timezoneId:'America/Sao_Paulo'}),er=[];p.on('pageerror',e=>er.push(e.message));p.setDefaultTimeout(8000);
 await p.route('**/*',r=>new URL(r.request().url()).pathname==='/'?r.fulfill({contentType:'text/html',body:pag}):r.abort());
 await p.clock.install({time:new Date('2027-01-02T09:00:00-03:00')});await p.addInitScript(falso);await p.goto('http://hub.test/');
 const A=()=>p.evaluate(()=>Object.values(B.atividades||{})),bt=(n,o={})=>p.getByRole('button',{name:n,...o}).first(),foto=async(n,f=true)=>{assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),nome+' passa da largura: '+n);await p.clock.runFor(1500);await p.waitForTimeout(300);await p.screenshot({path:`${fotos}/${nome}-at-${n}.png`,fullPage:f})};
 const nova=async(n,m,d)=>{await p.locator('[data-a=novo][data-k=atividades]').first().click();await p.fill('#f-nome',n);if(m)await p.fill('#f-min',m);if(d)await p.fill('#f-prazo',d);return p.locator('#fm .fim .f').click().then(()=>p.locator('#dlg').waitFor({state:'hidden'}))};
 await p.getByText('Atividades a concluir').waitFor();await p.getByText('Nada pendente.').waitFor();
 await p.locator('[data-a=novo][data-k=atividades]').first().click();await p.locator('#fm .fim .f').click();await p.getByText('Preencha os campos').waitFor();await foto('form',false);await p.locator('#dlg [data-a=fecha]').click();
 await nova('Lavar o carro <b>','30','2027-01-03');await nova('Pagar o boleto','','2027-01-01');await nova('Organizar o armário do quarto e separar roupas para doar','90');
 const no=()=>p.locator('.atv li .t>span:first-child').allTextContents();assert.deepEqual(await no(),['Pagar o boleto','Lavar o carro <b>','Organizar o armário do quarto e separar roupas para doar']);
 await p.getByText('Atrasada, era para ontem',{exact:false}).or(p.getByText('atrasada, era para ontem')).first().waitFor();
 // cronômetro: conta, pausa, continua e sobrevive a fechar o site
 await bt('Começar: Lavar o carro').click();await p.locator('.atr').waitFor();await p.clock.runFor(12*60e3);assert.match(await p.textContent('.atr b'),/^12:0/);await p.getByText('de 30 min previstos').waitFor();
 await bt('Pausar: Lavar').click();await bt('Continuar: Lavar').waitFor();let a=(await A()).find(x=>/carro/.test(x.nome));assert(!a.ini&&Math.abs(a.seg-720)<6,a.seg);await p.clock.runFor(60*60e3);
 await bt('Continuar: Lavar').click();await p.locator('.atr').waitFor();await p.clock.runFor(5*60e3);await p.reload();await p.locator('.atr').waitFor();await p.clock.runFor(1000);assert.match(await p.textContent('.atr b'),/^17:/);
 await p.locator('.atv').first().scrollIntoViewIfNeeded();await foto('hoje');
 // começar outra pausa a primeira
 await bt('Começar: Organizar').click();await p.getByText('A outra ficou pausada').waitFor();assert.equal((await A()).filter(x=>x.ini).length,1);await p.clock.runFor(60e3);await bt('Continuar: Lavar').click();await bt('Continuar: Organizar').waitFor();
 // passa do previsto, conclui e compara
 await p.clock.runFor(20*60e3);await p.getByText(/^Passou (7|8) min do previsto$/).waitFor();await foto('passou',false);
 await bt('Concluir: Lavar').click();await p.getByText(/Concluída em 3[78] min, previsto 30 min/).waitFor();a=(await A()).find(x=>/carro/.test(x.nome));assert(a.feita&&!a.ini&&a.feitaEm==='2027-01-02'&&a.seg>2200);
 await p.getByRole('button',{name:'Ver todas'}).click();await p.getByText('Previsto e real').waitFor();await p.getByText('Com 3 ou mais atividades',{exact:false}).waitFor();await foto('tela');
 // corrigir o tempo real, reabrir
 await bt('Editar Lavar').click();assert.match(await p.inputValue('#f-real'),/3[78]/);await p.fill('#f-real','25');await p.locator('#fm .fim .f').click();await p.getByText('levou 25 min').waitFor();
 await bt('Reabrir: Lavar').click();await bt('Continuar: Lavar').waitFor();assert.equal((await A()).find(x=>/carro/.test(x.nome)).feita,false);
 // conclui sem cronômetro, apaga
 await bt('Concluir: Pagar').click();await p.getByText('Sem tempo marcado',{exact:false}).or(p.getByText('sem tempo marcado')).first().waitFor();await bt('Editar Pagar').click();await p.locator('#dlg [data-a=apagar]').click();await p.waitForFunction(()=>Object.keys(B.atividades).length===2);
 // metas de todo dia
 await p.evaluate(()=>{location.hash='hoje'});const H=()=>p.evaluate(()=>B.habitos?.['2027-01-04']||B.habitos?.[Object.keys(B.habitos||{}).pop()]),ag=p.getByRole('button',{name:'Somar 250 ml de água'});await ag.waitFor();await p.evaluate(()=>{for(let i=0;i<3;i++)document.querySelector('[data-a=hmais][data-id=agua]').click()});await p.locator('.hab',{hasText:'0,75 L de 2 L'}).waitFor();assert.equal((await H()).agua,750);
 await p.getByRole('button',{name:'Desfazer'}).click();await p.locator('.hab',{hasText:'0,5 L de 2 L'}).waitFor();for(let i=0;i<4;i++)await p.getByRole('button',{name:'Somar 5 flexões'}).click();await p.locator('.hab',{hasText:'1 de 4'}).waitFor();
 await bt('Começar os 5 minutos').click();await p.locator('.hrel').waitFor();await p.clock.runFor(61e3);assert.match(await p.textContent('.hrel'),/^3:5/);await p.locator('.hab').scrollIntoViewIfNeeded();await p.screenshot({path:`${fotos}/${nome}-at-hab.png`});await p.clock.runFor(4*60e3);await p.locator('.hab',{hasText:'2 de 4'}).waitFor();assert.equal((await H()).orar,1);
 await bt('Concluir: Dormir').click();await bt('Concluir: Beber').click();await p.getByText('Tudo feito hoje').waitFor();await bt('Desmarcar: Dormir').click();await p.locator('.hab',{hasText:'3 de 4'}).waitFor();
 await p.evaluate(()=>{location.hash='metas'});await p.locator('[data-a=hdia][data-id="2027-01-01"]').click();await p.locator('#dlg button',{hasText:'20 flexões'}).click();await p.locator('#dlg button',{hasText:'Salvar'}).click();await p.waitForFunction(()=>B.habitos['2027-01-01']?.flex===20);await foto('metas');
 // assunto retirado, sem apagar do banco
 assert(!/melhorar no que/i.test(await p.evaluate(()=>document.body.innerText)));assert(await p.evaluate(()=>!!B.assuntos.melhorar));
 // tudo o que há no menu do PC se alcança no celular
 if(nome!=='pc'){await p.locator('[data-a=maismenu]').click();await foto('mais',false);const nt=l=>l.map(x=>x.trim()).filter(x=>!/Novo assunto|^Mais$/.test(x)),lado=nt(await p.$$eval('#abas button,#lat button',l=>l.map(e=>e.textContent))),cel=nt(await p.$$eval('#abas button,.maisg button',l=>l.filter(e=>e.offsetWidth).map(e=>e.textContent)));for(const x of lado)assert(cel.includes(x),'falta no celular: '+x);
  await p.locator('.maisg button',{hasText:'Libras'}).click();await p.locator('.capa h1',{hasText:'Libras'}).waitFor()}
 // missão antiga que apontava para o assunto retirado não trava o início
 await p.evaluate(()=>claude.use('db').then(d=>d.doc('config/missoes').set({t_20270102:'topico,ingles'})));await p.evaluate(()=>{location.hash='hoje'});await p.getByText('Missões de hoje').waitFor();
 assert.deepEqual(er,[]);console.log(nome,'atividades ok');await p.close()}
await b.close()})().catch(e=>{console.error(e);process.exit(1)});
