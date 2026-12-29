// Lista de exercícios pronta para imprimir, com questões novas a cada vez e as respostas resolvidas no fim.
//   node lista.mjs assuntos                                   o que existe
//   node lista.mjs gera somar,porcento,regra3 12 lista.html   12 questões misturando os assuntos (abra e imprima, ou veja o PDF)
//   node lista.mjs gera base 20 lista.html [--semente 7] [--titulo "Prova 1"]     um nível inteiro: base, fundamental, medio, ita, aplicada
//   node lista.mjs confere                                    refaz as contas de milhares de questões do site
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process'; import { fileURLToPath, pathToFileURL } from 'node:url';
const sai = m => { console.error(m); process.exit(1); }, AQUI = fileURLToPath(import.meta.url), arg = process.argv.slice(2), op = n => { const i = arg.indexOf('--' + n); return i < 0 ? undefined : arg.splice(i, 2)[1]; };
const titulo = op('titulo') || 'Lista de exercícios', semente = +(op('semente') || Date.now() % 1e6), [acao, quais, n, saida] = arg;
let R; for (const ini of [process.env.HUB, path.dirname(AQUI), process.cwd(), 'C:/Outros/Claude Code']) for (let d = ini && path.resolve(ini); d && !R; d = path.dirname(d)) { if (fs.existsSync(path.join(d, 'Site de Matematica/site'))) R = path.join(d, 'Site de Matematica'); if (d === path.dirname(d)) break; }
if (!R) sai('Não achei "Site de Matematica". Defina HUB com o caminho do hub.');
const mod = f => import(pathToFileURL(path.join(R, 'site/js', f)).href);
const { MODELOS, gerar } = await mod('questoes.js'), { NIVEIS, habsDe } = await mod('niveis.js'), { HABS } = await mod('conteudo.js'), { texto, tex, esc } = await mod('formula.js'), { decimal, sorteio } = await mod('conta.js'), nome = h => HABS.find(x => x.id === h)?.nome || h;
if (acao === 'assuntos') for (const v of NIVEIS.filter(v => v.mods.length)) console.log(`\n${v.id} (${v.nome})\n` + habsDe(v).map(h => `  ${h.padEnd(13)} ${nome(h)}`).join('\n'));
else if (acao === 'confere') process.exit(spawnSync('npm', ['test'], { cwd: R, stdio: 'inherit', shell: process.platform === 'win32' }).status);
else if (acao === 'gera') {
  const T = +n; if (!quais || !(T >= 1 && T <= 100) || !saida) sai('Uso: node lista.mjs gera assuntos quantidade(1 a 100) saida.html');
  const H = [...new Set(quais.split(',').flatMap(x => { const v = NIVEIS.find(v => v.id === x && v.mods.length); if (v) return habsDe(v); if (!MODELOS[x]) sai(`Assunto desconhecido: ${x}. Veja: node lista.mjs assuntos`); return [x]; }))], r = sorteio(semente), Q = [], vistos = new Set();
  // roda os assuntos em ordem e, dentro de cada um, os tipos de questão; nunca repete enunciado
  const ordem = H.map(h => r.embaralha(Object.keys(MODELOS[h])));
  for (let i = 0, t = 0; Q.length < T && t < T * 40; i++, t++) { const k = i % H.length, m = ordem[k][Math.floor(i / H.length) % ordem[k].length], q = gerar(H[k], m, r.int(1, 1e6)), id = q.enun + (q.formula || '') + (q.fig || ''); if (!vistos.has(id)) { vistos.add(id); Q.push(q); } }
  if (Q.length < T) console.log(`Só consegui ${Q.length} questões diferentes.`); if (H.length > T) console.log(`Aviso: são ${H.length} assuntos para ${T} questões; alguns ficaram de fora.`);
  const letra = i => 'abcde'[i], par = s => s.split('\n').map(texto).join('<br>'), res = q => q.tipo === 'escolher' ? `${letra(q.ops.findIndex(o => o.ok))}) ${texto(q.ops.find(o => o.ok).t)}` : `${q.unid === 'R$' ? 'R$ ' : ''}${q.resp.d === 1 ? decimal(q.resp) : tex(`\\frac{${q.resp.n}}{${q.resp.d}}`).replace(/^(?!<math)/, '<math>').replace(/(?<!<\/math>)$/, '</math>')}${q.pct ? '%' : ''}${q.unid && q.unid !== 'R$' ? ' ' + esc(q.unid) : ''}`;
  const formula = f => { const m = tex(f); return `<div style="margin:2mm 0">${m.includes('<math') ? m : `<math>${m}</math>`}</div>`; };
  const h = `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>${esc(titulo)}</title><style>.fig .risco{stroke:#222;stroke-width:2}.fig .ponto{fill:#d22}.fig text{font-size:14px}.fig .forte{font-weight:700}.fig rect{stroke:#222;stroke-width:1.5}.cheia{fill:#888}.vazia{fill:#fff}
@page{size:A4;margin:16mm 15mm}*{box-sizing:border-box}body{font:11.5pt/1.5 system-ui,Arial,sans-serif;color:#111;max-width:180mm;margin:0 auto;padding:4mm}h1{font-size:19pt;margin:0}h2{font-size:15pt;break-before:page}.t{display:flex;gap:8mm;border-bottom:1.5pt solid #111;padding-bottom:3mm;margin:3mm 0 6mm}.t span{flex:1}
.q{break-inside:avoid;margin:0 0 6mm;padding-left:9mm;position:relative}.q>b:first-child{position:absolute;left:0}.q ol{list-style:lower-alpha;margin:1mm 0 0;padding-left:6mm}.q li{margin:1.3mm 0}.c{height:22mm}.r{border-bottom:.8pt solid #999;width:60mm;height:8mm}svg{max-width:120mm;height:auto;display:block;margin:2mm 0;print-color-adjust:exact}.g{break-inside:avoid;margin:0 0 3.5mm;font-size:10pt}.g i{color:#555;font-style:normal}math{font-size:1.12em}</style>
<h1>${esc(titulo)}</h1><div class="t"><span>Nome:</span><span style="flex:.45">Data:</span></div>
${Q.map((q, i) => `<div class="q"><b>${i + 1}.</b> ${par(q.enun)}${q.formula ? formula(q.formula) : ''}${q.fig || ''}${q.ops ? `<ol>${q.ops.map(o => `<li>${texto(o.t)}</li>`).join('')}</ol>` : `<div class="c"></div>Resposta: <div class="r"></div>`}</div>`).join('\n')}
<h2>Respostas</h2>${Q.map((q, i) => `<div class="g"><b>${i + 1}. ${res(q)}</b> <i>(${esc(nome(q.hab))})</i><br>${q.passos.map(texto).join(' ')}</div>`).join('\n')}<p style="font-size:8pt;color:#777">Lista número ${semente}. Para repetir a mesma: --semente ${semente}</p></html>`;
  fs.writeFileSync(saida, h); console.log(`Pronto: ${saida}, ${Q.length} questões de ${new Set(Q.map(q => q.hab)).size} assuntos (semente ${semente})`);
  const cr = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome'].find(p => p && fs.existsSync(p)), pdf = path.resolve(saida).replace(/\.html$/, '') + '.pdf';
  if (cr) { spawnSync(cr, ['--headless=new', '--disable-gpu', ...(process.platform === 'linux' ? ['--no-sandbox'] : []), '--no-pdf-header-footer', '--print-to-pdf=' + pdf, pathToFileURL(path.resolve(saida)).href]); if (fs.existsSync(pdf)) console.log('PDF: ' + pdf); }
} else console.log(fs.readFileSync(AQUI, 'utf8').split('\n').slice(0, 5).map(l => l.slice(3)).join('\n'));
