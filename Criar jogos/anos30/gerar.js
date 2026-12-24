// Gera o PDF: CHROME=<navegador> node gerar.js saida.pdf
import http from 'http'; import fs from 'fs'; import path from 'path'; import { chromium } from 'playwright-core';
const dir = import.meta.dirname, out = process.argv[2] || 'anos30.pdf', folha = process.argv[3] || 'folha.html', tipos = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const f = path.join(dir, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(dir) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': tipos[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0, '127.0.0.1');
await new Promise(ok => srv.once('listening', ok));
const b = await chromium.launch({ executablePath: process.env.CHROME }); const p = await b.newPage({ viewport: { width: 1123, height: 900 }, deviceScaleFactor: 2.4 });
p.on('pageerror', e => console.log('ERRO', e.message)); await p.goto(`http://127.0.0.1:${srv.address().port}/${folha}`); await p.waitForFunction('window.pronto');
// Os desenhos viram imagem (os filtros de tinta não passam bem para o PDF); os textos continuam texto.
await p.addStyleTag({ content: '.foto .t{visibility:hidden}' }); await p.evaluate(() => document.body.classList.add('foto'));
const n = await p.locator('svg.arte').count(), fotos = [];
for (let i = 0; i < n; i++) { const a = p.locator('svg.arte').nth(i), sol = await a.evaluate(e => e.classList.contains('solta')); const q = await a.screenshot(sol ? { type: 'png', omitBackground: true } : { type: 'jpeg', quality: 88 }); fotos.push(`data:image/${sol ? 'png' : 'jpeg'};base64,` + q.toString('base64')); }
await p.evaluate(async fs => { const l = [...document.querySelectorAll('svg.arte')]; for (let i = 0; i < l.length; i++) { const m = new Image(); m.className = l[i].getAttribute('class'); m.src = fs[i]; await m.decode(); l[i].replaceWith(m); } document.body.classList.remove('foto'); if (window.depois) await window.depois(); }, fotos);
await p.pdf({ path: out, preferCSSPageSize: true, printBackground: true }); await b.close(); srv.close();
