// Pontos de cada tentativa. Quem depende menos de repetição, teclado e ajuda ganha mais.
export const MAX_PERGUNTA = 20;
export const MAX_DESAFIO = 10;
export const NO_CHUTE = 2;
export const DO_CAMPO = 5; // modo difícil: dizer também qual era o campo
const POR_TENTATIVA = [10, 6, 4, 2];

// Devolve a lista de ganhos: [pontos, motivo].
// livre: na lição em que achar a nota no teclado faz parte da tarefa, tocar não tira pontos.
export function daPergunta({ certo, repetiu, tocou, ajuda, livre }) {
  if (!certo) return [];
  return [[10, 'acertou'], !repetiu && [5, 'ouviu uma vez só'], livre ? [3, 'instrumento liberado'] : !tocou && [3, 'sem tocar no instrumento'], !ajuda && [2, 'sem ajuda']].filter(Boolean);
}

// erros: teclas erradas antes de achar. Ouvir a nota pedida vale metade.
export function doDesafio(erros, ouviu) {
  const p = POR_TENTATIVA[Math.min(erros, 3)];
  const como = ['achou de primeira', 'achou na segunda tentativa', 'achou na terceira tentativa'][erros] ?? 'achou depois de várias tentativas';
  return [ouviu ? p / 2 : p, ouviu ? `${como}, ouvindo a nota` : como];
}

export const soma = ganhos => ganhos.reduce((s, [p]) => s + p, 0);

export function faixa(p, max) {
  const x = max ? p / max : 0;
  return x >= 0.85 ? 'Ouvido de ouro' : x >= 0.65 ? 'Ouvido de prata' : x >= 0.4 ? 'Ouvido de bronze' : 'Aquecendo o ouvido';
}

// Guarda as cinco melhores rodadas. Ordena pela parte do total, porque a rodada pode ter tamanhos diferentes.
export function classificar(lista, rodada) {
  return [...lista, rodada].sort((a, b) => b.p / b.max - a.p / a.max || b.p - a.p || b.d - a.d).slice(0, 5);
}
