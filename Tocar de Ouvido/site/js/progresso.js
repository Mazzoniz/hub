// Progresso salvo só no aparelho, com revisão espaçada dos pontos fracos.
import { LICOES, TODAS_AS_LICOES, CAMPOS, licaoPorId, criarPergunta } from './licoes.js';
import { classificar } from './pontos.js';
import { INSTRUMENTOS, instrumento } from './instrumentos.js';

const CHAVE = 'tocar-de-ouvido';
const DIA = 864e5;
const ESPERA = [0, 1, 2, 4, 8, 16, 30];
export const META = { janela: 12, acertos: 10 };

export const PADRAO = {
  tons: [0, 7, 5], estilo: 'nomes', perguntas: 10, minutos: 10, pensar: 5,
  repetir: true, explicar: true, falarSempre: false, instrumento: 'piano', dificil: false, umToque: false, teclado: false, desafio: true, nomesTeclas: true, midi: false, midiSom: true, campos: ['maior:0'], sons: 'acordes', ouvirHino: 'vozes', volPiano: 1, volVoz: 1,
};
const novo = () => ({ v: 1, itens: {}, licoes: {}, dias: {}, rodadas: {}, telaApagada: null, cfg: { ...PADRAO } });

const num = (x, min, max, p) => (Number.isFinite(x) ? Math.min(max, Math.max(min, x)) : p);

// Aceita só o que conhecemos: serve para o que está salvo e para a cópia colada.
export function conferir(bruto) {
  if (!bruto || typeof bruto !== 'object' || bruto.v !== 1) return null;
  const e = novo();
  for (const l of TODAS_AS_LICOES) {
    const u = bruto.licoes?.[l.id];
    if (Array.isArray(u)) e.licoes[l.id] = u.slice(-META.janela).map(x => (x ? 1 : 0));
    for (const it of l.itens) {
      const k = `${l.id}/${it}`;
      const s = bruto.itens?.[k];
      if (s) e.itens[k] = { n: num(s.n, 0, 1e6, 0), ok: num(s.ok, 0, 1e6, 0), caixa: Math.round(num(s.caixa, 0, 6, 0)), vence: num(s.vence, 0, 1e14, 0), ms: num(s.ms, 0, 1e6, 0) };
    }
  }
  for (const k of ['geral', ...TODAS_AS_LICOES.map(l => l.id)]) {
    const u = bruto.rodadas?.[k];
    const boas = Array.isArray(u) ? u.filter(x => [x?.p, x?.max, x?.d].every(Number.isFinite) && x.max > 0 && x.max <= 5000 && x.p >= 0 && x.p <= x.max && x.d >= 0 && x.d < 1e14) : [];
    if (boas.length) e.rodadas[k] = boas.reduce((l, { p, max, d }) => classificar(l, { p, max, d }), []);
  }
  for (const [d, x] of Object.entries(bruto.dias ?? {})) {
    if (/^\d{4}-\d\d-\d\d$/.test(d)) e.dias[d] = { seg: num(x?.seg, 0, 86400, 0), n: num(x?.n, 0, 1e5, 0), ok: num(x?.ok, 0, 1e5, 0) };
  }
  const c = bruto.cfg ?? {};
  const tons = Array.isArray(c.tons) ? [...new Set(c.tons.filter(t => Number.isInteger(t) && t >= 0 && t < 12))] : [];
  if (tons.length) e.cfg.tons = tons;
  const campos = Array.isArray(c.campos) ? CAMPOS.filter(x => c.campos.includes(x)) : [];
  if (campos.length) e.cfg.campos = campos;
  if (['notas', 'os-dois'].includes(c.sons)) e.cfg.sons = c.sons;
  if (Object.hasOwn(INSTRUMENTOS, c.instrumento)) e.cfg.instrumento = c.instrumento;
  if (['melodia', 'instrumento'].includes(c.ouvirHino)) e.cfg.ouvirHino = c.ouvirHino;
  if (c.estilo === 'cifras') e.cfg.estilo = 'cifras';
  e.cfg.perguntas = num(c.perguntas, 5, 50, PADRAO.perguntas);
  e.cfg.minutos = num(c.minutos, 1, 20, PADRAO.minutos);
  e.cfg.pensar = num(c.pensar, 2, 20, PADRAO.pensar);
  e.cfg.volPiano = num(c.volPiano, 0.1, 1.3, 1);
  e.cfg.volVoz = num(c.volVoz, 0, 1.3, 1);
  for (const k of ['repetir', 'explicar', 'falarSempre', 'teclado', 'desafio', 'nomesTeclas', 'midi', 'midiSom', 'dificil', 'umToque']) if (typeof c[k] === 'boolean') e.cfg[k] = c[k];
  if (['sim', 'nao'].includes(bruto.telaApagada)) e.telaApagada = bruto.telaApagada;
  return e;
}

export let estado = novo();
export function abrir() {
  try { estado = conferir(JSON.parse(localStorage.getItem(CHAVE))) ?? novo(); } catch { estado = novo(); }
}
export function salvar() {
  try { localStorage.setItem(CHAVE, JSON.stringify(estado)); } catch { /* sem armazenamento: vale só nesta visita */ }
}
export function trocar(e) { estado = e; salvar(); }
export const zerar = () => trocar({ ...novo(), cfg: estado.cfg });

export function hoje(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
const doDia = () => (estado.dias[hoje()] ??= { seg: 0, n: 0, ok: 0 });
export function somarTempo(seg) { doDia().seg += seg; }

// Chute certo conta como prática, mas não como aprendido.
export function registrar(q, certo, chute, ms, agora = Date.now()) {
  const s = (estado.itens[q.chave] ??= { n: 0, ok: 0, caixa: 0, vence: 0, ms: 0 });
  const sabe = certo && !chute;
  s.ms = Math.round(s.n ? s.ms * 0.8 + ms * 0.2 : ms);
  s.n++; if (sabe) s.ok++;
  if (!sabe) { s.caixa = 0; s.vence = agora; }
  else if (agora >= s.vence) { s.caixa = Math.min(6, s.caixa + 1); s.vence = agora + ESPERA[s.caixa] * DIA; }
  const u = (estado.licoes[q.licao] ??= []);
  u.push(sabe ? 1 : 0);
  if (u.length > META.janela) u.shift();
  const d = doDia(); d.n++; if (sabe) d.ok++;
  salvar();
}

// Devolve a posição da rodada no ranking da lição (0 é a melhor) ou -1 se ficou fora.
export function guardarRodada(id, p, max, d = Date.now()) {
  const rodada = { p, max, d };
  const lista = (estado.rodadas[id ?? 'geral'] = classificar(ranking(id), rodada));
  salvar();
  return lista.indexOf(rodada);
}
export const ranking = id => estado.rodadas[id ?? 'geral'] ?? [];

export const acertosRecentes = id => (estado.licoes[id] ?? []).reduce((a, b) => a + b, 0);
export const dominada = id => acertosRecentes(id) >= META.acertos;
export const atual = () => LICOES.find(l => !dominada(l.id)) ?? LICOES[LICOES.length - 1];

function sortear(r, chaves, agora) {
  const pesos = chaves.map(k => {
    const s = estado.itens[k];
    const [l, it] = [k.slice(0, k.indexOf('/')), k.slice(k.indexOf('/') + 1)];
    const p = licaoPorId(l).pesos?.[it] ?? 1;
    if (!s) return 1.5 * p;
    return p * (1 + 2.5 * (1 - s.ok / s.n) + (agora >= s.vence ? 0.8 : 0));
  });
  let x = r() * pesos.reduce((a, b) => a + b, 0);
  return chaves[pesos.findIndex(p => (x -= p) < 0)] ?? chaves[0];
}
const chavesDe = l => l.itens.map(i => `${l.id}/${i}`);

// A gaita em Dó só toca bem em Dó maior e em Lá menor.
const tonsDoInstrumento = l => { const { tons } = instrumento(estado.cfg.instrumento); return tons && (l.id === 'graus-menor' ? tons.map(t => (t + 9) % 12) : tons); };
// Sequência de perguntas. Sem lição escolhida, alterna a lição atual com revisão, em blocos de 5.
export function sequencia(r, licaoId, agora = Date.now()) {
  const propria = licaoId && licaoPorId(licaoId).sequencia;
  if (propria) return propria(r, estado.cfg);
  let n = 0, bloco, tom, ultima, repetidas = 0;
  return () => {
    if (n % 5 === 0) {
      bloco = licaoId ? licaoPorId(licaoId) : atual();
      const vistas = LICOES.filter(l => l !== bloco && estado.licoes[l.id]?.length);
      if (!licaoId && vistas.length && (n / 5) % 2 === 1) {
        const chave = sortear(r, vistas.flatMap(chavesDe).filter(k => estado.itens[k]), agora);
        bloco = licaoPorId(chave.slice(0, chave.indexOf('/')));
      }
    }
    n++;
    let chave = sortear(r, chavesDe(bloco), agora);
    if (chave === ultima && ++repetidas > 1) chave = r.de(chavesDe(bloco).filter(k => k !== ultima));
    if (chave !== ultima) repetidas = 0;
    ultima = chave;
    const q = criarPergunta(bloco.id, r, { tons: bloco.tons ?? tonsDoInstrumento(bloco) ?? estado.cfg.tons, item: chave.slice(chave.indexOf('/') + 1), evitar: tom, ouvir: estado.cfg.ouvirHino });
    tom = q.tom;
    return q;
  };
}
