// Abre o arquivo do disco, altera, salva por cima e abre de novo. Uso: node arquivo.cjs arquivo.html
const {chromium}=require('playwright'),fs=require('fs'),assert=require('assert');
const orig=fs.readFileSync(process.argv[2],'utf8'),T='/tmp/teste-arquivo.html';
(async()=>{fs.writeFileSync(T,orig);const b=await chromium.launch({executablePath:process.env.CHROME||undefined}),c=await b.newContext({viewport:{width:1100,height:800},acceptDownloads:true});
const abre=async()=>{const p=await c.newPage();p.erros=[];p.on('pageerror',e=>p.erros.push(e.message));
 await p.goto('file://'+T);return p};
let p=await abre();const nat=await p.evaluate(()=>({seguro:isSecureContext,abrir:typeof showOpenFilePicker}));console.log('no Chrome, direto do disco:',nat);assert.equal(nat.abrir,'function');
// janela de escolher arquivo, de mentira, que lê e grava no disco de verdade
await c.exposeFunction('_le',()=>fs.readFileSync(T,'utf8'));await c.exposeFunction('_gr',t=>fs.writeFileSync(T,t));
await c.addInitScript(()=>{window.showOpenFilePicker=async()=>[{requestPermission:async()=>'granted',getFile:async()=>({text:()=>_le()}),createWritable:async()=>{let x='';return{write:async t=>{x+=t},close:()=>_gr(x)}}}]});
await p.close();p=await abre();const bt=t=>p.getByRole('button',{name:t,exact:true}).first();
const assunto=async n=>{await bt('Assuntos').click();await p.locator('#tela').getByRole('button',{name:'Novo'}).click();await p.fill('#f-nome',n);await p.locator('#dlg').getByRole('button',{name:'Salvar'}).click();await p.locator('#dlg').waitFor({state:'hidden'})};
await p.locator('#abas button').first().waitFor();await bt('Assuntos').click();const ini=await p.locator('.ab:not(.tr) button').count();await assunto('Xadrez </script><b>&');
assert((await p.textContent('#sv')).includes('não salvas'));assert.equal(fs.readFileSync(T,'utf8'),orig);
await p.locator('#salvar').click();await bt('Escolher arquivo').click();await p.getByText(/Salvo às/).waitFor();
await assunto('Salva sozinho');await p.waitForTimeout(400);await p.getByText(/Salvo às/).waitFor({timeout:5000});
assert.deepEqual(p.erros,[]);await p.close();
for(let i=0;i<2;i++){p=await abre();await bt('Assuntos').click();await p.locator('.ab:not(.tr) button').nth(ini+1).waitFor();assert.equal(await p.locator('.ab:not(.tr) button').count(),ini+2);assert.equal(await p.locator('.ab:not(.tr) button>span:nth-child(2) b').nth(ini).textContent(),'Xadrez </script><b>&');assert.equal(await p.locator('script').count(),13);
 if(!i){await p.screenshot({path:'/tmp/fotos/arquivo.png'});await p.locator('#salvar').click();await bt('Escolher arquivo').click();await p.getByText(/Salvo às/).waitFor();await p.close()}}
// recupera o que não foi salvo
await assunto('Rascunho');await p.close({runBeforeUnload:false});p=await abre();await bt('Assuntos').click();await p.locator('.ab b',{hasText:'Rascunho'}).waitFor();assert((await p.textContent('#sv')).includes('Recuperei'));
// outro computador mudou o arquivo
const m=fs.readFileSync(T,'utf8');fs.writeFileSync(T,m.replace(/"rev":\d+/,'"rev":99'));const antes=fs.readFileSync(T,'utf8');
await p.locator('#salvar').click();await bt('Escolher arquivo').click();await p.getByText(/mudado em outro lugar/).waitFor();await bt('Cancelar').click();assert.equal(fs.readFileSync(T,'utf8'),antes);
await p.locator('#salvar').click();await bt('Salvar por cima').click();await p.getByText(/Salvo às/).waitFor();assert(fs.readFileSync(T,'utf8').includes('"rev":100'));
// sem a janela do Chrome (celular): baixa uma cópia que abre
await p.evaluate(()=>{delete window.showOpenFilePicker;window.showOpenFilePicker=undefined});const[d]=await Promise.all([p.waitForEvent('download'),p.locator('#salvar').click()]);
fs.copyFileSync(await d.path(),T);const e=p.erros;p=await abre();await bt('Assuntos').click();await p.locator('.ab b',{hasText:'Rascunho'}).waitFor();assert.deepEqual([...e,...p.erros],[]);
console.log('arquivo ok');await b.close()})().catch(e=>{console.error(e);process.exit(1)});
