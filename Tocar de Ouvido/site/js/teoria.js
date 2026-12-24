// Teoria musical pura: notas, intervalos, escalas e acordes. Sem tela e sem som.
// Nota = { l: letra 0..6 (C D E F G A B), a: acidente (-2..2), m: número MIDI }

export const LETRAS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
export const NOMES = ['Dó', 'Ré', 'Mi', 'Fá', 'Sol', 'Lá', 'Si'];
const NATURAIS = [0, 2, 4, 5, 7, 9, 11];
const SINAIS = { '-2': '♭♭', '-1': '♭', 0: '', 1: '♯', 2: '𝄪' };
const FALADO = { '-2': ' dobrado bemol', '-1': ' bemol', 0: '', 1: ' sustenido', 2: ' dobrado sustenido' };

const mod = (n, d) => ((n % d) + d) % d;

export function nota(texto, oitava = 4) {
  const l = LETRAS.indexOf(texto[0]);
  const a = [...texto.slice(1)].reduce((s, c) => s + (c === '#' ? 1 : -1), 0);
  return { l, a, m: 12 * (oitava + 1) + NATURAIS[l] + a };
}

export function transpor(n, semitons, passos) {
  const l = mod(n.l + passos, 7);
  const m = n.m + semitons;
  const a = mod(m - NATURAIS[l] + 6, 12) - 6;
  return { l, a, m };
}

export const oitavar = (n, q) => ({ ...n, m: n.m + 12 * q });
export const cifra = n => LETRAS[n.l] + (n.a > 0 ? '#'.repeat(n.a) : 'b'.repeat(-n.a));
export const nomeDaNota = (n, estilo = 'nomes') =>
  (estilo === 'cifras' ? LETRAS : NOMES)[n.l] + SINAIS[n.a];
export const nomeFalado = n => NOMES[n.l] + FALADO[n.a];
export const frequencia = (m, la = 440) => la * 2 ** ((m - 69) / 12);

export const INTERVALOS = {
  '1J': { semis: 0, passos: 0, nome: 'Uníssono' },
  '2m': { semis: 1, passos: 1, nome: 'Segunda menor' },
  '2M': { semis: 2, passos: 1, nome: 'Segunda maior' },
  '3m': { semis: 3, passos: 2, nome: 'Terça menor' },
  '3M': { semis: 4, passos: 2, nome: 'Terça maior' },
  '4J': { semis: 5, passos: 3, nome: 'Quarta justa' },
  'TT': { semis: 6, passos: 3, nome: 'Trítono' },
  '5J': { semis: 7, passos: 4, nome: 'Quinta justa' },
  '6m': { semis: 8, passos: 5, nome: 'Sexta menor' },
  '6M': { semis: 9, passos: 5, nome: 'Sexta maior' },
  '7m': { semis: 10, passos: 6, nome: 'Sétima menor' },
  '7M': { semis: 11, passos: 6, nome: 'Sétima maior' },
  '8J': { semis: 12, passos: 7, nome: 'Oitava' },
};

export const ESCALAS = {
  maior: [0, 2, 4, 5, 7, 9, 11],
  menor: [0, 2, 3, 5, 7, 8, 10],
};

export const ACORDES = {
  maior: { formula: ['1J', '3M', '5J'], nome: 'maior', sufixo: '' },
  menor: { formula: ['1J', '3m', '5J'], nome: 'menor', sufixo: 'm' },
};

export const TONS = {
  maior: ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'],
  menor: ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'G#', 'A', 'Bb', 'B'],
};

// Tônica pela altura (0 a 11), já com o nome certo para o modo.
// `piso` é a nota MIDI mais grave permitida: a tônica cai em piso..piso+11.
export function tonica(pc, modo = 'maior', piso = 55) {
  const base = nota(TONS[modo][pc], 4);
  return { ...base, m: piso + mod(pc - piso, 12) };
}

export function escala(t, modo = 'maior') {
  return ESCALAS[modo].map((s, i) => transpor(t, s, i));
}

export function acorde(raiz, tipo = 'maior', inversao = 0) {
  const notas = ACORDES[tipo].formula.map(id => {
    const { semis, passos } = INTERVALOS[id];
    return transpor(raiz, semis, passos);
  });
  const viradas = notas.splice(0, inversao).map(n => oitavar(n, 1));
  return [...notas, ...viradas];
}

export const nomeDoAcorde = (raiz, tipo, estilo = 'nomes') =>
  estilo === 'cifras' ? nomeDaNota(raiz, 'cifras') + ACORDES[tipo].sufixo : `${nomeDaNota(raiz)} ${ACORDES[tipo].nome}`;

// Campo harmônico maior: um acorde de três notas sobre cada grau da escala, só com notas dela.
export const CAMPO = [
  { grau: 'I', tipo: 'maior' }, { grau: 'ii', tipo: 'menor' }, { grau: 'iii', tipo: 'menor' }, { grau: 'IV', tipo: 'maior' },
  { grau: 'V', tipo: 'maior' }, { grau: 'vi', tipo: 'menor' }, { grau: 'vii°', tipo: 'diminuto' },
];
const CAMPO_MENOR = [
  { grau: 'i', tipo: 'menor' }, { grau: 'ii°', tipo: 'diminuto' }, { grau: 'III', tipo: 'maior' }, { grau: 'iv', tipo: 'menor' },
  { grau: 'v', tipo: 'menor' }, { grau: 'VI', tipo: 'maior' }, { grau: 'VII', tipo: 'maior' },
];
export function campo(t, modo = 'maior') {
  const e = escala(t, modo);
  const nota = i => oitavar(e[i % 7], Math.floor(i / 7));
  // Do V em diante o acorde desce uma oitava, para todos ficarem na mesma região.
  return (modo === 'maior' ? CAMPO : CAMPO_MENOR).map((c, i) => ({ ...c, notas: [i, i + 2, i + 4].map(nota).map(n => oitavar(n, i >= 4 ? -1 : 0)) }));
}
// Com nomes, por extenso: "Sim" e "Mim" pareceriam palavras, não Si menor e Mi menor.
export const acordeCurto = (raiz, tipo, estilo) => nomeDaNota(raiz, estilo) + (estilo === 'cifras'
  ? { maior: '', menor: 'm', diminuto: '°' } : { maior: '', menor: ' menor', diminuto: ' dim' })[tipo];

// Escolhe a grafia da primeira nota que deixa as duas com menos acidentes.
export function intervalo(m, id) {
  const { semis, passos } = INTERVALOS[id];
  const pc = mod(m, 12);
  let melhor;
  for (const t of new Set([TONS.maior[pc], TONS.menor[pc]])) {
    const a = { ...nota(t), m };
    const b = transpor(a, semis, passos);
    const custo = Math.abs(a.a) + Math.abs(b.a) + (Math.abs(b.a) > 1 ? 10 : 0);
    if (!melhor || custo < melhor.custo) melhor = { custo, par: [a, b] };
  }
  return melhor.par;
}

// Cadência I–IV–V–I que apresenta o tom. No modo menor, o V é maior (sensível).
export function cadencia(t, modo = 'maior') {
  const terca = modo === 'maior' ? 4 : 3;
  const sexta = modo === 'maior' ? 9 : 8;
  const r = t.m;
  return [
    [r - 12, r, r + terca, r + 7],
    [r - 7, r, r + 5, r + sexta],
    [r - 5, r - 1, r + 2, r + 7],
    [r - 12, r, r + terca, r + 7],
  ];
}
