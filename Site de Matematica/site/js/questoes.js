// Modelos de questão. Cada um recebe um sorteio e devolve a questão com resposta, dicas, solução e erros típicos.
// Devolver null = sorteio ruim (números repetidos, resposta sem graça); gerar() tenta outro.
import { fr, mais, menos, vezes, dividir, igual, maior, mdc, mmc, valor, tf, mostra, decimal, reais, sorteio } from './conta.js';
import { barra, reta } from './figuras.js';

const NOMES = ['Ana', 'Bruno', 'Caio', 'Dora', 'Elisa', 'Fábio', 'Gabi', 'Heitor', 'Iara', 'João', 'Lara', 'Marcos', 'Nina', 'Otávio', 'Rita', 'Téo'];
const dois = r => { const a = r.um(NOMES); let b; do b = r.um(NOMES); while (b === a); return [a, b]; };

// Questão de digitar. erros: [[valor, explicação]]
function digitar(q) {
  const vistos = [];
  q.erros = (q.erros || []).filter(([v]) => v && !igual(v, q.resp) && !vistos.some(x => igual(x, v)) && vistos.push(v)).map(([v, msg]) => ({ v, msg }));
  return { tipo: 'digitar', ...q };
}
// Questão de escolher. erradas: [[texto, explicação]]
function escolher(r, q, certa, erradas, minimo = 3) {
  const vistos = [certa];
  const er = erradas.filter(([t]) => !vistos.includes(t) && vistos.push(t)).slice(0, 4);
  if (er.length < minimo) return null;
  const ops = [{ t: certa, ok: true }, ...er.map(([t, msg]) => ({ t, msg }))];
  // Só números: em ordem crescente, como nas provas
  const num = o => { const m = o.t.match(/^(?:R\$ )?([\d.]+(?:,\d+)?)(?:%| m²| dias)?$/); return m ? +m[1].replaceAll('.', '').replace(',', '.') : NaN; };
  if (!q.fixa && ops.every(o => !Number.isNaN(num(o)))) return { tipo: 'escolher', ...q, ops: ops.sort((x, y) => num(x) - num(y)) };
  return { tipo: 'escolher', ...q, ops: q.fixa ? q.fixa.map(t => ops.find(o => o.t === t)) : r.embaralha(ops) };
}
// Uma fração própria e já simplificada
function propria(r, dmin, dmax) { let n, d; do { d = r.int(dmin, dmax); n = r.int(1, d - 1); } while (mdc(n, d) !== 1); return [n, d]; }
const pc = p => `${decimal(p.d ? p : fr(p))}%`;

export const MODELOS = {
  // ---------- 1. Fração: parte e posição ----------
  ideia: {
    pintada(r) {
      const d = r.int(3, 10), n = r.int(1, d - 1); if (2 * n === d) return null;
      return digitar({
        enun: 'Que fração da barra está pintada?', fig: barra(n, d, `Barra dividida em ${d} partes iguais. ${n} estão pintadas e ${d - n} estão vazias`), resp: fr(n, d),
        dicas: ['As partes têm o mesmo tamanho. Conte primeiro **todas** elas.', 'O número de baixo é o total de partes. O de cima é quantas estão pintadas.', `São ${d} partes no total, então o número de baixo é ${d}.`],
        passos: [`A barra tem ${d} partes iguais: esse é o número de baixo.`, `${n} estão pintadas: esse é o número de cima.`, `A fração pintada é ${tf(n, d)}.`],
        erros: [[fr(n, d - n), `Você comparou as pintadas com as vazias. A fração compara as pintadas com o **total**, que é ${d}.`], [fr(d - n, d), 'Essa é a parte vazia. A pergunta é sobre a parte pintada.'], [fr(d, n), 'Os números estão trocados: o total de partes vai embaixo.']],
      });
    },
    ponto(r) {
      const d = r.int(3, 8), k = r.int(2, d - 1);
      return escolher(r, {
        enun: 'Qual fração o ponto P representa?', fig: reta(k, d),
        dicas: ['Olhe o pedaço entre 0 e 1. Em quantos **espaços** ele foi dividido?', 'Conte espaços, não risquinhos.', `Há ${d} espaços entre 0 e 1. Agora conte quantos espaços há do 0 até o P.`],
        passos: [`Entre 0 e 1 há ${d} espaços iguais, então cada um vale ${tf(1, d)}.`, `Do 0 até o P são ${k} espaços.`, `P está em ${tf(k, d)}.`],
      }, tf(k, d), [[tf(k, d + 1), 'Você contou os risquinhos. O que vale é o número de espaços entre eles.'], [tf(k + 1, d + 1), 'Aqui o risco do zero também foi contado. Comece a contar no primeiro espaço.'], [tf(d - k, d), 'Essa é a distância do P até o 1. A posição é medida a partir do 0.'], [tf(k - 1, d), 'Faltou um espaço na contagem.']]);
    },
    turma(r) {
      const d = r.int(3, 9), m = r.int(3, 5), n = r.int(1, d - 1), T = d * m, k = n * m; if (2 * k === T) return null;
      const [ob, ve, um] = r.um([['usam óculos', 'não usam óculos', 'não usa óculos'], ['vão a pé para a escola', 'não vão a pé', 'não vai a pé'], ['jogam xadrez', 'não jogam xadrez', 'não joga xadrez']]);
      return digitar({
        texto: true, enun: `Uma turma tem ${T} alunos, e ${k} deles ${ob}. Que fração da turma **${um}**?`, resp: fr(T - k, T),
        dicas: ['Releia o fim da pergunta: de qual grupo ela quer saber?', `Descubra primeiro quantos alunos ${ve}.`, `São ${T} − ${k} = ${T - k} alunos. Compare com o total da turma.`],
        passos: [`Alunos que ${ve}: ${T} − ${k} = ${T - k}.`, `O total é ${T}, então a fração é ${tf(T - k, T)}.`, mdc(T - k, T) > 1 ? `Também dá para escrever de forma mais simples: ${mostra(fr(T - k, T))}.` : 'Essa fração já está na forma mais simples.'],
        erros: [[fr(k, T), `Essa é a fração dos que ${ob}. A pergunta pede os que ${ve}.`], [fr(T - k, k), 'O número de baixo deve ser o total da turma, não o outro grupo.'], [fr(k, T - k), 'O número de baixo deve ser o total da turma.'], [fr(T - k), 'Esse é o número de alunos. A pergunta pede uma fração da turma.']],
      });
    },
    pedacos(r) {
      const d = r.int(3, 8), i = r.int(2, 4), n = r.int(1, d - 1);
      return digitar({
        enun: `Quantos pedaços de $\\frac{1}{${d}}$ cabem em ${i} inteiros e mais ${tf(n, d)}?`, resp: fr(i * d + n),
        dicas: [`Quantos pedaços de $\\frac{1}{${d}}$ formam **um** inteiro?`, `Um inteiro tem ${d} pedaços. E ${i} inteiros?`, `${i} inteiros têm ${i} × ${d} = ${i * d} pedaços. Falta juntar os outros.`],
        passos: [`Cada inteiro tem ${d} pedaços, então ${i} inteiros têm ${i} × ${d} = ${i * d}.`, `${tf(n, d)} são mais ${n}.`, `Total: ${i * d} + ${n} = ${i * d + n} pedaços.`],
        erros: [[fr(i * d), `Faltou juntar os ${n} pedaços da fração.`], [fr(i + n), `Cada inteiro vale ${d} pedaços, não 1.`], [fr(i * d + n, d), 'Esse é o valor total. A pergunta quer só a quantidade de pedaços.']],
      });
    },
  },

  // ---------- 2. Frações equivalentes ----------
  equiv: {
    falta(r) {
      const [n, d] = propria(r, 3, 9), k = r.int(2, 6);
      return digitar({
        enun: `Que número deve ficar no lugar do **?** para as frações serem iguais?`, formula: `\\frac{${n}}{${d}} = \\frac{?}{${d * k}}`, resp: fr(n * k),
        dicas: [`Como o ${d} virou ${d * k}?`, 'Frações iguais: o que se **multiplica** embaixo também se multiplica em cima.', `${d} × ${k} = ${d * k}. Faça o mesmo com o ${n}.`],
        passos: [`Embaixo: ${d} × ${k} = ${d * k}.`, `Em cima, a mesma multiplicação: ${n} × ${k} = ${n * k}.`, `Então $\\frac{${n}}{${d}} = \\frac{${n * k}}{${d * k}}$.`],
        erros: [[fr(n + d * k - d), `Você somou ${d * k - d} em cima e embaixo. Somar muda o valor da fração: é preciso multiplicar.`], [fr(n), 'Se só o número de baixo muda, os pedaços ficam menores e o valor diminui.']],
      });
    },
    simplifica(r) {
      const [n, d] = propria(r, 2, 9), k = r.int(2, 9);
      return digitar({
        enun: `Escreva ${tf(n * k, d * k)} na forma mais simples.`, resp: fr(n, d), irredutivel: true,
        dicas: ['Procure um número que divida os dois sem sobrar resto.', `Tente dividir os dois por ${[2, 3, 5, 7].find(p => k % p === 0)}. Depois veja se ainda dá para continuar.`, `O maior número que divide os dois é ${k}.`],
        passos: [`${n * k} e ${d * k} podem ser divididos por ${k}.`, `${n * k} ÷ ${k} = ${n} e ${d * k} ÷ ${k} = ${d}.`, `A forma mais simples é ${tf(n, d)}, porque nada além de 1 divide os dois.`],
        erros: [[fr(d, n), 'Os números ficaram trocados: o de cima continua em cima.']],
      });
    },
    igual(r) {
      const [n, d] = propria(r, 3, 8), k = r.int(2, 5), s = r.int(1, 4);
      return escolher(r, {
        enun: `Qual fração tem o mesmo valor que ${tf(n, d)}?`,
        dicas: ['Multiplicar em cima e embaixo pelo mesmo número não muda o valor.', 'Em cada opção, veja se o número de cima e o de baixo foram multiplicados pelo mesmo número.', `Multiplique os dois por ${k}.`],
        passos: [`${n} × ${k} = ${n * k} e ${d} × ${k} = ${d * k}.`, `Os dois foram multiplicados por ${k}, então ${tf(n * k, d * k)} vale o mesmo que ${tf(n, d)}.`],
      }, tf(n * k, d * k), [[tf(n + s, d + s), `Aqui foi somado ${s} em cima e embaixo. Isso muda o valor.`], [tf(n * k, d), 'Só o número de cima foi multiplicado, então a fração ficou maior.'], [tf(n, d * k), 'Só o número de baixo foi multiplicado, então a fração ficou menor.'], [tf(n * k + 1, d * k), 'Quase: confira a multiplicação do número de cima.']]);
    },
    prova(r) {
      const [n, d] = propria(r, 3, 8), k = r.int(3, 6), nome = r.um(NOMES);
      return digitar({
        texto: true, enun: `${nome} acertou ${n * k} das ${d * k} questões de uma prova. Escreva a fração de acertos na forma **mais simples**.`, resp: fr(n, d), irredutivel: true,
        dicas: ['Comece pela fração: acertos em cima, total embaixo.', `A fração é ${tf(n * k, d * k)}. Que número divide os dois?`, `Divida os dois por ${k}.`],
        passos: [`Acertos sobre total: ${tf(n * k, d * k)}.`, `Dividindo os dois por ${k}: ${tf(n, d)}.`, `Ou seja, ${nome} acertou ${n} de cada ${d} questões.`],
        erros: [[fr(d - n, d), 'Essa é a fração de erros. A pergunta pede a de acertos.'], [fr(n, d - n), 'O número de baixo é o total de questões, não o de erros.']],
      });
    },
  },

  // ---------- 3. Comparar frações ----------
  comparar: {
    maior(r) {
      const mesmoCima = r() < .5; let a, b;
      if (mesmoCima) { const n = r.int(1, 4), d = r.int(n + 1, 9); a = [n, d]; b = [n, d + r.int(1, 4)]; } else { a = propria(r, 3, 9); b = propria(r, 3, 9); }
      const A = fr(...a), B = fr(...b); if (igual(A, B) || a[1] === b[1]) return null;
      if (mdc(...a) !== 1 || mdc(...b) !== 1) return null;
      const [G, P] = maior(A, B) ? [a, b] : [b, a], m = mmc(a[1], b[1]);
      const armadilha = P[1] > G[1] ? 'Cuidado: número de baixo maior quer dizer pedaços **menores**.' : 'Olhar só para um dos números engana. Compare os dois com o mesmo número embaixo.';
      return escolher(r, {
        enun: 'Qual das duas frações é maior?',
        dicas: ['Os pedaços têm tamanhos diferentes. Pense em cada fração como parte de uma mesma barra.', 'Para comparar, escreva as duas com o mesmo número embaixo.', `Use ${m} embaixo: ${tf(a[0] * m / a[1], m)} e ${tf(b[0] * m / b[1], m)}.`],
        passos: [`Com ${m} embaixo, ${tf(...a)} vira ${tf(a[0] * m / a[1], m)} e ${tf(...b)} vira ${tf(b[0] * m / b[1], m)}.`, 'Agora os pedaços têm o mesmo tamanho: ganha quem tem mais.', `A maior é ${tf(...G)}.`],
      }, tf(...G), [[tf(...P), armadilha], ['São iguais', 'Escreva as duas com o mesmo número embaixo e compare de novo.']], 2);
    },
    comum(r) {
      const p = r.int(4, 12), q = r.int(4, 12); if (p === q || mmc(p, q) > 72) return null;
      let a, b, t = 0; do a = r.int(1, p - 1); while (mdc(a, p) !== 1 && t++ < 50); do b = r.int(1, q - 1); while (mdc(b, q) !== 1 && t++ < 99);
      if (mdc(a, p) !== 1 || mdc(b, q) !== 1) return null;
      const m = mmc(p, q);
      return digitar({
        enun: `Para comparar ${tf(a, p)} e ${tf(b, q)}, vamos deixar as duas com o mesmo número embaixo. Qual é o **menor** número que serve?`, resp: fr(m),
        dicas: [`O número precisa estar na tabuada do ${p} e também na do ${q}.`, `Tabuada do ${Math.max(p, q)}: ${[1, 2, 3].map(i => i * Math.max(p, q)).join(', ')}... Qual delas também está na do ${Math.min(p, q)}?`, `Continue a tabuada do ${Math.max(p, q)} até achar o primeiro que divide por ${Math.min(p, q)}.`],
        passos: [`Procuramos o menor número que está nas tabuadas do ${p} e do ${q}.`, `${m} = ${p} × ${m / p} e ${m} = ${q} × ${m / q}.`, `O menor é ${m}.`],
        erros: [[fr(p * q), `${p * q} funciona, mas não é o menor que serve.`], [fr(p + q), 'Somar os dois não garante um número que esteja nas duas tabuadas.'], [fr(mdc(p, q)), 'Esse número divide os dois. Aqui precisamos do contrário: um número que os dois dividam.'], [fr(Math.max(p, q)), `${Math.max(p, q)} não está na tabuada do ${Math.min(p, q)}.`]],
      });
    },
    ordem(r) {
      const l = []; let t = 0;
      while (l.length < 4 && t++ < 99) { const f = propria(r, 2, 10); if (!l.some(x => Math.abs(x[0] / x[1] - f[0] / f[1]) < .04)) l.push(f); }
      if (l.length < 4) return null;
      const o = l.slice().sort((x, y) => x[0] / x[1] - y[0] / y[1]), menorDeCima = l.slice().sort((x, y) => x[0] - y[0])[0], alvo = o[0];
      const metade = f => 2 * f[0] === f[1] ? 'é exatamente metade' : 2 * f[0] < f[1] ? 'é menos que metade' : 'é mais que metade';
      return escolher(r, {
        enun: 'Qual destas frações é a **menor**?',
        dicas: ['Um bom começo é comparar cada uma com a metade.', 'O número de cima é menor que metade do de baixo? Então a fração é menor que $\\frac{1}{2}$.', 'Se sobrar mais de uma, transforme em decimal: divida o de cima pelo de baixo.'],
        passos: [`Comparando com a metade: ${l.map(f => `${tf(...f)} ${metade(f)}`).join('; ')}.`, `Em decimal, da menor para a maior: ${o.map(f => (Math.round(f[0] / f[1] * 100) / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2 })).join('; ')} (valores arredondados).`, `A menor é ${tf(...alvo)}.`],
      }, tf(...alvo), o.slice(1).map(f => [tf(...f), f === menorDeCima ? 'Ela tem o menor número de cima, mas isso não basta: o tamanho dos pedaços também conta.' : 'Compare cada uma com a metade e depois em decimal: há uma menor.']));
    },
    livro(r) {
      const a = propria(r, 3, 8), b = propria(r, 3, 8); if (a[1] === b[1] || igual(fr(...a), fr(...b))) return null;
      const [x, y] = dois(r), m = mmc(a[1], b[1]), A = a[0] * m / a[1], B = b[0] * m / b[1], q = A > B ? x : y, p = A > B ? y : x;
      return escolher(r, {
        texto: true, enun: `${x} e ${y} estão lendo o mesmo livro. ${x} já leu ${tf(...a)} e ${y} já leu ${tf(...b)}. Quem leu mais?`,
        dicas: ['O livro é o mesmo, então basta comparar as duas frações.', 'Escreva as duas com o mesmo número embaixo.', `Imagine o livro com ${m} páginas. Quantas cada um leu?`],
        passos: [`Se o livro tivesse ${m} páginas, ${x} teria lido ${A} e ${y} teria lido ${B}.`, `Quem leu mais foi ${q}.`],
      }, q, [[p, 'Imagine um livro com um número de páginas que dê para dividir pelos dois e faça a conta para cada um.'], ['Leram a mesma quantidade', 'As frações são diferentes. Escreva as duas com o mesmo número embaixo.'], ['Não dá para saber sem o número de páginas', 'Como o livro é o mesmo, as frações bastam para comparar.']]);
    },
  },

  // ---------- 4. Somar e subtrair ----------
  somar: {
    soma(r) {
      const a = propria(r, 2, 8), b = propria(r, 2, 8); if (a[1] === b[1] || mmc(a[1], b[1]) > 40) return null;
      const m = mmc(a[1], b[1]), R = mais(fr(...a), fr(...b));
      return digitar({
        enun: 'Quanto é?', formula: `\\frac{${a[0]}}{${a[1]}} + \\frac{${b[0]}}{${b[1]}}`, resp: R,
        dicas: ['Só dá para juntar pedaços do mesmo tamanho.', `Escreva as duas frações com ${m} embaixo.`, `Fica ${tf(a[0] * m / a[1], m)} + ${tf(b[0] * m / b[1], m)}. Agora some só os números de cima.`],
        passos: [`O menor número que está nas tabuadas do ${a[1]} e do ${b[1]} é ${m}.`, `${tf(...a)} = ${tf(a[0] * m / a[1], m)} e ${tf(...b)} = ${tf(b[0] * m / b[1], m)}.`, `Somando os de cima: ${tf(a[0] * m / a[1] + b[0] * m / b[1], m)}${igual(R, fr(R.n, R.d)) && R.d !== m ? `, que é o mesmo que ${mostra(R)}` : ''}.`],
        erros: [[fr(a[0] + b[0], a[1] + b[1]), 'Você somou em cima e embaixo. O número de baixo é o **tamanho** do pedaço, e tamanhos não se somam.'], [fr(a[0] + b[0], m), `O ${m} embaixo está certo, mas os números de cima também precisam mudar.`], [vezes(fr(...a), fr(...b)), 'Você multiplicou. Aqui a conta é de somar.']],
      });
    },
    diferenca(r) {
      let a = propria(r, 2, 9), b = propria(r, 2, 9); if (a[1] === b[1] || mmc(a[1], b[1]) > 40 || igual(fr(...a), fr(...b))) return null;
      if (maior(fr(...b), fr(...a))) [a, b] = [b, a];
      const m = mmc(a[1], b[1]), R = menos(fr(...a), fr(...b));
      return digitar({
        enun: 'Quanto é?', formula: `\\frac{${a[0]}}{${a[1]}} - \\frac{${b[0]}}{${b[1]}}`, resp: R,
        dicas: ['Os pedaços têm tamanhos diferentes. Primeiro deixe todos iguais.', `Escreva as duas com ${m} embaixo.`, `Fica ${tf(a[0] * m / a[1], m)} − ${tf(b[0] * m / b[1], m)}.`],
        passos: [`Com ${m} embaixo: ${tf(a[0] * m / a[1], m)} − ${tf(b[0] * m / b[1], m)}.`, `Tire só os de cima: ${a[0] * m / a[1]} − ${b[0] * m / b[1]} = ${a[0] * m / a[1] - b[0] * m / b[1]}.`, `O resultado é ${mostra(R)}.`],
        erros: [[fr(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1])), 'Você subtraiu em cima e embaixo. O número de baixo mostra o tamanho do pedaço e não entra na conta.'], [mais(fr(...a), fr(...b)), 'Você somou. O sinal é de menos.']],
      });
    },
    sobra(r) {
      const a = propria(r, 3, 8), b = propria(r, 3, 8); if (a[1] === b[1] || mmc(a[1], b[1]) > 40) return null;
      const s = mais(fr(...a), fr(...b)), R = menos(fr(1), s); if (R.n <= 0) return null;
      const m = mmc(a[1], b[1]), nome = r.um(NOMES);
      const [x, y, z] = r.um([['do salário no aluguel', 'no mercado', 'do salário sobrou'], ['da tinta na sala', 'no quarto', 'da tinta sobrou'], ['do dia trabalhando', 'dormindo', 'do dia ficou livre']]);
      return digitar({
        texto: true, enun: `${nome} gastou ${tf(...a)} ${x} e ${tf(...b)} ${y}. Que fração ${z}?`, resp: R,
        dicas: ['Qual fração representa o total, antes de gastar?', 'Some o que foi gasto e depois compare com o inteiro.', `O gasto foi ${tf(a[0] * m / a[1], m)} + ${tf(b[0] * m / b[1], m)}. O inteiro é ${tf(m, m)}.`],
        passos: [`Gasto total: ${tf(a[0] * m / a[1], m)} + ${tf(b[0] * m / b[1], m)} = ${tf(s.n * m / s.d, m)}.`, `O inteiro é $\\frac{${m}}{${m}}$.`, `Sobra: $\\frac{${m}}{${m}} - \\frac{${s.n * m / s.d}}{${m}}$ = ${mostra(R)}.`],
        erros: [[s, 'Isso é o que foi gasto. Falta descobrir o que sobrou.'], [menos(fr(1), fr(a[0] + b[0], a[1] + b[1])), 'Na soma dos gastos, os números de baixo foram somados. Deixe-os iguais antes de somar.'], [fr(a[0] + b[0], a[1] + b[1]), 'Os números de baixo não se somam, e a pergunta quer o que sobrou.']],
      });
    },
    soma4(r) {
      const d = r.int(2, 6), k = r.int(2, 3), e = d * k, a = r.int(1, d - 1), b = r.int(1, e - 1); if (mdc(a, d) !== 1 || mdc(b, e) !== 1) return null;
      const certa = a * k + b;
      return escolher(r, {
        enun: 'Quanto é?', formula: `\\frac{${a}}{${d}} + \\frac{${b}}{${e}}`,
        dicas: [`Repare que ${e} está na tabuada do ${d}. Só uma das frações precisa mudar.`, `Escreva ${tf(a, d)} com ${e} embaixo.`, `${tf(a, d)} = ${tf(a * k, e)}.`],
        passos: [`${d} × ${k} = ${e}, então ${tf(a, d)} = ${tf(a * k, e)}.`, `${a * k} + ${b} = ${certa}, com ${e} embaixo: ${tf(certa, e)}.`],
      }, tf(certa, e), [[tf(a + b, d + e), 'Os números de baixo não se somam: eles dizem o tamanho do pedaço.'], [tf(a + b, e), `Faltou mudar o número de cima de ${tf(a, d)}.`], [tf(certa, d + e), 'Em cima está certo. Embaixo, o tamanho do pedaço continua o mesmo.'], [tf(certa + 1, e), 'Confira a soma dos números de cima.']]);
    },
  },

  // ---------- 5. Multiplicar e dividir ----------
  multiplicar: {
    parte(r) {
      const [n, d] = propria(r, 3, 9); if (n === 1) return null; const u = r.int(3, 15), Q = u * d;
      return digitar({
        enun: `Quanto é ${tf(n, d)} de ${Q}?`, resp: fr(n * u),
        dicas: [`Primeiro ache o valor de **um** pedaço: ${tf(1, d)} de ${Q}.`, `Divida ${Q} em ${d} partes iguais.`, `Cada parte vale ${u}. Você quer ${n} delas.`],
        passos: [`Dividindo ${Q} em ${d} partes: ${Q} ÷ ${d} = ${u}.`, `Pegando ${n} partes: ${n} × ${u} = ${n * u}.`],
        erros: [[fr(u), `Esse é o valor de um pedaço só. Faltou pegar ${n}.`], [fr(Q * d, n), 'As operações foram trocadas: divida pelo número de baixo e multiplique pelo de cima.'], [fr(Q - n * u), 'Isso é o que sobra depois de tirar a parte pedida.']],
      });
    },
    produto(r) {
      const a = propria(r, 2, 7), b = propria(r, 2, 7); if (a[1] === b[1]) return null;
      const R = vezes(fr(...a), fr(...b));
      return digitar({
        enun: 'Quanto é?', formula: `\\frac{${a[0]}}{${a[1]}} \\times \\frac{${b[0]}}{${b[1]}}`, resp: R,
        dicas: ['Pense em "uma parte de outra parte".', 'Para multiplicar, não é preciso igualar os números de baixo.', 'Multiplique cima com cima e baixo com baixo.'],
        passos: [`Em cima: ${a[0]} × ${b[0]} = ${a[0] * b[0]}.`, `Embaixo: ${a[1]} × ${b[1]} = ${a[1] * b[1]}.`, `Resultado: ${tf(a[0] * b[0], a[1] * b[1])}${R.d !== a[1] * b[1] ? ` = ${mostra(R)}` : ''}.`],
        erros: [[mais(fr(...a), fr(...b)), 'Você somou. O sinal é de vezes.'], [fr(a[0] * b[1], a[1] * b[0]), 'Você multiplicou em cruz. Isso é usado para dividir.'], [fr(a[0] * b[0], a[1] + b[1]), 'Embaixo também se multiplica.']],
      });
    },
    divide(r) {
      const a = propria(r, 2, 7), b = propria(r, 2, 7); const A = fr(...a), B = fr(...b); if (igual(A, B)) return null;
      const R = dividir(A, B);
      return digitar({
        enun: 'Quanto é?', formula: `\\frac{${a[0]}}{${a[1]}} \\div \\frac{${b[0]}}{${b[1]}}`, resp: R,
        dicas: ['Dividir é perguntar: quantas vezes a segunda fração cabe na primeira?', 'Dividir por uma fração é o mesmo que multiplicar por ela virada.', `Troque por ${tf(...a)} × $\\frac{${b[1]}}{${b[0]}}$.`],
        passos: [`Vire a **segunda** fração: ${tf(...b)} vira $\\frac{${b[1]}}{${b[0]}}$.`, `Multiplique: $\\frac{${a[0]}}{${a[1]}} \\times \\frac{${b[1]}}{${b[0]}}$ = ${mostra(R)}.`],
        erros: [[vezes(A, B), 'Você multiplicou sem virar a segunda fração.'], [dividir(B, A), 'A fração virada foi a primeira. Quem vira é a segunda.']],
      });
    },
    qualconta(r) {
      const [n, d] = r.um([[3, 4], [2, 3], [1, 4], [2, 5], [1, 3], [3, 5]]), v = n * r.int(2, 6), f = tf(n, d);
      const [enun, o] = r.um([[`Um garrafão tem ${v} litros de suco. Quantos copos de ${f} de litro dá para encher?`, 0], [`Uma costureira usa ${f} de metro de fita por laço. Quantos laços ela faz com ${v} metros?`, 0], [`Uma receita pede ${f} de xícara de açúcar. Quanto açúcar é preciso para ${v} receitas?`, 1], [`Cada volta em uma pista tem ${f} de quilômetro. Quantos quilômetros há em ${v} voltas?`, 1]]);
      const certo = [`$${v} \\div \\frac{${n}}{${d}}$`, `$${v} \\times \\frac{${n}}{${d}}$`];
      return escolher(r, {
        texto: true, enun: `${enun}\n**Qual conta resolve?** Não precisa calcular.`,
        dicas: ['Você está juntando grupos iguais ou descobrindo quantos cabem?', 'Troque a fração por 2 e releia. Qual conta você faria?', o ? 'São vários grupos do mesmo tamanho: junte todos.' : 'Você quer saber quantas vezes uma medida cabe em outra.'],
        passos: o ? [`São ${v} grupos de ${f}.`, `Juntar grupos iguais é multiplicar: ${certo[1]}.`] : [`A pergunta é: quantas vezes ${f} cabe em ${v}?`, `"Quantas vezes cabe" é divisão: ${certo[0]}.`],
      }, certo[o], [[certo[1 - o], o ? 'Dividir responderia "quantos cabem". Aqui são grupos iguais juntos.' : 'Multiplicar juntaria grupos. Aqui queremos saber quantos **cabem**.'], [`$\\frac{${n}}{${d}} \\div ${v}$`, 'Isso dividiria a medida pequena em várias partes.'], [`$${v} - \\frac{${n}}{${d}}$`, 'Tirar uma vez só não responde à pergunta.']]);
    },
    total(r) {
      const [n, d] = propria(r, 3, 8); if (n === 1) return null; const u = r.int(4, 15), X = n * u, T = d * u, nome = r.um(NOMES);
      return digitar({
        texto: true, enun: `${nome} já percorreu ${X} km, o que corresponde a ${tf(n, d)} da viagem. Quantos quilômetros tem a viagem **inteira**?`, resp: fr(T), unid: 'km',
        dicas: [`Os ${X} km são o total ou só uma parte?`, `${n} pedaços valem ${X} km. Quanto vale um?`, `Um pedaço vale ${X} ÷ ${n} = ${u} km. A viagem tem ${d} pedaços.`],
        passos: [`${n} pedaços valem ${X} km, então um vale ${X} ÷ ${n} = ${u} km.`, `A viagem inteira tem ${d} pedaços: ${d} × ${u} = ${T} km.`],
        erros: [[vezes(fr(X), fr(n, d)), `Você calculou ${tf(n, d)} de ${X}. Mas ${X} km já **são** essa parte.`], [fr(T - X), 'Isso é o que falta. A pergunta quer a viagem inteira.'], [fr(X * d), `Antes de multiplicar por ${d}, ache o valor de um pedaço só.`]],
      });
    },
  },

  // ---------- 6. Fração, decimal e porcentagem ----------
  converter: {
    fracpct(r) {
      const d = r.um([2, 4, 5, 10, 20, 25, 50]), n = r.int(1, d - 1); if (mdc(n, d) !== 1) return null; const p = n * 100 / d;
      return digitar({
        enun: `Escreva ${tf(n, d)} em porcentagem.`, resp: fr(p), unid: '%', pct: true,
        dicas: ['Porcentagem quer dizer "de cada 100".', 'Transforme a fração em outra igual, com 100 embaixo.', `${d} × ${100 / d} = 100. Faça a mesma multiplicação em cima.`],
        passos: [`${d} × ${100 / d} = 100, então multiplique em cima também: ${n} × ${100 / d} = ${p}.`, `${tf(n, d)} = $\\frac{${p}}{100}$ = ${p}%.`],
        erros: [[fr(n), 'Esse é só o número de cima. Ele só seria a porcentagem se embaixo houvesse 100.'], [fr(n * 10 + d), 'Juntar os dois números não dá a porcentagem. Procure uma fração igual com 100 embaixo.'], [fr(100 - p), 'Isso é o que falta para 100%.'], [fr(n, d), `${tf(n, d)} é o valor da fração. Em porcentagem, compare com 100.`]],
      });
    },
    decpct(r) {
      const c = r.um([3, 4, 6, 7, 8, 9, 15, 24, 35, 48, 60, 70, 125, 140]), t = decimal(fr(c, 100));
      return escolher(r, {
        enun: `${t} é o mesmo que quantos por cento?`,
        dicas: ['Porcentagem conta centésimos.', 'Quantos centésimos há nesse número? Olhe até a segunda casa depois da vírgula.', `Multiplique ${t} por 100.`],
        passos: [`${t} × 100 = ${c}.`, `Então ${t} = $\\frac{${c}}{100}$ = ${c}%.`],
      }, pc(fr(c)), [[pc(fr(c, 100)), 'O sinal % já divide por 100. É preciso multiplicar o decimal por 100 antes.'], [pc(fr(c, 10)), 'A vírgula andou uma casa. São duas casas.'], [pc(fr(c * 10)), 'A vírgula andou três casas. São só duas.']]);
    },
    pctfrac(r) {
      const p = r.um([5, 10, 15, 20, 25, 30, 35, 40, 45, 55, 60, 65, 70, 75, 80, 85, 90, 95, 12, 16, 24, 36, 48]), R = fr(p, 100), g = 100 / R.d;
      return digitar({
        enun: `Escreva ${p}% como fração na forma **mais simples**.`, resp: R, irredutivel: true,
        dicas: [`${p}% quer dizer ${p} de cada 100.`, `Comece por $\\frac{${p}}{100}$ e simplifique.`, `Os dois podem ser divididos por ${g}.`],
        passos: [`${p}% = $\\frac{${p}}{100}$.`, `Dividindo os dois por ${g}: ${mostra(R)}.`],
        erros: [[fr(p, 10), 'Porcentagem é sobre 100, não sobre 10.'], [fr(p), 'Falta escrever como parte de 100.'], [fr(100, p), 'Os números estão trocados: o 100 vai embaixo.']],
      });
    },
    acertos(r) {
      const T = r.um([20, 25, 40, 50, 80]), p = r.um([5, 15, 35, 40, 45, 55, 60, 65, 70, 80, 85, 90, 95]), k = T * p / 100; if (!Number.isInteger(k) || k === T - k) return null;
      const q = r.um([['Em um jogo de basquete, um time tentou', 'arremessos e acertou', 'Qual foi a porcentagem de acertos?'], ['Uma pesquisa ouviu', 'pessoas, e', 'Qual porcentagem respondeu sim?']]);
      const enun = q[0].startsWith('Uma') ? `${q[0]} ${T} pessoas, e ${k} responderam sim. ${q[2]}` : `${q[0]} ${T} ${q[1]} ${k}. ${q[2]}`;
      return digitar({
        texto: true, enun, resp: fr(p), unid: '%', pct: true,
        dicas: ['Qual é o total? Ele vale 100%.', `Escreva a fração ${tf(k, T).includes('frac') ? tf(k, T) : ''} e transforme em porcentagem.`, `Divida ${k} por ${T} e multiplique por 100.`],
        passos: [`A parte sobre o total: $\\frac{${k}}{${T}}$.`, `${k} ÷ ${T} = ${decimal(fr(k, T))}.`, `${decimal(fr(k, T))} × 100 = ${p}%.`],
        erros: [[fr(k), `${k} é a quantidade. A porcentagem compara com o total de ${T}.`], [fr(100 - p), 'Essa é a porcentagem do outro grupo.'], [fr(100 * k, T - k), 'O total é todo mundo, não só o outro grupo.'], [fr(k, T), 'O valor está certo como decimal. Falta passar para porcentagem.']],
      });
    },
  },

  // ---------- 7. Porcentagem de uma quantidade ----------
  porcento: {
    de(r) {
      const p = r.um([5, 10, 15, 20, 25, 30, 35, 40, 45, 60, 70, 75, 80]), Q = r.int(2, 40) * 20, R = fr(p * Q, 100); if (R.d !== 1) return null;
      return digitar({
        enun: `Quanto é ${p}% de ${decimal(fr(Q))}?`, resp: R,
        dicas: ['Um caminho fácil: comece por 10%, que é dividir por 10.', `10% de ${decimal(fr(Q))} é ${decimal(fr(Q, 10))}.`, `${p}% é ${decimal(fr(p, 10))} vezes isso.`],
        passos: [`10% de ${decimal(fr(Q))} = ${decimal(fr(Q, 10))}.`, `${p}% = ${decimal(fr(p, 10))} × 10%, então ${decimal(fr(p, 10))} × ${decimal(fr(Q, 10))} = ${decimal(R)}.`, `Conferindo de outro jeito: ${decimal(fr(p, 100))} × ${decimal(fr(Q))} = ${decimal(R)}.`],
        erros: [[fr(Q - R.n), 'Isso é o que sobra depois de tirar a porcentagem.'], [fr(p), `${p} é a porcentagem. A pergunta quer essa parte de ${decimal(fr(Q))}.`], [fr(Q, p), `Dividir por ${p} não dá ${p}%. Isso só funciona com 10%.`], [fr(p * Q), 'Faltou dividir por 100.'], [fr(p * Q, 10), 'Faltou dividir por mais 10: porcentagem é sobre 100.'], [fr(Q - p), `${p}% não é o mesmo que ${p} unidades.`]],
      });
    },
    resto(r) {
      const p = r.um([15, 20, 30, 35, 40, 45, 55, 60, 65, 70]), Q = r.int(3, 30) * 20, k = p * Q / 100;
      if (!Number.isInteger(k)) return null;
      const [a, b] = r.um([[`Um cinema tem ${Q} lugares, e ${p}% foram vendidos.`, 'Quantos lugares ainda estão **livres**?'], [`Uma escola tem ${Q} alunos, e ${p}% almoçam lá.`, 'Quantos alunos **não** almoçam na escola?'], [`Uma biblioteca tem ${Q} livros, e ${p}% estão emprestados.`, 'Quantos livros **não** estão emprestados?']]);
      return digitar({
        texto: true, enun: `${a} ${b}`, resp: fr(Q - k),
        dicas: ['A porcentagem dada é do grupo perguntado ou do outro?', `Se ${p}% são de um grupo, o outro tem 100% − ${p}%.`, `Calcule ${100 - p}% de ${Q}.`],
        passos: [`O grupo perguntado tem 100% − ${p}% = ${100 - p}%.`, `${100 - p}% de ${Q} = ${decimal(fr(100 - p, 100))} × ${Q} = ${Q - k}.`],
        erros: [[fr(k), `Esse é o grupo dos ${p}%. A pergunta quer o outro.`], [fr(100 - p), 'Essa é a porcentagem. A pergunta quer a quantidade.'], [fr(Q - p), `${p}% não é o mesmo que ${p} unidades.`]],
      });
    },
    volta(r) {
      const p = r.um([5, 10, 20, 25, 30, 40, 60, 75, 80]), T = r.int(2, 30) * 20, k = p * T / 100; if (!Number.isInteger(k)) return null;
      const s = r.um([`Em uma cidade pequena, ${k} casas têm painel solar. Isso é ${p}% do total. Quantas casas há na cidade?`, `Um corredor completou ${k} metros, que são ${p}% da prova. Quantos metros tem a prova?`]);
      return digitar({
        texto: true, enun: s, resp: fr(T),
        dicas: [`${k} é o total ou é a parte de ${p}%?`, `Se ${p}% valem ${k}, quanto vale 1%?`, `1% vale ${k} ÷ ${p} = ${decimal(fr(k, p))}. O total é 100 vezes isso.`],
        passos: [`${p}% valem ${k}, então 1% vale ${k} ÷ ${p} = ${decimal(fr(k, p))}.`, `100% = 100 × ${decimal(fr(k, p))} = ${T}.`, `Conferindo: ${p}% de ${T} = ${k}.`],
        erros: [[fr(p * k, 100), `Você calculou ${p}% de ${k}. Mas ${k} já **é** a parte de ${p}%.`], [fr(T - k), 'Isso é o que falta. A pergunta quer o total.'], [fr(k + p), 'Porcentagem não se soma como quantidade.']],
      });
    },
    conta(r) {
      const p = r.um([4, 5, 8, 12, 18, 30, 45, 60]), Q = r.int(3, 40) * 10;
      return escolher(r, {
        enun: `Qual conta dá ${p}% de ${Q}?`,
        dicas: [`Escreva ${p}% como decimal.`, `${p}% = ${p} ÷ 100.`, `${p} ÷ 100 = ${decimal(fr(p, 100))}.`],
        passos: [`${p}% = ${p} ÷ 100 = ${decimal(fr(p, 100))}.`, `Então a conta é ${decimal(fr(p, 100))} × ${Q}.`],
      }, `${decimal(fr(p, 100))} × ${Q}`, [[`${decimal(fr(p, 10))} × ${Q}`, `${decimal(fr(p, 10))} é ${p * 10}%. A vírgula precisa andar duas casas.`], [`${Q} ÷ ${p}`, `Dividir por ${p} não é tirar ${p}%.`], [`${decimal(fr(100 + p, 100))} × ${Q}`, `Isso dá o total **com aumento** de ${p}%.`], [`${Q} − ${p}`, `${p}% não é o mesmo que ${p} unidades.`]]);
    },
  },

  // ---------- 8. Aumento e desconto ----------
  variacao: {
    desconto(r) {
      const p = r.um([5, 10, 15, 20, 25, 30, 35, 40]), Q = r.int(3, 40) * 20, D = p * Q / 100; if (!Number.isInteger(D)) return null;
      const o = r.um(['Um tênis', 'Uma mochila', 'Um fone de ouvido', 'Uma bicicleta infantil', 'Um ventilador']);
      return digitar({
        texto: true, enun: `${o} custa ${reais(fr(Q))} e está com ${p}% de desconto. Qual é o preço **final**?`, resp: fr(Q - D), unid: 'R$',
        dicas: ['O preço final é maior ou menor que o original?', `Com ${p}% de desconto, você paga 100% − ${p}% = ${100 - p}%.`, `Calcule ${100 - p}% de ${Q}.`],
        passos: [`Você paga ${100 - p}% do preço.`, `${decimal(fr(100 - p, 100))} × ${Q} = ${Q - D}.`, `O preço final é ${reais(fr(Q - D))}.`],
        erros: [[fr(D), 'Esse é o valor do desconto. Falta tirar do preço.'], [fr(Q + D), 'Você aumentou o preço. Desconto diminui.'], [fr(Q - p), `${p}% não é o mesmo que R$ ${p}.`]],
      });
    },
    aumento(r) {
      const p = r.um([5, 8, 10, 12, 15, 20, 25, 30]), Q = r.int(4, 60) * 25, D = p * Q / 100; if (!Number.isInteger(D)) return null;
      const s = r.um([`Um aluguel de ${reais(fr(Q))} teve aumento de ${p}%. Qual é o novo valor?`, `Uma conta de ${reais(fr(Q))} foi paga com atraso e teve multa de ${p}%. Quanto foi pago no total?`]);
      return digitar({
        texto: true, enun: s, resp: fr(Q + D), unid: 'R$',
        dicas: ['O valor antigo é 100%. E o novo?', `O novo é 100% + ${p}% = ${100 + p}%.`, `Multiplique ${Q} por ${decimal(fr(100 + p, 100))}.`],
        passos: [`O novo valor é ${100 + p}% do antigo.`, `${decimal(fr(100 + p, 100))} × ${Q} = ${Q + D}.`, `O novo valor é ${reais(fr(Q + D))}.`],
        erros: [[fr(D), 'Esse é só o aumento. Falta somar ao valor antigo.'], [fr(Q - D), 'Você diminuiu. Aqui o valor sobe.'], [fr(Q + p), `${p}% não é o mesmo que R$ ${p}.`]],
      });
    },
    fator(r) {
      const p = r.um([2, 3, 4, 5, 6, 8, 12, 15, 25, 30, 40]), sobe = r() < .5, c = sobe ? 100 + p : 100 - p;
      return escolher(r, {
        enun: `${sobe ? 'Aumentar' : 'Diminuir'} um preço em ${p}% é o mesmo que multiplicar por:`,
        dicas: ['Pense em um preço de R$ 100. Para quanto ele vai?', `R$ 100 passa a ser R$ ${c}.`, `De 100 para ${c}: qual número faz isso na multiplicação?`],
        passos: [`O preço passa de 100% para ${c}%.`, `${c}% = ${c} ÷ 100 = ${decimal(fr(c, 100))}.`],
      }, decimal(fr(c, 100)), [[decimal(fr(p, 100)), `Isso calcula só os ${p}%, não o preço novo.`], [decimal(fr(sobe ? 10 + p : 10 * p, sobe ? 10 : 100)), sobe ? `${decimal(fr(10 + p, 10))} seria um aumento de ${p * 10}%.` : `Teste com R$ 100: o resultado seria R$ ${10 * p}.`], [decimal(fr(sobe ? 100 - p : 100 + p, 100)), sobe ? 'Isso diminuiria o preço.' : 'Isso aumentaria o preço.']]);
    },
    seguidos(r) {
      const p = r.um([10, 20, 30, 40, 50]), q = r.um([10, 20, 30, 40, 50]), Q = r.um([100, 200, 300, 400, 500, 1000]), sobe = r() < .6;
      const M = fr(Q * (100 + (sobe ? p : -p)), 100), R = vezes(M, fr(100 - q, 100)); if (R.d !== 1) return null;
      return digitar({
        texto: true, enun: `Um produto de ${reais(fr(Q))} ${sobe ? `subiu ${p}%` : `teve desconto de ${p}%`} e, depois, teve ${sobe ? 'um' : 'outro'} desconto de ${q}% **sobre o novo preço**. Quanto custa agora?`, resp: R, unid: 'R$',
        dicas: ['São duas mudanças, uma de cada vez. O segundo desconto vale sobre qual preço?', `Depois da primeira mudança, o preço é ${reais(M)}.`, `Agora tire ${q}% de ${reais(M)}.`],
        passos: [`Primeira mudança: ${Q} × ${decimal(fr(100 + (sobe ? p : -p), 100))} = ${decimal(M)}.`, `Segunda mudança: ${decimal(M)} × ${decimal(fr(100 - q, 100))} = ${decimal(R)}.`, `Repare: não dá para juntar as porcentagens, porque cada uma é calculada sobre um preço diferente.`],
        erros: [[fr(Q * (100 + (sobe ? p : -p) - q), 100), 'Você juntou as duas porcentagens. A segunda é sobre o preço **novo**, não sobre o antigo.'], [M, 'Essa é só a primeira mudança. Falta a segunda.'], [fr(Q * (100 - q), 100), 'O segundo desconto foi calculado sobre o preço antigo.']],
      });
    },
    pontos(r) {
      const a = r.um([4, 5, 8, 10, 20, 25, 40, 50]), up = r.um([20, 25, 50, 60, 75]), b = a + a * up / 100; if (!Number.isInteger(b) || b - a === up || b > 95) return null;
      return escolher(r, {
        texto: true, enun: `Em uma cidade, a parte dos moradores que usa bicicleta passou de ${a}% para ${b}%. Qual frase está certa?`,
        dicas: ['Há dois jeitos de falar dessa mudança: a diferença direta e a comparação com o valor antigo.', 'A diferença direta entre duas porcentagens se mede em **pontos percentuais**.', `${b} − ${a} = ${b - a}.`],
        passos: [`Diferença direta: ${b} − ${a} = ${b - a} **pontos percentuais**.`, `Em relação ao valor antigo, o aumento foi de ${b - a} ÷ ${a} = ${up}%.`, 'As duas medidas são diferentes. Trocar uma pela outra é um erro comum em notícias e provas.'],
      }, `O aumento foi de ${b - a} pontos percentuais`, [[`O aumento foi de ${b - a}%`, `${b - a}% de ${a}% seria bem pouco. A diferença direta se mede em pontos percentuais.`], [`O aumento foi de ${up} pontos percentuais`, `${up}% é o aumento em relação ao valor antigo, não a diferença em pontos.`], [`O aumento foi de ${b}%`, `${b}% é o valor novo, não o aumento.`]]);
    },
    antes(r) {
      const p = r.um([10, 20, 25, 30, 40, 50]), Q = r.int(3, 30) * 20, F = fr(Q * (100 - p), 100); if (F.d !== 1) return null;
      return digitar({
        texto: true, enun: `Com ${p}% de desconto, um casaco saiu por ${reais(F)}. Quanto ele custava **antes**?`, resp: fr(Q), unid: 'R$',
        dicas: [`${reais(F)} é o preço cheio ou já com desconto?`, `${reais(F)} são ${100 - p}% do preço antigo.`, `Se ${100 - p}% valem ${F.n}, divida por ${decimal(fr(100 - p, 100))} para achar 100%.`],
        passos: [`O preço pago é 100% − ${p}% = ${100 - p}% do antigo.`, `Antigo × ${decimal(fr(100 - p, 100))} = ${F.n}, então antigo = ${F.n} ÷ ${decimal(fr(100 - p, 100))} = ${Q}.`, `Conferindo: ${p}% de ${Q} é ${Q - F.n}, e ${Q} − ${Q - F.n} = ${F.n}.`],
        erros: [[fr(F.n * (100 + p), 100), `Você somou ${p}% do preço **com** desconto. O desconto foi calculado sobre o preço antigo.`], [fr(F.n * (100 - p), 100), 'Você aplicou o desconto de novo.'], [fr(F.n + p), `${p}% não é o mesmo que R$ ${p}.`]],
      });
    },
  },

  // ---------- 9. Razão, proporção e escala ----------
  razao: {
    mistura(r) {
      const a = r.int(1, 4), b = r.int(2, 7), u = r.int(2, 9), T = (a + b) * u; if (mdc(a, b) !== 1 || a >= b) return null;
      const [x, y, z, un] = r.um([['suco concentrado', 'água', 'de refresco', 'litros'], ['cimento', 'areia', 'de mistura', 'baldes'], ['tinta azul', 'tinta branca', 'de tinta', 'litros']]);
      return digitar({
        texto: true, enun: `Uma mistura usa ${a} ${a > 1 ? 'partes' : 'parte'} de ${x} para ${b} partes de ${y}. Para fazer ${T} ${un} ${z}, quantos ${un} de **${x}** são necessários?`, resp: fr(a * u), unid: un,
        dicas: ['Quantas partes a mistura tem ao todo?', `São ${a} + ${b} = ${a + b} partes ao todo. Quanto vale cada uma?`, `Cada parte vale ${T} ÷ ${a + b} = ${u}.`],
        passos: [`Partes ao todo: ${a} + ${b} = ${a + b}.`, `Cada parte: ${T} ÷ ${a + b} = ${u} ${un}.`, `De ${x} são ${a} × ${u} = ${a * u} ${un}.`],
        erros: [[fr(b * u), `Essa é a quantidade de ${y}.`], [fr(T * a, b), `Você usou ${tf(a, b)} do total. Mas ${x} é ${a} de ${a + b} partes, contando tudo.`], [fr(u), a > 1 ? `Isso é uma parte. São ${a}.` : 'Confira.'], [fr(T, a), 'Divida pelo número total de partes.']],
      });
    },
    escala(r) {
      const E = r.um([20000, 25000, 50000, 100000, 200000, 500000]), cm = r.int(2, 15), R = fr(cm * E, 100000);
      return digitar({
        texto: true, enun: `Em um mapa na escala 1 : ${decimal(fr(E))}, duas cidades estão a ${cm} cm uma da outra. Qual é a distância real, em **quilômetros**?`, resp: R, unid: 'km',
        dicas: [`A escala diz que 1 cm no mapa vale ${decimal(fr(E))} cm de verdade.`, `Multiplique: ${cm} × ${decimal(fr(E))} cm. Depois mude a unidade.`, '1 km = 100.000 cm.'],
        passos: [`${cm} × ${decimal(fr(E))} = ${decimal(fr(cm * E))} cm.`, `1 km tem 100.000 cm, então ${decimal(fr(cm * E))} ÷ 100.000 = ${decimal(R)}.`, `A distância real é ${decimal(R)} km.`],
        erros: [[fr(cm * E, 1000), 'Você dividiu por 1.000, que serve para metros. O mapa está em centímetros.'], [fr(cm * E), 'Esse valor está em centímetros. Falta passar para quilômetros.'], [fr(cm * E, 100), 'Esse valor está em metros. Falta passar para quilômetros.'], [fr(cm * E, 10000), 'Quase: 1 km tem 100.000 cm, com cinco zeros.']],
      });
    },
    quarta(r) {
      const [a, b] = propria(r, 3, 9), k = r.int(2, 9);
      return digitar({
        enun: 'Qual é o valor de $x$?', formula: `\\frac{${a}}{${b}} = \\frac{x}{${b * k}}`, resp: fr(a * k),
        dicas: ['Uma proporção é uma igualdade entre duas frações.', `De ${b} para ${b * k}, multiplicou por quanto?`, `Multiplicou por ${k}. Faça o mesmo com ${a}.`],
        passos: [`${b} × ${k} = ${b * k}.`, `$x$ = ${a} × ${k} = ${a * k}.`, `Conferindo em cruz: ${a} × ${b * k} = ${a * b * k} e ${b} × ${a * k} = ${a * b * k}.`],
        erros: [[fr(a + b * k - b), 'Você somou a mesma quantidade. Em proporção, se multiplica.'], [fr(b * b * k, a), 'Os números foram cruzados ao contrário. Confira quem está ao lado do $x$.']],
      });
    },
    divide(r) {
      const a = r.int(1, 5), b = r.int(2, 7), u = r.int(3, 20) * 10, T = (a + b) * u; if (mdc(a, b) !== 1 || a >= b) return null;
      const [x, y] = dois(r);
      return digitar({
        texto: true, enun: `${x} e ${y} abriram um negócio. ${x} investiu R$ ${a}.000 e ${y}, R$ ${b}.000. O lucro de ${reais(fr(T))} será dividido **na mesma proporção**. Quanto ${y} recebe?`, resp: fr(b * u), unid: 'R$',
        dicas: ['Dividir na proporção não é dividir ao meio. Quem investiu mais recebe mais.', `Pense em partes: ${a} para ${x} e ${b} para ${y}.`, `São ${a + b} partes. Cada uma vale ${T} ÷ ${a + b} = ${u}.`],
        passos: [`Total de partes: ${a} + ${b} = ${a + b}.`, `Cada parte: ${decimal(fr(T))} ÷ ${a + b} = ${u}.`, `${y} tem ${b} partes: ${b} × ${u} = ${decimal(fr(b * u))}.`],
        erros: [[fr(T, 2), 'Você dividiu ao meio. A divisão deve seguir o quanto cada um investiu.'], [fr(a * u), `Essa é a parte de ${x}.`], [fr(T * a, b), `Compare com o total de ${a + b} partes, não com as partes de uma pessoa só.`]],
      });
    },
    tabela(r) {
      const k = r.int(2, 6), xs = [2, 3, 5].map(v => v + r.int(0, 1)), s = r.int(3, 9);
      if (new Set(xs).size < 3) return null;
      const L = f => xs.map(v => `${v} → ${f(v)}`).join(';  ');
      return escolher(r, {
        enun: 'Em qual lista os números crescem **na mesma proporção**?',
        dicas: ['Em proporção, para ir do primeiro ao segundo número, multiplica-se sempre pelo mesmo valor.', 'Em cada par, divida o segundo pelo primeiro.', `Procure a lista em que essa divisão dá sempre ${k}.`],
        passos: [`Dividindo o segundo pelo primeiro: ${xs.map(v => `${v * k} ÷ ${v} = ${k}`).join('; ')}.`, 'O resultado é sempre o mesmo, então há proporção.'],
      }, L(v => v * k), [[L(v => v + s), `Aqui se **soma** sempre ${s}. Proporção pede multiplicação.`], [L(v => v * v), 'Aqui cada número foi multiplicado por ele mesmo, então o fator muda.'], [L(v => v * k + 1), 'Há um 1 a mais em cada par, e isso quebra a proporção.']]);
    },
  },

  // ---------- 10. Regra de três ----------
  regra3: {
    receita(r) {
      const a = r.int(3, 9), u = r.int(3, 20) * 5, b = r.int(4, 18); if (a === b || b % a === 0) return null;
      const [x, y] = r.um([['farinha', 'pães'], ['chocolate', 'bolos pequenos'], ['queijo', 'pizzas']]);
      return digitar({
        texto: true, enun: `Para fazer ${a} ${y}, uma padaria usa ${decimal(fr(a * u))} g de ${x}. Quantos gramas usa para fazer ${b}?`, resp: fr(b * u), unid: 'g',
        dicas: [`Se a quantidade de ${y} aumenta, a de ${x} aumenta ou diminui?`, `Descubra quanto vai em **um** só.`, `Um leva ${a * u} ÷ ${a} = ${u} g.`],
        passos: [`Mais ${y}, mais ${x}: as quantidades crescem juntas.`, `Um leva ${decimal(fr(a * u))} ÷ ${a} = ${u} g.`, `${b} levam ${b} × ${u} = ${decimal(fr(b * u))} g.`],
        erros: [[fr(a * u + b - a), 'Somar a diferença não funciona: cada unidade a mais leva sua própria quantidade.'], [fr(a * a * u, b), `Você fez a conta ao contrário: ${b > a ? 'com mais unidades' : 'com menos unidades'}, o total deve ${b > a ? 'subir' : 'cair'}.`], [fr(u), 'Isso é para um só.']],
      });
    },
    operarios(r) {
      const a = r.int(2, 9), d = r.int(4, 20), b = r.int(2, 12); if (a === b || (a * d) % b) return null; const R = a * d / b; if (R < 2) return null;
      const s = r.um([[`${a} pedreiros fazem um muro em ${d} dias.`, `Quantos dias levariam ${b} pedreiros, no mesmo ritmo?`, 'pedreiros', 'dias'], [`${a} máquinas iguais terminam um serviço em ${d} horas.`, `Em quantas horas ${b} dessas máquinas terminariam?`, 'máquinas', 'horas']]);
      return digitar({
        texto: true, enun: `${s[0]} ${s[1]}`, resp: fr(R), unid: s[3],
        dicas: [`Com ${b > a ? 'mais' : 'menos'} ${s[2]}, o tempo aumenta ou diminui?`, 'Quando um sobe e o outro desce, o que fica igual é a **multiplicação** dos dois.', `O serviço todo vale ${a} × ${d} = ${a * d}. Divida por ${b}.`],
        passos: [`Mais ${s[2]}, menos tempo: um sobe e o outro desce.`, `Trabalho total: ${a} × ${d} = ${a * d}.`, `Dividindo entre ${b}: ${a * d} ÷ ${b} = ${R} ${s[3]}.`],
        erros: [[fr(d * b, a), `Nessa conta, ${b > a ? 'mais' : 'menos'} ${s[2]} levariam ${b > a ? 'mais' : 'menos'} tempo. É o contrário.`], [fr(d + a - b > 0 ? d + a - b : 1), 'A mudança não é de um em um. Pense no trabalho total.'], [fr(a * d), 'Esse é o trabalho total. Falta dividir.']],
      });
    },
    qualtipo(r) {
      const D = ['Crescem juntas, na mesma proporção', 'Uma cresce e a outra diminui, na mesma proporção', 'Não há proporção entre elas'];
      const [t, o, pq] = r.um([
        ['Litros de gasolina comprados e valor pago, com preço fixo por litro', 0, 'O dobro de litros custa o dobro.'],
        ['Número de cópias e tempo de impressão, na mesma impressora', 0, 'O dobro de cópias leva o dobro do tempo.'],
        ['Distância no mapa e distância real, na mesma escala', 0, 'O dobro no mapa é o dobro na realidade.'],
        ['Velocidade média e tempo para fazer o mesmo caminho', 1, 'Com o dobro da velocidade, leva-se metade do tempo.'],
        ['Número de torneiras iguais abertas e tempo para encher um tanque', 1, 'Com o dobro de torneiras, enche na metade do tempo.'],
        ['Número de amigos e valor que cada um paga em uma conta fixa', 1, 'Com o dobro de amigos, cada um paga metade.'],
        ['Idade de uma pessoa e sua altura', 2, 'Quem tem 40 anos não tem o dobro da altura de quem tem 20.'],
        ['Número de músicos e duração de uma música', 2, 'A música dura o mesmo com 2 ou 20 músicos.'],
        ['Valor de uma corrida de táxi e distância, com taxa fixa na saída', 2, 'Por causa da taxa fixa, o dobro da distância não custa o dobro.']]);
      return escolher(r, {
        texto: true, fixa: D, enun: `Pense nestas duas quantidades:\n**${t}.**\nComo elas se relacionam?`,
        dicas: ['Imagine que a primeira quantidade dobra. O que acontece com a segunda?', 'Dobra também? Cai pela metade? Ou nenhum dos dois?', pq],
        passos: [pq, `Resposta: ${D[o].toLowerCase()}.`],
      }, D[o], D.filter((_, i) => i !== o).map(t2 => [t2, 'Teste dobrando a primeira quantidade e veja o que acontece com a segunda.']), 2);
    },
    viagem(r) {
      const v = r.um([40, 50, 60, 80, 90, 100]), t = r.int(2, 6), w = r.um([40, 50, 60, 75, 80, 90, 100, 120]), R = fr(v * t, w); if (v === w || ![1, 2].includes(R.d) || R.n / R.d < 1) return null;
      return digitar({
        texto: true, enun: `A ${v} km/h, uma viagem dura ${t} horas. Quanto tempo, em horas, ela dura a ${w} km/h?`, resp: R, unid: 'horas',
        dicas: [`Indo ${w > v ? 'mais rápido' : 'mais devagar'}, o tempo aumenta ou diminui?`, 'O caminho é o mesmo. Qual é a distância?', `A distância é ${v} × ${t} = ${v * t} km.`],
        passos: [`Distância: ${v} × ${t} = ${v * t} km.`, `A ${w} km/h: ${v * t} ÷ ${w} = ${decimal(R)} horas.${R.d === 2 ? ` São ${Math.floor(R.n / 2)} horas e 30 minutos.` : ''}`],
        erros: [[fr(t * w, v), `Assim a viagem ficaria mais ${w > v ? 'longa indo mais rápido' : 'curta indo mais devagar'}. É o contrário.`], [fr(v * t), 'Essa é a distância. Falta dividir pela nova velocidade.']],
      });
    },
    maquina(r) {
      const a = r.int(2, 9), u = r.int(3, 15), b = r.int(10, 40); if (b % a === 0) return null;
      const certo = b * u;
      return escolher(r, {
        texto: true, enun: `Uma máquina enche ${a * u} garrafas em ${a} minutos. No mesmo ritmo, quantas enche em ${b} minutos?`,
        dicas: ['Mais tempo, mais garrafas.', 'Quantas garrafas por minuto?', `São ${a * u} ÷ ${a} = ${u} por minuto.`],
        passos: [`Por minuto: ${a * u} ÷ ${a} = ${u} garrafas.`, `Em ${b} minutos: ${b} × ${u} = ${certo}.`],
      }, `${certo}`, [[`${a * u + b - a}`, 'Somar a diferença de minutos não serve: cada minuto rende várias garrafas.'], [`${a * u * b}`, `${a * u} garrafas é o que ela faz em ${a} minutos, não em um.`], [`${certo + u}`, 'Um minuto a mais foi contado.'], [`${certo - u}`, 'Um minuto ficou de fora.']]);
    },
  },

  // ---------- Treino no estilo do ENEM: textos criados para o site ----------
  enem: {
    combustivel(r) {
      const c = r.um([8, 10, 12, 15]), l = r.int(12, 40), D = c * l, pr = r.um([5, 6]), p = r.um([5, 10, 20]), bruto = l * pr, R = fr(bruto * (100 - p), 100);
      const f = x => reais(x);
      return escolher(r, {
        texto: true, matriz: 'H16', enun: `Para visitar a família, um motorista vai rodar ${D} km. O carro faz, em média, ${c} km com um litro de combustível, e o tanque tem capacidade para 50 litros. O litro custa ${reais(fr(pr))}, mas quem paga pelo aplicativo do posto recebe ${p}% de volta sobre o valor abastecido.\nPagando pelo aplicativo só o combustível da viagem, qual será o gasto do motorista, já descontado o valor devolvido?`,
        dicas: ['Há um dado que não entra na conta. Qual?', 'Siga a ordem: litros necessários, valor cheio, valor devolvido.', `São ${D} ÷ ${c} = ${l} litros, que custam ${reais(fr(bruto))}.`],
        passos: [`Litros: ${D} ÷ ${c} = ${l}. A capacidade do tanque não é usada.`, `Valor cheio: ${l} × ${pr} = ${reais(fr(bruto))}.`, `Com ${p}% de volta, o gasto é ${100 - p}%: ${decimal(fr(100 - p, 100))} × ${bruto} = ${reais(R)}.`],
      }, f(R), [[f(fr(bruto)), 'Faltou descontar o valor devolvido.'], [f(fr(bruto * p, 100)), 'Esse é o valor devolvido, não o gasto.'], [f(fr(50 * pr * (100 - p), 100)), 'Você usou o tanque cheio. A pergunta é só sobre o combustível da viagem.'], [f(fr(bruto - p)), `${p}% não é o mesmo que R$ ${p}.`]], 4);
    },
    planta(r) {
      const e = r.um([50, 100, 200]), a = r.int(3, 9), b = r.int(4, 12); if (a === b) return null;
      const A = fr(a * e, 100), B = fr(b * e, 100), R = vezes(A, B), f = x => `${decimal(x)} m²`;
      return escolher(r, {
        texto: true, matriz: 'H11', enun: `Na planta de uma casa, desenhada na escala 1 : ${e}, a sala é um retângulo de ${a} cm por ${b} cm. O piso será trocado, e a loja vende por metro quadrado.\nQual é a área real da sala?`,
        dicas: ['A escala vale para comprimentos. Passe primeiro cada lado para o tamanho real.', `Cada centímetro do desenho vale ${e} cm, ou ${decimal(fr(e, 100))} m.`, `Os lados reais são ${decimal(A)} m e ${decimal(B)} m.`],
        passos: [`Lados reais: ${a} × ${e} = ${a * e} cm = ${decimal(A)} m e ${b} × ${e} = ${b * e} cm = ${decimal(B)} m.`, `Área: ${decimal(A)} × ${decimal(B)} = ${f(R)}.`, 'Aplicar a escala uma vez só sobre a área do desenho daria errado, porque os dois lados aumentam.'],
      }, f(R), [[f(fr(a * b * e, 100)), 'A escala foi aplicada uma vez só. Ela vale para **cada lado** da sala.'], [f(vezes(fr(2), mais(A, B))), 'Isso é a soma dos lados, o perímetro. A pergunta é sobre a área.'], [f(fr(a * b)), 'Essa é a área do desenho, em centímetros quadrados.'], [f(mais(A, B)), 'Os lados foram somados. Para a área, eles se multiplicam.'], [f(vezes(R, fr(10))), 'Confira a mudança de centímetros para metros.']], 4);
    },
    pesquisa(r) {
      const N = r.um([200, 400, 500, 800, 1000, 1200, 2000]), p = r.um([30, 40, 45, 60, 70]), [n, d] = r.um([[1, 4], [3, 4], [1, 3], [2, 3], [2, 5], [3, 5], [1, 5]]);
      const G = N * p / 100, R = G * n / d; if (!Number.isInteger(G) || !Number.isInteger(R)) return null;
      const f = x => decimal(fr(Math.round(x)));
      return escolher(r, {
        texto: true, matriz: 'H3', enun: `Uma prefeitura ouviu ${f(N)} moradores sobre transporte. Entre eles, ${p}% usam ônibus todos os dias. Dos que usam ônibus todos os dias, ${tf(n, d)} aprovam os novos horários.\nQuantos dos moradores ouvidos usam ônibus todos os dias **e** aprovam os novos horários?`,
        dicas: ['A fração vale para todos os moradores ou só para um grupo?', 'Primeiro ache quantos usam ônibus. Depois, a fração desse grupo.', `Usam ônibus: ${p}% de ${f(N)} = ${f(G)}.`],
        passos: [`Usam ônibus: ${decimal(fr(p, 100))} × ${f(N)} = ${f(G)}.`, `Desses, ${tf(n, d)} aprovam: ${f(G)} ÷ ${d} × ${n} = ${f(R)}.`],
      }, f(R), [[f(N * n / d), `A fração é só dos que usam ônibus, não de todos os ${f(N)}.`], [f(G), 'Esse é o grupo que usa ônibus. Falta ver quantos deles aprovam.'], [f(G - R), 'Esses usam ônibus, mas **não** aprovam.'], [f((N - G) * n / d), 'A fração foi aplicada a quem não usa ônibus.'], [f(N - G), 'Esses são os que não usam ônibus todos os dias.']], 4);
    },
    mantimento(r) {
      const n = r.int(4, 20) * 5, d = r.int(12, 40), k = r.int(3, 10), m = r.int(1, 10) * 5, sobra = d - k, R = n * sobra / (n + m); if (sobra < 5 || !Number.isInteger(R) || R < 2) return null;
      const f = x => `${Math.round(x)} dias`;
      return escolher(r, {
        texto: true, matriz: 'H16', enun: `Um abrigo tem comida para ${n} pessoas durante ${d} dias. Depois de ${k} dias, chegam mais ${m} pessoas. Todos continuam comendo a mesma quantidade por dia.\nA partir da chegada do novo grupo, por quantos dias a comida ainda vai durar?`,
        dicas: ['O que restava no abrigo quando o grupo chegou?', `Havia comida para ${n} pessoas por mais ${sobra} dias.`, `São ${n} × ${sobra} = ${n * sobra} refeições de um dia. Quantas pessoas há agora?`],
        passos: [`Depois de ${k} dias, resta comida para ${n} pessoas por ${sobra} dias.`, `Isso equivale a ${n} × ${sobra} = ${n * sobra} porções diárias.`, `Agora são ${n + m} pessoas: ${n * sobra} ÷ ${n + m} = ${R} dias.`],
      }, f(R), [[f(n * d / (n + m)), `Faltou descontar os ${k} dias que já passaram.`], [f(sobra), 'Isso valeria se ninguém tivesse chegado.'], [f(sobra * (n + m) / n), 'Com mais gente, a comida dura menos, não mais.'], [f(R + k), 'A pergunta conta só a partir da chegada do grupo.'], [f(R - 1), 'Confira a última divisão.']], 4);
    },
    pintura(r) {
      const c = r.int(5, 12), l = r.int(3, 8), h = r.um([2, 3]), ren = r.um([10, 20, 25]), A = 2 * (c + l) * h, L = A / ren, lata = Math.ceil(L); if (Number.isInteger(L) || c === l || lata < 2) return null;
      return escolher(r, {
        texto: true, matriz: 'H12', enun: `As quatro paredes de um salão retangular, com ${c} m de comprimento, ${l} m de largura e ${h} m de altura, vão receber uma demão de tinta. Cada lata cobre ${ren} m². Portas e janelas não serão descontadas.\nQual é o **menor** número de latas que deve ser comprado?`,
        dicas: ['São quatro paredes: duas de cada tamanho. O teto e o chão não entram.', `Área das paredes: 2 × ${c} × ${h} + 2 × ${l} × ${h}.`, `A área é ${A} m². Divida por ${ren} e pense: dá para comprar parte de uma lata?`],
        passos: [`Paredes: 2 × ${c} × ${h} + 2 × ${l} × ${h} = ${A} m².`, `${A} ÷ ${ren} = ${decimal(fr(A, ren))} latas.`, `Não se compra parte de uma lata, então são ${lata}.`],
      }, `${lata}`, [[`${lata - 1}`, 'Com essa quantidade faltaria tinta. Aqui é preciso arredondar para cima.'], [`${Math.ceil(c * l / ren)}`, 'Essa conta usa a área do chão. A tinta é para as paredes.'], [`${Math.ceil((c + l) * h / ren)}`, 'Só duas paredes foram contadas. São quatro.'], [`${Math.ceil((A + c * l) / ren)}`, 'O teto não será pintado.'], [`${lata + 1}`, 'Uma lata sobraria inteira. A pergunta pede o menor número.'], [`${lata + 2}`, 'Confira a área das quatro paredes.'], [`${lata + 3}`, 'Confira a área das quatro paredes.']], 4);
    },
    embalagem(r) {
      const base = r.int(4, 12), tam = r.um([[200, 500, 1000], [250, 400, 1000], [200, 300, 500]]);
      // preço por 100 g, em centavos
      const u = r.embaralha([base * 25, base * 25 + r.int(1, 3) * 20, base * 25 + r.int(4, 6) * 20]), preco = tam.map((g, i) => fr(g * u[i], 10000));
      const i = u.indexOf(Math.min(...u)), n = ['A', 'B', 'C'], barato = valor(preco[0]) < valor(preco[1]) ? 0 : 1;
      const linha = j => `${n[j]}: ${decimal(preco[j], 2)} ÷ ${tam[j] / 100} = ${decimal(fr(u[j], 100), 2)}`;
      return escolher(r, {
        texto: true, matriz: 'H3', fixa: ['Pacote A', 'Pacote B', 'Pacote C', 'Os três são equivalentes'], enun: `Um mercado vende o mesmo café em três pacotes:\n**A:** ${tam[0]} g por R$ ${decimal(preco[0], 2)}\n**B:** ${tam[1]} g por R$ ${decimal(preco[1], 2)}\n**C:** ${tam[2]} g por R$ ${decimal(preco[2], 2)}\nQual pacote tem o menor preço **por grama**?`,
        dicas: ['O pacote de menor preço nem sempre é o mais vantajoso. Compare quantidades iguais.', 'Calcule quanto custam 100 g em cada pacote.', `No pacote A, 100 g custam ${decimal(preco[0], 2)} ÷ ${tam[0] / 100} = R$ ${decimal(fr(u[0], 100), 2)}.`],
        passos: [`Preço de 100 g, em reais: ${[0, 1, 2].map(linha).join('; ')}.`, `O menor é o do pacote ${n[i]}.`],
      }, `Pacote ${n[i]}`, [...[0, 1, 2].filter(j => j !== i).map(j => [`Pacote ${n[j]}`, j === barato ? 'Ele custa menos no caixa, mas também traz menos café. Compare o preço de 100 g.' : 'Compare o preço de 100 g em cada pacote.']), ['Os três são equivalentes', 'Calcule o preço de 100 g em cada um: os valores são diferentes.']]);
    },
  },
};

export function gerar(hab, modelo, semente) {
  for (let k = 0; k < 400; k++) {
    const q = MODELOS[hab][modelo](sorteio(semente + k * 7919));
    if (q) return { id: `${hab}.${modelo}.${semente}`, hab, modelo, semente, ...q };
  }
  throw new Error(`sem questão para ${hab}.${modelo} com ${semente}`);
}
