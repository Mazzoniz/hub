// Nível 1, módulo Números.
import { NOMES, dig, esco } from '../ajuda.js';
import { mdc, mmc } from '../conta.js';
export default [
  {
    id: 'operacoes', nome: 'A ordem das contas', antes: [], bncc: [],
    aula: ['Quando há várias contas juntas, existe uma ordem: primeiro os **parênteses**, depois **vezes e dividir**, e por último **mais e menos**.', 'Vezes e dividir têm a mesma força: faça da esquerda para a direita. O mesmo vale para mais e menos.'],
    exemplo: { enun: 'Quanto é 5 + 3 × 4?', passos: [['Primeiro o vezes: 3 × 4 = 12.', 'Multiplicar vem antes de somar.'], ['Depois o mais: 5 + 12 = 17.', 'Quem fizesse 5 + 3 antes chegaria a 32, que está errado.']] },
    completar: { enun: 'Quanto é (6 + 2) × 5 − 10?', passos: ['Primeiro os parênteses: 6 + 2 = 8.', 'Depois o vezes: 8 × 5 = 40.'], pede: 'Termine a conta.', resp: 30 },
    modelos: {
      conta(r) {
        const a = r.int(3, 20), b = r.int(2, 9), c = r.int(2, 9);
        return dig(`Quanto é ${a} + ${b} × ${c}?`, a + b * c, ['Há duas contas aqui. Qual vem primeiro?', 'Vezes vem antes de mais.', `Comece por ${b} × ${c}.`], [`${b} × ${c} = ${b * c}.`, `${a} + ${b * c} = ${a + b * c}.`], [[(a + b) * c, 'Você somou antes. O vezes vem primeiro.'], [a + b + c, 'Um dos sinais é de vezes.']]);
      },
      parenteses(r) {
        const a = r.int(2, 9), b = r.int(2, 9), c = r.int(2, 6), d = r.int(1, 9);
        return dig(`Quanto é (${a} + ${b}) × ${c} − ${d}?`, (a + b) * c - d, ['O que está entre parênteses vem primeiro.', `Faça ${a} + ${b} e depois multiplique.`, `Fica ${a + b} × ${c} − ${d}.`], [`Parênteses: ${a} + ${b} = ${a + b}.`, `Vezes: ${a + b} × ${c} = ${(a + b) * c}.`, `Menos: ${(a + b) * c} − ${d} = ${(a + b) * c - d}.`], [[a + b * c - d, 'Os parênteses pedem a soma antes do vezes.'], [(a + b) * (c - d), 'O menos fica por último.'], [(a + b) * c, `Faltou tirar ${d}.`]]);
      },
      troco(r) {
        const n = r.int(2, 5), p = r.int(6, 15), q = r.int(3, 12), N = r.um(NOMES), t = 100 - n * p - q;
        return dig(`${N} comprou ${n} cadernos de R$ ${p} cada e uma caneta de R$ ${q}. Pagou com uma nota de R$ 100. Quanto recebeu de troco?`, t, ['O que a pergunta quer: o gasto ou o troco?', `Os cadernos custam ${n} × ${p}.`, `O gasto foi ${n * p} + ${q}. Tire isso de 100.`], [`Cadernos: ${n} × ${p} = ${n * p}.`, `Gasto: ${n * p} + ${q} = ${n * p + q}.`, `Troco: 100 − ${n * p + q} = R$ ${t}.`], [[n * p + q, 'Esse é o gasto. A pergunta quer o troco.'], [100 - p - q, `São ${n} cadernos, não um só.`], [100 - n * p, 'Faltou contar a caneta.']], { texto: true, unid: 'R$' });
      },
      qual(r) {
        const a = r.int(20, 60), b = r.int(2, 6), c = r.int(5, 15), s = r.um([['Uma academia cobra matrícula de', 'por mês. Qual conta dá o gasto em', 'meses?'], ['Um aplicativo cobra taxa de adesão de', 'por aula. Qual conta dá o gasto em', 'aulas?']]);
        return esco(r, `${s[0]} R$ ${a} e mais R$ ${c} ${s[1]} ${b} ${s[2]}`, `${a} + ${b} × ${c}`, [[`(${a} + ${b}) × ${c}`, 'Assim o valor fixo entraria na multiplicação.'], [`(${a} + ${c}) × ${b}`, 'O valor fixo é pago uma vez só.'], [`${a} × ${b} + ${c}`, 'O que se repete é o outro valor.']], ['O que é pago uma vez só? E o que se repete?', `R$ ${c} se repete ${b} vezes.`, `Junte R$ ${a} uma única vez.`], [`A parte que se repete: ${b} × ${c}.`, `Com o valor fixo: ${a} + ${b} × ${c} = ${a + b * c}.`], { texto: true });
      },
    },
  },
  {
    id: 'multiplos', nome: 'Múltiplos e divisores', antes: ['operacoes'], bncc: [],
    aula: ['Os **múltiplos** de um número são a tabuada dele. Os **divisores** são os números que o dividem sem sobrar resto.', 'Coisas que se repetem e voltam a **coincidir**: procure o menor múltiplo comum. Coisas a **repartir em partes iguais, as maiores possíveis**: procure o maior divisor comum.'],
    exemplo: { enun: 'Um remédio é tomado a cada 6 horas e outro a cada 8 horas. Tomei os dois agora. Em quantas horas tomo os dois juntos de novo?', passos: [['Tabuada do 8: 8, 16, 24...', 'Procuro na tabuada do maior, que anda mais rápido.'], ['24 também está na tabuada do 6.', '8 e 16 não estão.'], ['Em 24 horas.', 'É o primeiro número que aparece nas duas tabuadas.']] },
    completar: { enun: 'Quero cortar fitas de 18 cm e 24 cm em pedaços iguais, os maiores possíveis, sem sobra.', passos: ['Divisores de 18: 1, 2, 3, 6, 9, 18.', 'Divisores de 24: 1, 2, 3, 4, 6, 8, 12, 24.'], pede: 'Quantos centímetros tem cada pedaço?', resp: 6 },
    modelos: {
      juntos(r) {
        const a = r.int(4, 15), b = r.int(6, 20), m = mmc(a, b); if (a >= b || m > 120 || m === b) return null;
        return dig(`Um ônibus passa a cada ${a} minutos e outro a cada ${b} minutos. Os dois acabaram de passar juntos. Em quantos minutos passam juntos de novo?`, m, ['O tempo precisa estar na tabuada dos dois números.', `Tabuada do ${b}: ${b}, ${2 * b}, ${3 * b}...`, `Qual é o primeiro que também divide por ${a}?`], [`Procuramos o menor número que está na tabuada do ${a} e na do ${b}.`, `${m} = ${a} × ${m / a} e ${m} = ${b} × ${m / b}.`, `Eles se encontram em ${m} minutos.`], [[a * b, 'Funciona, mas há um encontro antes desse.'], [a + b, 'Somar não garante um horário em que os dois passam.'], [mdc(a, b), 'Esse número divide os dois. Aqui o tempo precisa ser múltiplo deles.']], { texto: true, unid: 'min' });
      },
      cortar(r) {
        const g = r.int(3, 15), p = r.int(2, 7), q = r.int(2, 9); if (p >= q || mdc(p, q) !== 1) return null; const a = g * p, b = g * q;
        return dig(`Duas tábuas, de ${a} cm e ${b} cm, serão cortadas em pedaços iguais, os **maiores** possíveis, sem sobra. Quantos centímetros terá cada pedaço?`, g, ['O tamanho do pedaço precisa dividir as duas medidas.', `Procure o maior número que divide ${a} e ${b}.`, `Escreva os divisores de ${a} e veja quais dividem ${b}.`], [`${a} = ${g} × ${p} e ${b} = ${g} × ${q}.`, `${p} e ${q} não têm divisor comum além de 1, então ${g} é o maior.`], [[p + q, 'Esse é o número de pedaços.'], [mmc(a, b), 'O pedaço não pode ser maior que as tábuas. Procure um divisor.'], [1, 'Funciona, mas há pedaços maiores.']], { texto: true, unid: 'cm' });
      },
      divide(r) {
        const d = r.um([3, 4, 6, 9]), k = r.int(12, 60), n = d * k; const er = r.embaralha([1, 2, 3, 5, 7, 8, 10, 11]).map(x => n + x).filter(x => x % d);
        return esco(r, `Qual destes números pode ser dividido por ${d} sem sobrar resto?`, `${n}`, er.map(x => [`${x}`, `${x} dividido por ${d} deixa resto ${x % d}.`]), [`Procure um número da tabuada do ${d}.`, d === 4 ? 'Para o 4, basta olhar os dois últimos algarismos.' : d === 6 ? 'Para o 6: precisa ser par, e a soma dos algarismos dividir por 3.' : `Para o ${d}: some os algarismos e veja se a soma divide por ${d}.`, 'Teste cada opção com essa regra.'], [`${n} = ${d} × ${k}.`, 'As outras opções deixam resto.']);
      },
    },
  },
];
