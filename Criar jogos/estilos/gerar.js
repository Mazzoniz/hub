// Gera o PDF: node gerar.js saida.pdf   (CHROME=caminho do navegador)
import http from 'http'; import fs from 'fs'; import path from 'path';
import { chromium } from 'playwright-core';
const dir = import.meta.dirname, out = process.argv[2] || 'estilos-e-ideias.pdf';
const tipos = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css', '.woff2':'font/woff2' };
const srv = http.createServer((q, r) => {
  const f = path.join(dir, decodeURIComponent(q.url.split('?')[0]));
  if (!f.startsWith(dir) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': tipos[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
}).listen(0, '127.0.0.1');
await new Promise(ok => srv.once('listening', ok));
const b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 1123, height: 794 } });
p.on('console', m => console.log(m.text())); p.on('pageerror', e => console.log('ERRO', e.message));
await p.goto(`http://127.0.0.1:${srv.address().port}/folha.html`);
await p.waitForFunction('window.pronto', null, { timeout: 300000 });
await p.pdf({ path: out, preferCSSPageSize: true, printBackground: true });
await b.close(); srv.close();
