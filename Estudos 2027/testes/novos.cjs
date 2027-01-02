// Pomodoro, 1 segundo por dia, adiantar missões e contas por dia. Uso: node novos.cjs [pasta-das-fotos] [celular|pc|noite]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('assert');
const fotos=process.argv[2]||'/tmp/fotos';fs.mkdirSync(fotos,{recursive:true});
const falso=eval(/const falso=(\(\)=>\{[\s\S]*?\n const db=.*\n?)/.exec(fs.readFileSync(path.join(__dirname,'hub.cjs'),'utf8'))[1].trimEnd().replace(/;$/,''));
const pag=fs.readFileSync(path.join(__dirname,'../estudos.html'),'utf8');
// avisos e câmera de mentira, com a mesma interface do APK
const app=()=>{const u=claude.use;if(localStorage.semApp)return;window.AV={};window.AN=new Set(JSON.parse(localStorage.an||'[]'));const g=()=>localStorage.an=JSON.stringify([...AN]);
 const im='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 90 160"><rect width="90" height="160" fill="#8a5a3a"/><circle cx="45" cy="60" r="22" fill="#f0b27a"/></svg>');
 claude.use=async k=>k==='avisos'?{marca:async(id,q,t)=>{AV[id]=[q,t]},tira:async id=>{delete AV[id]}}:k==='ano'?{lista:async()=>[...AN].map(dia=>({dia})),grava:async d=>{if(window.desiste)throw{code:'declined'};AN.add(d);g();return{dia:d}},traz:async d=>{AN.add(d);g();return{dia:d}},capa:()=>im,url:d=>'ano/'+d+'.mp4',apaga:async d=>{AN.delete(d);g()},
  monta:(a,b)=>new Promise((s,n)=>{window.monta=[a,b];window.fimM=()=>s({nome:'x.mp4',pulados:1});window.cancM=()=>n({code:'declined'})}),para:()=>cancM(),ve:async()=>{window.viu=1}}:u(k)};
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||undefined});
for(const[nome,w,h,tema]of[['celular',360,740,'light'],['pc',1280,800,'light'],['noite',390,844,'dark']].filter(x=>!process.argv[3]||x[0]===process.argv[3])){
 const p=await b.newPage({viewport:{width:w,height:h},colorScheme:tema,timezoneId:'America/Sao_Paulo'}),er=[];p.on('pageerror',e=>er.push(e.message));p.setDefaultTimeout(8000);
 await p.route('**/*',r=>new URL(r.request().url()).pathname==='/'?r.fulfill({contentType:'text/html',body:pag}):r.abort());
 await p.clock.install({time:new Date('2027-01-04T09:00:00-03:00')});await p.addInitScript(falso);await p.addInitScript(app);await p.goto('http://hub.test/');
 const C=c=>p.evaluate(c=>JSON.parse(JSON.stringify(B[c]||{})),c),bt=n=>p.getByRole('button',{name:n}).first(),vai=async a=>{await p.evaluate(a=>location.hash=a,a);await p.clock.runFor(500)},
  foto=async(n,f=true)=>{assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),nome+' passa da largura: '+n);await p.clock.runFor(1500);await p.waitForTimeout(300);await p.screenshot({path:`${fotos}/${nome}-nv-${n}.png`,fullPage:f})},
  anda=async min=>{await p.clock.runFor(1000);await p.clock.fastForward(min*60000);await p.clock.runFor(1500);await p.waitForTimeout(150)};
 await p.getByText('Missões de hoje').waitFor();
 // adiantar: amanhã é Libras, Matemática e calistenia
 await bt('Amanhã').click();await p.getByText('Missões de amanhã').waitFor();await foto('amanha',false);assert.equal(await p.textContent('.mis .ring b'),'0/4');
 await p.locator('.mis .bi .ck').click();await p.getByText('Faltam 3 para adiantar').waitFor();
 await p.locator('.mis li').nth(1).locator('.ck').click();await p.getByText('Faltam 2 para adiantar').waitFor();let m=(await C('config')).missoes;assert.equal(m.f_20270105,'libras');assert.equal(m.e_20270105,'libras');
 await p.locator('.mis li').nth(1).locator('.ck').click();await p.getByText('Faltam 3 para adiantar').waitFor();m=(await C('config')).missoes;assert.equal(m.e_20270105,'');await p.locator('.mis li').nth(1).locator('.ck').click();await p.getByText('Faltam 2 para adiantar').waitFor();
 // aula feita a partir da lista de amanhã conta lá, e não hoje
 const cal=p.locator('.mis li').nth(3);assert(/calistenia/i.test(await cal.textContent()));await cal.locator('.ir').click();await p.locator('#aula').waitFor();await p.getByRole('button',{name:'Sair da aula'}).click();if(await p.locator('#aula').isVisible())await p.locator('#aula button',{hasText:/Sair/}).last().click();
 await p.evaluate(()=>claude.use('db').then(d=>d.doc('sessoes/aula-calistenia-2027-01-04').set({assunto:'calistenia',min:6,dia:'2027-01-04',nota:'Aulas',app:'aula'})));await p.getByText('Falta',{exact:false}).first().waitFor();await p.waitForFunction(()=>/calistenia/.test(B.config.missoes.f_20270105));
 // o mesmo assunto ainda pendente hoje conta primeiro para hoje (Inglês: 4 e 7 de janeiro)
 await p.locator('.mdv button').nth(3).click();await p.getByText('Missões de quinta').waitFor();const ing=p.locator('.mis li').nth(1);assert(/Inglês/.test(await ing.textContent()));await ing.locator('.ir').click();await p.locator('#aula').waitFor();assert(!JSON.parse(await p.evaluate(()=>localStorage['hub-adianta']||'{}')).m?.ingles);await p.getByRole('button',{name:'Sair da aula'}).click();if(await p.locator('#aula').isVisible())await p.locator('#aula button',{hasText:/Sair/}).last().click();
 await bt('Trocar missões').click();await p.getByText('só para este dia').waitFor();await bt('Cancelar').click();
 await p.locator('.mis .ac button',{hasText:'Hoje'}).click();await p.getByText('Missões de hoje').waitFor();assert.equal(await p.textContent('.mis .ring b'),'0/3');await foto('hoje');
 // pomodoro
 await vai('pomodoro');await p.locator('.pom').waitFor();await p.selectOption('#poas','ingles');await foto('pomo');await bt('Diminuir: Foco').click();await p.waitForFunction(()=>B.config.pomodoro.foco===20);assert.equal(await p.textContent('.porel'),'20:00');await bt('Aumentar: Foco').click();await p.waitForFunction(()=>B.config.pomodoro.foco===25);
 await bt('Começar foco').click();await bt('Pausar').waitFor();await p.waitForFunction(()=>AV.pomodoro&&AV['pomodoro-2']);assert.equal(await p.evaluate(()=>AV['pomodoro-2'][0]-AV.pomodoro[0]),300000);
 await anda(10);assert(/^14:5|^15:0/.test(await p.textContent('.porel')),await p.textContent('.porel'));await foto('pomo2');await bt('Pausar').click();await p.getByText('Foco pausado').waitFor();assert.deepEqual(await p.evaluate(()=>Object.keys(AV)),[]);await anda(30);assert(/^14:/.test(await p.textContent('.porel')),'pausado não anda');
 await bt('Continuar').click();await bt('Pausar').waitFor();await vai('hoje');await p.locator('.mis .vivo').waitFor();await bt('Cronômetro').count();
 await anda(16);await vai('pomodoro');await bt('Pular a pausa').waitFor();let s=Object.values(await C('sessoes')).filter(x=>x.nota==='Pomodoro');assert.equal(s.length,1);assert.equal(s[0].min,25);assert.equal(s[0].assunto,'ingles');await foto('pausa');
 // fechado no meio do foco seguinte e aberto horas depois: fecha o foco e a pausa, sem contar a mais
 await bt('Pular a pausa').click();await bt('Pausar').waitFor();await p.clock.fastForward(3*3600e3);await p.reload();await p.getByText('Pronto para mais um?').waitFor();s=Object.values(await C('sessoes')).filter(x=>x.nota==='Pomodoro');assert.deepEqual(s.map(x=>x.min),[25,25]);assert.equal(await p.locator('.pon .ok').count(),2);
 await bt('Começar foco').click();await bt('Pausar').waitFor();await anda(7);await bt('Encerrar').click();await p.getByText('7 min de estudo guardados').waitFor();assert(!(await C('config')).pomo);
 // duas pausas normais e a longa no quarto foco
 await p.evaluate(()=>claude.use('db').then(d=>d.doc('config/pomo').set({fase:'foco',ini:Date.now()-1500000,fim:Date.now()+500,min:25,pa:5,lo:15,cada:4,n:3,assunto:'ingles'})));await anda(0);await p.getByText('Pausa longa',{exact:true}).first().waitFor();assert(/^1[45]:/.test(await p.textContent('.porel')));await bt('Encerrar').click();await bt('Começar foco').waitFor();
 // um segundo por dia
 await vai('ano');await p.getByText('Grave o segundo de hoje').waitFor();await p.evaluate(()=>window.desiste=1);await bt('Gravar agora').click();await p.waitForTimeout(200);assert.equal(await p.evaluate(()=>AN.size),0);await p.evaluate(()=>window.desiste=0);await bt('Gravar agora').click();await p.getByText('O segundo de hoje está guardado').waitFor();
 await p.locator('.ang button').nth(1).click();await p.locator('#dlg').getByRole('button',{name:'Trazer da galeria'}).click();await p.waitForFunction(()=>AN.has('2027-01-02'));await p.locator('#dlg').waitFor({state:'hidden'});assert.equal(await p.locator('.ang .tem').count(),2);assert(await p.locator('.ang button').nth(6).isDisabled());await foto('ano');
 await bt('Montar o ano').click();await p.getByText('0 de 2').waitFor();assert.deepEqual(await p.evaluate(()=>monta),['2027-01-01','2027-12-31']);await p.evaluate(()=>dispatchEvent(new CustomEvent('ano-progresso',{detail:{feito:1,total:2}})));await p.getByText('1 de 2').first().waitFor();await bt('Cancelar').click();await p.getByText('Cancelado').waitFor();
 await bt('Montar janeiro').click();await p.evaluate(()=>fimM());await p.getByText('Seu filme está na galeria').waitFor();assert.deepEqual(await p.evaluate(()=>monta),['2027-01-01','2027-01-31']);await p.getByText('1 dia ficou de fora').waitFor();await bt('Ver o filme').click();assert(await p.evaluate(()=>window.viu));
 await p.fill('#anhora','21:15');await p.waitForFunction(()=>B.config.ano?.hora==='21:15');await bt('Desligar o lembrete').click();await p.waitForFunction(()=>B.config.ano.liga===false&&B.config.ano.hora==='21:15');
 await p.locator('.ang button').nth(1).click();await p.locator('#dlg video').waitFor({state:'attached'});await foto('ver',false);await bt('Apagar').click();await p.getByText('Toque de novo').click();await p.waitForFunction(()=>!AN.has('2027-01-02'));
 await vai('hoje');await p.getByText('O de hoje está guardado').waitFor();
 // contas por dia
 await p.evaluate(()=>{const it=(id,nome,v)=>({id,nome,valores:{'2027-01':v},pagos:{}}),c=(nome,valor,src,pago=false)=>({nome,valor,planejado:valor,pago,...(src?{src}:{})});
  return claude.use('db').then(d=>d.doc('config/app-gastos').set({em:1,valor:JSON.stringify({config:{diaInicio:1},notas:'',guardado:0,meses:{'2027-01':{entradas:[],gastos:[],reservas:[],contas:[c('Luz',50,'b1'),c('Água',30,'a1'),c('Internet',100,'b2',true),c('Avulsa',10)]}},blocos:[{id:'B',nome:'30',salario:{},itens:[it('b1','Luz',50),it('b2','Internet',100)]},{id:'A',nome:'15',salario:{},itens:[it('a1','Água',30)]}]})}))});
 await vai('gastos');await p.locator('.gdh').first().waitFor();assert.deepEqual(await p.locator('.gdh').allTextContents(),['Dia 15Falta R$ 30,00','Dia 30Falta R$ 50,00','OutrasFalta R$ 10,00']);await foto('gastos');
 await p.getByLabel('Paga: Água').click();await p.waitForFunction(()=>document.querySelector('.gdh').textContent==='Dia 15Tudo pago');assert(JSON.parse((await C('config'))['app-gastos'].valor).meses['2027-01'].contas[1].pago);
 // no dia seguinte, o adiantado já aparece feito, e a sequência de estudo conta o dia
 await p.clock.setFixedTime(new Date('2027-01-05T08:00:00-03:00'));await vai('hoje');await p.reload();await p.getByText('Missões de hoje').waitFor();assert.equal(await p.textContent('.mis .ring b'),'3/4');assert(/adiantado/.test(await p.locator('.mis li').nth(1).textContent()));assert(/2 dias/.test(await p.locator('.chama').first().textContent()),await p.locator('.chama').first().textContent());await foto('dia5',false);
 // site, sem o app
 await p.evaluate(()=>localStorage.semApp=1);await p.reload();await p.getByText('Missões de hoje').waitFor();await vai('ano');await p.getByText('Grave pelo celular').waitFor();
 assert.deepEqual(er,[]);console.log(nome,'novos ok');await p.close()}
await b.close()})().catch(e=>{console.error(e);process.exit(1)});
