// Guarda o site no aparelho para funcionar sem internet.
// Ao publicar uma mudança, aumente a versão.
const VERSAO = 'tdo-17';
const AMOSTRAS = [39, 42, 45, 48, 51, 54, 57, 60, 63, 66, 69, 72, 75, 78, 81, 84];
const ARQUIVOS = ['./', 'estilo.css', 'manifest.webmanifest',
  ...['app', 'som', 'sessao', 'progresso', 'licoes', 'teoria', 'falas', 'marca', 'teclado', 'hinos', 'pontos', 'coro', 'vozes', 'midi', 'instrumentos', 'escrita', 'dicas'].map(a => `js/${a}.js`),
  'fontes/gabarito.woff2', 'fontes/atkinson.woff2', 'icones/icone-192.png',
  'audio/voz/indice.json', 'audio/voz/frases.mp3', 'audio/voz/notas.mp3', 'audio/voz/campo.mp3', 'audio/voz/hino.mp3', 'audio/voz/tom.mp3',
  ...AMOSTRAS.map(m => `audio/piano/${m}.mp3`),
  ...[40, 44, 48, 52, 56, 60, 64, 68, 72, 76, 80].map(m => `audio/coro/${m}.mp3`)];

self.addEventListener('install', e => e.waitUntil(
  caches.open(VERSAO).then(c => c.addAll(ARQUIVOS.map(a => new Request(a, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('tdo-') && k !== VERSAO).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // Os sons dos instrumentos são grandes: cada um só é guardado quando a pessoa usa.
  const guardar = new URL(e.request.url).pathname.includes('/audio/inst/');
  e.respondWith(caches.open(VERSAO).then(async c => {
    const r = await c.match(e.request, { ignoreSearch: true });
    if (r) return r;
    const novo = await fetch(e.request);
    if (guardar && novo.status === 200) c.put(e.request, novo.clone());
    return novo;
  }));
});
