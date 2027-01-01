// Aba Salvos, com dados inventados. Uso: node testes/salvos.cjs  (precisa do playwright)
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('assert');
const html=fs.readFileSync(path.join(__dirname,'../estudos.html')),src=fs.readFileSync(path.join(__dirname,'tela.cjs'),'utf8');
const falso=eval('('+/const falso=([\s\S]*?window\.claude=\{use:async\(\)=>db\}\});/.exec(src)[1]+')');
const itens=Array.from({length:70},(_,n)=>({n,id:'item'+n,c:n%2?'te':'rc',t:'Título '+n,d:n===5?'Pão de queijo':'Explicação '+n,l:n===5?['um','dois']:undefined,k:n<10?'Minha coleção':undefined,v:n===5?1:undefined}));
(async()=>{const b=await chromium.launch();
const abre=async(w,com)=>{const p=await b.newPage({viewport:{width:w,height:800}});p.er=[];p.on('pageerror',e=>p.er.push(e.message));await p.addInitScript(falso);
  await p.route('http://teste.local/**',r=>{const u=new URL(r.request().url()).pathname;if(u==='/')return r.fulfill({contentType:'text/html',body:html});if(com&&u.endsWith('salvos.json'))return r.fulfill({json:itens});if(com&&u.endsWith('audios.json'))return r.fulfill({json:[{t:'Som',a:'Alguém',m:'1:00'}]});r.fulfill({status:404,body:''})});
  await p.goto('http://teste.local/#salvos');return p};
await Promise.all([360,1280].map(async w=>{const p=await abre(w,1),c=p.locator('.sv button'),ch=t=>p.locator('.chs button',{hasText:t}).click(),bt=(n,exact)=>p.getByRole('button',{name:n,exact});
  await c.first().waitFor();assert.equal(await c.count(),30);await bt(/Mostrar mais/).click();assert.equal(await c.count(),60);
  await p.fill('#svq','pao');assert.equal(await c.count(),1);await c.click();assert.equal(await p.locator('#dlg').evaluate(d=>d.scrollTop),0);assert.equal(await p.locator('#dlg li').count(),2);assert(await p.locator('#dlg .nv').count());
  await bt('Favoritar').click();await bt('Tirar dos favoritos').waitFor();await bt('Já vi',true).click();await bt('Marcar como não visto').waitFor();await p.locator('#dlg [data-a=fecha]').click();
  assert.deepEqual(await p.evaluate(()=>B.config.salvos),{f_item5:true,v_item5:true});await p.fill('#svq','');await ch('Favoritos');assert.equal(await c.count(),1);await ch('Só no vídeo');assert.equal(await c.count(),1);await ch('Todos');
  await p.selectOption('#svk','Minha coleção');assert.equal(await c.count(),10);await ch('Áudios');assert.equal(await p.locator('#svl li').count(),1);
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert.deepEqual(p.er,[]);console.log(w,'ok')}));
const p=await abre(360,0);await p.waitForTimeout(1200);assert.equal(await p.locator('#abas button').count(),10);assert.deepEqual(p.er,[]);console.log('sem os arquivos, a aba não aparece: ok');
await b.close()})().catch(e=>{console.error(e);process.exit(1)});
