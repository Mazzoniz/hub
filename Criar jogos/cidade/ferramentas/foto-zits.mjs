import http from 'http'; import fs from 'fs'; import path from 'path'; import { chromium } from 'playwright-core';
// Fotografa os 45 Zits em um instante de um movimento. Uso: node ferramentas/foto-zits.mjs saida.png "f=1,2,3&n=0" 2.5,3.05 1800 1000  (n: 0 a 3, guarda, esquiva, dor, queda, festa, anda)
const [,, out, query, ts='1', W='1600', H='1000'] = process.argv, D=path.join(import.meta.dirname,'..');
const s = http.createServer((q,r)=>{ const u=decodeURIComponent(q.url.split('?')[0]); fs.readFile(path.join(D,u),(e,b)=>{ r.writeHead(e?404:200,{'content-type':u.endsWith('html')?'text/html':u.endsWith('js')?'text/javascript':'application/octet-stream'}); r.end(b); }); }).listen(0);
const b = await chromium.launch({ executablePath:process.env.CHROME||'/usr/bin/google-chrome', args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport:{width:+W,height:+H}, deviceScaleFactor:1 });
p.on('pageerror',e=>console.log('ERRO',e.message)); p.on('console',m=>{ if(m.type()==='error'||/shader|WebGL.*error/i.test(m.text())) console.log(m.text().slice(0,900)); });
await p.goto(`http://127.0.0.1:${s.address().port}/zits.html?parado&${query}`); await p.waitForFunction('window.pronto',null,{timeout:40000}); let a=0,i=0;
for (const t of ts.split(',').map(Number)) { await p.evaluate(d=>roda(d), t-a); a=t; await p.screenshot({path: ts.includes(',')? out.replace('.png',`-${i}.png`):out}); i++; }
await b.close(); s.close();
