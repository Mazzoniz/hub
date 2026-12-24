// Som: carrega o piano e as falas, mistura tudo em um único áudio e toca por um elemento <audio>.
// Usar <audio> (e não a Web Audio ao vivo) é o que dá chance de o treino continuar com a tela apagada.

import { arranjar, instrumento, notasDoSom } from './instrumentos.js';

export const SR = 24000;
const AMOSTRAS = [39, 42, 45, 48, 51, 54, 57, 60, 63, 66, 69, 72, 75, 78, 81, 84];

const CORO = [40, 44, 48, 52, 56, 60, 64, 68, 72, 76, 80];

const banco = { piano: new Map(), coro: new Map(), inst: {}, voz: {}, indice: null };
export const duracaoDaFala = id => banco.indice[id][2];

// ---------- mistura (funções puras, testadas fora do navegador) ----------

function somar(saida, i, v) {
  const s = saida[i] + v;
  saida[i] = s > 32767 ? 32767 : s < -32768 ? -32768 : s;
}

const maisPerto = (m, lista = AMOSTRAS) => lista.reduce((b, a) => (Math.abs(a - m) < Math.abs(b - m) ? a : b));
// Nota ao vivo, já na altura real do instrumento. `ganho` iguala o volume do coro ao dos outros.
export function amostraDe(m, id) {
  const { som } = instrumento(id);
  const [lista, sons] = som === 'voz' ? [CORO, banco.coro] : som ? [notasDoSom(som), banco.inst[som]] : [AMOSTRAS, banco.piano];
  const base = maisPerto(m, lista);
  return { chave: `${som ?? 'piano'}${base}`, base, dados: sons.get(base), ganho: som === 'voz' ? 1.3 : 0.85 };
}

export function misturarNota(saida, { t, m, dur, vel = 1, coro, inst }, piano, volume = 1) {
  const base = maisPerto(m, coro ? CORO : inst ? notasDoSom(inst) : AMOSTRAS);
  const f = piano.get(base);
  const passo = 2 ** ((m - base) / 12);
  const ini = Math.round(t * SR);
  const corpo = Math.round(dur * SR);
  const soltura = Math.round(0.28 * SR);
  const fim = Math.min(corpo + soltura, Math.floor((f.length - 2) / passo), saida.length - ini);
  const g = (coro ? 1.3 : 0.85) * vel * volume;
  for (let i = 0; i < fim; i++) {
    const p = i * passo;
    const k = p | 0;
    let v = (f[k] + (f[k + 1] - f[k]) * (p - k)) * g;
    if (i > corpo) { const x = 1 - (i - corpo) / soltura; v *= x * x; }
    somar(saida, ini + i, v);
  }
}

export function misturarFala(saida, { t, id }, voz, indice, volume = 1) {
  const [pacote, a, d] = indice[id];
  const f = voz[pacote];
  // Alguns navegadores atrasam o MP3 em poucos centésimos: a folga evita cortar a última sílaba.
  const de = Math.max(0, Math.round((a - 0.05) * SR));
  const n = Math.min(Math.round((d + 0.12) * SR), f.length - de);
  const ini = Math.max(0, Math.round((t - 0.05) * SR));
  for (let i = 0; i < n && ini + i < saida.length; i++) somar(saida, ini + i, f[de + i] * volume);
}

export function cabecalhoWav(amostras) {
  const b = new DataView(new ArrayBuffer(44));
  const txt = (p, s) => [...s].forEach((c, i) => b.setUint8(p + i, c.charCodeAt(0)));
  txt(0, 'RIFF'); b.setUint32(4, 36 + amostras * 2, true); txt(8, 'WAVEfmt ');
  b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true);
  b.setUint32(24, SR, true); b.setUint32(28, SR * 2, true); b.setUint16(32, 2, true); b.setUint16(34, 16, true);
  txt(36, 'data'); b.setUint32(40, amostras * 2, true);
  return b.buffer;
}

const respirar = () => new Promise(r => setTimeout(r));

// eventos: [{ t, m, dur, vel }] para notas e [{ t, id }] para falas
export async function renderizar(eventos, duracao, { volPiano = 1, volVoz = 1, instrumento: instr } = {}, fonte = banco, aoAndar) {
  const saida = new Int16Array(Math.ceil(duracao * SR));
  eventos = arranjar(eventos, instr);
  for (let i = 0; i < eventos.length; i++) {
    const e = eventos[i];
    if (e.id) misturarFala(saida, e, fonte.voz, fonte.indice, volVoz);
    else misturarNota(saida, e, e.coro ? fonte.coro : e.inst ? fonte.inst[e.inst] : fonte.piano, volPiano);
    if (i % 60 === 59) { aoAndar?.(i / eventos.length); await respirar(); }
  }
  return saida;
}

export const paraWav = pcm => new Blob([cabecalhoWav(pcm.length), pcm.buffer], { type: 'audio/wav' });

// ---------- carregamento ----------

function paraInt16(buffer) {
  const f = buffer.getChannelData(0);
  const s = new Int16Array(f.length);
  for (let i = 0; i < f.length; i++) s[i] = Math.max(-1, Math.min(1, f[i])) * 32767;
  return s;
}

// As vozes do coro só são baixadas quando um hino cantado vai tocar.
let carregandoCoro;
export function carregarCoro() {
  carregandoCoro ??= Promise.all(CORO.map(async m => {
    const Ctx = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    const ctx = new Ctx(1, 1, SR);
    const r = await fetch(`audio/coro/${m}.mp3`);
    if (!r.ok) throw new Error(`coro ${r.status}`);
    const dados = await r.arrayBuffer();
    banco.coro.set(m, paraInt16(await new Promise((ok, erro) => ctx.decodeAudioData(dados, ok, erro)?.catch?.(erro))));
  })).catch(e => { carregandoCoro = null; throw e; });
  return carregandoCoro;
}

// Cada instrumento é um arquivo só, com uma nota a cada 4 semitons em fatias de 3,2 s.
const FATIA = 3.2;
const pedidos = {};
function carregarSom(som) {
  pedidos[som] ??= (async () => {
    const Ctx = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    const ctx = new Ctx(1, 1, SR);
    const r = await fetch(`audio/inst/${som}.mp3`);
    if (!r.ok) throw new Error(`${som} ${r.status}`);
    const dados = await r.arrayBuffer();
    const tudo = paraInt16(await new Promise((ok, erro) => ctx.decodeAudioData(dados, ok, erro)?.catch?.(erro)));
    banco.inst[som] = new Map(notasDoSom(som).map((m, i) => {
      const f = tudo.subarray(Math.round((i * FATIA + 0.03) * SR), Math.round(((i + 1) * FATIA - 0.01) * SR));
      let pico = 0;
      for (const v of f) pico = Math.max(pico, Math.abs(v));
      let k = 0;
      while (k < f.length && Math.abs(f[k]) < pico * 0.03) k++;
      return [m, f.subarray(Math.max(0, k - 60))];
    }));
  })().catch(e => { delete pedidos[som]; throw e; });
  return pedidos[som];
}
// Deixa pronto tudo o que vai tocar: piano e falas sempre; coro e instrumento só quando são usados.
export async function preparar(cfg, eventos = [], aoAndar) {
  const { som } = instrumento(cfg.instrumento);
  await Promise.all([carregar(aoAndar), (som === 'voz' || eventos.some(e => e.coro)) && carregarCoro(), som && som !== 'voz' && carregarSom(som)]);
}

let carregando;
const ouvintes = new Set();
export function carregar(aoAndar) {
  if (aoAndar) ouvintes.add(aoAndar);
  carregando ??= (async () => {
    const Ctx = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    const ctx = new Ctx(1, 1, SR);
    let feitos = 0;
    const total = AMOSTRAS.length + 5;
    const abrir = async url => {
      const r = await fetch(url);
      if (!r.ok) throw new Error(url);
      const dados = await r.arrayBuffer();
      const b = await new Promise((ok, erro) => ctx.decodeAudioData(dados, ok, erro)?.catch?.(erro));
      ouvintes.forEach(f => f(++feitos / total));
      return paraInt16(b);
    };
    const [indice, frases, notas, campo, hino, tom] = await Promise.all([
      fetch('audio/voz/indice.json').then(r => r.json()),
      abrir('audio/voz/frases.mp3'), abrir('audio/voz/notas.mp3'), abrir('audio/voz/campo.mp3'), abrir('audio/voz/hino.mp3'), abrir('audio/voz/tom.mp3'),
      ...AMOSTRAS.map(async m => banco.piano.set(m, await abrir(`audio/piano/${m}.mp3`))),
    ]);
    banco.indice = indice;
    banco.voz = { frases, notas, campo, hino, tom };
  })().catch(e => { carregando = null; throw e; });
  return carregando.finally(() => ouvintes.delete(aoAndar));
}

// ---------- tocador ----------

export const audio = typeof Audio === 'undefined' ? null : new Audio();
if (audio) { audio.preload = 'auto'; audio.setAttribute('playsinline', ''); }
// No iPhone, faz o som sair mesmo com a chave de silencioso ligada (onde o Safari permite).
try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* não existe aqui */ }
let endereco;

export function usar(blob) {
  const velho = endereco;
  endereco = URL.createObjectURL(blob);
  audio.src = endereco;
  if (velho) URL.revokeObjectURL(velho);
}

// O celular só libera som depois de um toque. No primeiro toque tocamos um silêncio curto.
let liberado = false;
export function destravar() {
  if (liberado || !audio.paused) return;
  liberado = true;
  usar(paraWav(new Int16Array(SR / 10)));
  audio.play().catch(() => { liberado = false; });
}

let vez = 0, encerrar = null;
// Devolve true se tocou até o fim, false se foi interrompido. Lança erro se o celular bloquear.
// aoAndar(segundos) é chamado a cada quadro enquanto toca, e com null no fim.
export async function tocar(eventos, cfg, aoAndar) {
  const minha = ++vez;
  await preparar(cfg, eventos);
  if (minha !== vez) return false;
  const dur = eventos.reduce((x, e) => Math.max(x, e.t + (e.id ? duracaoDaFala(e.id) : e.dur + 0.3)), 0) + 0.15;
  const pcm = await renderizar(eventos, dur, cfg);
  if (minha !== vez) return false;
  usar(paraWav(pcm));
  await audio.play();
  let andando = !!aoAndar;
  const quadro = () => { if (!andando) return; aoAndar(audio.currentTime); requestAnimationFrame(quadro); };
  quadro();
  return new Promise(ok => {
    const fim = () => { if (encerrar === fim) encerrar = null; if (andando) { andando = false; aoAndar(null); } ['ended', 'emptied', 'pause'].forEach(x => audio.removeEventListener(x, fim)); ok(minha === vez && audio.ended); };
    encerrar = fim;
    ['ended', 'emptied', 'pause'].forEach(x => audio.addEventListener(x, fim)); // pause: o aparelho interrompeu
  });
}

export function calar() { vez++; audio.pause(); encerrar?.(); }
