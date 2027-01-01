// Missões do dia, roteiro do ano e gastos. Uso: node hub.cjs [pasta-das-fotos] [celular|pc|noite]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert');
const fotos=process.argv[2]||'/tmp/fotos';fs.mkdirSync(fotos,{recursive:true});
const site=fs.mkdtempSync('/tmp/hub-');require('../ferramentas/montar-apps.cjs').copia(site);fs.copyFileSync(path.join(__dirname,'../estudos.html'),site+'/index.html');
const TIPO={html:'text/html',js:'text/javascript',css:'text/css'},srv=http.createServer((q,r)=>{let f=decodeURIComponent(q.url.split('?')[0]);if(f.endsWith('/'))f+='index.html';f=path.join(site,f);if(!f.startsWith(site)||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':TIPO[f.split('.').pop()]||'application/octet-stream'});r.end(fs.readFileSync(f))});
const falso=()=>{if(parent!==window)return;const B=JSON.parse(localStorage.B||'null')||{assuntos:{ingles:{nome:'Inglês',cor:1,ordem:.1},libras:{nome:'Libras',cor:2,ordem:.2},japones:{nome:'Japonês',cor:4,ordem:.3},inteligencia:{nome:'Ficar mais inteligente',cor:0,ordem:1},instrumentos:{nome:'Violão',cor:3,ordem:2},teclado:{nome:'Teclado',cor:5,ordem:3},violino:{nome:'Violino',cor:6,ordem:4},melhorar:{nome:'Melhorar no que já sei',cor:2,ordem:5},matematica:{nome:'Matemática',cor:7,ordem:6}}},L=[];B.config??={perfil:{nome:'Teste'}};let n=0;
 const snap=c=>({docs:Object.entries(B[c]||{}).map(([id,d])=>({id,exists:true,data:()=>d})),metadata:{fromCache:false}}),av=c=>{localStorage.B=JSON.stringify(B);L.filter(l=>l.c===c).forEach(l=>l.f(snap(c)))};window.B=B;
 const doc=p=>{const[c,id]=p.split('/');return{id,set:async d=>{(B[c]??={})[id]=d;av(c)},update:async d=>{if(!B[c]?.[id])throw{code:'invalid_argument'};B[c][id]={...B[c][id],...d};av(c)},delete:async()=>{delete B[c]?.[id];av(c)}}};
 const db={doc,collection:c=>({add:async d=>{const r=doc(c+'/n'+ ++n);await r.set(d);return r},onSnapshot:f=>{L.push({c,f});setTimeout(()=>f(snap(c)),5)}})};window.claude={use:async k=>k==='db'?db:null}};
const igual=()=>{const h=fs.readFileSync(path.join(__dirname,'../estudos.html'),'utf8'),g=fs.readFileSync(path.join(__dirname,'../../Softwares/Controle de Gastos.html'),'utf8'),a=JSON.parse(/const GCAT=(\[\[.*?\]\])/.exec(h)[1]),b=JSON.parse(/const CATEGORIAS = (\[\[.*?\]\]);/.exec(g)[1]);assert.deepEqual(a,b,'categorias diferentes do programa')};
(async()=>{igual();await new Promise(r=>srv.listen(0,r));const U='http://localhost:'+srv.address().port+'/',b=await chromium.launch({executablePath:process.env.CHROME||undefined});
for(const[nome,w,h,tema]of[['celular',360,740,'light'],['pc',1280,800,'light'],['noite',390,844,'dark']].filter(x=>!process.argv[3]||x[0]===process.argv[3])){
 const p=await b.newPage({viewport:{width:w,height:h},colorScheme:tema,timezoneId:'America/Sao_Paulo'}),er=[];p.on('pageerror',e=>er.push(e.message));p.setDefaultTimeout(8000);
 await p.clock.install({time:new Date('2027-01-01T20:00:00-03:00')});await p.addInitScript(falso);await p.goto(U);
 const bt=(t,o={})=>p.getByRole('button',{name:t,exact:true,...o}).first(),B=()=>p.evaluate(()=>B),larga=async q=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),nome+' passa da largura: '+q),
  foto=async(n,f=true)=>{await larga(n);await p.clock.runFor(1500);await p.waitForTimeout(700);await p.screenshot({path:`${fotos}/${nome}-${n}.png`,fullPage:f})},
  menu=async n=>{const x=p.locator('#abas button',{hasText:n});if(await x.isVisible())await x.click();else{await bt('Mais').click();await p.locator('.maisg button',{hasText:n}).click()}},
  tot=()=>p.locator('.mis .ring b').textContent();
 await p.getByText('Missões de hoje').waitFor();assert.equal(await tot(),'0/3');await foto('m0');
 const mis=await p.locator('.mis li').allTextContents();assert(/Gênesis 1/.test(mis[0])&&/obrigatória/.test(mis[0]),mis[0]);assert(/Libras/.test(mis[1])&&/Violão/.test(mis[2]),mis.join());
 if(nome!=='pc'){const ro=await p.locator('#abas button:visible').allTextContents();assert.deepEqual(ro,['Hoje','Assuntos','Bíblia','Gastos','Mais'])}
 for(const x of await p.$$eval('.mis button,.mis a,#abas button',l=>l.filter(e=>e.offsetWidth).map(e=>[e.offsetWidth,e.offsetHeight,e.textContent])))assert(x[0]>=44&&x[1]>=44,'alvo pequeno '+x);
 // Bíblia e missão à mão
 await p.locator('.mis .bi .ck').click();await p.waitForFunction(()=>document.querySelector('.mis .ring b').textContent==='1/3');assert((await B()).biblia.gen.c1==='2027-01-01');
 await p.locator('.mis li').nth(2).locator('.ck').click();await p.getByText('Bíblia em dia. Falta 1 missão.').waitFor();assert.equal((await B()).config.missoes.f_20270101,'instrumentos');
 await p.locator('.mis li').nth(2).locator('.ck').click();await p.getByText('Faltam 2 missões').waitFor();await p.locator('.mis li').nth(2).locator('.ck').click();await p.getByText('Falta 1 missão').waitFor();
 // a aula conta sozinha
 await p.evaluate(()=>claude.use('db').then(d=>d.doc('sessoes/aula-libras-2027-01-01').set({assunto:'libras',min:6,dia:'2027-01-01',nota:'Aulas',app:'aula'})));await p.getByText('Tudo feito por hoje.').waitFor();await foto('m1',false);
 await p.locator('.mis li').nth(1).locator('.ck').click();await p.getByText('já conta pelo estudo').waitFor();
 // mais uma e trocar
 await bt('Mais uma missão').click();await p.locator('.esc2 button',{hasText:'Inglês'}).click();await foto('ajusta',false);await bt('Salvar').click();await p.waitForFunction(()=>document.querySelector('.mis .ring b').textContent==='3/4');assert.equal((await B()).config.missoes.t_20270101,'ingles,libras,instrumentos');
 await bt('Trocar missões').click();await bt('Voltar ao roteiro').click();await p.waitForFunction(()=>document.querySelector('.mis .ring b').textContent==='3/3');
 // começar pela missão abre a aula
 // roteiro
 await p.locator('.atl button',{hasText:'Roteiro'}).click();await p.getByText('O plano de janeiro').waitFor();await foto('roteiro');let aulas=0,cap=0;const por={};
 for(let m=0;m<12;m++){await p.locator('.meses button').nth(m).click();await larga('mes'+m);assert.equal(await p.locator('.rot li').count(),new Date(2027,m+1,0).getDate());for(const x of await p.$$eval('.gd section:first-child li',l=>l.map(e=>e.textContent))){const n=+(/(\d+) aulas? novas?/.exec(x)?.[1]||0);aulas+=n;if(n)(por[x.replace(/\d+ aula.*/,'')]??=[]).push((m+1)+':'+n)}}
 assert.equal(aulas,226,'o roteiro precisa caber todas as aulas');await foto('roteiro-dez');
 // dia seguinte: missões novas, o que passou não acumula
 await p.clock.setFixedTime(new Date('2027-01-04T08:00:00-03:00'));await p.reload();await p.getByText('Missões de hoje').waitFor();assert.equal(await tot(),'0/3');const s=await p.locator('.mis li').allTextContents();assert(/Inglês/.test(s[1])&&/Violão/.test(s[2]),s.join());await p.getByText('2 dias de leitura ficaram para trás').waitFor();await foto('m4');
 await p.locator('.mis li').nth(1).locator('.ir').click();await p.locator('#aula').waitFor();await p.getByRole('button',{name:'Sair da aula'}).click();if(await p.locator('#aula').isVisible())await p.locator('#aula button',{hasText:/Sair/}).last().click();
 // gastos
 await menu('Gastos');await p.getByText('Já usa o Controle de Gastos?').waitFor();await foto('g0');
 await bt('Novo gasto').click();await bt('Salvar').click();await p.getByText('maior que zero').waitFor();await p.fill('#f-valor','1.234,56');await p.locator('#gf button',{hasText:'Mercado'}).click();await p.locator('#gf button',{hasText:'Débito'}).click();await foto('g-form',false);await bt('Salvar').click();await p.locator('#dlg').waitFor({state:'hidden'});
 const G=async()=>JSON.parse((await B()).config['app-gastos'].valor);let g=await G();assert.deepEqual(g.meses['2027-01'].gastos,[{categoria:'🧺 Mercado',forma:'Débito',valor:1234.56,data:'2027-01-04'}]);
 await p.locator('.gcd button',{hasText:'Entrou dinheiro'}).click();await p.fill('#f-valor','3000');await p.fill('#f-nome','Salário <b>');await bt('Salvar').click();await p.locator('#dlg').waitFor({state:'hidden'});assert((await p.textContent('.gcd .gv')).includes('1.765,44'));
 await p.getByRole('button',{name:'Editar',exact:true}).first().click();await p.fill('#f-valor','34,56');await bt('Salvar').click();await p.locator('#dlg').waitFor({state:'hidden'});assert((await p.textContent('.gcd .gv')).includes('2.965,44'));
 // o que entra pelo Resumo aparece na planilha, e o que muda na planilha volta
 const pl=p.frameLocator('#treino iframe'),ab=async n=>{await p.locator(await p.locator('#treino').isVisible()?'#treino .gab button':'#tela .gab button',{hasText:n}).click();await p.waitForTimeout(700)},vals=()=>pl.locator('tr:not(.new) input[data-f=valor]').evaluateAll(l=>l.map(x=>x.value).join('|'));
 await ab('Mês');await pl.locator('table.t').waitFor();assert((await vals()).includes('34,56'),'Resumo > Mês: '+await vals());assert((await pl.locator('.sobra .big').textContent()).includes('2.965,44'));
 const cel=pl.locator('tr:not(.new) input[data-f=valor]').first();await cel.fill('50,00');await cel.press('Tab');const nl=pl.locator('tr.new input[data-f=valor]').first();await nl.fill('25');await nl.press('Tab');await p.waitForTimeout(200);
 await ab('Resumo');await p.locator('#treino').waitFor({state:'hidden'});const rs=await p.textContent('.gcd .gv');assert(rs.includes('2.925,00'),'Mês > Resumo: '+rs);assert.deepEqual((await G()).meses['2027-01'].gastos.map(x=>+x.valor),[50,25]);
 await bt('Novo gasto').click();await p.fill('#f-valor','5');await bt('Salvar').click();await p.locator('#dlg').waitFor({state:'hidden'});await ab('Mês');await pl.locator('table.t').waitFor();assert((await pl.locator('.sobra .big').textContent()).includes('2.920,00'),'segunda ida');
 await pl.locator('.ltabs button,.tabs button,[role=tab]').filter({hasText:'Entradas'}).first().click();await p.waitForTimeout(200);assert((await vals()).includes('3.000,00'),'entrada: '+await vals());
 await menu('Hoje');await p.getByText('Missões de hoje').waitFor();await menu('Gastos');await p.reload();await menu('Gastos');await p.waitForTimeout(400);assert((await p.textContent('.gcd .gv')).includes('2.920,00'),'depois de recarregar');
 // backup do programa, com parcela e mês que começa no dia 5
 const k='2027-01',bk={config:{nome:'Teste',metaNome:'m',metaValor:100,reservaMeta:0,diaInicio:5},notas:'',guardado:0,meses:{[k]:{entradas:[{recebido:true,nome:'a',valor:2000}],gastos:[{categoria:'🍔 Restaurante',forma:'Crédito',valor:100,data:'2027-01-06'},{categoria:'⛽ Gasolina',forma:'Pix / Dinheiro',valor:150.5,data:'2027-01-07'}],contas:[{nome:'Internet',planejado:99.9,valor:99.9,pago:false}],reservas:[{nome:'r',tipo:'Meta',valor:200}]}},blocos:[{id:'x',nome:'15',salario:{},salarioAtual:2000,itens:[{id:'c',nome:'Celular',valores:{'2026-12':50,'2027-01':50,'2027-02':50},pagos:{}}]}]};
 await p.setInputFiles('#arqg',{name:'x.json',mimeType:'application/json',buffer:Buffer.from('{"a":1}')});await p.getByText('não é um backup').waitFor();
 await p.setInputFiles('#arqg',{name:'x.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(bk))});await p.getByText('Seu controle está aqui').waitFor();
 assert((await p.textContent('.nm')).includes('Dezembro'),'4/1 é do mês que começa em 5/12');await p.getByRole('button',{name:'Próximo mês'}).click();await p.getByText('Internet').waitFor();
 await p.getByRole('button',{name:'Puxar 1 parcela deste mês'}).click();await p.getByText('Celular 2/3').waitFor();await p.getByLabel('Paga: Internet').click();await p.waitForFunction(()=>document.querySelector('.gcd .gv').textContent.includes('1.549,60'));await foto('g1');
 // o programa inteiro mostra o mesmo saldo, e o que muda lá volta
 const gt=async n=>{await p.locator(await p.locator('#treino').isVisible()?'#treino .gab button':'#tela .gab button',{hasText:n}).click();await p.waitForTimeout(700)};await gt('Mês');const f=p.frameLocator('#treino iframe');await f.locator('.sobra .big').waitFor();assert((await f.locator('.sobra .big').textContent()).includes('1.549,60'),await f.locator('.sobra .big').textContent());
 const ft=async n=>{await p.waitForTimeout(400);const q=p.frames().find(x=>x!==p.mainFrame());assert(await q.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),nome+' programa largo: '+n);await p.screenshot({path:`${fotos}/${nome}-gp-${n}.png`})};await ft('mes');assert(await p.locator('#abas button',{hasText:'Gastos'}).getAttribute('aria-current')==='true');
 await f.locator('.list-head').scrollIntoViewIfNeeded();await f.locator('table.t').evaluate(e=>e.scrollIntoView());await ft('lista');
 await gt('Parcelas');await f.locator('.g input').first().waitFor();await ft('parc');await gt('Painel');await f.locator('.dash-head').waitFor();await ft('dash');await gt('Ajustes');await f.locator('.cfg').waitFor();await ft('inicio');await gt('Mês');await f.locator('table.t').waitFor();
 const nv=f.locator('tr.new input[data-f=valor]').first();await nv.fill('10');await nv.press('Tab');await gt('Resumo');await p.locator('#treino').waitFor({state:'hidden'});g=await G();assert.equal(g.meses[k].gastos.length,3);assert.equal(Object.keys((await B()).sessoes).filter(x=>x.includes('gastos')).length,0);
 await menu('Hoje');await p.getByText('Missões de hoje').waitFor();await foto('m5');await menu('Metas');await p.getByText('Tempo por semana').waitFor();await larga('metas');if(nome!=='pc'){await p.evaluate(()=>scrollTo(0,0));await bt('Mais').click();await foto('mais',false);await p.locator('.maisg button',{hasText:'Roteiro'}).click();await p.getByText('O plano de janeiro').waitFor()}
 assert.deepEqual(er,[]);console.log(nome,'ok');await p.close()}
await b.close();srv.close()})().catch(e=>{console.error(e);process.exit(1)});
