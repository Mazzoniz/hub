// Testa a página que vai dentro do app, com um Android de mentira. Uso: node app.cjs <página feita com SO_PAGINA=1> [pasta-das-fotos] [claro|escuro]
// Os dados do teste são inventados; os que estão na página não são lidos.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('assert');
const D=path.resolve(process.argv[2]),F=process.argv[3]||'/tmp/fotos-app';fs.mkdirSync(F,{recursive:true});
const TIPO={html:'text/html',js:'text/javascript',css:'text/css',json:'application/json',webp:'image/webp',jpg:'image/jpeg',mp3:'audio/mpeg',woff2:'font/woff2'};
const falso=()=>{if(parent!==window){window.Cel=parent.Cel;return}const G=window.__G={arquivos:[],lem:[],falas:[],cores:[],acesa:[]};
 window.Cel={ler:()=>localStorage.getItem('T'),gravar:t=>{if(window.__cheio)return false;localStorage.setItem('T',t);return true},lembretes:l=>{G.lem=JSON.parse(l)},salvar:(n,t,b)=>{G.arquivos.push({n,t,b});setTimeout(()=>window.__salvou(window.__desiste?'desistiu':'ok'),30)},acesa:s=>G.acesa.push(s),cor:(c,l)=>G.cores.push([c,l]),falar:(id,t,l,r)=>{G.falas.push([t,l,r]);setTimeout(()=>window.__falou(id,true),30)},calar(){},audio:a=>{G.aud=(G.aud||[]).concat(a);setTimeout(()=>window.__audio(window.__semMic?'declined':a==='para'?'abc123 7':'ok'),20)},apagaAudio:i=>{G.apagou=i},anoLista:()=>JSON.stringify(G.dias=G.dias||[]),ano:(a,d,e)=>{(G.ano=G.ano||[]).push([a,d,e]);setTimeout(()=>{if(a==='monta')return window.__ano('filme:0:Meu ano 2027.mp4');G.dias.push(d);window.__ano(d)},30)},anoVe:()=>{G.viu=1},anoPara(){},anoApaga:d=>{G.dias=G.dias.filter(x=>x!==d);return true},marca:(...a)=>(G.marcas=G.marcas||[]).push(a),tira:i=>(G.tirou=G.tirou||[]).push(i)}};
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
for(const[nome,tema]of[['claro','light'],['escuro','dark']].filter(x=>!process.argv[4]||x[0]===process.argv[4])){
 const c=await b.newContext({viewport:{width:390,height:800},colorScheme:tema,timezoneId:'America/Sao_Paulo',locale:'pt-BR',hasTouch:true}),p=await c.newPage(),er=[],fora=[],falta=[];p.setDefaultTimeout(10000);p.on('pageerror',e=>er.push(e.message));
 await c.route('**/*',r=>{const u=new URL(r.request().url());if(u.origin!=='https://hub.local'){fora.push(u.href);return r.abort()}let f=u.pathname;if(f.endsWith('/'))f+='index.html';if(f==='/audio/abc123')return r.fulfill({body:fs.readFileSync(path.join(D,'ouvido/audio/piano/60.mp3')),contentType:'audio/mpeg'});f=path.join(D,f);if(!fs.existsSync(f)){falta.push(f);return r.fulfill({status:404,body:''})}r.fulfill({body:fs.readFileSync(f),contentType:TIPO[f.split('.').pop()]||'text/plain'})});
 const base={docs:{assuntos:{ingles:{nome:'Inglês',cor:1,ordem:.1},libras:{nome:'Libras',cor:2,ordem:.2},japones:{nome:'Japonês',cor:4,ordem:.3},instrumentos:{nome:'Violão',cor:3,ordem:2},teclado:{nome:'Teclado',cor:5,ordem:3},matematica:{nome:'Matemática',cor:7,ordem:6}},config:{perfil:{nome:'Teste'}}}};
 await c.addInitScript(falso);await c.addInitScript(t=>{if(parent===window&&!localStorage.T)localStorage.T=t},JSON.stringify(base));
 await p.goto('https://hub.local/index.html');const bt=t=>p.getByRole('button',{name:t,exact:true}).first(),doc=()=>p.evaluate(()=>JSON.parse(localStorage.T).docs),G=()=>p.evaluate(()=>__G),volta=()=>p.evaluate(()=>__volta()),foto=n=>p.waitForTimeout(900).then(()=>p.screenshot({path:`${F}/${nome}-${n}.png`}));
 await p.getByText('Missões de hoje').waitFor();assert.equal(await p.evaluate(()=>document.fonts.ready.then(()=>document.fonts.check('16px Onest')&&[...document.fonts].some(f=>f.family==='Onest'&&f.status==='loaded'))),true,'fonte');
 await p.waitForTimeout(2500);await foto('inicio');assert((await G()).cores.length,'cor das barras');assert.equal((await G()).cores.at(-1)[1],false);
 // missão grava no arquivo e continua lá ao abrir de novo
 await p.locator('.mis .bi .ck').click();await p.waitForFunction(()=>/"gen"/.test(localStorage.T));await p.reload();await p.getByText('Missões de hoje').waitFor();assert((await doc()).biblia.gen.c1);
 // 3 motivos pra agradecer: grava no celular e volta ao abrir de novo
 const gr=p.locator('[id^=gr-h-],[id^=gr-]').first();await gr.fill('Minha família');await p.waitForFunction(()=>Object.values(JSON.parse(localStorage.T).docs.gratidao||{}).some(x=>x.m1==='Minha família'));await gr.scrollIntoViewIfNeeded();await foto('gratidao');
 // escreveu e saiu do app na mesma hora
 await gr.fill('Minha família');await p.reload();await p.getByText('Missões de hoje').waitFor();assert.equal(await gr.inputValue(),'Minha família');
 // sem espaço: a tela não finge que guardou
 await p.evaluate(()=>{__cheio=1});await p.locator('.mis .bi .ck').click();await p.waitForTimeout(500);assert((await doc()).biblia.gen.c1);await p.evaluate(()=>{__cheio=0});
 // voltar do celular
 assert.equal(await volta(),false,'no Início sai do app');
 await p.locator('#abas button',{hasText:'Assuntos'}).click();await p.getByText('Seu progresso fica neste celular').waitFor();await foto('assuntos');
 await p.locator('.ab button',{hasText:'Inglês'}).first().click();await p.waitForTimeout(500);assert.equal(await volta(),true);await p.getByText('Seu progresso fica neste celular').waitFor();
 // lembrete chega ao Android
 await p.evaluate(()=>{location.hash='lembretes'});await p.getByText('O celular avisa na hora marcada').waitFor();await p.getByRole('button',{name:/Novo/}).first().click();await p.locator('#f-texto').fill('Testar');await p.locator('#f-dia').fill('2030-01-02');await p.locator('#f-hora').fill('08:30');assert.equal(await volta(),true);await p.locator('#dlg').waitFor({state:'hidden'});
 await p.getByRole('button',{name:/Novo/}).first().click();await p.locator('#f-texto').fill('Testar');await p.locator('#f-dia').fill('2030-01-02');await p.locator('#f-hora').fill('08:30');await bt('Salvar').click();await p.waitForFunction(()=>__G.lem.filter(x=>x.id!=='ano').length===1);const l=(await G()).lem[0];assert.deepEqual([l.texto,l.dia,l.hora,l.repete],['Testar','2030-01-02','08:30','']);await foto('lembretes');
 // atividade com data também; concluída, deixa de avisar
 await p.evaluate(()=>{location.hash='atividades'});await p.locator('[data-a=novo][data-k=atividades]').first().click();await p.fill('#f-nome','Pagar conta');await p.fill('#f-prazo','2030-03-04');await p.locator('#fm .fim .f').click();await p.waitForFunction(()=>__G.lem.filter(x=>x.id!=='ano').length===2);{const x=(await G()).lem[1];assert.deepEqual([x.texto,x.dia,x.hora,x.tela],['Pagar conta','2030-03-04','','atividades'])}await foto('atividades');
 await p.getByRole('button',{name:'Concluir: Pagar conta'}).click();await p.waitForFunction(()=>__G.lem.filter(x=>x.id!=='ano').length===1);
 // gravação de áudio
 assert.deepEqual(await p.evaluate(async()=>{const a=await claude.use('audio');await a.grava();const r=await a.para();await a.apaga(r.id);__semMic=1;const e=await a.grava().catch(e=>e.code);__semMic=0;return[r,a.url(r.id),e,__G.apagou]}),[{id:'abc123',seg:7},'audio/abc123','declined','abc123']);
 // anotações: texto e áudio de verdade na tela, com o player buscando o som no app; calistenia entra sozinha nos dados antigos
 await p.evaluate(()=>{location.hash='ideias'});await p.locator('#ideia').fill('Ideia solta');await bt('Guardar').click();await p.waitForFunction(()=>Object.values(JSON.parse(localStorage.T).docs.ideias||{}).some(x=>x.t==='Ideia solta'));
 await bt('Gravar áudio').click();await p.locator('.aur').waitFor();await foto('gravando');await p.evaluate(()=>dispatchEvent(new Event('audio-parou')));await p.waitForFunction(()=>Object.values(JSON.parse(localStorage.T).docs.ideias).some(x=>x.au==='abc123'&&x.seg===7));await p.locator('#ideia').waitFor();
 await p.locator('[data-a=itoca]').first().click();await p.waitForFunction(()=>/0:0[1-9] de 0:07/.test(document.querySelector('.aup')?.textContent||''));await p.locator('[data-a=itoca]').first().click();await foto('anotacoes');
 await p.evaluate(()=>{__semMic=1});await bt('Gravar áudio').click();await foto('sem-microfone');await p.evaluate(()=>{__semMic=0});assert(await p.locator('#ideia').isVisible());assert((await doc()).assuntos.calistenia);
 await p.evaluate(()=>{location.hash='a-calistenia'});await p.locator('.un').first().waitFor();await foto('calistenia');
 // 1 segundo por dia e Pomodoro falam com o Android
 {const x=(await G()).lem.find(x=>x.id==='ano');assert.deepEqual([x.hora,x.repete,x.tela],['20:00','dia','ano'])}
 await p.evaluate(()=>{location.hash='ano'});await foto('ano');await p.getByRole('button',{name:/Gravar/}).first().click();await p.waitForFunction(()=>__G.ano?.[0]?.[0]==='grava');await foto('ano-gravado');
 assert.deepEqual(await p.evaluate(async()=>{const v=await claude.use('ano');return[await v.monta('2027-01-01','2027-12-31'),(await v.lista()).length]}),[{nome:'Meu ano 2027.mp4',pulados:0},1]);
 await p.evaluate(()=>{location.hash='pomodoro'});await foto('pomodoro');await p.getByRole('button',{name:/^(Começar|Iniciar|Focar)/}).first().click();await p.waitForFunction(()=>__G.marcas?.length>0);await foto('pomodoro-corre');
 // fechar a fala não leva o mascote
 await p.evaluate(()=>{location.hash='lembretes'});await p.locator('[data-a=mcfecha]').click();await p.locator('[data-a=mcfecha]').waitFor({state:'detached'});assert(await p.locator('#tela .ms').first().isVisible(),'mascote sumiu');
 // cópia: sai do app e entra de novo
 await p.locator('#abas button',{hasText:'Assuntos'}).click();await bt('Guardar uma cópia').click();await p.waitForFunction(()=>__G.arquivos.length===1);const a=(await G()).arquivos[0];assert(/^HUB 2027 - copia .*\.html$/.test(a.n)&&a.t==='text/html');const t=Buffer.from(a.b,'base64').toString();{const a=JSON.parse(/id="dados">([\s\S]*?)<\/script>/.exec(t)[1]).docs,b=await doc();delete b.config?.pomo;delete b.config?.timer;for(const c in b)assert.deepEqual(a[c]||{},b[c],c);assert.equal(a.gratidao[Object.keys(a.gratidao)[0]].m1,'Minha família')}await p.getByText('Cópia guardada').waitFor();
 await p.locator('.mis').count();await p.evaluate(()=>claude.use('db').then(d=>d.doc('biblia/gen').delete()));await p.setInputFiles('#arq',{name:'c.html',mimeType:'text/html',buffer:Buffer.from(t)});await p.waitForFunction(()=>JSON.parse(localStorage.T).docs.biblia.gen?.c1);
 // aula de inglês com a voz do celular; voltar pergunta antes de sair
 await p.locator('.ab button',{hasText:'Inglês'}).first().click();await p.getByRole('button',{name:/Começar|Fazer|Continuar/}).first().click();await p.locator('#aula').waitFor();await foto('aula');
 const v=p.locator('#aula .vz1').first();for(let i=0;i<8&&!await v.isVisible();i++){const s=p.locator('#aula footer button').last();if(!await s.isVisible()||!await s.isEnabled())break;await s.click();await p.waitForTimeout(250)}
 if(await v.isVisible()){await v.click();await p.waitForFunction(()=>__G.falas.length>0);console.log(nome,'voz',(await G()).falas[0])}else console.log(nome,'AVISO: não achei botão de voz nesta aula');
 assert.equal(await volta(),true);await p.waitForTimeout(400);if(await p.locator('#aula').isVisible()){await p.getByText('Sair agora?').waitFor();await p.locator('#aula [data-ja]').first().click()}await p.locator('#aula').waitFor({state:'hidden'});
 // apps de dentro
 for(const[h,sel]of[['ouvido','#tela h1,#tela h2'],['matematica','body h1,body h2'],['gastos','body']]){await p.evaluate(h=>{location.hash='treino-'+h},h);const fr=p.frameLocator('#treino iframe');await fr.locator(sel).first().waitFor();await p.waitForTimeout(1500);await foto(h);if(h!=='gastos'){assert.equal(await volta(),true);await p.locator('#treino').waitFor({state:'hidden'})}}
 const fg=p.frames().find(f=>f.url().includes('gastos'));await fg.evaluate(()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['{}'],{type:'application/json'}));a.download='b.json';a.click()});await p.waitForFunction(()=>__G.arquivos.length===2);
 await p.evaluate(()=>{location.hash='salvos'});await foto('salvos');
 assert.deepEqual(er,[],'erros');assert.deepEqual(fora,[],'foi à internet');console.log(nome,'faltaram:',falta.map(f=>path.relative(D,f)));await c.close();console.log(nome,'ok')}
await b.close()})().catch(e=>{console.error(e);process.exit(1)});
