// Gera as imagens dos objetos 3D (site/objetos/*.webp). Rode depois de mudar site/js/objetos.js:
//   node ferramentas/gerar-imagens.cjs [nomes,separados]      (precisa do playwright e do Chrome instalados)
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const raiz = path.join(__dirname, '..', 'site'), tipos = { '.js': 'text/javascript', '.woff2': 'font/woff2', '.css': 'text/css' };
(async () => {
  const srv = http.createServer((q, r) => {
    const u = decodeURIComponent(q.url.split('?')[0]);
    if (u === '/') { r.setHeader('content-type', 'text/html'); return r.end('<style>@font-face{font-family:"Bagel Fat One";src:url(fontes/titulo.woff2)}</style><canvas id="palco"></canvas>'); }
    const f = path.join(raiz, u); if (!f.startsWith(raiz) || !fs.existsSync(f)) { r.statusCode = 404; return r.end(); }
    r.setHeader('content-type', tipos[path.extname(f)] || 'application/octet-stream'); fs.createReadStream(f).pipe(r);
  }).listen(0);
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage(); p.on('pageerror', e => console.error(e.message)); await p.goto(`http://localhost:${srv.address().port}/`);
  fs.mkdirSync(path.join(raiz, 'objetos'), { recursive: true });
  for (const [id, a] of Object.entries({ inicio: 1, ideia: 1, equiv: 1, comparar: 1, somar: .75, multiplicar: 1, converter: 0, porcento: 1, variacao: 0, razao: 1, regra3: 0, termometro: 0, cubo: 1, plano: 1, angulo: .6, pitagoras: 1, ladrilho: 1, media: 0, dado: 0, aneis: 1, parabola: .5, dobra: 1, roda: 0, solidos: 0, combina: 1, sino: 1, helice: 1, relogio: 0, pascal: 1, onda: 1, tangente: 0, matriz: 0, area: 1, cafe: 0, morro: .6, grafo: 1 }).filter(([id]) => !process.argv[2] || process.argv[2].split(',').includes(id))) {
    const d = await p.evaluate(async ([id, a]) => (await import('./js/palco.js')).retrato(id, 480, a), [id, a]);
    const buf = Buffer.from(d.split(',')[1], 'base64'); fs.writeFileSync(path.join(raiz, 'objetos', id + '.webp'), buf); console.log(id, buf.length);
  }
  await b.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
