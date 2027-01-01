// Faz aulas de verdade, de todos os temas, com um banco de mentira. Uso: node aulas.cjs [pasta-das-fotos] [celular|pc|noite] [japones]
const{chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('assert');
const fotos=process.argv[2]||'/tmp/fotos';fs.mkdirSync(fotos,{recursive:true});const html=fs.readFileSync(path.join(__dirname,'../estudos.html'),'utf8').replace('async function termina(){','window.T={get A(){return A},set A(v){A=v},TRA,pals};async function termina(){');
const falso=()=>{const B={assuntos:Object.fromEntries([['ingles','Inglês',5],['libras','Libras',6],['instrumentos','Violão',0],['teclado','Teclado',4],['violino','Violino',2],['inteligencia','Ficar mais inteligente',1],['matematica','Matemática',7],['japones','Japonês',8]].map(([i,n,c],k)=>[i,{nome:n,cor:c,ordem:k}]))},L=[];window.B=B;window.falas=[];let n=0;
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
 const pares=Object.fromEntries(html.match(/^= .*$/gm).filter(l=>/[ぁ-ヿ]/.test(l)===(process.argv[4]==='japones')).map(l=>l.slice(2).split(' | ').reverse()));
 const faz=async(erra=0,fotosDe=0)=>{const vistos=new Set();let k=0;for(let i=0;i<120;i++){const t=await p.evaluate(()=>{const q=s=>!!document.querySelector('#aula '+s);return q('.fimA')?'fim':q('footer:not(.ce,.er) [data-a=vetraco]')?'traca':q('[data-a=segue].f')?'segue':q('.ops')?'ops':q('.pcs')?'monta':q('#esc')?'escreve':q('[data-a=mostra]')?'mostra':'julga'});
  if(fotosDe&&!vistos.has(t)&&t!=='segue'){vistos.add(t);await foto(fotosDe+'-'+t)}await largo(t);if(t==='fim')return i;const pt=t==='monta'||t==='escreve'?await p.textContent('#aula .mi h2'):'';
  if(t==='traca'){await p.waitForFunction(()=>!document.querySelector('#aula .mi').getAnimations().length);const c=await p.evaluate(()=>T.A.fila[T.A.i].c),n=await p.evaluate(()=>T.A.fila[T.A.i].t);if(erra&&!n&&k++<erra){const b=await p.locator('#tr').boundingBox();await p.mouse.move(b.x+b.width*.9,b.y+b.height*.95);await p.mouse.down();await p.mouse.move(b.x+b.width*.95,b.y+b.height*.7);await p.mouse.up();assert.equal(await p.evaluate(()=>T.A.fila[T.A.i].t),0)}
   for(const pts of await p.evaluate(([c,n])=>{const r=document.getElementById('tr').getBoundingClientRect(),e=document.createElementNS('http://www.w3.org/2000/svg','path');return T.TRA[c].slice(n).map(d=>{e.setAttribute('d',d);return amostra(e,9).map(([x,y])=>[r.left+(x+3)/109*r.width,r.top+(y-3)/109*r.height])})},[c,n])){await p.mouse.move(...pts[0]);await p.mouse.down();for(const q of pts.slice(1))await p.mouse.move(...q);await p.mouse.up()}
   if(!await p.$('#aula footer.ce'))throw Error('traço '+c);await p.click('#aula [data-a=segue].f');continue}
  if(t==='segue')await p.click('#aula [data-a=segue].f');
  if(t==='ops'){const c=await p.$('#aula .ops [data-v="'+(k++<erra?1:0)+'"]');await c.click();await p.locator('#aula .fb').waitFor()}
  if(t==='monta'){for(const x of await p.evaluate(s=>T.pals(s),pares[pt])){const i=await p.evaluate(x=>{const s=T.A.fila[T.A.i];return s.ex.findIndex((w,i)=>w===x&&!s.esc.includes(i))},x);await p.click('#aula .pcs [data-v="'+i+'"]')};await p.click('#aula [data-a=ver]');if(!await p.$('#aula footer.ce'))throw Error('monta '+pt)}
  if(t==='escreve'){await p.fill('#esc',pares[pt].toLowerCase());await p.keyboard.press('Enter');if(!await p.$('#aula footer.ce'))throw Error('escreve '+pt)}
  if(t==='mostra')await p.click('#aula [data-a=mostra]');if(t==='julga')await p.click('#aula [data-a=julga][data-v="1"]')}throw Error('aula sem fim')};
 if(process.argv[4]==='japones'){
 // japonês: letras com erro de traço, kanji, frases com leitura em cima, revisão de memória e prova
 await p.locator('#abas button').first().waitFor();await vai('a-japones');await foto('trilha-jap');await p.getByRole('button',{name:/^As vogais/}).click();await p.click('#aula [data-a=segue].f');await foto('letras');await faz(1);await p.click('#aula [data-ja]');
 await p.getByRole('button',{name:/^As vogais/}).click();await faz(0,'jrev');await p.click('#aula [data-ja]');await p.getByRole('button',{name:/^Dias da semana 1/}).click();await p.click('#aula [data-a=segue].f');await foto('kanji');const nk=await faz(0,'kan');await p.click('#aula [data-ja]');assert(nk<50,'aula longa: '+nk);
 await p.getByRole('button',{name:/^Descrever/}).click();await foto('jle');await p.click('#aula [data-a=segue].f');await foto('jfr');await faz(0,'jf');await p.click('#aula [data-ja]');
 for(const i of[0,3]){await p.locator('.un').nth(i).locator('.no.pv').click();await faz();await p.getByText('Nível concluído!').waitFor();await p.click('#aula [data-ja]')}
 // a conferência da escrita: aceita traço um pouco torto; recusa ao contrário
 const tr=await p.evaluate(()=>{const e=document.createElementNS('http://www.w3.org/2000/svg','path');let n=0,bom=0,inv=0;const l=[],dist2=q=>Math.hypot(q[0][0]-q.at(-1)[0],q[0][1]-q.at(-1)[1])>=12;for(const c in T.TRA)T.TRA[c].forEach((d,i)=>{e.setAttribute('d',d);const q=amostra(e,12),L=e.getTotalLength();n++;if(tracoOk(q.map(([x,y],i)=>[x+6+(i%2)*2,y-6]),d))bom++;else l.push(c+i);if(L>14&&dist2(q)&&tracoOk([...q].reverse(),d))inv++;});return{n,bom,inv,l}});if(nome==='pc')console.log('traços',JSON.stringify(tr));assert(tr.bom===tr.n&&tr.inv===0);
 // toda aula do curso monta seus passos, e todo exercício tem três opções diferentes
 assert.deepEqual(await p.evaluate(()=>{const C=curso('japones'),r=[];T.A={C};for(const a of C.l)for(const m of['','rev'])for(const s of passosA(C,a,m))if(s.k==='mc'&&new Set(s.o).size<3)r.push(a.t+' '+s.p);T.A=null;return r}),[]);
 assert.deepEqual(erros,[]);return console.log(nome,'japonês ok, aula de kanji com',nk,'telas')}
 await p.getByText('Missões de hoje').waitFor();await foto('hoje');await p.locator('.du2 [data-a=aula][data-k=ingles]').click();await foto('le');
 const n1=await faz(0,'ing');await foto('fim');assert(n1<40,'aula longa: '+n1);assert(await p.evaluate(()=>falas.length>3));
 let e=await p.evaluate(()=>B);assert.equal(e.pontos['2027-03-10'].p,15);const l1=e.trilhas.ingles['a_oi-e-tchau'];assert.equal(l1.prox,'2027-03-11');assert.equal(l1.rev,0);assert.equal(Object.values(e.sessoes)[0].app,'aula');
 await p.getByText('Você bateu a meta de hoje!').waitFor();await p.click('#aula [data-a=maisaula]');await p.locator('#aula h2',{hasText:'Eu, você'}).waitFor();
 // erro volta no fim e tira o bônus; sem internet não perde a aula
 await p.evaluate(()=>{quebra=1});await faz(1);await p.getByText('Não consegui guardar').waitFor();assert.equal((await p.evaluate(()=>B.pontos['2027-03-10'].p)),15);await p.evaluate(()=>{quebra=0});await p.click('#aula [data-a=guardaula]');await p.click('#aula [data-ja]');assert.equal((await p.evaluate(()=>B.pontos['2027-03-10'].p)),25);
 // sair no meio pede confirmação; o voltar do celular também
 await vai('a-ingles');await foto('trilha');await p.locator('#agora').click();await p.click('#aula [data-a=segue].f');await p.goBack();await p.getByText('Sair agora?').waitFor();await p.click('#aula [data-a=ficaaula]');await p.click('#aula [data-a=saiaula]');await p.click('#aula [data-ja]');await p.locator('#aula').waitFor({state:'hidden'});
 // dia seguinte: revisão e sequência
 await p.clock.setFixedTime(new Date('2027-03-11T12:00:00-03:00'));await vai('hoje');await p.getByRole('button',{name:/^Revisar: Oi/}).first().click();await faz(0,'rev');await p.click('#aula [data-ja]');e=await p.evaluate(()=>B);assert.equal(e.trilhas.ingles['a_oi-e-tchau'].rev,1);assert.equal(e.trilhas.ingles['a_oi-e-tchau'].prox,'2027-03-14');await p.getByText('2 dias',{exact:true}).first().waitFor();
 // uma aula de cada tema, e todas as aulas abrem
 for(const[a,k]of[['libras','lib'],['instrumentos','vio'],['teclado','tec'],['violino','vln'],['inteligencia','int'],['japones','jap']]){await vai('a-'+a);if(a==='instrumentos')await foto('trilha-vio');await p.locator('#agora').click();if(a!=='libras')await foto(k+'-le');await faz(0,k);await p.click('#aula [data-ja]')}
 await vai('a-libras');await p.getByRole('button',{name:/^Cumprimentar e/}).click();await p.click('#aula [data-a=segue].f');await foto('sinais');assert((await p.locator('#aula .frs a').first().getAttribute('href')).endsWith('?cadastros=oi'));await faz(0,'sin');await p.click('#aula [data-ja]');
 // o botão Metrônomo e as notas não dão erro; acordes desenhados
 await vai('a-instrumentos');await p.getByRole('button',{name:/^Mi maior e a troca/}).click();await foto('acorde');assert.equal(await p.locator('.aco').count(),3);await p.click('[data-a=metro]');await p.click('[data-a=metro]');await p.click('#aula [data-a=saiaula]');
 await vai('a-teclado');await p.getByRole('button',{name:/^Sétimas/}).click();await foto('teclas');await p.locator('[data-a=toca]').first().click();await p.click('#aula [data-a=saiaula]');
 // prova: passando, o nível inteiro fica feito
 await vai('a-ingles');await p.getByRole('button',{name:'Já sei esta parte'}).first().click();await faz();await p.getByText('Nível concluído!').waitFor();await p.click('#aula [data-ja]');assert.equal(await p.evaluate(()=>Object.keys(B.trilhas.ingles).filter(k=>k.startsWith('a_')).length),15);
 // escudo: 7 dias seguidos e um dia de folga
 await p.evaluate(()=>{B.pontos={};for(let i=1;i<=9;i++)if(i!==8)B.pontos['2027-03-0'+i]={p:10};B.pontos['2027-03-10']={p:10};return claude.use('db').then(d=>d.doc('pontos/2027-03-11').set({p:5}))});await vai('metas');await p.getByText('10 dias',{exact:true}).first().waitFor();await foto('metas');await p.getByRole('button',{name:/^Forte/}).click();assert.equal(await p.evaluate(()=>B.config.diaria.alvo),30);
 assert.deepEqual(erros,[]);console.log(nome,'ok, primeira aula com',n1,'telas')}));await b.close()})().catch(e=>{console.error(e);process.exit(1)});
