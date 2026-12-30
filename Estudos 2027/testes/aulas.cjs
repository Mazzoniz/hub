// Faz aulas de verdade, de todos os temas, com um banco de mentira. Uso: node aulas.cjs [pasta-das-fotos] [celular|pc|noite]
const{chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('assert');
const fotos=process.argv[2]||'/tmp/fotos';fs.mkdirSync(fotos,{recursive:true});const html=fs.readFileSync(path.join(__dirname,'../estudos.html'),'utf8');
const falso=()=>{const B={assuntos:Object.fromEntries([['ingles','Inglês',5],['libras','Libras',6],['instrumentos','Violão',0],['teclado','Teclado',4],['violino','Violino',2],['inteligencia','Ficar mais inteligente',1],['matematica','Matemática',7]].map(([i,n,c],k)=>[i,{nome:n,cor:c,ordem:k}]))},L=[];window.B=B;window.falas=[];let n=0;
 const snap=c=>({docs:Object.entries(B[c]||{}).map(([id,d])=>({id,data:()=>structuredClone(d)})),metadata:{fromCache:false}}),av=c=>L.filter(l=>l.c===c).forEach(l=>l.f(snap(c)));
 const doc=p=>{const[c,id]=p.split('/');return{set:async d=>{if(window.quebra)throw 1;(B[c]??={})[id]=d;av(c)},update:async d=>{if(window.quebra)throw 1;B[c][id]={...B[c][id],...d};av(c)},delete:async()=>{delete B[c]?.[id];av(c)}}};
 const db={doc,collection:c=>({add:d=>doc(c+'/n'+ ++n).set(d),onSnapshot:f=>{L.push({c,f});setTimeout(()=>f(snap(c)),5)}})};
 window.claude={use:async k=>k==='tts'?{speak:async t=>{falas.push(t)},stop(){}}:db}};
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--autoplay-policy=no-user-gesture-required']});
await Promise.all([['celular',360,740,'light'],['pc',1280,800,'light'],['noite',390,844,'dark']].filter(x=>!process.argv[3]||x[0]===process.argv[3]).map(async([nome,w,h,tema])=>{
 const p=await(await b.newContext({viewport:{width:w,height:h},colorScheme:tema,timezoneId:'America/Sao_Paulo'})).newPage(),erros=[];p.setDefaultTimeout(8000);p.on('pageerror',e=>erros.push(e.message));
 await p.clock.install({time:new Date('2027-03-10T12:00:00-03:00')});await p.addInitScript(falso);await p.route('http://teste.local/',r=>r.fulfill({contentType:'text/html',body:html}));await p.goto('http://teste.local/');
 const largo=async q=>{for(let i=0;;i++){if(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('.pal')].every(e=>e.scrollWidth<=e.clientWidth)))return;assert(i<8,nome+' passa da largura: '+q);await p.waitForTimeout(80)}},foto=async n=>{await p.clock.runFor(1500);await p.waitForTimeout(500);await p.screenshot({path:`${fotos}/aula-${nome}-${n}.png`})};
 const vai=async v=>{await p.evaluate(v=>{location.hash=v},v);await p.waitForTimeout(150);await largo(v)};
 // responde lendo o texto da aula; erra=quantas respostas erradas dar
 const pares=Object.fromEntries(html.match(/^= .*$/gm).map(l=>l.slice(2).split(' | ').reverse()));
 const faz=async(erra=0,fotosDe=0)=>{const vistos=new Set();let k=0;for(let i=0;i<120;i++){const t=await p.evaluate(()=>{const q=s=>!!document.querySelector('#aula '+s);return q('.fimA')?'fim':q('[data-a=segue].f')?'segue':q('.ops')?'ops':q('.pcs')?'monta':q('#esc')?'escreve':q('[data-a=mostra]')?'mostra':'julga'});
  if(fotosDe&&!vistos.has(t)&&t!=='segue'){vistos.add(t);await foto(fotosDe+'-'+t)}await largo(t);if(t==='fim')return i;const pt=t==='monta'||t==='escreve'?await p.textContent('#aula .mi h2'):'';
  if(t==='segue')await p.click('#aula [data-a=segue].f');
  if(t==='ops'){const c=await p.$('#aula .ops [data-v="'+(k++<erra?1:0)+'"]');await c.click();await p.locator('#aula .fb').waitFor()}
  if(t==='monta'){for(const x of pares[pt].replace(/[.,!?]/g,'').split(' '))await p.locator('#aula .pcs button:not(:disabled)').filter({hasText:new RegExp('^'+x.replace(/[$]/g,'\\$')+'$')}).first().click();await p.click('#aula [data-a=ver]');if(!await p.$('#aula footer.ce'))throw Error('monta '+pt)}
  if(t==='escreve'){await p.fill('#esc',pares[pt].toLowerCase());await p.keyboard.press('Enter');if(!await p.$('#aula footer.ce'))throw Error('escreve '+pt)}
  if(t==='mostra')await p.click('#aula [data-a=mostra]');if(t==='julga')await p.click('#aula [data-a=julga][data-v="1"]')}throw Error('aula sem fim')};
 await p.getByText('Sua primeira aula').waitFor();await foto('hoje');await p.getByRole('button',{name:'Começar aula'}).click();await foto('le');
 const n1=await faz(0,'ing');await foto('fim');assert(n1<40,'aula longa: '+n1);assert(await p.evaluate(()=>falas.length>3));
 let e=await p.evaluate(()=>B);assert.equal(e.pontos['2027-03-10'].p,15);const l1=e.trilhas.ingles['a_oi-e-tchau'];assert.equal(l1.prox,'2027-03-11');assert.equal(l1.rev,0);assert.equal(Object.values(e.sessoes)[0].app,'aula');
 await p.getByText('Você bateu a meta de hoje!').waitFor();await p.click('#aula [data-a=maisaula]');await p.locator('#aula h2',{hasText:'Eu, você'}).waitFor();
 // erro volta no fim e tira o bônus; sem internet não perde a aula
 await p.evaluate(()=>{quebra=1});await faz(1);await p.getByText('Não consegui guardar').waitFor();assert.equal((await p.evaluate(()=>B.pontos['2027-03-10'].p)),15);await p.evaluate(()=>{quebra=0});await p.click('#aula [data-a=guardaula]');await p.click('#aula [data-ja]');assert.equal((await p.evaluate(()=>B.pontos['2027-03-10'].p)),25);
 // sair no meio pede confirmação; o voltar do celular também
 await vai('a-ingles');await foto('trilha');await p.locator('#agora').click();await p.click('#aula [data-a=segue].f');await p.goBack();await p.getByText('Sair agora?').waitFor();await p.click('#aula [data-a=ficaaula]');await p.click('#aula [data-a=saiaula]');await p.click('#aula [data-ja]');await p.locator('#aula').waitFor({state:'hidden'});
 // dia seguinte: revisão e sequência
 await p.clock.setFixedTime(new Date('2027-03-11T12:00:00-03:00'));await vai('hoje');await p.getByRole('button',{name:'Revisar agora'}).click();await faz(0,'rev');await p.click('#aula [data-ja]');e=await p.evaluate(()=>B);assert.equal(e.trilhas.ingles['a_oi-e-tchau'].rev,1);assert.equal(e.trilhas.ingles['a_oi-e-tchau'].prox,'2027-03-14');await p.getByText('2 dias',{exact:true}).first().waitFor();
 // uma aula de cada tema, e todas as aulas abrem
 for(const[a,k]of[['libras','lib'],['instrumentos','vio'],['teclado','tec'],['violino','vln'],['inteligencia','int']]){await vai('a-'+a);if(a==='instrumentos')await foto('trilha-vio');await p.locator('#agora').click();if(a!=='libras')await foto(k+'-le');await faz(0,k);await p.click('#aula [data-ja]')}
 await vai('a-libras');await p.getByRole('button',{name:/^Cumprimentar e/}).click();await p.click('#aula [data-a=segue].f');await foto('sinais');assert((await p.locator('#aula .frs a').first().getAttribute('href')).endsWith('?cadastros=oi'));await faz(0,'sin');await p.click('#aula [data-ja]');
 // o botão Metrônomo e as notas não dão erro; acordes desenhados
 await vai('a-instrumentos');await p.getByRole('button',{name:/^Mi maior e a troca/}).click();await foto('acorde');assert.equal(await p.locator('.aco').count(),3);await p.click('[data-a=metro]');await p.click('[data-a=metro]');await p.click('#aula [data-a=saiaula]');
 await vai('a-teclado');await p.getByRole('button',{name:/^Sétimas/}).click();await foto('teclas');await p.locator('[data-a=toca]').first().click();await p.click('#aula [data-a=saiaula]');
 // prova: passando, o nível inteiro fica feito
 await vai('a-ingles');await p.getByRole('button',{name:'Já sei esta parte'}).first().click();await faz();await p.getByText('Nível concluído!').waitFor();await p.click('#aula [data-ja]');assert.equal(await p.evaluate(()=>Object.keys(B.trilhas.ingles).filter(k=>k.startsWith('a_')).length),15);
 // escudo: 7 dias seguidos e um dia de folga
 await p.evaluate(()=>{B.pontos={};for(let i=1;i<=9;i++)if(i!==8)B.pontos['2027-03-0'+i]={p:10};B.pontos['2027-03-10']={p:10};return claude.use('db').then(d=>d.doc('pontos/2027-03-11').set({p:5}))});await vai('metas');await p.getByText('10 dias',{exact:true}).first().waitFor();await foto('metas');await p.getByRole('button',{name:/^Forte/}).click();assert.equal(await p.evaluate(()=>B.config.diaria.alvo),30);
 assert.deepEqual(erros,[]);console.log(nome,'ok, primeira aula com',n1,'telas')}));await b.close()})().catch(e=>{console.error(e);process.exit(1)});
