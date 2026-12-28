// Jogo e vídeo da batalha em um comando. Instala sozinho o que falta (three, esbuild e playwright) em uma pasta à parte.
//   node fazer.js jogo jogo.html            junta tudo em um arquivo que abre no navegador
//   node fazer.js foto jogo.html pasta 60,150,250     quadros soltos, para olhar antes de gravar
//   node fazer.js video jogo.html luta.mp4  grava a luta inteira com as barras de vida (se parar, continua de onde estava)
const fs = require('fs'), path = require('path'), os = require('os'), { spawnSync } = require('child_process'); const [, , acao, html, saida, quais] = process.argv, sai = m => { console.error(m); process.exit(1); };
const LIB = process.env.LIB3D || path.join(os.homedir(), '.cache', 'visual-3d'), NM = path.join(LIB, 'node_modules'), roda = (c, a, o = {}) => { const r = spawnSync(c, a, { stdio: 'inherit', shell: process.platform === 'win32' && c !== process.execPath, ...o }); if (r.status) sai('Parou em: ' + c + ' ' + a.slice(0, 2).join(' ')); };
if (!['jogo', 'foto', 'video'].includes(acao) || !html || acao !== 'jogo' && !saida) sai(fs.readFileSync(__filename, 'utf8').split('\n').slice(1, 4).map(l => l.slice(5)).join('\n'));
fs.mkdirSync(LIB, { recursive: true }); if (!fs.existsSync(path.join(LIB, 'package.json'))) fs.writeFileSync(path.join(LIB, 'package.json'), '{"private":true}');
const falta = ['three@0.188.0', 'esbuild@0.25.0'].concat(acao === 'jogo' ? [] : ['playwright']).filter(p => !fs.existsSync(path.join(NM, p.split('@')[0]))); if (falta.length) roda('npm', ['i', '--no-audit', '--no-fund', ...falta], { cwd: LIB });
const env = { ...process.env, NODE_PATH: NM }, no = (f, ...a) => roda(process.execPath, [path.join(__dirname, f), ...a], { env });
if (acao === 'jogo' || !fs.existsSync(html)) no('monta.js', html);
if (acao === 'foto') { for (const q of quais.split(',')) no('gravar.js', html, saida, q, q); console.log('Fotos em ' + saida); }
if (acao === 'video') { const q = path.resolve(saida).replace(/\.mp4$/, '') + '-quadros'; no('gravar.js', html, q); roda(process.platform === 'win32' ? 'python' : 'python3', [path.join(__dirname, 'placar.py'), q, q + '-final']);
  roda('ffmpeg', ['-v', 'error', '-y', '-framerate', '24', '-i', path.join(q + '-final', '%04d.jpg'), '-c:v', 'libx264', '-crf', '21', '-maxrate', '14M', '-bufsize', '20M', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', saida]); console.log('Pronto: ' + saida); }
