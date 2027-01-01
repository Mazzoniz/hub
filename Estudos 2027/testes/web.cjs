// Testa o link aberto: faz aulas, fecha, abre de novo, guarda cópia e traz em outro aparelho. Uso: node web.cjs pasta-ou-endereço
const{chromium}=require('playwright'),fs=require('fs'),http=require('http'),path=require('path'),assert=require('assert'),P=process.argv[2];
const T={html:'text/html',js:'text/javascript',css:'text/css',json:'application/json',mp3:'audio/mpeg',webp:'image/webp',woff2:'font/woff2',svg:'image/svg+xml',png:'image/png'};
(async()=>{const falta=[];let srv,U=P;if(!/^https/.test(P)){srv=http.createServer((q,r)=>{const f=path.join(P,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'));if(!fs.existsSync(f)){falta.push(q.url);r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[f.split('.').pop()]||'application/octet-stream'});r.end(fs.readFileSync(f))}).listen(0);U='http://localhost:'+srv.address().port+'/'}
const b=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--autoplay-policy=no-user-gesture-required','--enable-unsafe-swiftshader']});
await Promise.all([['celular',360,740],['pc',1280,800]].map(async([n,w,h])=>{const erros=[],nova=async()=>{const c=await b.newContext({viewport:{width:w,height:h},acceptDownloads:true}),p=await c.newPage();p.setDefaultTimeout(15000);p.on('pageerror',e=>erros.push(e.message));return p};let p=await nova();
 await p.goto(U);await p.getByText('Missões de hoje').waitFor();await p.waitForTimeout(900);await p.screenshot({path:`/tmp/fotos/web-${n}.png`});
 const txt=await p.evaluate(()=>document.body.innerText);assert(!/mazoni|melhorar no que/i.test(txt));
 // aula de japonês até o fim, só com respostas certas ou pulando a escrita
 await p.evaluate(()=>{location.hash='a-japones'});await p.locator('#agora').click();
 for(let i=0;i<60&&!await p.$('.fimA');i++){for(const s of['[data-a=segue].f','.ops [data-v="0"]:not(:disabled)','[data-a=julga][data-v="1"]','[data-a=pulatraco]','[data-a=mostra]'])if(await p.$('#aula '+s)){await p.click('#aula '+s);break}await p.waitForTimeout(40)}
 await p.locator('.fimA').waitFor();await p.getByText('Aula concluída').waitFor();await p.waitForTimeout(300);await p.reload();await p.locator('#abas button').first().waitFor();const L=()=>p.evaluate(()=>JSON.parse(localStorage['estudos-2027']));let d=await L();assert(d.trilhas.japones['a_como-o-japones-funciona']);assert.equal(Object.values(d.pontos)[0].p,15);
 // segunda aba não apaga a primeira
 const q=await p.context().newPage();await q.goto(U);await q.getByText('Missões de hoje').or(q.getByText('Continue de onde parou')).first().waitFor();await q.evaluate(()=>{location.hash='metas'});await q.getByRole('button',{name:/^Forte/}).click();await q.waitForTimeout(200);d=await L();assert.equal(d.config.diaria.alvo,30);assert(d.trilhas.japones);await q.close();
 // cópia, e trazer em outro aparelho
 await p.evaluate(()=>{location.hash='assuntos'});const[dl]=await Promise.all([p.waitForEvent('download'),p.click('#copia')]);const f=`/tmp/copia-${n}.html`;await dl.saveAs(f);await p.locator('#copia').scrollIntoViewIfNeeded();await p.screenshot({path:`/tmp/fotos/web-copia-${n}.png`});
 p=await nova();await p.goto(U);await p.getByText('Missões de hoje').waitFor();await p.evaluate(()=>{location.hash='assuntos'});await p.setInputFiles('#arq',f);await p.getByText(/trazidos? do arquivo/).waitFor();d=await L();assert(d.trilhas.japones);
 // apps de ouvido e matemática abrem
 for(const a of['matematica','ouvido']){await p.locator(`[data-a=app][data-id=${a}]:visible`).last().click();await p.frameLocator('#treino iframe').locator('button').first().waitFor();await p.locator('#treino header button').click();await p.locator('#treino').waitFor({state:'hidden'})}
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert.deepEqual(erros,[]);console.log(n,'ok')}));
assert.deepEqual(falta.filter(x=>!/favicon|salvos/.test(x)),[]);await b.close();srv?.close()})().catch(e=>{console.error(e);process.exit(1)});
