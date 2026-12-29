// Palco 3D da tela Caminho: acompanha a rolagem, gira com o dedo e muda de momento com um toque.
// Só carrega depois da primeira tela aparecer. Sem 3D no aparelho, ficam as imagens prontas.
import { criarObjetos } from './objetos.js';

const calmo = matchMedia('(prefers-reduced-motion:reduce)');
const script = u => new Promise((ok, no) => { const s = document.createElement('script'); s.src = u; s.onload = ok; s.onerror = no; document.head.append(s); });
let E, fabrica, prontos = {}, telas = [], ligado = false, ate = 0, rodando = false, antes = 0, tempo = 0, carga;

async function carregar() {
  await script('lib/three.min.js'); await script('lib/kit3d.js');
  await document.fonts.load('100px "Bagel Fat One"', 'R$ 10').catch(() => {});
  const c = document.getElementById('palco');
  E = window.criaEstudio(c); E.r.toneMappingExposure = 1.08; fabrica = criarObjetos(window.KIT);
  c.addEventListener('webglcontextlost', e => { e.preventDefault(); ligado = false; document.body.classList.remove('com3d'); });
}
function objeto(id, obj = id) {
  if (prontos[id]) return prontos[id];
  const { THREE: T, KIT: K } = window; K.zera();
  const o = fabrica[obj](), raiz = new T.Group(), giro = new T.Group(); giro.add(o.g); raiz.add(giro);
  o.anima(0, 0); const cx = new T.Box3().setFromObject(o.g);
  const chao = new T.Mesh(new T.CircleGeometry(o.larg * .72, 48).rotateX(-Math.PI / 2), new T.ShadowMaterial({ opacity: .24, depthWrite: false })); chao.receiveShadow = true; chao.position.y = cx.min.y - .02; giro.add(chao);
  E.cena.add(raiz); return prontos[id] = Object.assign(o, { raiz, giroG: giro, a: 0, alvo: 0, vel: 0, usa: 0, uv: 0 });
}
function medir() { if (E) { E.mede(innerWidth, innerHeight, Math.min(devicePixelRatio || 1, 2)); acordar(); } }
export function acordar(ms = 7000) { ate = Math.max(ate, performance.now() + (calmo.matches ? 900 : ms)); if (ligado && E && !rodando) { rodando = true; antes = performance.now(); requestAnimationFrame(quadro); } }

function posicionar(o, y, alturaPx, larguraPx) {
  const esc = Math.min(larguraPx * E.un / o.larg, alturaPx * E.un / o.alt);
  o.raiz.scale.setScalar(esc); o.raiz.position.set(0, (E.H / 2 - y) * E.un, 0);
}
function quadro(agora) {
  if (!ligado) { rodando = false; return; }
  const dt = Math.min(.05, (agora - antes) / 1000); antes = agora; if (!calmo.matches) tempo += dt;
  let mexendo = false;
  for (const o of Object.values(prontos)) o.raiz.visible = false;
  telas.forEach((t, i) => {
    const r = t.el.getBoundingClientRect(); if (r.bottom < 0 || r.top > E.H) return;
    const d = r.top / E.H, novo = !prontos[t.id], o = objeto(t.id, t.obj); if (novo) mexendo = true;
    o.vel += ((o.alvo - o.a) * 60 - o.vel * 13) * dt; o.a += o.vel * dt; if (calmo.matches) { o.a = o.alvo; o.vel = 0; }
    if (Math.abs(o.vel) > .002) mexendo = true;
    if (!o.presa) { o.uv += (-o.usa * 14 - o.uv * 6) * dt; o.usa += o.uv * dt; if (Math.abs(o.uv) > .01) mexendo = true; }
    o.raiz.visible = true; o.anima(o.a, tempo);
    posicionar(o, r.top + t.el._y, t.el._h, Math.min(E.W * .86, 430));
    o.giroG.rotation.y = o.giro + o.usa + (calmo.matches ? 0 : Math.sin(tempo * .6 + i) * .16 + d * 1.5);
    o.raiz.rotation.x = o.inclina;
    if (Math.abs(d) < .5) { E.sol.position.set(-3.2, 7.5 + o.raiz.position.y, 5); E.sol.target.position.set(0, o.raiz.position.y, 0); }
  });
  E.r.render(E.cena, E.cam); document.body.classList.add('com3d');
  if (mexendo) ate = Math.max(ate, agora + 200);
  if (agora < ate) requestAnimationFrame(quadro); else rodando = false;
}

// lista: [{ id, obj, el }]
export async function ligar(lista) {
  telas = lista; ligado = true;
  try { carga ||= carregar(); await carga; } catch { ligado = false; return; }
  if (telas !== lista) return;
  for (const id in prontos) if (!lista.some(t => t.id === id)) { const o = prontos[id]; E.cena.remove(o.raiz); o.raiz.traverse(m => m.geometry?.dispose()); delete prontos[id]; }
  medir();
}
export function desligar() { ligado = false; document.body.classList.remove('com3d'); }
export function mudar(id, v) { const o = prontos[id]; if (o) { o.alvo = v; acordar(); } }
export function girar(id, dx, solta) { const o = prontos[id]; if (!o) return; o.presa = !solta; if (dx) o.usa += dx * .012; if (solta) o.uv = 0; acordar(); }
export function momento(id) { return prontos[id]?.alvo || 0; }
addEventListener('scroll', () => ligado && acordar(), { passive: true });
addEventListener('resize', () => ligado && medir());
document.addEventListener('visibilitychange', () => document.hidden || acordar());

// Usado só por ferramentas/gerar-imagens.cjs: devolve a imagem de um objeto, com fundo transparente.
export async function retrato(id, px, a) {
  carga ||= carregar(); await carga; const o = objeto(id);
  E.mede(px, px, 1); for (const x of Object.values(prontos)) x.raiz.visible = false; o.raiz.visible = true; o.anima(a, 0);
  posicionar(o, px / 2, px * .86, px * .92); o.giroG.rotation.y = o.giro; o.raiz.rotation.x = o.inclina; E.sol.position.set(-3.2, 7.5, 5); E.sol.target.position.set(0, 0, 0);
  E.r.render(E.cena, E.cam); return E.r.domElement.toDataURL('image/webp', .86);
}
