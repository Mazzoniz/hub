// Lições e gerador de perguntas. Tudo sai daqui como dados: quem toca e quem desenha são outros módulos.
import {
  INTERVALOS, tonica, escala, acorde, intervalo, cadencia, transpor, nota, cifra,
  nomeDaNota, nomeDoAcorde, TONS, CAMPO, campo, acordeCurto,
} from './teoria.js';
import { HINOS, PARTES, trecho } from './hinos.js';
import { lerAcorde, lerNota, lerGrau, lerIntervalo, porPalavra } from './escrita.js';
import { coral, inicioDoFinal, temposDe, tonicaDoCoro } from './coro.js';

// Sorteio com semente: a mesma semente gera sempre a mesma sessão.
export function sorteio(semente) {
  let s = semente >>> 0;
  const r = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  r.de = lista => lista[Math.floor(r() * lista.length)];
  r.entre = (a, b) => a + Math.floor(r() * (b - a + 1));
  return r;
}

const ev = (t, m, dur, vel = 1) => ({ t, m, dur, vel });
const seguidas = (ms, t = 0, passo = 0.9, dur = 1) => ms.map((m, i) => ev(t + i * passo, m, dur));
const juntas = (ms, t = 0, dur = 2, vel = 1) => ms.map(m => ev(t, m, dur, vel));
const tocaCadencia = (ton, modo) => cadencia(ton, modo).flatMap((a, i) => juntas(a, i * 0.62, i === 3 ? 1.1 : 0.6, 0.62));
const FIM_CADENCIA = 4 * 0.62 + 1.1;

const op = (id, rotulo) => ({ id, rotulo });

// Resposta escrita: devolve o id da opção, 'outra' (entendeu, mas não é nenhuma das opções) ou undefined (não entendeu).
const lerNoCampo = (cs, id) => texto => {
  const g = lerGrau(texto);
  if (g) return id(g);
  const a = lerAcorde(texto);
  if (!a) return undefined;
  const i = cs.findIndex(c => c.notas[0].m % 12 === a.pc && (!a.dito || c.tipo === a.tipo)); // dentro do campo, só o nome já diz qual é
  return i < 0 ? 'outra' : id(i + 1);
};
const lerNaEscala = (esc, id) => texto => {
  const g = lerGrau(texto);
  if (g) return id(g);
  const pc = lerNota(texto);
  if (pc == null) return undefined;
  const i = esc.findIndex(n => n.m % 12 === pc);
  return i < 0 ? 'outra' : id(i + 1);
};
const sonsDe = (ids, som) => Object.fromEntries(ids.map(id => [id, () => som(id)]));
const COMO = {
  grau: 'O número (4) ou o nome (Fá, F).', acorde: 'O grau (4 ou IV) ou o nome (Fá, F, Ré menor, Dm).',
  intervalo: 'Por exemplo: terça maior, 3M, quinta.', inversao: 'Por exemplo: fundamental, primeira, segunda.',
  tom: 'Só o tom. Por exemplo: Sol ou G.', nota: 'Por exemplo: Mi, E, Fá#.',
};

// Desafio depois da resposta: qual nota procurar no teclado.
const comecoFim = ms => [['a nota que começou', ms[0]], ['a nota que terminou', ms[ms.length - 1]]];
const graveAguda = ms => [['a nota mais grave do acorde', ms[0]], ['a nota mais aguda do acorde', ms[ms.length - 1]]];

const APELIDO = {
  1: 'casa', 2: 'perto de casa', 3: 'repouso doce', 4: 'pede para descer',
  5: 'firme e aberta', 6: 'suave', 7: 'quase chegando',
};
// Caminho de volta até a tônica, tocado depois da resposta.
const VOLTA = { 1: [1], 2: [2, 1], 3: [3, 2, 1], 4: [4, 3, 2, 1], 5: [5, 6, 7, 8], 6: [6, 7, 8], 7: [7, 8] };

function graus(modo, lista) {
  return {
    itens: lista.map(g => `${modo}:${g}`),
    opcoes: () => lista.map(g => op(`${modo}:${g}`, `${g} · ${APELIDO[g]}`)),
    fala: 'p.grau', como: COMO.grau,
    gerar(r, item, pc) {
      const g = Number(item.split(':')[1]);
      const t = tonica(pc, modo);
      const esc = escala(t, modo);
      const n = esc[g - 1];
      const alt = k => (k === 8 ? t.m + 12 : esc[k - 1].m);
      return {
        resposta: item,
        som: [...tocaCadencia(t, modo), ev(FIM_CADENCIA, n.m, 1.6)],
        curto: [ev(0, n.m, 1.6)], campoCerto: { pc: t.m % 12, tipo: modo },
        escrita: lerNaEscala(esc, k => `${modo}:${k}`), amostras: sonsDe(lista.map(k => `${modo}:${k}`), id => [ev(0, alt(+id.split(':')[1]), 1.4)]),
        depois: seguidas(VOLTA[g].map(alt), 0, 0.6, 0.8),
        notas: [n], contexto: [t], marca: [t.m, 'casa'],
        alvos: [['a última nota', n.m], ['a casa', t.m]],
        titulo: e => `${g} · ${nomeDaNota(n, e)}`,
        detalhe: e => `Tom de ${nomeDoAcorde(t, modo, e)}`,
        falas: [`g.${g}`, `nota.${cifra(n)}`],
        porque: `pq.g.${modo === 'menor' && [3, 6, 7].includes(g) ? 'm' : ''}${g}`,
      };
    },
  };
}

function intervalos(ids, jeitos) {
  return {
    itens: jeitos.flatMap(j => ids.map(i => `${i}:${j}`)),
    opcoes: () => ids.map(i => op(i, INTERVALOS[i].nome)),
    fala: 'p.intervalo', como: COMO.intervalo,
    gerar(r, item, pc) {
      const [id, jeito] = item.split(':');
      const [a, b] = intervalo(55 + ((pc - 55) % 12 + 12) % 12, id);
      const ordem = jeito === 'desce' ? [b, a] : [a, b];
      const ms = ordem.map(n => n.m);
      const som = jeito === 'junto' ? juntas(ms, 0, 2) : seguidas(ms, 0, 0.95, 1.3);
      return {
        resposta: id, som, curto: som, escrita: lerIntervalo,
        amostras: sonsDe(ids, x => { const s = INTERVALOS[x].semis * (jeito === 'desce' ? -1 : 1); const par = [ms[0], ms[0] + s]; return jeito === 'junto' ? juntas(par, 0, 1.8) : seguidas(par, 0, 0.8, 1); }),
        depois: [...seguidas(ms, 0, 0.7, 0.9), ...juntas(ms, 1.7, 1.8)],
        notas: ordem, marca: jeito === 'junto' ? null : [ordem[0].m, 'primeira'],
        alvos: jeito === 'junto' ? [['a nota mais grave', a.m], ['a nota mais aguda', b.m]] : comecoFim(ms),
        titulo: () => INTERVALOS[id].nome,
        detalhe: e => ordem.map(n => nomeDaNota(n, e)).join(jeito === 'junto' ? ' + ' : ' → '),
        falas: [`i.${id}`, `n1.${cifra(ordem[0])}`, `n2.${cifra(ordem[1])}`],
        porque: `pq.i.${id}`,
      };
    },
  };
}

// O acorde inteiro de uma vez, ou desmontado.
const partes = ms => ({ junto: juntas(ms, 0, 2.4), separado: seguidas(ms, 0, 0.65, 0.95) });
const variante = (rotulo, notas) => ({ rotulo, nome: e => notas.map(n => nomeDaNota(n, e)).join(' '), ms: notas.map(n => n.m) });

const INV = ['Posição fundamental', 'Primeira inversão', 'Segunda inversão'];

// Sons de uma pergunta: `som` é a versão completa (mãos livres); na tela tocam as versões curtas,
// `tela` (ao abrir), `repetir` (Ouvir de novo) e `breve` (ao mostrar a resposta). `depois` só toca se a pessoa pedir.
function acordes({ tipos, inversoes, perguntaInversao, fala, aberto }) {
  const itens = tipos.flatMap(t => inversoes.map(i => `${t}:${i}`));
  const rotulo = (t, i) => perguntaInversao
    ? (tipos.length > 1 ? `${t === 'maior' ? 'Maior' : 'Menor'}, ${INV[i].toLowerCase()}` : INV[i])
    : (t === 'maior' ? 'Maior' : 'Menor');
  return {
    itens, fala, como: perguntaInversao ? (tipos.length > 1 ? 'Por exemplo: menor, primeira inversão.' : COMO.inversao) : 'Maior ou menor.',
    opcoes: () => perguntaInversao
      ? itens.map(x => { const [t, i] = x.split(':'); return op(x, rotulo(t, +i)); })
      : tipos.map(t => op(t, rotulo(t, 0))),
    gerar(r, item, pc) {
      const [tipo, inv] = [item.split(':')[0], Number(item.split(':')[1])];
      const raiz = tonica(pc, tipo, 52);
      const ns = acorde(raiz, tipo, inv);
      const ms = ns.map(n => n.m);
      const som = aberto
        ? [...juntas(ms, 0, 1.5), ...seguidas(ms, 1.7, 0.55, 0.9)]
        : juntas(ms, 0, 2.2);
      const junto = juntas(ms, 0, 2.2);
      return {
        resposta: perguntaInversao ? item : tipo, som, curto: som, tela: junto, exemplo: junto, breve: junto,
        depois: [...juntas(ms, 0, 1.5), ...seguidas(ms, 1.8, 0.5, 0.8), ...juntas(ms, 3.5, 1.9)],
        partes: partes(ms),
        amostras: sonsDe(perguntaInversao ? itens : tipos, x => juntas(acorde(raiz, x.split(':')[0], perguntaInversao ? +x.split(':')[1] : inv).map(n => n.m), 0, 1.8)),
        escrita: texto => {
          const tp = /^\s*M\b/.test(texto) ? 'maior' : porPalavra(texto, { menor: /\b(menor|m)\b/, maior: /\bmaior\b/ });
          if (!perguntaInversao) return tp;
          const i = porPalavra(texto, { 0: /fundamental|\b0\b/, 1: /primeira|\b1/, 2: /segunda|\b2/ });
          return i == null || (tipos.length > 1 && !tp) ? undefined : `${tipos.length > 1 ? tp : tipos[0]}:${i}`;
        },
        comparar: perguntaInversao
          ? { titulo: 'Compare as três posições', lista: INV.map((rot, i) => variante(rot, acorde(raiz, tipo, i))) }
          : { titulo: 'Compare os dois', lista: tipos.map(x => variante(rotulo(x, 0), acorde(raiz, x))) },
        alvos: graveAguda(ms),
        notas: ns, raiz, marca: perguntaInversao ? null : [ms[0], 'grave'],
        titulo: e => nomeDoAcorde(raiz, tipo, e),
        detalhe: e => `${INV[inv]}: ${ns.map(n => nomeDaNota(n, e)).join(' ')}`,
        falas: [`ac.${cifra(raiz)}.${tipo}`, ...(perguntaInversao ? [`inv.${inv}`, `baixo.${cifra(ns[0])}`] : [])],
        porque: perguntaInversao ? `pq.inv.${inv}` : `pq.ac.${tipo}`,
      };
    },
  };
}

const DITO = { igual: /igua|mesm|repet/, diferente: /diferen|mud/, sobe: /sub|sob|agud|cima/, desce: /desc|grave|baixo/, perto: /passo|curto|perto|peque/, longe: /salto|grande|longe/, casa: /casa|cheg/, ar: /\bar\b/ };
const soEstas = ids => Object.fromEntries(ids.map(id => [id, DITO[id]]));
function duasNotas({ itens, opcoes, fala, regra }) {
  return {
    itens, opcoes: () => opcoes, fala, como: opcoes.map(o => o.rotulo).join(' ou '),
    gerar(r, item, pc) {
      const { delta, resposta, porque } = regra(r, item);
      const base = tonica(pc, 'maior', delta < 0 ? 62 : 55);
      const ms = [base.m, base.m + delta];
      const passos = [0, 1, 1, 2, 2, 3, 3, 4, 5, 5, 6, 6, 7][Math.abs(delta)] * Math.sign(delta);
      const ns = [base, transpor(base, delta, passos)];
      if (Math.abs(ns[1].a) > 1) ns[1] = { ...nota(TONS.maior[ms[1] % 12]), m: ms[1] };
      const som = seguidas(ms, 0, 1, 1.2);
      return {
        resposta, som, curto: som, depois: som, escrita: x => porPalavra(x, soEstas(opcoes.map(o => o.id))), notas: ns, marca: [base.m, 'primeira'],
        alvos: comecoFim(ms),
        titulo: () => opcoes.find(o => o.id === resposta).rotulo,
        detalhe: e => ns.map(n => nomeDaNota(n, e)).join(' → '),
        falas: [`r.${resposta}`], porque,
      };
    },
  };
}

const casa = {
  itens: ['casa', 'ar'],
  opcoes: () => [op('casa', 'Chegou em casa'), op('ar', 'Ficou no ar')],
  fala: 'p.casa', como: 'Casa ou ar.',
  gerar(r, item, pc) {
    const t = tonica(pc, 'maior');
    const esc = escala(t);
    const alt = g => (g === 8 ? t.m + 12 : esc[g - 1].m);
    const frase = item === 'casa'
      ? r.de([[5, 4, 2, 1], [3, 4, 2, 1], [3, 2, 2, 1], [5, 6, 7, 8], [5, 3, 2, 1]])
      : r.de([[1, 3, 4, 2], [5, 4, 3, 2], [1, 2, 3, 4], [5, 6, 5, 7], [3, 5, 4, 2]]);
    const ultimo = frase[3];
    const volta = { 1: [1], 8: [8], 2: [2, 1], 4: [4, 3, 2, 1], 7: [7, 8] }[ultimo];
    const n = ultimo === 8 ? { ...t, m: t.m + 12 } : esc[ultimo - 1];
    const melodia = seguidas(frase.map(alt), 0, 0.6, 0.75);
    melodia[3].dur = 1.6;
    return {
      resposta: item,
      som: [...tocaCadencia(t, 'maior'), ...melodia.map(e => ({ ...e, t: e.t + FIM_CADENCIA }))],
      curto: melodia, campoCerto: { pc: t.m % 12, tipo: 'maior' }, escrita: x => porPalavra(x, soEstas(['casa', 'ar'])),
      // Repete a melodia. Se ficou no ar, mostra o caminho até a casa.
      depois: item === 'casa' ? melodia : [...melodia, ...seguidas(volta.slice(1).map(alt), 3.6, 0.7, 1.1)],
      notas: [n], contexto: [t], marca: [t.m, 'casa'],
      alvos: comecoFim([melodia[0].m, melodia[3].m]),
      titulo: () => (item === 'casa' ? 'Chegou em casa' : 'Ficou no ar'),
      detalhe: e => `Melodia: ${frase.map(g => nomeDaNota(esc[(g - 1) % 7], e)).join(' ')}. A casa é ${nomeDaNota(t, e)}`,
      falas: [`r.${item}`], porque: `pq.${item}`,
    };
  },
};

const COR = ['casa', 'menor', 'menor', 'sai de casa', 'puxa para casa', 'menor', 'tenso'];
function campoHarmonico(graus) {
  return {
    itens: graus.map(g => `c${g}`), fala: 'campo.pergunta', como: COMO.acorde,
    // Com a pergunta em mãos, mostra os acordes do tom sorteado; sem ela, só o papel de cada um.
    opcoes: (e, q) => graus.map(g => op(`c${g}`, `${CAMPO[g - 1].grau} · ${q ? q.campo[g - 1].nome(e) : COR[g - 1]}`)),
    gerar(r, item, pc) {
      const g = Number(item.slice(1));
      const t = tonica(pc, 'maior', 57);
      const cs = campo(t).map(c => ({ ...c, ms: c.notas.map(n => n.m), nome: e => acordeCurto(c.notas[0], c.tipo, e) }));
      const c = cs[g - 1];
      const comBaixo = x => [x.ms[0] - 12, ...x.ms];
      const curto = juntas(comBaixo(c), 0, 2.2);
      return {
        resposta: item,
        som: [...tocaCadencia(t, 'maior'), ...curto.map(x => ({ ...x, t: x.t + FIM_CADENCIA + 0.3 }))],
        curto, breve: juntas(c.ms, 0, 2.2),
        tela: [...juntas(comBaixo(cs[0]), 0, 1.2, 0.6), ...curto.map(x => ({ ...x, t: x.t + 1.7 }))], repetir: curto,
        depois: [...juntas(c.ms, 0, 1.4), ...seguidas(c.ms, 1.7, 0.5, 0.7), ...juntas(c.ms, 3.3, 1.4), ...(g === 1 ? [] : juntas(cs[0].ms, 5, 1.8))],
        partes: partes(c.ms), campoCerto: { pc: t.m % 12, tipo: 'maior' }, escrita: lerNoCampo(cs, k => `c${k}`),
        amostras: sonsDe(graus.map(k => `c${k}`), id => juntas(comBaixo(cs[+id.slice(1) - 1]), 0, 1.8)),
        comparar: { titulo: 'Compare com os outros acordes do tom', lista: cs.map(x => ({ rotulo: x.grau, nome: x.nome, ms: x.ms })) },
        notas: c.notas, contexto: [t], marca: [t.m, 'casa'], campo: cs,
        alvos: graveAguda(c.ms),
        titulo: e => `${c.grau} · ${c.nome(e)}`,
        detalhe: e => `Tom de ${nomeDoAcorde(t, 'maior', e)}. Notas: ${c.notas.map(n => nomeDaNota(n, e)).join(' ')}`,
        falas: [`campo.g${g}`, `campo.ac.${cifra(c.notas[0])}.${c.tipo}`], porque: `campo.pq${g}`,
      };
    },
  };
}

// ---------- hinos ----------
// Um corte é um ponto em que o acorde muda para I, IV ou V, com música suficiente antes.
const MAX_ANTES = 11; // segundos
const CORTES = PARTES.flatMap(parte => parte.acordes.flatMap((a, k) => {
  const antes = parte.acordes[k - 1];
  if (!antes || antes.v === a.v || !['I', 'IV', 'V'].includes(a.v) || a.d < 1.5 || a.t < 4) return [];
  const seg = 60 / parte.hino.bpm;
  const inicio = parte.acordes.find(x => (a.t - x.t) * seg <= MAX_ANTES);
  return [{ parte, k, de: inicio.t, corte: a.t, ate: a.t + a.d, grau: a.v }];
}));
export const cortesDe = grau => CORTES.filter(c => c.grau === grau);

// Os três jeitos de ouvir um hino. No jeito "melodia", só a voz principal, que é a única com força 1.
export const JEITOS = [['vozes', 'Vozes'], ['melodia', 'Melodia'], ['instrumento', 'Instrumento']];
const cantado = som => som.map(e => ({ ...e, coro: true }));
const jeitosDe = som => ({ vozes: cantado(som), melodia: cantado(som.filter(e => e.vel === 1)), instrumento: som.map(e => ({ ...e, coro: false })) });

function hinos(depois) {
  const graus = [1, 4, 5];
  return {
    itens: graus.map(g => `h${g}`), fala: depois ? 'hino.depois' : 'hino.qual', hinos: true, como: COMO.acorde,
    // Só o papel de cada acorde: o nome dele entregaria o tom do hino.
    opcoes: () => graus.map(g => op(`h${g}`, `${CAMPO[g - 1].grau} · ${COR[g - 1]}`)),
    gerar(r, item, pc, { ouvir: jeito = 'vozes' } = {}) {
      const g = Number(item.slice(1));
      const { parte, de, corte, ate } = r.de(cortesDe(CAMPO[g - 1].grau));
      const t = tonica(pc, 'maior', parte.hino.piso);
      const cs = campo(tonica(pc, 'maior', 57)).map(c => ({ ...c, ms: c.notas.map(n => n.m), nome: e => acordeCurto(c.notas[0], c.tipo, e) }));
      const c = cs[g - 1];
      const casa = juntas(cs[0].ms, 0, 1.1, 0.6);
      const ouvir = trecho(parte, t, de, depois ? corte : ate, 1.5);
      // Para dizer qual acorde tocou, a melodia sozinha não basta: ela só entra em "o que vem depois".
      const jeitos = Object.fromEntries(Object.entries(jeitosDe(ouvir.som)).filter(([j]) => depois || j !== 'melodia').map(([j, x]) => [j, [...casa, ...x]]));
      const ultima = parte.melodia.filter(n => n.t < (depois ? corte : ate) - 1e-6).at(-1);
      // Na resposta, volta um acorde e segue até o acorde perguntado terminar.
      const volta = parte.acordes.filter(a => a.t < corte).slice(-2)[0].t;
      const resp = trecho(parte, t, Math.max(de, volta), ate);
      const final = juntas(c.ms, resp.fim + 0.3, 1.8, 0.8).map(x => ({ ...x, livre: true }));
      return {
        resposta: item, som: jeitos[jeito] ?? jeitos.vozes, jeitos,
        curto: trecho(parte, t, Math.max(de, volta), depois ? corte : ate).som,
        depois: [...resp.som, ...final], breve: juntas(c.ms, 0, 2.2),
        exemplo: juntas([c.ms[0] - 12, ...c.ms], 0, 2.2),
        partes: depois ? null : partes(c.ms), campoCerto: { pc: t.m % 12, tipo: 'maior' }, escrita: lerNoCampo(cs, k => `h${k}`),
        amostras: sonsDe(graus.map(k => `h${k}`), id => { const x = cs[+id.slice(1) - 1].ms; return juntas([x[0] - 12, ...x], 0, 1.8); }),
        comparar: { titulo: 'Compare com os outros acordes do tom', lista: cs.map(x => ({ rotulo: x.grau, nome: x.nome, ms: x.ms })) },
        notas: c.notas, contexto: [t], marca: [t.m, 'casa'], campo: cs,
        alvos: [['a última nota da melodia', t.m + ultima.v]],
        titulo: e => `${c.grau} · ${c.nome(e)}`,
        detalhe: e => `${parte.hino.nome}, em ${nomeDoAcorde(t, 'maior', e)}`,
        falas: [`hino.${parte.hino.id}`, `campo.g${g}`, `campo.ac.${cifra(c.notas[0])}.${c.tipo}`], porque: `campo.pq${g}`,
      };
    },
  };
}

// Só vozes: a pessoa canta a última nota, acha no teclado e descobre o tom.
const VIZINHOS = [5, 7, 2, 10, 9]; // tons que mais se confundem com o certo
function tomDoHino() {
  const nome = (pc, e) => nomeDoAcorde(tonica(pc, 'maior', 55), 'maior', e);
  return {
    itens: HINOS.map(h => h.id), fala: 'hino.tom', tons: [0, 2, 3, 5, 7, 9, 10], teclado: true, semExemplos: true, como: COMO.tom, hinos: true,
    opcoes: (e, q) => (q ? q.opcoesDeTom : Array.from({ length: 12 }, (_, i) => i)).map(pc => op(`t${pc}`, nome(pc, e))),
    gerar(r, item, pc, { ouvir = 'vozes' } = {}) {
      const t = tonicaDoCoro(item, pc);
      const ns = acorde(t, 'maior', 0);
      const ms = ns.map(n => n.m);
      const outros = [...VIZINHOS];
      while (outros.length > 3) outros.splice(Math.floor(r() * outros.length), 1);
      const opcoesDeTom = [pc, ...outros.map(x => (pc + x) % 12)].sort((a, b) => a - b);
      const jeitos = jeitosDe(coral(item, t, { de: inicioDoFinal(item) }));
      const { [ouvir]: som, melodia } = jeitos;
      const final = jeitosDe(coral(item, t, { de: temposDe(item) - 5 }))[ouvir];
      const breve = juntas(ms, 0, 2.2);
      return {
        resposta: `t${pc}`, som, jeitos, curto: final, breve, opcoesDeTom,
        depois: [...som, ...breve.map(x => ({ ...x, t: x.t + duracao(som) + 0.3, livre: true }))],
        rever: 'Ouvir o hino de novo',
        escrita: texto => { const a = lerAcorde(texto); return a ? (a.tipo === 'maior' ? `t${a.pc}` : 'outra') : undefined; },
        amostras: sonsDe(opcoesDeTom.map(x => `t${x}`), id => juntas(acorde(tonica(+id.slice(1), 'maior', 55), 'maior').map(n => n.m), 0, 1.8)),
        trechos: [['Só o final', final]],
        comparar: { titulo: 'O acorde da casa em cada tom', lista: opcoesDeTom.map(x => variante(nome(x), acorde(tonica(x, 'maior', 55), 'maior'))) },
        notas: ns, contexto: [t], marca: [t.m, 'casa'],
        alvos: [['a primeira nota da melodia', melodia[0].m]],
        titulo: e => nome(pc, e),
        detalhe: e => `${HINOS.find(h => h.id === item).nome}. A última nota da melodia é ${nomeDaNota(t, e)}, a casa, e é ela que dá nome ao tom`,
        falas: [`hino.${item}`, `ac.${cifra(t)}.maior`],
      };
    },
  };
}

const TODAS12 = TONS.maior.map((_, pc) => pc);
function nomes(pcs) {
  return {
    itens: pcs.map(pc => `n${pc}`), semTom: true, fala: 'p.nome', como: COMO.nota,
    opcoes: e => pcs.map(pc => {
      const [a, b] = [nota(TONS.maior[pc]), nota(TONS.menor[pc])];
      return op(`n${pc}`, cifra(a) === cifra(b) ? nomeDaNota(a, e) : `${nomeDaNota(b, e)} / ${nomeDaNota(a, e)}`);
    }),
    gerar(r, item) {
      const pc = Number(item.slice(1));
      const n = nota(TONS.maior[pc]);
      return {
        resposta: item,
        som: [ev(0, 60, 1.3), ev(1.7, n.m, 1.7)], curto: [ev(0, 60, 1.3), ev(1.7, n.m, 1.7)], exemplo: [ev(0, n.m, 1.7)],
        escrita: texto => { const x = lerNota(texto); return x == null ? undefined : `n${x}`; }, amostras: sonsDe(pcs.map(x => `n${x}`), id => [ev(0, 60 + +id.slice(1), 1.4)]),
        depois: pc ? seguidas([60, n.m], 0, 0.8, 1.2) : [ev(0, 60, 1.4)],
        notas: [n], contexto: [nota('C')], marca: [60, 'primeira'],
        titulo: e => nomeDaNota(n, e),
        detalhe: e => `Referência: ${nomeDaNota(nota('C'), e)}`,
        falas: [`nota.${cifra(n)}`], porque: null,
      };
    },
  };
}

const IGUAL = [op('igual', 'Iguais'), op('diferente', 'Diferentes')];
const DIRECAO = [op('sobe', 'Subiu'), op('desce', 'Desceu')];
const TAMANHO = [op('perto', 'Passo curto'), op('longe', 'Salto grande')];

export const LICOES = [
  { id: 'igual', titulo: 'Iguais ou diferentes?', modulo: 'Primeiros sons',
    pergunta: 'As duas notas são iguais ou diferentes?',
    explica: 'Você vai ouvir duas notas, uma depois da outra. Só precisa notar se o som se repetiu ou mudou.',
    pesos: { igual: 2 },
    ...duasNotas({ itens: ['igual', 'dif-longe', 'dif-perto'], opcoes: IGUAL, fala: 'p.igual',
      regra: (r, item) => item === 'igual'
        ? { delta: 0, resposta: 'igual', porque: 'pq.igual' }
        : { delta: r.de(item === 'dif-longe' ? [5, 7, 9, 12, -5, -7] : [1, 2, -1, -2]), resposta: 'diferente', porque: 'pq.diferente' } }) },
  { id: 'direcao', titulo: 'Subiu ou desceu?', modulo: 'Primeiros sons',
    pergunta: 'A segunda nota subiu ou desceu?',
    explica: 'No teclado, ir para a direita sobe: o som fica mais agudo, mais fino. Ir para a esquerda desce: o som fica mais grave, mais grosso.',
    ...duasNotas({ itens: ['sobe-longe', 'desce-longe', 'sobe-perto', 'desce-perto'], opcoes: DIRECAO, fala: 'p.direcao',
      regra: (r, item) => {
        const [dir, dist] = item.split('-');
        const d = r.de(dist === 'longe' ? [5, 7, 8, 9, 12] : [1, 2, 3]);
        return { delta: dir === 'sobe' ? d : -d, resposta: dir, porque: `pq.${dir}` };
      } }) },
  { id: 'tamanho', titulo: 'Passo ou salto?', modulo: 'Primeiros sons',
    pergunta: 'Foi um passo curto ou um salto grande?',
    explica: 'Passo curto é ir para uma tecla vizinha. Salto grande é pular várias teclas. Quem percebe essa distância acha a próxima nota muito mais rápido.',
    ...duasNotas({ itens: ['perto-sobe', 'longe-sobe', 'perto-desce', 'longe-desce'], opcoes: TAMANHO, fala: 'p.tamanho',
      regra: (r, item) => {
        const [tam, dir] = item.split('-');
        const d = r.de(tam === 'perto' ? [1, 2] : [7, 8, 9, 12]);
        return { delta: dir === 'sobe' ? d : -d, resposta: tam, porque: `pq.${tam}` };
      } }) },
  { id: 'casa', titulo: 'Achar a casa', modulo: 'Dentro do tom',
    pergunta: 'A melodia chegou em casa ou ficou no ar?',
    explica: 'Toda música tem uma nota que soa como chegada: a tônica, que aqui chamamos de casa. Você ouve quatro acordes que mostram o tom e depois uma melodia curta.',
    ...casa },
  { id: 'campo-3', titulo: 'Campo harmônico: I, IV e V', modulo: 'Dentro do tom',
    pergunta: 'Qual acorde do tom você ouviu?',
    explica: 'Cada tom tem sete acordes que combinam entre si: é o campo harmônico. Comece por três. O I é a casa, o IV sai de casa e o V puxa de volta. No treino, a casa toca primeiro.',
    ...campoHarmonico([1, 4, 5]) },
  { id: 'graus-135', titulo: 'Notas 1, 3 e 5', modulo: 'Dentro do tom',
    pergunta: 'Qual nota do tom você ouviu?',
    explica: 'Contamos as notas a partir da casa: a casa é 1, a próxima é 2, e assim por diante. O número vale em qualquer tom, por isso ajuda tanto a tocar de ouvido. Comece pelas três mais firmes.',
    ...graus('maior', [1, 3, 5]) },
  { id: 'maior-menor', titulo: 'Acorde maior ou menor?', modulo: 'Acordes',
    pergunta: 'O acorde é maior ou menor?',
    explica: 'Acorde são três ou mais notas juntas. O maior costuma soar mais aberto, o menor mais fechado. Só a nota do meio muda, e por uma tecla.',
    ...acordes({ tipos: ['maior', 'menor'], inversoes: [0], fala: 'p.maiormenor' }) },
  { id: 'graus-5', titulo: 'Notas de 1 a 5', modulo: 'Dentro do tom',
    pergunta: 'Qual nota do tom você ouviu?',
    explica: 'Agora entram a 2 e a 4. As duas parecem querer andar: a 2 volta para a casa, a 4 costuma descer para a 3.',
    ...graus('maior', [1, 2, 3, 4, 5]) },
  { id: 'hino-qual', titulo: 'Qual acorde tocou?', modulo: 'Hinos',
    pergunta: 'Qual foi o último acorde do trecho?',
    explica: 'Um pedaço de hino conhecido toca e para em um acorde. Primeiro você ouve a casa sozinha, para se situar. Todos os hinos daqui estão em domínio público.',
    ...hinos(false) },
  { id: 'hino-tom', titulo: 'Descubra o tom do hino', modulo: 'Hinos',
    pergunta: 'Em que tom está o hino?',
    explica: 'Você ouve o final de um hino. Cante junto a última nota e procure essa nota no seu instrumento: quase sempre ela é a casa, e dá nome ao tom.',
    ...tomDoHino() },
  { id: 'interv-1', titulo: 'Segunda, quinta e oitava', modulo: 'Intervalos',
    pergunta: 'Qual é a distância entre as notas?',
    explica: 'Intervalo é a distância entre duas notas. A segunda maior é um passo. A quinta é um salto firme. Na oitava, a mesma nota volta mais aguda.',
    ...intervalos(['2M', '5J', '8J'], ['sobe']) },
  { id: 'graus-7', titulo: 'As sete notas do tom', modulo: 'Dentro do tom',
    pergunta: 'Qual nota do tom você ouviu?',
    explica: 'A escala maior completa. A 7 é a mais inquieta: fica colada na casa e puxa para ela.',
    ...graus('maior', [1, 2, 3, 4, 5, 6, 7]) },
  { id: 'hino-depois', titulo: 'O que vem depois?', modulo: 'Hinos',
    pergunta: 'O trecho parou. Qual acorde vem depois?',
    explica: 'O hino para um pouco antes de o acorde mudar. Cante a continuação por dentro e diga para onde a música vai. É isso que faz alguém acompanhar uma música sem cifra.',
    ...hinos(true) },
  { id: 'campo-7', titulo: 'Campo harmônico completo', modulo: 'Dentro do tom',
    pergunta: 'Qual acorde do tom você ouviu?',
    explica: 'Agora os sete acordes. Os de letra minúscula são menores, e o vii é o mais tenso. Decida se é maior, menor ou tenso, e compare com a casa.',
    ...campoHarmonico([1, 2, 3, 4, 5, 6, 7]) },
  { id: 'inversoes', titulo: 'Inversões do acorde maior', modulo: 'Acordes',
    pergunta: 'Qual é a posição do acorde?',
    explica: 'As mesmas três notas podem ficar em outra ordem. O que muda é a nota mais grave: a primeira, a terça ou a quinta do acorde. O nome do acorde continua o mesmo.',
    ...acordes({ tipos: ['maior'], inversoes: [0, 1, 2], perguntaInversao: true, aberto: true, fala: 'p.inversao' }) },
  { id: 'interv-2', titulo: 'Intervalos até a quinta', modulo: 'Intervalos',
    pergunta: 'Qual é a distância entre as notas?',
    explica: 'Entram a segunda menor, as terças e a quarta. A terça menor e a terça maior são as que decidem se um acorde é menor ou maior.',
    ...intervalos(['2m', '2M', '3m', '3M', '4J', '5J', '8J'], ['sobe', 'desce']) },
  { id: 'graus-menor', titulo: 'As notas do tom menor', modulo: 'Dentro do tom',
    pergunta: 'Qual nota do tom você ouviu?',
    explica: 'No tom menor, as notas 3, 6 e 7 ficam uma tecla mais graves. A casa continua sendo a casa.',
    ...graus('menor', [1, 2, 3, 4, 5, 6, 7]) },
  { id: 'inv-todas', titulo: 'Acorde e inversão juntos', modulo: 'Acordes',
    pergunta: 'O acorde é maior ou menor, e em qual posição?',
    explica: 'Ouça em duas etapas. Primeiro decida se é maior ou menor. Depois preste atenção só na nota mais grave.',
    ...acordes({ tipos: ['maior', 'menor'], inversoes: [0, 1, 2], perguntaInversao: true, aberto: true, fala: 'p.acordeinv' }) },
  { id: 'interv-3', titulo: 'Todos os intervalos', modulo: 'Intervalos',
    pergunta: 'Qual é a distância entre as notas?',
    explica: 'Os doze intervalos dentro da oitava, subindo, descendo e com as notas juntas.',
    ...intervalos(Object.keys(INTERVALOS).filter(i => i !== '1J'), ['sobe', 'desce', 'junto']) },
  { id: 'nomes', titulo: 'Nome da nota, teclas brancas', modulo: 'Nome das notas',
    pergunta: 'A primeira nota é Dó. Qual é a segunda?',
    explica: 'O Dó toca sempre antes, como referência. Compare a segunda nota com ele. Ninguém precisa adivinhar o nome de uma nota sozinha para tocar bem de ouvido.',
    ...nomes([0, 2, 4, 5, 7, 9, 11]) },
  { id: 'nomes-12', titulo: 'Nome da nota, todas as teclas', modulo: 'Nome das notas',
    pergunta: 'A primeira nota é Dó. Qual é a segunda?',
    explica: 'Agora com as teclas pretas. Cada uma tem dois nomes: Dó sustenido e Ré bemol são a mesma tecla.',
    ...nomes(TODAS12) },
];

// ---------- campos à escolha ----------
// Os 14 campos das teclas brancas: sete maiores e sete menores.
const BRANCAS = [0, 2, 4, 5, 7, 9, 11];
export const CAMPOS = ['maior', 'menor'].flatMap(modo => BRANCAS.map(pc => `${modo}:${pc}`));
export const tonicaDoCampo = id => { const [modo, pc] = id.split(':'); return { modo, t: tonica(+pc, modo, 57) }; };
export const nomeDoCampo = (id, e) => { const { modo, t } = tonicaDoCampo(id); return nomeDoAcorde(t, modo, e); };
export const acordesDoCampo = (id, e) => { const { modo, t } = tonicaDoCampo(id); return campo(t, modo).map(c => acordeCurto(c.notas[0], c.tipo, e)); };

const MEUS_CAMPOS = {
  id: 'meus-campos', titulo: 'Campos à sua escolha', modulo: 'Campos', pergunta: 'O que tocou depois da casa?', fala: 'tom.pergunta', como: COMO.acorde,
  itens: CAMPOS.flatMap(c => ['a', 'n'].flatMap(tipo => [1, 2, 3, 4, 5, 6, 7].map(g => `${c}:${tipo}:${g}`))),
  opcoes: (e, q) => [1, 2, 3, 4, 5, 6, 7].map(g => op(`g${g}`, q ? q.opcoesDoCampo[g - 1](e) : `${g}º grau`)),

  // Passa por um campo de cada vez, com os sete sons embaralhados, antes de ir para o próximo.
  // No modo difícil os campos vêm misturados: em bloco, a primeira resposta entregaria o campo das outras.
  sequencia(r, { campos, sons, dificil }) {
    const embaralhar = l => { const x = [...l]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };
    const tipos = sons === 'notas' ? ['n'] : sons === 'acordes' ? ['a'] : ['a', 'n'];
    let fila = [], ultimo;
    const proxima = () => {
      if (!fila.length) {
        let ordem = embaralhar(campos);
        if (ordem.length > 1 && ordem[0] === ultimo) ordem = [...ordem.slice(1), ordem[0]];
        fila = ordem.flatMap(c => tipos.flatMap(t => embaralhar([1, 2, 3, 4, 5, 6, 7]).map(g => `${c}:${t}:${g}`)));
        if (dificil && ordem.length > 1) {
          const voltas = tipos.length * 7; // uma volta por todos os campos de cada vez
          const porCampo = ordem.map((_, i) => embaralhar(fila.slice(i * voltas, (i + 1) * voltas)));
          let fim = ultimo;
          fila = Array.from({ length: voltas }, (_, v) => {
            let o = embaralhar(porCampo.map(l => l[v]));
            if (o[0].startsWith(`${fim}:`)) o = [...o.slice(1), o[0]];
            fim = o.at(-1).split(':').slice(0, 2).join(':');
            return o;
          }).flat();
        }
      }
      const item = fila.shift();
      const c = item.split(':').slice(0, 2).join(':');
      const q = criarPergunta('meus-campos', r, { item, novo: c !== ultimo });
      ultimo = c;
      return q;
    };
    proxima.passada = campos.length * tipos.length * 7;
    return proxima;
  },

  gerar(r, item, _pc, { novo = true } = {}) {
    const [modo, pc, tipo, grau] = item.split(':');
    const g = +grau;
    const t = tonica(+pc, modo, 57);
    const cs = campo(t, modo).map(c => ({ ...c, ms: c.notas.map(n => n.m), nome: e => acordeCurto(c.notas[0], c.tipo, e) }));
    const esc = escala(t, modo);
    const c = cs[g - 1], n = esc[g - 1];
    const acordes = tipo === 'a';
    const alvo = acordes ? juntas([c.ms[0] - 12, ...c.ms], 0, 2.2) : [ev(0, n.m, 1.8)];
    const casa = juntas([cs[0].ms[0] - 12, ...cs[0].ms], 0, 1.2, 0.6);
    const depoisDe = (antes, pausa) => [...antes, ...alvo.map(x => ({ ...x, t: x.t + pausa }))];
    const nomeCampo = e => nomeDoAcorde(t, modo, e);
    return {
      resposta: `g${g}`, tom: +pc, opcoesDoCampo: acordes ? cs.map(x => e => `${x.grau} · ${x.nome(e)}`) : esc.map((x, i) => e => `${i + 1} · ${nomeDaNota(x, e)}`),
      aviso: e => `Campo de ${nomeCampo(e)}`, antes: novo ? [`tom.${cifra(t)}.${modo}`] : [], falaDoCampo: `tom.${cifra(t)}.${modo}`,
      campoCerto: { pc: t.m % 12, tipo: modo }, escrita: acordes ? lerNoCampo(cs, k => `g${k}`) : lerNaEscala(esc, k => `g${k}`),
      amostras: sonsDe([1, 2, 3, 4, 5, 6, 7].map(k => `g${k}`), id => { const k = +id.slice(1) - 1; return acordes ? juntas([cs[k].ms[0] - 12, ...cs[k].ms], 0, 1.8) : [ev(0, esc[k].m, 1.4)]; }),
      // Ao entrar em um campo, quatro acordes mostram o tom. Depois basta lembrar a casa.
      som: novo ? depoisDe(tocaCadencia(t, modo), FIM_CADENCIA + 0.3) : depoisDe(casa, 1.7),
      tela: depoisDe(casa, 1.7), repetir: alvo, curto: alvo,
      breve: acordes ? juntas(c.ms, 0, 2.2) : alvo,
      depois: acordes ? juntas(c.ms, 0, 1.8) : [ev(0, n.m, 1), ev(1.1, t.m, 1.4)],
      rever: acordes ? 'Ouvir o acorde de novo' : 'Ouvir a nota e a casa',
      partes: acordes ? partes(c.ms) : null,
      comparar: acordes ? { titulo: 'Os sete acordes do campo', lista: cs.map(x => ({ rotulo: x.grau, nome: x.nome, ms: x.ms })) }
        : { titulo: 'As sete notas do campo', lista: esc.map((x, i) => ({ rotulo: `${i + 1}`, nome: e => nomeDaNota(x, e), ms: [x.m] })) },
      notas: acordes ? c.notas : [n], contexto: [t], marca: [t.m, 'casa'],
      alvos: acordes ? graveAguda(c.ms) : null,
      titulo: e => (acordes ? `${c.grau} · ${c.nome(e)}` : `${g} · ${nomeDaNota(n, e)}`),
      detalhe: e => `Campo de ${nomeCampo(e)}${acordes ? `. Notas: ${c.notas.map(x => nomeDaNota(x, e)).join(' ')}` : ''}`,
      falas: acordes ? [`campo.ac.${cifra(c.notas[0])}.${c.tipo}`, `campo.g${g}`] : [`nota.${cifra(n)}`, `g.${g}`],
    };
  },
};

// Todas as lições, inclusive a que não faz parte da trilha.
export const TODAS_AS_LICOES = [...LICOES, MEUS_CAMPOS];
export const licaoPorId = id => TODAS_AS_LICOES.find(l => l.id === id);

export function criarPergunta(licaoId, r, { tons = [0], item, evitar, ...resto } = {}) {
  const licao = licaoPorId(licaoId);
  const it = item ?? r.de(licao.itens);
  const pcs = tons.length > 1 && evitar != null ? tons.filter(t => t !== evitar) : tons;
  const pc = r.de(pcs);
  const q = { licao: licaoId, item: it, tom: pc, chave: `${licaoId}/${it}`, ...licao.gerar(r, it, pc, resto) };
  if (q.alvos) q.desafio = r.de(q.alvos);
  return q;
}

export const duracao = som => som.reduce((m, e) => Math.max(m, e.t + e.dur), 0);
