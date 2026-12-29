// Curta animado sem começar do zero. Rode de qualquer pasta (se a skill estiver fora do hub, defina HUB=caminho do hub).
//   node anime.js lista                      modelos prontos, com duração
//   node anime.js novo ultima-ficha meu-curta     copia o modelo para Anime Curtas/meu-curta
//   node anime.js previa meu-curta 1,3.5,7   folha com esses instantes (previa/folha.png)
//   node anime.js previa meu-curta           folha com 12 instantes do curta inteiro
//   node anime.js video meu-curta            som + vídeo + conferência de duração e som
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const sai = m => { console.error(m); process.exit(1); };
function hub() {
  for (const ini of [process.env.HUB, __dirname, process.cwd(), 'C:/Outros/Claude Code']) for (let d = ini && path.resolve(ini); d; d = path.dirname(d)) {
    if (fs.existsSync(path.join(d, 'Anime Curtas'))) return path.join(d, 'Anime Curtas');
    if (d === path.dirname(d)) break;
  }
  sai('Não achei a pasta "Anime Curtas". Defina HUB com o caminho do hub.');
}
const RAIZ = hub(), [, , acao, nome, extra] = process.argv;
// instalada como skill, os modelos vêm junto (arquivo .pacote) e o curta novo nasce na pasta onde você está
const AQUI = fs.existsSync(path.join(RAIZ, '.pacote')) ? process.cwd() : RAIZ;
const pasta = n => { if (!n || !/^[\w-]+$/.test(n)) sai('Diga o nome do curta (letras, números e hífen).'); const p = path.join(AQUI, n); return fs.existsSync(p) || !fs.existsSync(path.join(RAIZ, n)) ? p : path.join(RAIZ, n); };
const existe = n => { const p = pasta(n); if (!fs.existsSync(path.join(p, 'cena.html'))) sai(`Não existe o curta "${n}". Veja: node anime.js lista`); return p; };
const dur = p => +(fs.readFileSync(path.join(p, 'render.js'), 'utf8').match(/DUR = ([\d.]+)/) || [])[1];
const roda = (cmd, args, cwd) => { const r = spawnSync(cmd, args, { cwd, stdio: 'inherit' }); if (r.error) sai(`Não consegui rodar ${cmd}: ${r.error.message}`); if (r.status) process.exit(r.status); };
const modelos = () => fs.readdirSync(RAIZ).filter(n => fs.existsSync(path.join(RAIZ, n, 'cena.html')));

if (acao === 'lista') {
  const txt = fs.readFileSync(path.join(RAIZ, 'PROJETO.md'), 'utf8');
  for (const n of modelos()) console.log(`${n.padEnd(20)} ${String(dur(path.join(RAIZ, n))).padStart(5)} s  ${(txt.match(new RegExp('- `' + n + '/`: (.*)')) || [, ''])[1]}`);
} else if (acao === 'novo') {
  const de = existe(nome), para = pasta(extra); if (fs.existsSync(para)) sai(`Já existe "${extra}". Escolha outro nome.`);
  fs.mkdirSync(para);
  for (const f of fs.readdirSync(de)) if (/\.(html|js|py|json)$/.test(f)) fs.copyFileSync(path.join(de, f), path.join(para, f));
  console.log(`Criado: ${para}\nAltere cena.html (imagem), audio.py (som) e DUR no render.js (duração: ${dur(para)} s).`);
} else if (acao === 'previa') {
  const p = existe(nome), d = dur(p); if (extra && !/^[\d.,]+$/.test(extra)) sai('Os instantes vão assim: 1,3.5,7');
  roda('node', ['render.js', extra || Array.from({ length: 12 }, (_, i) => ((i + .5) * d / 12).toFixed(2)).join(',')], p); console.log(path.join(p, 'previa', 'folha.png'));
} else if (acao === 'video') {
  const p = existe(nome), v = path.join(p, 'video.mp4');
  if (fs.existsSync(path.join(p, 'audio.py'))) roda(process.platform === 'win32' ? 'python' : 'python3', ['audio.py'], p);
  roda('node', ['render.js'], p);
  const r = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration:stream=codec_type', '-of', 'json', v], { encoding: 'utf8' }), j = JSON.parse(r.stdout), t = +j.format.duration, som = j.streams.some(s => s.codec_type === 'audio');
  console.log(`${v}\n${t.toFixed(1)} s${Math.abs(t - dur(p)) > .3 ? ` (ERRADO: devia ter ${dur(p)} s)` : ''}, ${som ? 'com som' : 'SEM SOM'}`); if (!som || Math.abs(t - dur(p)) > .3) process.exit(1);
} else console.log(fs.readFileSync(__filename, 'utf8').split('\n').slice(0, 6).map(l => l.slice(3)).join('\n'));
