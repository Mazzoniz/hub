// Teclado que toca na tela. Aqui o som é ao vivo (Web Audio), porque precisa sair na hora do toque.
import { nota, nomeDaNota, TONS } from './teoria.js';
import * as S from './som.js';

export const GRAVE = 48, AGUDA = 84; // três oitavas, de Dó a Dó
const PRETAS = [1, 3, 6, 8, 10];
const TECLAS_PC = 'awsedftgyhujkolp'; // fileira do meio do computador, a partir do Dó central

let ctx, saida;
const prontos = new Map();

export function acordar() {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;
  if (!ctx) {
    ctx = new Ctx({ latencyHint: 'interactive' });
    const limite = ctx.createDynamicsCompressor(); // evita estouro com muitos dedos
    limite.threshold.value = -8; limite.ratio.value = 12; limite.attack.value = 0.002;
    saida = ctx.createGain();
    saida.connect(limite).connect(ctx.destination);
  }
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
}
// Fora do teclado o som ao vivo dorme, para não atrapalhar o mãos livres com a tela apagada.
export const dormir = () => { if (ctx?.state === 'running') ctx.suspend().catch(() => {}); };

// Teclados abertos na tela: é para eles que vão as notas do teclado de verdade.
const abertos = new Set();
export const tocarDeFora = n => abertos.forEach(f => f(n));

function soar(m, volume) {
  const { base, dados } = S.amostraDe(m);
  let b = prontos.get(base);
  if (!b) {
    b = ctx.createBuffer(1, dados.length, S.SR);
    const f = b.getChannelData(0);
    for (let i = 0; i < f.length; i++) f[i] = dados[i] / 32768;
    prontos.set(base, b);
  }
  const fonte = ctx.createBufferSource();
  const g = ctx.createGain();
  fonte.buffer = b;
  fonte.playbackRate.value = 2 ** ((m - base) / 12);
  g.gain.value = 0.85 * volume;
  fonte.connect(g).connect(saida);
  fonte.start();
  const inicio = ctx.currentTime;
  return () => {
    const t = Math.max(ctx.currentTime, inicio + 0.18);
    g.gain.setTargetAtTime(0, t, 0.09);
    fonte.stop(t + 0.6);
  };
}

// opções: { cfg, marca (nota MIDI de referência), legenda, aoTocar(m) }
// Quais notas estão soando em um instante. Notas seguidas não se misturam, acordes acendem juntos.
export function soando(eventos, t) {
  return eventos.filter(e => {
    if (e.livre) return t >= e.t && t < e.t + e.dur; // hinos: melodia e acorde têm durações próprias
    const seguinte = Math.min(...eventos.filter(x => x.t > e.t).map(x => x.t));
    return t >= e.t && t < Math.min(e.t + e.dur, seguinte - 0.07);
  }).map(e => e.m);
}

export function criarTeclado({ cfg, marca, legenda, aoFalhar, aoTocar }) {
  const caixa = document.createElement('div');
  caixa.className = 'vivo';
  const brancas = [];
  for (let m = GRAVE; m <= AGUDA; m++) if (!PRETAS.includes(m % 12)) brancas.push(m);
  const nome = m => nomeDaNota(nota(TONS.maior[m % 12]), cfg.estilo);
  let h = '', k = 0;
  for (let m = GRAVE; m <= AGUDA; m++) {
    const p = PRETAS.includes(m % 12);
    h += `<button type="button" tabindex="-1" class="${p ? 'pr' : 'br'}${m === marca ? ' marca' : ''}" data-m="${m}" aria-label="${nome(m)}" style="--k:${p ? k - 0.31 : k}"><span>${nome(m)}</span></button>`;
    if (!p) k++;
  }
  caixa.innerHTML = `<div class="trilha"><div class="teclas" style="--n:${brancas.length}">${h}</div></div>
    <div class="mover"><button type="button" class="leve" data-mover="-1">Mais grave</button><span>${legenda ?? ''}</span><button type="button" class="leve" data-mover="1">Mais agudo</button></div>`;
  const trilha = caixa.querySelector('.trilha');
  const teclas = caixa.querySelector('.teclas');
  const botao = m => teclas.querySelector(`[data-m="${m}"]`);
  const nomes = () => caixa.classList.toggle('sem-nomes', !cfg.nomesTeclas);
  nomes();

  const presas = new Map(); // dedo ou tecla do computador -> { m, soltar }
  let vivo = true;
  function apertar(id, m, forca = 1) {
    if (presas.get(id)?.m === m) return;
    soltar(id);
    acordar();
    const p = { m, soltar: () => {} };
    presas.set(id, p);
    botao(m)?.classList.add('apertada');
    S.carregar().then(() => {
      if (vivo && ctx && forca) p.soltar = soar(m, cfg.volPiano * forca);
      if (presas.get(id) !== p) p.soltar();
    }).catch(() => aoFalhar?.());
  }
  function soltar(id) {
    const p = presas.get(id);
    if (!p) return;
    presas.delete(id);
    p.soltar();
    if (![...presas.values()].some(x => x.m === p.m)) botao(p.m)?.classList.remove('apertada');
  }
  const deFora = ({ tipo, m, forca }) => {
    if (tipo === 'sobe') return soltar(`midi${m}`);
    apertar(`midi${m}`, m, cfg.midiSom ? 0.45 + 0.55 * forca : 0);
    aoTocar?.(m);
  };
  abertos.add(deFora);
  const alvo = e => {
    const b = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('[data-m]');
    return b && teclas.contains(b) ? +b.dataset.m : null;
  };

  teclas.addEventListener('pointerdown', e => {
    if (e.button) return;
    e.preventDefault();
    const m = alvo(e);
    if (m != null) { apertar(e.pointerId, m); aoTocar?.(m); }
  });
  const mover = e => { // escorregar o dedo toca as vizinhas
    if (!presas.has(e.pointerId)) return;
    const m = alvo(e);
    if (m != null) apertar(e.pointerId, m);
  };
  const fim = e => { if (presas.has(e.pointerId)) { acordar(); soltar(e.pointerId); } };
  // Leitor de tela ativa a tecla por "click" sem dedo.
  teclas.addEventListener('click', e => {
    const b = e.target.closest('[data-m]');
    if (b && e.detail === 0) { aoTocar?.(+b.dataset.m); apertar('leitor', +b.dataset.m); setTimeout(() => soltar('leitor'), 700); }
  });
  teclas.addEventListener('contextmenu', e => e.preventDefault());

  const doPc = e => {
    if (e.ctrlKey || e.metaKey || e.altKey || /^(TEXTAREA|SELECT)$/.test(e.target.tagName)) return null;
    const i = TECLAS_PC.indexOf(e.key.toLowerCase());
    return i < 0 || e.key.length > 1 ? null : 60 + i;
  };
  const desce = e => { const m = doPc(e); if (m != null && !e.repeat) { apertar(`pc${m}`, m); aoTocar?.(m); } };
  const sobe = e => { const i = TECLAS_PC.indexOf(e.key.toLowerCase()); if (i >= 0) soltar(`pc${60 + i}`); };
  const tudo = () => [...presas.keys()].forEach(soltar);
  const eventos = [['pointermove', mover], ['pointerup', fim], ['pointercancel', fim], ['keydown', desce], ['keyup', sobe], ['blur', tudo]];
  eventos.forEach(([n, f]) => addEventListener(n, f));

  function centrar(m, suave) {
    const b = botao(m);
    if (b) trilha.scrollTo({ left: b.offsetLeft + b.offsetWidth / 2 - trilha.clientWidth / 2, behavior: suave ? 'smooth' : 'auto' });
  }
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  caixa.querySelectorAll('[data-mover]').forEach(b => b.addEventListener('click', () =>
    trilha.scrollBy({ left: b.dataset.mover * trilha.clientWidth * 0.6, behavior: calmo ? 'auto' : 'smooth' })));

  return {
    el: caixa, centrar, nomes,
    marcar(m, texto) {
      botao(m)?.classList.add('marca');
      caixa.querySelector('.mover span').textContent = texto ?? '';
    },
    achou(m) { botao(m)?.classList.add('achou'); },
    // Pinta a resposta e deixa à vista tudo o que vai tocar.
    mostrar(ms, todas = ms) {
      ms.forEach(m => botao(m)?.classList.add('on'));
      centrar(Math.round((Math.min(...todas) + Math.max(...todas)) / 2));
    },
    acender(ms) {
      teclas.querySelectorAll('.soa').forEach(b => { if (!ms.includes(+b.dataset.m)) b.classList.remove('soa'); });
      ms.forEach(m => botao(m)?.classList.add('soa'));
    },
    fechar() { tudo(); vivo = false; abertos.delete(deFora); eventos.forEach(([n, f]) => removeEventListener(n, f)); },
  };
}
