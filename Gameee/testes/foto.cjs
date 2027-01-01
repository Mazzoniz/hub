// node testes/foto.cjs <url> <saida.png> [largura altura]
const { chromium } = require('/opt/node-tools/node_modules/playwright');
(async () => { const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] }); const p = await b.newPage({ deviceScaleFactor: +process.argv[6] || 1, viewport: { width: +process.argv[4] || 1200, height: +process.argv[5] || 800 } });
  p.on('console', (m) => console.log(m.text())); p.on('pageerror', (e) => console.log('ERRO', e.message)); await p.goto(process.argv[2]); await p.waitForTimeout(1500); await p.screenshot({ path: process.argv[3], fullPage: true }); await b.close(); })();
