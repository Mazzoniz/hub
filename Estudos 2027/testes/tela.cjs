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
for(const[nome,w,h,tema]of[['celular',360,740,'light'],['pc',1280,800,'light'],['noite',390,844,'dark']].filter(x=>!process.argv[3]||x[0]===process.argv[3])){
 const p=await b.newPage({viewport:{width:w,height:h},colorScheme:tema,timezoneId:'America/Sao_Paulo'});const erros=[];p.on('pageerror',e=>erros.push(e.message));
 await p.clock.install({time:new Date('2027-03-10T12:00:00-03:00')});
 await p.addInitScript(falso);await p.route('http://teste.local/',r=>r.fulfill({contentType:'text/html',body:html}));
 await p.goto('http://teste.local/');const bt=(t,o={})=>p.getByRole('button',{name:t,exact:true,...o}).first();
 const largo=async q=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),nome+' passa da largura: '+q);
 await p.getByText('Missões de hoje').waitFor();await p.screenshot({path:fotos+'/'+nome+'-vazio.png'});
 const menu=async n=>{const x=p.locator('#abas button',{hasText:n});if(await x.isVisible())await x.click();else{await bt('Mais').click();await p.locator('.maisg button',{hasText:n}).click()}await largo(n)};
 for(const a of['Assunto <b>um</b>','Assunto dois']){await menu('Assuntos');await bt('Novo').click();await p.fill('#f-nome',a);await bt('Salvar').click();await p.locator('.capa h1',{hasText:a}).waitFor()}
 await bt('Novo tópico').click();await p.fill('#f-nome','Parte A\nParte B\n\nParte C');await bt('Salvar').click();await p.locator('li').nth(2).waitFor();
 await p.getByLabel('Aprendido: Parte A').click();
 let t=await p.evaluate(()=>Object.values(B.topicos));assert.equal(t.length,3);assert.equal(t[0].estado,2);assert.equal(t[0].prox,'2027-03-11');
 await bt('Desfazer').click();assert.equal(await p.evaluate(()=>Object.values(B.topicos)[0].estado),0);await p.getByLabel('Aprendido: Parte A').click();
 await bt('Registrar estudo').click();await p.fill('#f-min','');await bt('Salvar').click();assert(await p.locator('#erro').isVisible());await bt('45').click();await p.screenshot({path:fotos+'/'+nome+'-form.png'});await bt('Salvar').click();await p.locator('#dlg').waitFor({state:'hidden'});
 const id=await p.evaluate(()=>Object.keys(B.assuntos).filter(k=>k!=='calistenia')[1]);
 await p.evaluate(()=>{const k=Object.keys(B.assuntos).filter(k=>k!=='calistenia');for(let i=0;i<60;i++)if(i%4)(B.sessoes)['s'+i]={assunto:k[i%3?0:1],min:20+i*7%120,dia:new Date(Date.UTC(2027,2,9)-i*864e5).toISOString().slice(0,10),nota:''};B.sessoes={...B.sessoes}});
 for(const s of['Estudos','Metas','Lembretes','Materiais','Anotações']){await p.locator('.sub button',{hasText:s}).click();await largo(s)}
 await p.fill('#notas','oi');await bt('Salvar').click();assert.equal(await p.evaluate(i=>B.assuntos[i].notas,id),'oi');
 await p.locator('.sub button',{hasText:'Metas'}).click();await bt('Nova meta').click();await p.fill('#f-titulo','Cinco horas');await p.fill('#f-alvo','5');await bt('Salvar').click();await p.getByText('Cinco horas').waitFor();
 await p.locator('.sub button',{hasText:'Lembretes'}).click();await bt('Novo lembrete').click();await p.fill('#f-texto','Praticar & rever');await p.fill('#f-hora','19:30');await p.selectOption('#f-repete','dia');await bt('Salvar').click();
 const u=await p.getByText('Pôr na agenda').getAttribute('href');assert(u.includes('20270310T193000%2F20270310T200000')&&u.includes('DAILY')&&u.includes('%26'),u);
 await p.getByLabel('Concluir lembrete').click();assert.equal(Object.values(await p.evaluate(()=>B.lembretes))[0].dia,'2027-03-11');
 await p.getByLabel('Editar',{exact:true}).click();await bt('Apagar').click();await p.locator('#dlg').waitFor({state:'hidden'});assert.equal(await p.evaluate(()=>Object.keys(B.lembretes).length),0);await bt('Desfazer').click();assert.equal(await p.evaluate(()=>Object.keys(B.lembretes).length),1);
 await p.locator('.sub button',{hasText:'Tópicos'}).click();await p.clock.fastForward(8000);await p.screenshot({path:fotos+'/'+nome+'-assunto.png'});
 await p.evaluate(()=>claude.use('db').then(d=>d.doc('sessoes/x').set({assunto:Object.keys(B.assuntos).filter(k=>k!=='calistenia')[0],min:30,dia:'2027-03-10',nota:''})));await menu('Hoje');await p.clock.runFor(3000);await p.waitForTimeout(1500);await p.screenshot({path:fotos+'/'+nome+'-hoje.png',fullPage:true});
 await p.getByRole('button',{name:'Começar: Parte B'}).click();await p.locator('#foco').waitFor();assert.equal(await p.evaluate(()=>Object.values(B.topicos)[1].estado),1);
 await p.clock.fastForward(25*60000);assert.equal(await p.textContent('#rel'),'25:00');await p.screenshot({path:fotos+'/'+nome+'-relogio.png'});await bt('Minimizar').click();assert(await p.locator('#foco').isHidden());await p.locator('.vivo').first().click();
 await bt('Parar e salvar').click();assert.equal(await p.inputValue('#f-min'),'25');assert.equal(await p.inputValue('#f-nota'),'Parte B');await bt('Salvar').click();await p.locator('#dlg').waitFor({state:'hidden'});assert.equal(await p.evaluate(()=>Object.keys(B.config||{}).filter(k=>k!=='novos').length),0);
 await p.goBack();await p.locator('.capa.cor').waitFor({timeout:5000});await menu('Metas');await menu('Lembretes');await menu('Assuntos');await p.waitForTimeout(1200);await p.screenshot({path:fotos+'/'+nome+'-assuntos.png'});
 const arq=d=>({name:'x.html',mimeType:'text/html',buffer:Buffer.from(d)});
 await p.setInputFiles('#arq',arq('nada'));await p.getByText('Nada foi mudado').waitFor();
 await p.setInputFiles('#arq',arq('<script type="application/json" id="dados">{"docs":{"topicos":{"novo1":{"assunto":"'+id+'","nome":"Veio do arquivo","estado":0,"ordem":9}}}}</script>'));await p.getByText('1 item trazido').waitFor();assert.equal(await p.evaluate(()=>Object.keys(B.topicos).length),4);
 await p.clock.setFixedTime(new Date('2027-03-11T12:00:00-03:00'));await menu('Metas');await menu('Hoje');await bt('Revisei').click();assert.equal((await p.evaluate(()=>Object.values(B.topicos)))[0].prox,'2027-03-18');
 // Bíblia
 await menu('Bíblia');await largo('biblia');await p.getByText('69 dias ficaram para trás').waitFor();
 assert((await p.textContent('.topo')).includes('De Gênesis a Apocalipse'),'ordem padrão');
 for(const o of['Cronológica aproximada','Alternar Antigo e Novo','De Gênesis a Apocalipse'].slice(process.argv[3]==='pc'?0:3)){await p.locator('.sub button',{hasText:'Ordem'}).click();await p.getByLabel(o,{exact:true}).click();await p.locator('.sub button',{hasText:'Planilha'}).click();
  const r=[];for(let m=0;m<12;m++){await p.locator('.meses button').nth(m).click();r.push(...await p.$$eval('.pla .ck',x=>x.map(e=>e.dataset.id.split('_'))))}
  const f=r.flat(),q=r.map(x=>x.length);assert.equal(r.length,365,o);assert.equal(f.length,1189);assert.equal(new Set(f).size,1189);if(o[0]==='D'){const n=f.map(x=>{const[a,b]=x.split('.');return a*1000+ +b});assert(n.every((x,i)=>!i||x===n[i-1]+1||(x%1000===1&&Math.floor(x/1000)===Math.floor(n[i-1]/1000)+1)),'pulou capítulo')}console.log(' ',o,'capítulos por dia: de',Math.min(...q),'a',Math.max(...q),'| primeiro dia',r[0].join(' '),'| último',r[364].join(' '))}
 await p.locator('.meses button').nth(2).click();await p.clock.runFor(9000);await p.evaluate(()=>scrollTo(0,0));await p.screenshot({path:fotos+'/'+nome+'-biblia.png',fullPage:true});
 await bt('Marcar como lido').click();await p.getByText('Leitura deste dia concluída').waitFor();const lid=await p.evaluate(()=>Object.values(B.biblia).flatMap(x=>Object.values(x)).filter(Boolean));assert(lid.length>1&&lid.every(x=>x==='2027-03-11'));
 await bt('Desfazer').click();await bt('Marcar como lido').waitFor();await bt('Marcar como lido').click();
 await p.locator('.sub button',{hasText:'Livros'}).click();await largo('livros');await p.locator('.lv button',{hasText:'Rute'}).click();await p.getByLabel('Rute 2',{exact:true}).click();await p.screenshot({path:fotos+'/'+nome+'-livros.png'});assert.equal(await p.evaluate(()=>B.biblia.rut.c2),'2027-03-11');
 await p.clock.setFixedTime(new Date('2027-03-12T12:00:00-03:00'));await menu('Metas');await menu('Bíblia');await bt('Redividir a partir de hoje').click();await p.getByText('ficaram para trás.').waitFor({state:'detached'});
 assert.equal(await p.locator('.pla li').count(),20);await menu('Hoje');await p.getByText('Bíblia, obrigatória todo dia').waitFor();
 await menu('Assuntos');await p.locator('.ab button').nth(2).click();await bt('Editar assunto').click();await bt('Apagar').click();await p.getByText('Toque de novo').click();await p.locator('#dlg').waitFor({state:'hidden'});
 assert.equal(await p.evaluate(()=>Object.values(B.topicos).length+Object.values(B.metas).length),0);assert.equal(await p.evaluate(()=>Object.keys(B.assuntos).length),2);
 assert.deepEqual(erros,[]);console.log(nome,'ok');await p.close()}
await b.close()})().catch(e=>{console.error(e);process.exit(1)});
