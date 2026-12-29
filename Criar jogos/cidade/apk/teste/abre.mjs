// Abre o jogo numa tela de celular e exige que a cidade apareça, a rua ande e nenhum arquivo falte. Uso: node abre.mjs <endereço> [foto.png]
import { createRequire } from 'module';
const { chromium, devices } = createRequire(import.meta.url)('playwright');
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await (await b.newContext({ ...devices['Pixel 7'], deviceScaleFactor: 1 })).newPage(), erros = [];
p.on('pageerror', e => erros.push(e.message)); p.on('console', m => m.type() === 'error' && erros.push(m.text())); p.on('response', r => r.status() >= 400 && !r.url().endsWith('favicon.ico') && erros.push('faltou ' + r.url()));
const espera = f => p.waitForFunction(f, null, { timeout: 60000 }).catch(() => erros.push('não chegou: ' + f));
await p.goto(process.argv[2]); await espera(() => !document.querySelector('#carga'));
if (!erros.length) { await espera(() => document.querySelector('#moedas b').textContent !== '0'); await p.waitForTimeout(3000); }
if (process.argv[3] || process.env.FOTO) await p.screenshot({ path: process.argv[3] || process.env.FOTO });
console.log(erros.length ? 'NÃO ABRIU: ' + erros.join(' | ') : 'o jogo abriu na tela de celular, sem erro'); await b.close(); process.exit(erros.length ? 1 : 0);
