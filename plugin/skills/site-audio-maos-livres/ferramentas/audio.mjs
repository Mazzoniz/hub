// Site de áudio com mãos livres, sem começar do zero.
//   node audio.mjs licoes                         lista as lições do Near
//   node audio.mjs treino casa 10 treino.mp3      grava um treino de 10 minutos em um arquivo só, para ouvir com a tela apagada
//   node audio.mjs novo pasta "Nome do site"      copia o Near como base de outro site
//   node audio.mjs confere [pasta]                toda fala tem voz gravada? os sons abrem? os testes passam?
// Precisa do ffmpeg.
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process'; import { fileURLToPath, pathToFileURL } from 'node:url';
const sai = m => { console.error(m); process.exit(1); }, AQUI = fileURLToPath(import.meta.url), [, , acao, a, b, c] = process.argv;
function near() {
  for (const ini of [process.env.HUB, path.dirname(AQUI), process.cwd(), 'C:/Outros/Claude Code']) for (let d = ini && path.resolve(ini); d; d = path.dirname(d)) {
    if (fs.existsSync(path.join(d, 'Tocar de Ouvido/site'))) return path.join(d, 'Tocar de Ouvido');
    if (d === path.dirname(d)) break;
  }
  sai('Não achei "Tocar de Ouvido". Defina HUB com o caminho do hub.');
}
const mod = (raiz, f) => import(pathToFileURL(path.join(raiz, 'site/js', f)).href);
function abre(f, sr) { const r = spawnSync('ffmpeg', ['-v', 'error', '-i', f, '-f', 's16le', '-ac', '1', '-ar', sr, '-'], { maxBuffer: 1 << 29 }); if (r.status !== 0 || !r.stdout.length) sai('Não consegui abrir ' + f); return new Int16Array(r.stdout.buffer.slice(r.stdout.byteOffset, r.stdout.byteOffset + (r.stdout.length & ~1))); }
if (acao === 'licoes') for (const l of (await mod(near(), 'licoes.js')).TODAS_AS_LICOES) console.log(l.id.padEnd(14) + (l.nome || l.titulo));
else if (acao === 'treino') {
  const R = near(), L = await mod(R, 'licoes.js'), P = await mod(R, 'progresso.js'), S = await mod(R, 'som.js'), { roteiro } = await mod(R, 'sessao.js'), min = +b, fim = c || 'treino.mp3', aud = path.join(R, 'site/audio');
  if (!L.licaoPorId(a)) sai('Lição desconhecida. Veja: node audio.mjs licoes'); if (!(min >= 1 && min <= 25)) sai('Escolha de 1 a 25 minutos.');
  const indice = JSON.parse(fs.readFileSync(path.join(aud, 'voz/indice.json'))), cfg = { ...P.PADRAO, minutos: min }, x = roteiro(P.sequencia(L.sorteio(Date.now() % 1e9), a), cfg, id => indice[id][2]);
  const notas = p => new Map(fs.readdirSync(path.join(aud, p)).filter(f => f.endsWith('.mp3')).map(f => [+f.slice(0, -4), abre(path.join(aud, p, f), S.SR)]));
  const fonte = { indice, voz: Object.fromEntries(['frases', 'notas', 'campo', 'hino', 'tom'].map(v => [v, abre(path.join(aud, 'voz', v + '.mp3'), S.SR)])), piano: notas('piano'), coro: x.eventos.some(e => e.coro) ? notas('coro') : new Map(), inst: {} };
  const pcm = await S.renderizar(x.eventos, x.duracao, cfg, fonte), r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-f', 's16le', '-ar', S.SR, '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '64k', '-metadata', 'title=' + (L.licaoPorId(a).nome || a), fim], { input: Buffer.from(pcm.buffer), stdio: ['pipe', 'inherit', 'inherit'] });
  if (r.status) process.exit(1); console.log(`Pronto: ${fim}, ${(x.duracao / 60).toFixed(1)} min, ${x.perguntas.length} perguntas, ${(fs.statSync(fim).size / 1e6).toFixed(1)} MB`);
} else if (acao === 'novo') {
  if (!a || !b) sai('Uso: node audio.mjs novo pasta "Nome do site"'); if (fs.existsSync(a)) sai('A pasta já existe.');
  const R = near(); for (const d of ['site', 'ferramentas', 'testes', 'package.json']) fs.cpSync(path.join(R, d), path.join(a, d), { recursive: true });
  const r = spawnSync('node', [path.resolve(a, 'ferramentas/trocar-nome.js'), b], { stdio: 'inherit' }); if (r.status) { fs.rmSync(a, { recursive: true }); process.exit(1); }
  const sp = path.join(a, 'site/js/progresso.js'), s = fs.readFileSync(sp, 'utf8'), ch = s.match(/localStorage\.\w+\(\s*(?:'([^']+)'|(\w+))/), nome = ch?.[1] || (ch && s.match(new RegExp(`const ${ch[2]} = '([^']+)'`))?.[1]); if (!nome) sai('Copiado, mas não achei a chave do progresso em progresso.js: troque à mão para não misturar com o Near.');
  const nova = b.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-'); fs.writeFileSync(sp, s.replaceAll(`'${nome}'`, `'${nova}'`));
  console.log(`Criado: ${a}\nTroque: site/js/licoes.js (perguntas), site/js/falas.js (textos falados) e regrave a voz com ferramentas/gerar-voz.py. Som, sessão, progresso e uso sem internet já vêm prontos.`);
} else if (acao === 'confere') {
  const R = a || near(), F = JSON.parse(spawnSync('node', [path.resolve(R, 'ferramentas/listar-falas.js')], { encoding: 'utf8' }).stdout), I = JSON.parse(fs.readFileSync(path.join(R, 'site/audio/voz/indice.json'))), falta = Object.keys(F).filter(k => !I[k]), sobra = Object.keys(I).filter(k => !F[k]);
  const dur = {}; let ruins = 0; for (const [k, [p, t, d]] of Object.entries(I)) { dur[p] ??= abre(path.join(R, `site/audio/voz/${p}.mp3`), 8000).length / 8000; if (t + d > dur[p] + .1) { ruins++; console.log('fala fora do arquivo: ' + k); } }
  let mb = 0, n = 0; const anda = d => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const q = path.join(d, f.name); if (f.isDirectory()) anda(q); else { mb += fs.statSync(q).size / 1e6; n++; } } }; anda(path.join(R, 'site'));
  falta.forEach(k => console.log(`sem voz gravada: ${k} ("${F[k]}")`)); if (sobra.length) console.log(`${sobra.length} gravações que ninguém usa.`);
  const t = spawnSync('npm', ['test'], { cwd: R, encoding: 'utf8', shell: process.platform === 'win32' }), ok = t.status === 0; console.log(`${Object.keys(F).length} falas, ${falta.length} sem voz, ${ruins} fora do lugar. ${n} arquivos, ${mb.toFixed(1)} MB. Testes: ${ok ? 'passaram' : 'FALHARAM'}.`); if (!ok) console.log(t.stdout.split('\n').filter(l => l.startsWith('not ok')).join('\n')); process.exit(ok && !falta.length && !ruins ? 0 : 1);
} else console.log(fs.readFileSync(AQUI, 'utf8').split('\n').slice(0, 6).map(l => l.slice(3)).join('\n'));
