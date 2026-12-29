// Instrumento que toca na tela: teclas, braço de cordas ou furos da gaita. Aqui o som é ao vivo (Web Audio), porque precisa sair na hora do toque.
import { nota, nomeDaNota, TONS } from './teoria.js';
import * as S from './som.js';
import { instrumento, GAITA } from './instrumentos.js';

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

function soar(m, volume, id) {
  const { chave, base, dados, ganho } = S.amostraDe(m, id);
  let b = prontos.get(chave);
  if (!b) {
    b = ctx.createBuffer(1, dados.length, S.SR);
    const f = b.getChannelData(0);
    for (let i = 0; i < f.length; i++) f[i] = dados[i] / 32768;
    prontos.set(chave, b);
  }
  const fonte = ctx.createBufferSource();
  const g = ctx.createGain();
  fonte.buffer = b;
  fonte.playbackRate.value = 2 ** ((m - base) / 12);
  g.gain.value = ganho * volume;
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
  const I = instrumento(cfg.instrumento);
  const caixa = document.createElement('div');
  caixa.className = `vivo tipo-${I.tipo}`;
  const nome = m => nomeDaNota(nota(TONS.maior[m % 12]), cfg.estilo);
  const DESENHOS = { teclas: desenharTeclas, braco: desenharBraco, gaita: desenharGaita };
  const [menos, mais] = I.tipo === 'braco' ? ['Começo do braço', 'Mais casas'] : ['Mais grave', 'Mais agudo'];
  caixa.innerHTML = `<div class="trilha">${DESENHOS[I.tipo]()}</div>
    <div class="mover"><button type="button" class="leve" data-mover="-1">${menos}</button><span>${legenda ?? ''}</span><button type="button" class="leve" data-mover="1">${mais}</button></div>`;

  // data-m é sempre a nota como o exercício a escreve. A altura real é data-m + I.desloca.
  function desenharBraco() {
    const cordas = [...I.cordas].reverse(); // a de cima é a primeira corda, como na tablatura
    const linha = (solta, i) => `<b style="grid-area:${i + 1}/1">${nome(solta)}</b>${Array.from({ length: I.casas + 1 }, (_, c) => {
      const m = solta + c - I.desloca;
      return `<button type="button" tabindex="-1" class="casa${c ? '' : ' solta'}" data-m="${m}" data-corda="${i}" data-casa="${c}" aria-label="${nome(m)}, corda ${i + 1}, ${c ? `casa ${c}` : 'solta'}" style="grid-area:${i + 1}/${c + 2}"><span>${nome(m)}</span></button>`;
    }).join('')}`;
    return `<div class="teclas braco-notas${I.semTrastes ? ' liso' : ''}" style="--casas:${I.casas + 1};--cordas:${cordas.length}">${cordas.map(linha).join('')}
      ${Array.from({ length: I.casas + 1 }, (_, c) => `<i style="grid-area:${cordas.length + 1}/${c + 2}">${c === 0 ? 'solta' : [3, 5, 7, 9, 12, 15].includes(c) ? c : ''}</i>`).join('')}<b style="grid-area:${cordas.length + 1}/1"></b></div>`;
  }
  function desenharGaita() {
    const linha = (tipo, titulo, i) => `<b style="grid-area:${i}/1">${titulo}</b>${GAITA[tipo].map((x, c) =>
      `<button type="button" tabindex="-1" class="casa" data-m="${x - I.desloca}" data-corda="${i}" data-casa="${c + 1}" aria-label="${nome(x)}, ${titulo.toLowerCase()} o furo ${c + 1}" style="grid-area:${i}/${c + 2}"><span>${nome(x)}</span></button>`).join('')}`;
    return `<div class="teclas braco-notas furos" style="--casas:10;--cordas:2">${linha('sopra', 'Sopre', 1)}${linha('puxa', 'Puxe', 3)}
      ${GAITA.sopra.map((_, c) => `<i style="grid-area:2/${c + 2}">${c + 1}</i>`).join('')}</div>`;
  }
  function desenharTeclas() {
  const brancas = [];
  for (let m = GRAVE; m <= AGUDA; m++) if (!PRETAS.includes(m % 12)) brancas.push(m);
  let h = '', k = 0;
  for (let m = GRAVE; m <= AGUDA; m++) {
    const p = PRETAS.includes(m % 12);
    h += `<button type="button" tabindex="-1" class="${p ? 'pr' : 'br'}" data-m="${m}" aria-label="${nome(m)}" style="--k:${p ? k - 0.31 : k}"><span>${nome(m)}</span></button>`;
    if (!p) k++;
  }
  return `<div class="teclas" style="--n:${brancas.length}">${h}</div>`;
  }
  const trilha = caixa.querySelector('.trilha');
  const teclas = caixa.querySelector('.teclas');
  // Onde fica cada nota. Se o instrumento não chega nessa altura, vale a mesma nota em outra oitava.
  const lugares = m => {
    for (const o of [0, 12, -12, 24, -24]) { const l = [...teclas.querySelectorAll(`[data-m="${m + o}"]`)]; if (l.length) return l; }
    return [];
  };
  let umaPorVez = false; // acorde que não cabe na mão, ou instrumento de arco
  let escolhidos = new Map(); // no braço a mesma nota aparece em várias cordas: mostra uma forma que cabe na mão
  const botao = m => escolhidos.get(m) ?? lugares(m).reduce((a, b) => (!a || +b.dataset.casa < +a.dataset.casa ? b : a), undefined);
  function escolher(ms) {
    escolhidos = new Map(); umaPorVez = false;
    if (I.tipo !== 'braco') return;
    let melhor, custo = Infinity;
    const tentar = (i, forma) => {
      if (i === ms.length) {
        const todas = forma.map(b => +b.dataset.casa);
        const casas = Math.max(...todas) > 4 ? todas : todas.filter(Boolean); // corda solta só combina com o começo do braço
        const c = (casas.length ? Math.max(...casas) - Math.min(...casas) : 0) * 3 + casas.reduce((a, b) => a + b, 0) / ms.length
          + 20 * (forma.length - new Set(forma.map(b => b.dataset.corda)).size);
        if (c < custo) { custo = c; melhor = forma; }
        return;
      }
      for (const b of lugares(ms[i])) tentar(i + 1, [...forma, b]);
    };
    if (ms.length && ms.length < 5 && ms.every(m => lugares(m).length)) tentar(0, []);
    umaPorVez = ms.length > 2 && (I.semTrastes || custo >= 15);
    melhor?.forEach((b, i) => escolhidos.set(ms[i], b));
  }
  const nomes = () => caixa.classList.toggle('sem-nomes', !cfg.nomesTeclas);
  nomes();
  if (marca != null) botao(marca)?.classList.add('marca');

  const presas = new Map(); // dedo ou tecla do computador -> { m, soltar }
  let vivo = true;
  function apertar(id, m, forca = 1, el = botao(m)) {
    if (presas.get(id)?.el === el && presas.get(id).m === m) return;
    soltar(id);
    acordar();
    const p = { m, el, soltar: () => {} };
    presas.set(id, p);
    el?.classList.add('apertada');
    S.preparar(cfg).then(() => {
      if (vivo && ctx && forca) p.soltar = soar(m + I.desloca, cfg.volPiano * forca, cfg.instrumento);
      if (presas.get(id) !== p) p.soltar();
    }).catch(() => aoFalhar?.());
  }
  function soltar(id) {
    const p = presas.get(id);
    if (!p) return;
    presas.delete(id);
    p.soltar();
    if (![...presas.values()].some(x => x.el === p.el)) p.el?.classList.remove('apertada');
  }
  const deFora = ({ tipo, m, forca }) => {
    if (tipo === 'sobe') return soltar(`midi${m}`);
    apertar(`midi${m}`, m, cfg.midiSom ? 0.45 + 0.55 * forca : 0);
    aoTocar?.(m);
  };
  abertos.add(deFora);
  const alvo = e => {
    const b = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('[data-m]');
    return b && teclas.contains(b) ? b : null;
  };

  teclas.addEventListener('pointerdown', e => {
    if (e.button) return;
    e.preventDefault();
    const b = alvo(e);
    if (b) { apertar(e.pointerId, +b.dataset.m, 1, b); aoTocar?.(+b.dataset.m, b); }
  });
  const mover = e => { // escorregar o dedo toca as vizinhas
    if (!presas.has(e.pointerId)) return;
    const b = alvo(e);
    if (b) apertar(e.pointerId, +b.dataset.m, 1, b);
  };
  const fim = e => { if (presas.has(e.pointerId)) { acordar(); soltar(e.pointerId); } };
  // Leitor de tela ativa a tecla por "click" sem dedo.
  teclas.addEventListener('click', e => {
    const b = e.target.closest('[data-m]');
    if (b && e.detail === 0) { aoTocar?.(+b.dataset.m, b); apertar('leitor', +b.dataset.m, 1, b); setTimeout(() => soltar('leitor'), 700); }
  });
  teclas.addEventListener('contextmenu', e => e.preventDefault());

  const doPc = e => {
    if (e.ctrlKey || e.metaKey || e.altKey || /^(TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.type === 'text') return null;
    const i = TECLAS_PC.indexOf(e.key.toLowerCase());
    return i < 0 || e.key.length > 1 ? null : 60 + i;
  };
  const desce = e => { const m = doPc(e); if (m != null && !e.repeat) { apertar(`pc${m}`, m); aoTocar?.(m); } };
  const sobe = e => { const i = TECLAS_PC.indexOf(e.key.toLowerCase()); if (i >= 0) soltar(`pc${60 + i}`); };
  const tudo = () => [...presas.keys()].forEach(soltar);
  const eventos = [['pointermove', mover], ['pointerup', fim], ['pointercancel', fim], ['keydown', desce], ['keyup', sobe], ['blur', tudo]];
  eventos.forEach(([n, f]) => addEventListener(n, f));

  function centrar(m, suave) {
    if (I.tipo !== 'teclas') return; // o braço e a gaita abrem do começo
    const b = botao(m);
    if (b) trilha.scrollTo({ left: b.offsetLeft + b.offsetWidth / 2 - trilha.clientWidth / 2, behavior: suave ? 'smooth' : 'auto' });
  }
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  caixa.querySelectorAll('[data-mover]').forEach(b => b.addEventListener('click', () =>
    trilha.scrollBy({ left: b.dataset.mover * trilha.clientWidth * 0.6, behavior: calmo ? 'auto' : 'smooth' })));

  return {
    el: caixa, centrar, nomes,
    tem: m => lugares(m).length > 0,
    marcar(m, texto) {
      botao(m)?.classList.add('marca');
      caixa.querySelector('.mover span').textContent = texto ?? '';
    },
    achou(m, b = botao(m)) { b?.classList.add('achou'); },
    // Pinta a resposta e deixa à vista tudo o que vai tocar.
    mostrar(ms, todas = ms) {
      escolher(ms);
      ms.forEach(m => botao(m)?.classList.add('on'));
      const faltam = ms.filter(m => !lugares(m).length);
      if (faltam.length) caixa.querySelector('.mover span').textContent = `Este instrumento não tem: ${faltam.map(nome).join(', ')}`;
      else if (umaPorVez) caixa.querySelector('.mover span').textContent = 'Toque uma nota de cada vez';
      if (I.tipo === 'teclas') return centrar(Math.round((Math.min(...todas) + Math.max(...todas)) / 2));
      const casas = (ms.length ? ms : todas).map(botao).filter(Boolean).map(b => b.offsetLeft);
      if (casas.length) trilha.scrollTo({ left: (Math.min(...casas) + Math.max(...casas)) / 2 - trilha.clientWidth / 2 + 24 });
    },
    acender(ms) {
      teclas.querySelectorAll('.soa').forEach(b => { if (!ms.some(m => botao(m) === b)) b.classList.remove('soa'); });
      ms.forEach(m => botao(m)?.classList.add('soa'));
    },
    fechar() { tudo(); vivo = false; abertos.delete(deFora); eventos.forEach(([n, f]) => removeEventListener(n, f)); },
  };
}
