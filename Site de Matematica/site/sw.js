// Guarda o site no aparelho para funcionar sem internet. Ao publicar uma mudança, aumente a VERSAO.
const VERSAO = 'degrau-2';
const ARQUIVOS = ['./', 'estilo.css', 'manifest.webmanifest', 'fontes/lexend.woff2', 'fontes/titulo.woff2', 'lib/three.min.js', 'lib/kit3d.js', 'icones/icone.svg', 'icones/icone-192.png',
  ...['app', 'aprende', 'conteudo', 'questoes', 'conta', 'formula', 'figuras', 'mexe', 'visual', 'palco', 'objetos', 'ajuda', 'niveis', 'modulos/index', 'modulos/numeros', 'modulos/fundamental', 'modulos/medio', 'modulos/ita', 'modulos/aplicada'].map(a => `js/${a}.js`),
  ...['inicio', 'ideia', 'equiv', 'comparar', 'somar', 'multiplicar', 'converter', 'porcento', 'variacao', 'razao', 'regra3',
    'termometro', 'cubo', 'plano', 'angulo', 'pitagoras', 'ladrilho', 'media', 'dado', 'aneis', 'parabola', 'dobra', 'roda', 'solidos', 'combina', 'sino', 'helice', 'relogio', 'pascal', 'onda', 'tangente', 'matriz', 'area', 'cafe', 'morro', 'grafo'].map(a => `objetos/${a}.webp`)];
self.addEventListener('install', e => e.waitUntil(
  caches.open(VERSAO).then(c => c.addAll(ARQUIVOS.map(a => new Request(a, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('degrau-') && k !== VERSAO).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request)));
});
