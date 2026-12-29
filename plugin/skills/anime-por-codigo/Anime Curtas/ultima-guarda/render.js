// node render.js                -> video.mp4 (10 s, 24 qps; junta audio.wav se existir)
// node render.js 1.5,3.6,8      -> quadros soltos em previa/ e uma folha previa/folha.png
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
const { spawn, spawnSync } = require('child_process');
const DIR = __dirname, FPS = 24, DUR = 10;
const chrome = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find(p => p && fs.existsSync(p));
const arg = process.argv[2], png = !!arg;
const times = png ? arg.split(',').map(Number) : Array.from({ length: FPS * DUR }, (_, i) => i / FPS);
const prev = path.join(DIR, 'previa'), wav = path.join(DIR, 'audio.wav'), t0 = Date.now();
let ff, cp;
if (png) { fs.mkdirSync(prev, { recursive: true }); }
else {
  const a = fs.existsSync(wav) ? ['-i', wav, '-c:a', 'aac', '-b:a', '256k', '-shortest'] : [];
  ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', '1920x1080', '-r', String(FPS), '-i', '-', ...a,
    '-vf', 'vflip', '-c:v', 'libx264', '-preset', 'medium', '-crf', '15', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', path.join(DIR, 'video.mp4')], { stdio: ['pipe', 'inherit', 'inherit'] });
}
const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'anime-render-'));
function fim(code) {
  try { cp.kill(); } catch {}
  srv.close();
  setTimeout(() => { try { fs.rmSync(prof, { recursive: true, force: true }); } catch {} process.exit(code); }, 1200);
}
const srv = http.createServer((q, r) => {
  const u = new URL(q.url, 'http://x');
  if (u.pathname === '/') return r.setHeader('content-type', 'text/html'), r.end(fs.readFileSync(path.join(DIR, 'cena.html')));
  if (u.pathname === '/cfg') return r.end(JSON.stringify({ png, times }));
  const b = []; q.on('data', d => b.push(d)); q.on('end', () => {
    const d = Buffer.concat(b), i = +u.searchParams.get('i');
    if (u.pathname === '/err') { console.log('ERRO', d.toString()); r.end(); return fim(1); }
    if (u.pathname === '/frame') {
      if (png) { fs.writeFileSync(path.join(prev, `q${String(i).padStart(2, '0')}.png`), d); return r.end(); }
      if (i % 48 === 0) console.log('quadro', i, ((Date.now() - t0) / 1000).toFixed(1) + 's');
      return ff.stdin.write(d) ? r.end() : ff.stdin.once('drain', () => r.end());
    }
    if (u.pathname === '/done') {
      r.end();
      if (png) {
        const n = times.length, c = n < 3 ? n : 3;
        spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '1', '-i', path.join(prev, 'q%02d.png'), '-frames:v', '1', '-vf', `trim=end_frame=${n},scale=${n < 3 ? 1100 : 760}:-1,tile=${c}x${Math.ceil(n / c)}:padding=6`, path.join(prev, 'folha.png')], { stdio: 'inherit' });
        console.log('previa ok', ((Date.now() - t0) / 1000).toFixed(1) + 's'); return fim(0);
      }
      ff.on('close', c => { console.log('video ok', ((Date.now() - t0) / 1000).toFixed(1) + 's'); fim(c); }); ff.stdin.end(); return;
    }
    r.statusCode = 404; r.end();
  });
}).listen(0, '127.0.0.1', () => {
  cp = spawn(chrome, ['--headless=new', '--use-angle=' + ({ win32: 'd3d11', darwin: 'metal' }[process.platform] || 'swiftshader'), '--enable-unsafe-swiftshader', ...(process.platform === 'linux' ? ['--no-sandbox'] : ['--enable-gpu']), '--ignore-gpu-blocklist', '--no-first-run', '--mute-audio', '--user-data-dir=' + prof, `http://127.0.0.1:${srv.address().port}/`], { stdio: 'ignore' });
});
setTimeout(() => { console.log('tempo esgotado'); fim(2); }, 540000).unref();
