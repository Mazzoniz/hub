// Instrumentos: som, desenho na tela e dicas. As notas dos exercícios são escritas na região do teclado;
// `desloca` leva essas notas para a região de cada instrumento.
const de4em4 = (a, z) => Array.from({ length: (z - a) / 4 + 1 }, (_, i) => a + 4 * i);

export const INSTRUMENTOS = {
  piano: { nome: 'Teclado', onde: 'no teclado', tipo: 'teclas', desloca: 0,
    dicas: ['Ache a melodia com a mão direita. Depois procure com a esquerda a nota mais grave de cada parte.', 'Toque a melodia que você achou começando em outra tecla. É assim que se muda de tom.'] },
  violao: { nome: 'Violão', onde: 'no violão', tipo: 'braco', desloca: 0, som: 'violao', notas: de4em4(40, 84), cordas: [40, 45, 50, 55, 59, 64], casas: 15,
    dicas: ['Ache primeiro o baixo nas cordas grossas. Depois teste o acorde maior e o menor em cima dele.', 'Cante a nota antes de procurar no braço.'] },
  guitarra: { nome: 'Guitarra', onde: 'na guitarra', tipo: 'braco', desloca: 0, som: 'guitarra', notas: de4em4(40, 84), cordas: [40, 45, 50, 55, 59, 64], casas: 15,
    dicas: ['Aprenda riffs curtos, duas notas por vez, repetindo até sair igual.', 'Ouça se a melodia sobe ou desce antes de tocar.'] },
  baixo: { nome: 'Baixo', onde: 'no baixo', tipo: 'braco', desloca: -24, som: 'baixo', notas: de4em4(28, 64), cordas: [28, 33, 38, 43], casas: 15,
    aviso: 'Nos acordes, o baixo faz a nota mais grave e o piano faz o resto.',
    dicas: ['Siga a nota mais grave no começo de cada compasso.', 'Achou a nota do acorde? Experimente a quinta dela, que aparece muito.'] },
  cavaquinho: { nome: 'Cavaquinho', onde: 'no cavaquinho', tipo: 'braco', desloca: 12, som: 'aco', notas: de4em4(52, 96), cordas: [62, 67, 71, 74], casas: 15,
    aviso: 'Afinação Ré, Sol, Si, Ré. O som é o de um violão de cordas de aço.',
    dicas: ['Marque quando o acorde muda antes de descobrir qual é.', 'Treine o I, o IV e o V em um tom fácil, como Sol.'] },
  ukulele: { nome: 'Ukulele', onde: 'no ukulele', tipo: 'braco', desloca: 12, som: 'violao', notas: de4em4(40, 84), cordas: [67, 60, 64, 69], casas: 15,
    aviso: 'Afinação Sol, Dó, Mi, Lá. O som é o de um violão de cordas de nylon.',
    dicas: ['Comece com músicas de dois ou três acordes.', 'A corda Sol é aguda: ela não faz o baixo. Cante a nota grave do acorde.'] },
  violino: { nome: 'Violino', onde: 'no violino', tipo: 'braco', desloca: 0, som: 'violino', notas: de4em4(48, 88), cordas: [55, 62, 69, 76], casas: 14, semTrastes: true,
    dicas: ['Compare cada nota com a corda solta vizinha.', 'Deslize devagar até a afinação encaixar e guarde o lugar do dedo.'] },
  violoncelo: { nome: 'Violoncelo', onde: 'no violoncelo', tipo: 'braco', desloca: -12, som: 'violoncelo', notas: de4em4(28, 76), cordas: [36, 43, 50, 57], casas: 15, semTrastes: true,
    dicas: ['Toque a corda solta da casa e cante a melodia por cima.', 'Ache a primeira nota com calma antes de seguir a frase.'] },
  'flauta-doce': { nome: 'Flauta doce', onde: 'na flauta', tipo: 'teclas', desloca: 12, som: 'flauta-doce', notas: de4em4(52, 96),
    dicas: ['Sopre leve: soprar forte desafina e confunde o ouvido.', 'Tire pedaços de três notas antes da música inteira.'] },
  flauta: { nome: 'Flauta transversal', onde: 'na flauta', tipo: 'teclas', desloca: 12, som: 'flauta', notas: de4em4(52, 96),
    dicas: ['Cante a frase e depois toque sem olhar a partitura.', 'Segure cada nota e compare com o som daqui.'] },
  gaita: { nome: 'Gaita', onde: 'na gaita', tipo: 'gaita', desloca: 12, som: 'gaita', notas: de4em4(52, 96), tons: [0],
    aviso: 'Gaita de dez furos, em Dó. Ela não tem todas as notas: o desenho avisa quando falta alguma.',
    dicas: ['Na gaita em Dó, soprar o furo 4 dá o Dó. Muitas melodias cabem nos furos de 4 a 7.', 'Ouça a diferença entre soprar e puxar no mesmo furo.'] },
  sax: { nome: 'Saxofone', onde: 'no sax', tipo: 'teclas', desloca: 0, som: 'sax', notas: de4em4(40, 84),
    aviso: 'Os nomes são os do teclado. No sax alto, os nomes mudam: para soar Dó, toque o seu Lá. No tenor, toque o seu Ré.',
    dicas: ['Imite frases curtas, com o mesmo ritmo.', 'Cante a frase antes de soprar.'] },
  trompete: { nome: 'Trompete', onde: 'no trompete', tipo: 'teclas', desloca: 0, som: 'trompete', notas: de4em4(40, 84),
    aviso: 'Os nomes são os do teclado. No trompete em Si bemol, toque um tom acima: para soar Dó, toque o seu Ré.',
    dicas: ['Cante a nota e só depois sopre: a boca acompanha o que você imagina.', 'Comece por melodias que cabem em cinco notas.'] },
  sanfona: { nome: 'Sanfona', onde: 'na sanfona', tipo: 'teclas', desloca: 0, som: 'sanfona', notas: de4em4(40, 84),
    dicas: ['Ache a melodia na mão direita antes de pôr os baixos.', 'Nos baixos, teste primeiro o I, o IV e o V: eles ficam lado a lado.'] },
  voz: { nome: 'Só voz', onde: 'cantando', tipo: 'teclas', desloca: 0, som: 'voz',
    aviso: 'Tudo sai cantado por um coro. As teclas servem para conferir a nota.',
    dicas: ['Ouça, imagine o som por um segundo e só então cante.', 'Ficou agudo ou grave demais? Cante a mesma nota mais embaixo ou mais em cima.'] },
};
export const instrumento = id => INSTRUMENTOS[id] ?? INSTRUMENTOS.piano;

// Furos da gaita de dez furos em Dó, soprando e puxando.
export const GAITA = { sopra: [60, 64, 67, 72, 76, 79, 84, 88, 91, 96], puxa: [62, 67, 71, 74, 77, 81, 83, 86, 89, 93] };

// Troca o som das notas de uma pergunta pelo do instrumento escolhido. Falas e hinos cantados ficam como estão.
export function arranjar(eventos, id) {
  const i = instrumento(id);
  if (!i.som) return eventos;
  const noMesmoInstante = new Map();
  if (i.som === 'baixo') for (const e of eventos) if (e.m) noMesmoInstante.set(e.t, [...(noMesmoInstante.get(e.t) ?? []), e.m]);
  return eventos.map(e => {
    if (!e.m || e.coro) return e;
    if (i.som === 'voz') return { ...e, coro: true, vel: (e.vel ?? 1) * 0.7 };
    const juntas = noMesmoInstante.get(e.t);
    if (juntas?.length > 1) {
      if (e.m !== Math.min(...juntas)) return { ...e, vel: (e.vel ?? 1) * 0.7 };
      let m = e.m - 12;
      while (m > 48) m -= 12;
      while (m < 28) m += 12;
      return { ...e, m, inst: 'baixo' };
    }
    return { ...e, m: e.m + i.desloca, inst: i.som };
  });
}
export const notasDoSom = som => Object.values(INSTRUMENTOS).find(i => i.som === som).notas;
