// Nível 2: Fundamental (anos finais).
import { NOMES, dig, esco, par, linha, sinal } from '../ajuda.js';
import { fr, tf, mostra, mdc, decimal } from '../conta.js';
const TRIOS = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20], [7, 24, 25], [15, 20, 25], [10, 24, 26], [20, 21, 29], [12, 35, 37], [9, 40, 41]];
export default [
  {
    id: 'negativos', nome: 'Números negativos', antes: ['operacoes'], bncc: [],
    aula: ['Números negativos ficam **abaixo do zero**: temperaturas, dívidas, andares do subsolo.', 'Somar um negativo é descer. **Tirar um negativo é subir**: 3 − (−2) = 5.', 'Na multiplicação e na divisão, sinais iguais dão positivo e sinais diferentes dão negativo.'],
    exemplo: { enun: 'Quanto é −4 − (−9)?', passos: [['Tirar um negativo vira somar: −4 + 9.', 'Tirar uma dívida de 9 é o mesmo que ganhar 9.'], ['−4 + 9 = 5.', 'Saindo do −4 e subindo 9, passamos pelo zero e paramos no 5.']] },
    completar: { enun: 'Quanto é (−3) × 5 + 8?', passos: ['Sinais diferentes: (−3) × 5 = −15.', 'Agora suba 8 a partir do −15.'], pede: 'Onde você parou?', resp: -7 },
    modelos: {
      temperatura(r) {
        const a = r.int(2, 12), b = r.int(a + 1, a + 14);
        return dig(`De tarde fazia ${a} graus. À noite a temperatura caiu ${b} graus. Quantos graus fazia à noite?`, a - b, ['Desça a partir da temperatura da tarde.', `Caindo ${a} graus, chega ao zero. Ainda falta cair.`, `Depois do zero, faltam ${b} − ${a} graus.`], [`${a} − ${b} = ${a - b}.`, `Isso é ${b - a} abaixo de zero.`], [[b - a, 'O tamanho está certo, mas ficou abaixo de zero. Falta o sinal de menos.'], [a + b, 'A temperatura caiu, não subiu.']], { texto: true });
      },
      soma(r) {
        const a = -r.int(2, 15), b = r.int(2, 20) * (r() < .5 ? -1 : 1); if (a + b === 0) return null;
        return dig(`Quanto é ${par(a)} + ${par(b)}?`, a + b, ['Pense em uma dívida ou em um termômetro.', b < 0 ? 'Os dois são negativos: as dívidas se juntam.' : 'Saia do número negativo e suba.', `Comece no ${a} e ande ${Math.abs(b)} para ${b < 0 ? 'baixo' : 'cima'}.`], [b < 0 ? `Somar ${b} é descer ${-b}.` : `Somar ${b} é subir ${b}.`, `Saindo do ${a}, chegamos em ${a + b}.`], [[-(a + b), 'O tamanho está certo, mas o sinal não.'], [a - b, 'O sentido foi trocado.'], [Math.abs(a) + Math.abs(b), 'Os sinais precisam entrar na conta.']]);
      },
      tirar(r) {
        const a = r.int(-9, 9), b = -r.int(2, 12); if (a - b === 0 || !a) return null;
        return dig(`Quanto é ${par(a)} − (${b})?`, a - b, ['Tirar uma dívida melhora ou piora a situação?', 'Menos com menos vira mais.', `A conta é ${a} + ${-b}.`], [`Tirar ${b} é o mesmo que somar ${-b}.`, `${a} + ${-b} = ${a - b}.`], [[a + b, 'Os dois sinais de menos seguidos viram mais.'], [-(a - b), 'O sinal do resultado foi trocado.']]);
      },
      sinais(r) {
        const a = r.int(2, 9), b = r.int(2, 9), s = r() < .5 ? -1 : 1, v = -a * s * b, x = `(${-a}) × ${par(s * b)}`;
        return esco(r, `Quanto é ${x}?`, `$${v}$`, [[`$${-v}$`, s < 0 ? 'Sinais iguais dão positivo.' : 'Sinais diferentes dão negativo.'], [`$${-a + s * b}$`, 'Você somou. A conta é de vezes.'], [`$${-(a + b)}$`, 'Multiplique os números, não some.'], [`$${v + a}$`, 'Confira a tabuada.']], ['Faça a conta sem os sinais e depois decida o sinal.', 'Sinais iguais: positivo. Sinais diferentes: negativo.', `${a} × ${b} = ${a * b}. Falta o sinal.`], [`${a} × ${b} = ${a * b}.`, `Os sinais são ${s < 0 ? 'iguais, então o resultado é positivo' : 'diferentes, então o resultado é negativo'}: $${v}$.`]);
      },
    },
  },
  {
    id: 'potencias', nome: 'Potências e raízes', antes: ['operacoes'], bncc: [],
    aula: ['$2^5$ quer dizer 2 × 2 × 2 × 2 × 2: o número pequeno conta **quantas vezes** o fator aparece.', 'Multiplicar potências de mesma base **soma** os expoentes: $2^3 \\times 2^4 = 2^7$.', 'A raiz quadrada faz o caminho de volta: $\\sqrt{49} = 7$, porque 7 × 7 = 49.'],
    exemplo: { enun: 'Escreva 45.000 em notação científica.', passos: [['4,5 fica entre 1 e 10.', 'A notação científica pede um número de 1 até menos que 10.'], ['A vírgula andou 4 casas: $4,5 \\times 10^4$.', 'Cada casa vale uma multiplicação por 10.']] },
    completar: { enun: 'Escreva $3^2 \\times 3^2$ como um número só.', passos: ['Mesma base: some os expoentes, 2 + 2 = 4.', '$3^4$ = 3 × 3 × 3 × 3'], pede: 'Quanto dá?', resp: 81 },
    modelos: {
      valor(r) {
        const [b, max] = r.um([[2, 8], [3, 5], [4, 4], [5, 4], [6, 3], [7, 3], [10, 6]]), e = r.int(2, max);
        return dig('Quanto é?', b ** e, ['O número pequeno diz quantas vezes o fator aparece.', `Escreva ${Array(e).fill(b).join(' × ')}.`, 'Vá multiplicando um por vez.'], [`$${b}^${e}$ = ${Array(e).fill(b).join(' × ')}.`, `O resultado é ${decimal(fr(b ** e))}.`], [[b * e, `Isso é ${b} × ${e}. A potência multiplica o ${b} por ele mesmo.`], [e ** b, 'Os papéis foram trocados.'], [b ** (e - 1), 'Faltou uma multiplicação.']], { formula: `${b}^${e}` });
      },
      expoente(r) {
        const b = r.um([2, 3, 5, 7, 10]), m = r.int(4, 9), n = r.int(2, 3), t = r.int(0, 2), k = [m + n, m - n, m * n][t]; if (k < 2) return null;
        const x = [`${b}^${m} \\times ${b}^${n}`, `${b}^${m} \\div ${b}^${n}`, `(${b}^${m})^${n}`][t], p = v => `$${b}^{${v}}$`;
        return esco(r, 'Qual expressão tem o mesmo valor?', p(k), [[p(m + n), 'Somar os expoentes serve para multiplicação de mesma base.'], [p(m - n), 'Subtrair serve para divisão de mesma base.'], [p(m * n), 'Multiplicar serve para potência de potência.'], [`$${b * b}^{${k}}$`, 'A base não muda.'], [p(k + 1), 'Confira a conta dos expoentes.']], ['A base é a mesma. Olhe a operação.', ['Multiplicando, os fatores se juntam.', 'Dividindo, parte dos fatores se cancela.', `São ${n} grupos de ${m} fatores.`][t], ['Some os expoentes.', 'Subtraia os expoentes.', 'Multiplique os expoentes.'][t]], [[`Há ${m} fatores e mais ${n}.`, `Havia ${m} fatores, e ${n} se cancelam.`, `São ${n} grupos com ${m} fatores cada.`][t], `Ao todo, ${k} fatores: ${p(k)}.`], { formula: x });
      },
      raiz(r) {
        const n = r.int(4, 25);
        return dig('Quanto é?', n, ['Que número vezes ele mesmo dá esse valor?', `Tente ${Math.max(1, n - 3)} × ${Math.max(1, n - 3)} e vá subindo.`, `Está entre ${n - 1} e ${n + 1}.`], [`Procuramos o número que, vezes ele mesmo, dá ${n * n}.`, `${n} × ${n} = ${n * n}.`], [[fr(n * n, 2), 'Raiz quadrada não é metade.'], [n ** 4, 'Você elevou ao quadrado. A raiz faz o caminho de volta.']], { formula: `\\sqrt{${n * n}}` });
      },
      cientifica(r) {
        const a = r.int(11, 98), e = r.int(4, 9); if (a % 10 === 0) return null; const n = decimal(fr(a * 10 ** (e - 1))), m = decimal(fr(a, 10)), f = (x, k) => `$${x} \\times 10^${k}$`;
        const q = r.um(['Um planeta está a', 'Uma nuvem de poeira fica a']);
        return esco(r, `${q} ${n} km da sua estrela. Como escrever essa distância em notação científica?`, f(m, e), [[f(m, e - 1), 'Faltou uma casa na contagem.'], [f(m, e + 1), 'Contou uma casa a mais.'], [f(a, e), 'O primeiro número deve ficar entre 1 e 10, e o valor também mudou.'], [f(m, e - 2), 'Conte de novo as casas que a vírgula andou.']], ['O primeiro número fica entre 1 e 10.', `Ele é ${m}. Quantas casas a vírgula andou?`, 'Cada casa é uma multiplicação por 10.'], [`O número entre 1 e 10 é ${m}.`, `A vírgula andou ${e} casas: ${f(m, e)}.`], { texto: true });
      },
    },
  },
  {
    id: 'equacao', nome: 'Equação do 1º grau', antes: ['negativos'], bncc: [],
    aula: ['Uma equação é uma **balança em equilíbrio**. A letra guarda um número que queremos descobrir.', 'O que você fizer de um lado, faça do outro. Vá **desfazendo** as contas até a letra ficar sozinha.', 'No fim, troque a letra pelo número e confira.'],
    exemplo: { enun: 'Resolva 3x + 5 = 20.', passos: [['Tire 5 dos dois lados: 3x = 15.', 'O +5 some da esquerda, e a balança continua em equilíbrio.'], ['Divida os dois lados por 3: x = 5.', '3x são três pesos iguais que somam 15.'], ['Conferindo: 3 × 5 + 5 = 20.', 'Deu certo.']] },
    completar: { enun: 'Resolva 5x − 4 = 2x + 11.', passos: ['Tire 2x dos dois lados: 3x − 4 = 11.', 'Some 4 dos dois lados: 3x = 15.'], pede: 'Quanto vale x?', resp: 5 },
    modelos: {
      simples(r) {
        const a = r.int(2, 9), x = r.int(-6, 12), b = r.int(1, 15) * (r() < .5 ? -1 : 1), c = a * x + b; if (!x) return null;
        return dig('Quanto vale x?', x, ['Desfaça as contas, uma por vez.', `Primeiro cuide do ${sinal(b).replace('-', '−')}: faça o contrário dos dois lados.`, `Fica $${a}x = ${c - b}$.`], [`${b > 0 ? 'Tirando' : 'Somando'} ${Math.abs(b)} dos dois lados: $${a}x = ${c - b}$.`, `Dividindo por ${a}: $x = ${x}$.`, `Conferindo: ${a} × ${par(x)} ${sinal(b).replace('-', '−')} = ${c}.`], [[fr(c + b, a), `O ${Math.abs(b)} foi para o lado errado: faça a operação contrária.`], [c - b, `Falta dividir por ${a}.`]], { formula: `${a}x ${sinal(b)} = ${c}` });
      },
      doislados(r) {
        const x = r.int(-5, 9), c = r.int(1, 6), a = c + r.int(1, 6), b = r.int(-12, 12), d = (a - c) * x + b; if (!x || !b || !d) return null;
        return dig('Quanto vale x?', x, ['Junte as letras de um lado e os números do outro.', `Tire ${linha(c, 0)} dos dois lados.`, `Fica $${linha(a - c, b)} = ${d}$.`], [`Tirando ${linha(c, 0)} dos dois lados: $${linha(a - c, b)} = ${d}$.`, `Passando o número: $${linha(a - c, 0)} = ${d - b}$.`, `$x = ${x}$.`], [[-x, 'O sinal foi trocado no caminho.'], [fr(d - b, a + c), 'Os x dos dois lados foram somados. Tire o menor dos dois lados.']], { formula: `${linha(a, b)} = ${linha(c, d)}` });
      },
      corrida(r) {
        const f = r.int(4, 9), k = r.int(2, 5), x = r.int(4, 20), N = r.um(NOMES);
        return dig(`Um táxi cobra R$ ${f} para começar e mais R$ ${k} por quilômetro. ${N} pagou R$ ${f + k * x}. Quantos quilômetros rodou?`, x, ['Separe o valor fixo do valor que depende da distância.', `Escreva $${k}x + ${f} = ${f + k * x}$.`, `Tirando o fixo, sobram R$ ${k * x}.`], [`Chamando os quilômetros de x: $${k}x + ${f} = ${f + k * x}$.`, `$${k}x = ${k * x}$.`, `$x = ${x}$ quilômetros.`], [[fr(f + k * x, k), 'Antes de dividir, tire o valor fixo.'], [k * x, 'Esse é o valor pago pelos quilômetros, em reais.']], { texto: true, unid: 'km' });
      },
      traduzir(r) {
        const [n, m] = r.um([['dobro', 2], ['triplo', 3], ['quádruplo', 4]]), b = r.int(2, 15), t = m * r.int(3, 9) - b; if (t <= 0) return null;
        return esco(r, `"O ${n} de um número, menos ${b}, é igual a ${t}." Qual equação diz isso?`, `$${m}x - ${b} = ${t}$`, [[`$${m}(x - ${b}) = ${t}$`, `Aqui o ${n} seria do número já diminuído.`], [`$${b} - ${m}x = ${t}$`, 'A ordem da subtração foi trocada.'], [`$x - ${b} = ${t}$`, `Faltou o ${n}.`], [`$${m}x + ${b} = ${t}$`, 'A frase diz "menos".']], ['Chame o número de x e leia a frase aos poucos.', `O ${n} de x é ${m}x.`, `Depois tire ${b}.`], [`O ${n} do número: $${m}x$.`, `Menos ${b}, igual a ${t}: $${m}x - ${b} = ${t}$.`], { texto: true });
      },
    },
  },
  {
    id: 'sistema', nome: 'Sistemas de equações', antes: ['equacao'], bncc: [],
    aula: ['Quando há **duas coisas desconhecidas**, precisamos de duas informações.', 'Some ou subtraia as equações para fazer uma letra sumir. Ache a que sobrou e volte para descobrir a outra.', 'No desenho, cada equação é uma reta. A solução é o ponto onde elas se cruzam.'],
    exemplo: { enun: 'Dois números somam 20, e a diferença entre eles é 4. Quais são?', passos: [['Somando as duas equações: 2x = 24.', 'O y aparece com + em uma e − na outra, então some.'], ['x = 12.', 'Metade de 24.'], ['y = 20 − 12 = 8.', 'Usei a primeira informação para voltar. E 12 − 8 = 4 confere.']] },
    completar: { enun: 'Um estacionamento tem 10 veículos, entre carros e motos, e 32 rodas.', passos: ['Se fossem 10 motos, seriam 20 rodas. Faltam 12.', 'Cada carro no lugar de uma moto traz 2 rodas a mais.'], pede: 'Quantos carros são?', resp: 6 },
    modelos: {
      somadif(r) {
        const x = r.int(8, 40), y = r.int(2, x - 1);
        return dig(`Dois números somam ${x + y}, e a diferença entre eles é ${x - y}. Qual é o **maior**?`, x, ['Chame de x o maior e de y o menor.', 'Some as duas equações: o y desaparece.', `Fica $2x = ${2 * x}$.`], [`$x + y = ${x + y}$ e $x - y = ${x - y}$.`, `Somando: $2x = ${2 * x}$, então $x = ${x}$.`, `O outro é ${y}.`], [[y, 'Esse é o menor. A pergunta quer o maior.'], [2 * x, 'Falta dividir por 2.'], [fr(x + y, 2), 'Seria assim se os dois fossem iguais.']]);
      },
      ingressos(r) {
        const m = r.int(6, 15), i = 2 * m, a = r.int(10, 60), b = r.int(10, 60), T = a * i + b * m;
        return dig(`Um teatro vendeu ${a + b} ingressos: inteira a R$ ${i} e meia a R$ ${m}. Arrecadou R$ ${decimal(fr(T))}. Quantas **inteiras** foram vendidas?`, a, ['Quanto entraria se todos fossem meia?', `Seriam ${a + b} × ${m} = ${decimal(fr((a + b) * m))} reais. Entrou mais que isso.`, `Cada inteira traz R$ ${i - m} a mais.`], [`Se todos fossem meia: ${a + b} × ${m} = ${decimal(fr((a + b) * m))}.`, `Diferença: ${decimal(fr(T))} − ${decimal(fr((a + b) * m))} = ${a * (i - m)}.`, `Inteiras: ${a * (i - m)} ÷ ${i - m} = ${a}.`], [[b, 'Esse é o número de meias.'], [a + b, 'Esse é o total de ingressos.']], { texto: true });
      },
      par(r) {
        const x = r.int(-4, 7), y = r.int(-4, 7), a = r.int(2, 4), b = r.int(1, 3); if (x === y || !x || !y) return null; const p = (u, v) => `x = ${u} e y = ${v}`.replaceAll('-', '−');
        return esco(r, 'Qual par resolve as duas equações?', p(x, y), [[p(y, x), 'Os valores foram trocados: teste na primeira equação.'], [p(x + 1, y - 1), 'Serve em uma equação só. Precisa servir nas duas.'], [p(x - 1, y + 1), 'Serve em uma equação só. Precisa servir nas duas.'], [p(-x, -y), 'Confira os sinais.']], ['Você pode testar cada par nas duas equações.', 'Comece pela equação mais fácil e descarte.', `Na primeira, x + y precisa dar ${x + y}.`], [`Testando: $${par(x)} + ${par(y)} = ${x + y}$.`, `E $${a} \\times ${par(x)} ${b === 1 ? '-' : `- ${b} \\times`} ${par(y)} = ${a * x - b * y}$. As duas valem.`], { formula: `x + y = ${x + y} \\quad ${linha(a, 0)} - ${linha(b, 0, 'y')} = ${a * x - b * y}` });
      },
    },
  },
  {
    id: 'angulos', nome: 'Ângulos', antes: ['equacao'], bncc: [],
    aula: ['Uma volta inteira tem 360°, meia volta tem 180° e um canto reto tem 90°.', 'Em **qualquer triângulo**, os três ângulos somam 180°.', 'Um polígono de n lados pode ser cortado em n − 2 triângulos. Por isso seus ângulos somam (n − 2) × 180°.'],
    exemplo: { enun: 'Um triângulo tem ângulos de 50° e 60°. Quanto mede o terceiro?', passos: [['50 + 60 = 110.', 'Somo os que já conheço.'], ['180 − 110 = 70.', 'Os três precisam somar 180°.']] },
    completar: { enun: 'Quanto somam os ângulos de dentro de um hexágono (6 lados)?', passos: ['Ele pode ser cortado em 6 − 2 = 4 triângulos.', 'Cada triângulo soma 180°.'], pede: 'Quantos graus ao todo?', resp: 720 },
    modelos: {
      terceiro(r) {
        const a = r.int(25, 95), b = r.int(20, 70), c = 180 - a - b;
        return dig(`Um triângulo tem ângulos de ${a}° e ${b}°. Quantos graus tem o terceiro?`, c, ['Quanto somam os três ângulos de um triângulo?', 'Eles somam 180°.', `Os dois conhecidos somam ${a + b}°.`], [`${a} + ${b} = ${a + b}.`, `180 − ${a + b} = ${c}.`], [[a + b, 'Essa é a soma dos dois conhecidos.'], [360 - a - b, 'A soma no triângulo é 180°, não 360°.'], [Math.abs(90 - a - b), 'A soma é 180°, não 90°.']]);
      },
      poligono(r) {
        const n = r.int(4, 14), t = r() < .5 && (n - 2) * 180 % n === 0;
        return dig(t ? `Um polígono regular tem ${n} lados iguais. Quantos graus tem **cada** ângulo de dentro?` : `Quantos graus somam os ângulos de dentro de um polígono de ${n} lados?`, t ? (n - 2) * 180 / n : (n - 2) * 180, ['Corte o polígono em triângulos a partir de um canto.', `Com ${n} lados, saem ${n - 2} triângulos.`, `A soma é ${n - 2} × 180.`], [`São ${n - 2} triângulos: ${n - 2} × 180 = ${(n - 2) * 180}.`, t ? `Dividindo pelos ${n} ângulos iguais: ${(n - 2) * 180 / n}°.` : `A soma é ${(n - 2) * 180}°.`], [[n * 180, 'O número de triângulos é o de lados menos 2.'], [t ? (n - 2) * 180 : 360, t ? 'Essa é a soma. Falta dividir pelos ângulos.' : '360° é a soma dos ângulos de fora.']]);
      },
      escada(r) {
        const a = r.int(48, 78), o = r.um([['Uma escada apoiada em uma parede reta', 'a parede'], ['Um cabo esticado do chão até um poste reto', 'o poste']]);
        return dig(`${o[0]} forma um ângulo de ${a}° com o chão. Quantos graus tem o ângulo com ${o[1]}?`, 90 - a, ['Que figura se forma com o chão?', 'É um triângulo com um canto reto, de 90°.', `Sobram 90° para os outros dois ângulos.`], [`O triângulo tem 90° e ${a}°.`, `180 − 90 − ${a} = ${90 - a}.`], [[180 - a, 'Faltou descontar o canto reto de 90°.'], [a, 'Só seriam iguais com 45°.']], { texto: true });
      },
      paralelas(r) {
        const a = r.int(25, 80), v = x => `${x} graus`;
        return esco(r, `Uma rua corta duas avenidas paralelas. Um dos ângulos formados é de ${a}°. Quais ângulos aparecem nesses cruzamentos?`, `Só de ${a}° e ${180 - a}°`, [[`Só de ${a}°`, 'Ao lado de cada ângulo há outro que completa 180°.'], [`Só de ${a}° e ${90 - a}°`, 'Ângulos vizinhos em uma reta completam 180°, não 90°.'], ['Não dá para saber', 'As paralelas garantem que os ângulos se repetem.']], ['Olhe um cruzamento só. São quatro ângulos.', 'Ângulos opostos são iguais e vizinhos somam 180°.', 'No outro cruzamento, os ângulos se repetem.'], [`O vizinho mede 180 − ${a} = ${180 - a}°.`, 'Os opostos são iguais, e as paralelas repetem os mesmos ângulos.'], { texto: true });
      },
    },
  },
  {
    id: 'pitagoras', nome: 'Teorema de Pitágoras', antes: ['potencias'], bncc: [],
    aula: ['Em um triângulo com um **canto reto**, o maior lado fica em frente a esse canto.', 'O quadrado do maior lado é a soma dos quadrados dos outros dois: $a^2 = b^2 + c^2$.', 'Para achar um lado menor, **subtraia** os quadrados.'],
    exemplo: { enun: 'Os lados menores medem 6 e 8. Quanto mede o maior?', passos: [['6² + 8² = 36 + 64 = 100.', 'Somo os quadrados dos lados menores.'], ['$\\sqrt{100} = 10$', 'Volto do quadrado para a medida.']] },
    completar: { enun: 'O maior lado mede 13 e um dos menores mede 5.', passos: ['O outro ao quadrado: 13² − 5² = 169 − 25.', '169 − 25 = 144'], pede: 'Quanto mede o outro lado?', resp: 12 },
    modelos: {
      maior(r) {
        const [b, c, a] = r.um(TRIOS);
        return dig(`Um triângulo tem um canto reto, e os lados que formam esse canto medem ${b} cm e ${c} cm. Quantos centímetros mede o maior lado?`, a, ['O maior lado fica em frente ao canto reto.', `Some os quadrados: ${b}² + ${c}².`, `Dá ${a * a}. Falta a raiz.`], [`${b}² + ${c}² = ${b * b} + ${c * c} = ${a * a}.`, `$\\sqrt{${a * a}} = ${a}$.`], [[b + c, 'Somar os lados não serve: some os quadrados.'], [a * a, 'Falta tirar a raiz quadrada.']], { unid: 'cm' });
      },
      menor(r) {
        const [b, c, a] = r.um(TRIOS);
        return dig(`Em um triângulo com canto reto, o maior lado mede ${a} cm e outro mede ${b} cm. Quantos centímetros mede o terceiro?`, c, ['Você já tem o maior lado.', `Subtraia os quadrados: ${a}² − ${b}².`, `Dá ${c * c}. Falta a raiz.`], [`${a}² − ${b}² = ${a * a} − ${b * b} = ${c * c}.`, `$\\sqrt{${c * c}} = ${c}$.`], [[a - b, 'Subtraia os quadrados, não as medidas.'], [c * c, 'Falta tirar a raiz quadrada.']], { unid: 'cm' });
      },
      caminho(r) {
        const [b, c, a] = r.um(TRIOS), k = r.um([10, 20, 100]), N = r.um(NOMES);
        return dig(`${N} andou ${b * k} m para o norte e ${c * k} m para o leste. Quantos metros **a menos** andaria indo em linha reta?`, (b + c - a) * k, ['Norte e leste formam um canto reto.', `Em linha reta: a raiz de ${b * k}² + ${c * k}².`, `Compare com os ${(b + c) * k} m que foram andados.`], [`Em linha reta: $\\sqrt{${b * k}^2 + ${c * k}^2} = ${a * k}$ m.`, `Andou ${b * k} + ${c * k} = ${(b + c) * k} m.`, `Diferença: ${(b + c - a) * k} m.`], [[a * k, 'Essa é a distância em linha reta. A pergunta quer a diferença.'], [(b + c) * k, 'Essa é a distância que foi andada.']], { texto: true, unid: 'm' });
      },
      trio(r) {
        const t = r.um(TRIOS), f = l => l.join(', ');
        return esco(r, 'Quais medidas formam um triângulo com canto reto?', f(t), [[f([t[0] + 1, t[1], t[2]]), 'A soma dos quadrados menores não bate com o maior.'], [f([t[0], t[1], t[2] + 1]), 'O maior lado ficou grande demais.'], [f([t[0], t[1] + 1, t[2] + 2]), 'Os quadrados não batem.'], [f([t[0], t[0], t[0]]), 'Com três lados iguais, todos os ângulos são de 60°.']], ['Teste cada trio: o quadrado do maior é a soma dos outros dois quadrados?', 'Eleve os três números ao quadrado.', `Um dos trios tem ${t[2] ** 2} como quadrado do maior.`], [`${t[0]}² + ${t[1]}² = ${t[0] ** 2} + ${t[1] ** 2} = ${t[2] ** 2}.`, `${t[2]}² = ${t[2] ** 2}. Bateu.`]);
      },
    },
  },
  {
    id: 'area', nome: 'Áreas e perímetros', antes: ['operacoes'], bncc: [],
    aula: ['**Perímetro** é o contorno, medido em metros. **Área** é o que cobre por dentro, medida em metros quadrados.', 'Retângulo: base vezes altura. Triângulo: metade disso.', 'Círculo de raio r: área $\\pi r^2$ e contorno $2 \\pi r$.'],
    exemplo: { enun: 'Um terreno em L é um retângulo de 10 m por 8 m sem um canto de 4 m por 3 m. Qual é a área?', passos: [['Retângulo inteiro: 10 × 8 = 80 m².', 'Finjo que o canto não falta.'], ['Canto que falta: 4 × 3 = 12 m².', 'É a parte que contei a mais.'], ['80 − 12 = 68 m².', 'Tiro o que não existe.']] },
    completar: { enun: 'Um triângulo tem base 12 cm e altura 7 cm.', passos: ['O retângulo com essas medidas teria 12 × 7 = 84 cm².', 'O triângulo é metade dele.'], pede: 'Qual é a área em cm²?', resp: 42 },
    modelos: {
      triangulo(r) {
        const b = r.int(4, 20), h = r.int(3, 16); if (b * h % 2) return null;
        return dig(`Um triângulo tem base ${b} cm e altura ${h} cm. Quantos centímetros quadrados tem sua área?`, b * h / 2, ['Pense no retângulo com essa base e essa altura.', `O retângulo teria ${b * h} cm².`, 'O triângulo é metade do retângulo.'], [`${b} × ${h} = ${b * h}.`, `Metade: ${b * h / 2} cm².`], [[b * h, 'Essa é a área do retângulo. O triângulo é metade.'], [b + h, 'Área se calcula multiplicando.']]);
      },
      cerca(r) {
        const a = r.int(5, 25), b = r.int(4, 18), p = r.int(2, 9); if (a === b) return null;
        return dig(`Um terreno retangular tem ${a} m por ${b} m. Cada metro de cerca custa R$ ${p}. Quantos reais custa cercar o terreno todo?`, 2 * (a + b) * p, ['A cerca vai no contorno ou cobre o chão?', `O contorno é ${a} + ${b} + ${a} + ${b}.`, `São ${2 * (a + b)} m de cerca.`], [`Contorno: 2 × (${a} + ${b}) = ${2 * (a + b)} m.`, `Custo: ${2 * (a + b)} × ${p} = ${2 * (a + b) * p} reais.`], [[a * b * p, 'Você usou a área. A cerca fica só no contorno.'], [(a + b) * p, 'Faltaram dois lados do terreno.'], [2 * (a + b), 'Esses são os metros de cerca. Falta o preço.']], { texto: true, unid: 'R$' });
      },
      emL(r) {
        const a = r.int(8, 15), b = r.int(6, 12), c = r.int(2, a - 4), d = r.int(2, b - 3);
        return dig(`De uma folha de ${a} cm por ${b} cm foi cortado um canto de ${c} cm por ${d} cm. Quantos centímetros quadrados sobraram?`, a * b - c * d, ['Calcule a folha inteira primeiro.', `A folha tem ${a} × ${b} = ${a * b} cm².`, `O canto tem ${c} × ${d} = ${c * d} cm².`], [`Folha: ${a * b} cm². Canto: ${c * d} cm².`, `Sobra: ${a * b} − ${c * d} = ${a * b - c * d} cm².`], [[a * b, 'Faltou tirar o canto.'], [(a - c) * (b - d), 'O corte tira só um canto, não uma faixa inteira.'], [c * d, 'Essa é a parte cortada.']], { texto: true });
      },
      circulo(r) {
        const R = r.int(3, 12), ar = r() < .5, f = k => `$${k} \\pi$`;
        return esco(r, ar ? `Um círculo tem raio ${R} m. Qual é a área, em metros quadrados?` : `Um círculo tem raio ${R} m. Qual é o comprimento do contorno, em metros?`, f(ar ? R * R : 2 * R), [[f(ar ? 2 * R : R * R), ar ? 'Esse é o contorno.' : 'Essa é a área.'], [f(ar ? 4 * R * R : 4 * R), 'Você usou o diâmetro no lugar do raio.'], [f(R), 'Confira a fórmula: falta um fator.'], [f(R * R + 1), 'Confira a multiplicação.']], ['A pergunta é sobre o que cobre ou sobre o contorno?', ar ? 'Área: $\\pi r^2$.' : 'Contorno: $2 \\pi r$.', `Troque r por ${R}.`], [ar ? `Área: $\\pi \\times ${R}^2$.` : `Contorno: $2 \\pi \\times ${R}$.`, `Resultado: ${f(ar ? R * R : 2 * R)}.`]);
      },
    },
  },
  {
    id: 'media', nome: 'Média, mediana e moda', antes: ['operacoes'], bncc: [],
    aula: ['**Média:** some tudo e reparta igualmente. É o valor que cada um teria se todos ficassem iguais.', '**Mediana:** coloque em ordem e pegue o do meio. **Moda:** o que mais se repete.', 'Um valor muito fora do comum puxa a média, mas quase não mexe na mediana.'],
    exemplo: { enun: 'Cinco salários: 2, 2, 3, 3 e 20 mil reais. A média representa bem o grupo?', passos: [['Média: 30 ÷ 5 = 6 mil.', 'O salário de 20 mil puxou a média para cima.'], ['Mediana: 3 mil.', 'Em ordem, o do meio é o terceiro.'], ['A mediana representa melhor.', 'Quatro das cinco pessoas ganham no máximo 3 mil.']] },
    completar: { enun: 'Tirei 6, 7 e 5 em três provas. Quero média 7 em quatro provas.', passos: ['Para média 7 em 4 provas, a soma precisa ser 28.', 'Até agora: 6 + 7 + 5 = 18.'], pede: 'Quanto preciso tirar na quarta?', resp: 10 },
    modelos: {
      media(r) {
        const n = r.int(4, 6), l = Array.from({ length: n }, () => r.int(2, 20)), s = l.reduce((a, b) => a + b); if (s % n || new Set(l).size < 3) return null;
        return dig(`Qual é a média de ${l.join(', ')}?`, s / n, ['Quanto cada um teria se tudo fosse repartido igualmente?', `Some tudo: dá ${s}.`, `São ${n} números.`], [`Soma: ${l.join(' + ')} = ${s}.`, `${s} ÷ ${n} = ${s / n}.`], [[s, `Falta dividir por ${n}.`], [fr(Math.max(...l) + Math.min(...l), 2), 'Não basta o maior e o menor: use todos.']]);
      },
      mediana(r) {
        const n = r.um([5, 7, 6]), l = Array.from({ length: n }, () => r.int(1, 30)), o = l.slice().sort((a, b) => a - b), m = n % 2 ? fr(o[(n - 1) / 2]) : fr(o[n / 2 - 1] + o[n / 2], 2); if (new Set(l).size < n) return null;
        return dig(`Qual é a mediana de ${l.join(', ')}?`, m, ['Coloque os números em ordem.', `Em ordem: ${o.join(', ')}.`, n % 2 ? 'Pegue o que está bem no meio.' : 'São dois no meio: faça a média deles.'], [`Em ordem: ${o.join(', ')}.`, n % 2 ? `O do meio é ${mostra(m)}.` : `Os do meio são ${o[n / 2 - 1]} e ${o[n / 2]}: a média deles é ${decimal(m)}.`], [[n % 2 ? l[(n - 1) / 2] : fr(l[n / 2 - 1] + l[n / 2], 2), 'Antes de olhar o meio, coloque em ordem.'], [fr(l.reduce((a, b) => a + b), n), 'Essa é a média.']]);
      },
      falta(r) {
        const m = r.int(6, 8), n = r.int(3, 4), l = Array.from({ length: n }, () => r.int(4, 9)), s = l.reduce((a, b) => a + b), x = m * (n + 1) - s; if (x < 1 || x > 10) return null; const N = r.um(NOMES);
        return dig(`${N} tirou ${l.slice(0, -1).join(', ')} e ${l.at(-1)}. Quanto precisa tirar na próxima prova para ficar com média ${m}?`, x, ['Quantas provas serão ao todo?', `Com ${n + 1} provas e média ${m}, qual é a soma?`, `A soma precisa ser ${m * (n + 1)}. Até agora deu ${s}.`], [`Soma necessária: ${n + 1} × ${m} = ${m * (n + 1)}.`, `Soma até agora: ${s}.`, `Falta ${m * (n + 1)} − ${s} = ${x}.`], [[m, 'Só serviria se a média até agora já fosse essa.'], [m * n - s, `Serão ${n + 1} provas, não ${n}.`]], { texto: true });
      },
      moda(r) {
        const p = r.embaralha([34, 35, 36, 37, 38, 39, 40, 41, 42]).slice(0, 5), l = r.embaralha([p[0], p[0], p[0], p[1], p[1], p[2], p[3], p[4]]), o = l.slice().sort((a, b) => a - b);
        return esco(r, `Uma loja vendeu calçados destes números: ${l.join(', ')}. Qual é a moda?`, `${p[0]}`, [[`${p[1]}`, 'Esse aparece duas vezes. Há outro que aparece mais.'], [`${o[7]}`, 'Moda não é o maior.'], [`${o[0]}`, 'Moda não é o menor.'], [`${p[2]}`, 'Esse aparece uma vez só.'], [`${p[3]}`, 'Esse aparece uma vez só.']], ['Moda é o que mais se repete.', 'Conte quantas vezes cada número aparece.', 'Um deles aparece três vezes.'], [`${p[0]} aparece 3 vezes.`, 'Nenhum outro aparece tanto.'], { texto: true });
      },
    },
  },
  {
    id: 'chance', nome: 'Chance', antes: ['ideia'], bncc: [],
    aula: ['Quando todos os resultados têm a mesma chance, a **probabilidade** é uma fração: os que servem sobre todos os possíveis.', 'Ela vai de 0 (impossível) a 1 (certeza).', 'A chance de **não** acontecer é 1 menos a chance de acontecer.'],
    exemplo: { enun: 'Em um dado comum, qual é a chance de sair um número maior que 4?', passos: [['Possíveis: 1, 2, 3, 4, 5 e 6.', 'São 6, todos com a mesma chance.'], ['Servem: 5 e 6.', 'Maior que 4 não inclui o 4.'], ['$\\frac{2}{6} = \\frac{1}{3}$', 'Dois que servem em seis possíveis.']] },
    completar: { enun: 'A chance de chover amanhã é de 35%.', passos: ['Chover e não chover juntos dão 100%.', 'A chance de não chover é 100% − 35%.'], pede: 'Quantos por cento?', resp: 65, unid: '%', pct: true },
    modelos: {
      bolas(r) {
        const a = r.int(2, 9), b = r.int(2, 9), c = r.int(1, 7), T = a + b + c;
        return dig(`Uma caixa tem ${a} bolas azuis, ${b} vermelhas e ${c} verdes. Tirando uma sem olhar, qual é a chance de ser **azul**?`, fr(a, T), ['Quantas bolas há ao todo?', `São ${T} bolas.`, `Servem ${a} delas.`], [`Total: ${a} + ${b} + ${c} = ${T}.`, `Chance: ${tf(a, T)}${mdc(a, T) > 1 ? ` = ${mostra(fr(a, T))}` : ''}.`], [[fr(a, b + c), 'Embaixo vai o total, contando as azuis.'], [fr(1, 3), 'As cores não têm a mesma quantidade de bolas.'], [a, 'Essa é a quantidade. A chance é uma fração do total.']], { texto: true });
      },
      nao(r) {
        const n = r.um([10, 12, 15, 20, 24, 30]), k = r.int(2, n - 2); if (2 * k === n) return null;
        return dig(`Em uma rifa com ${n} números, ${r.um(NOMES)} comprou ${k}. Qual é a chance de **não** ganhar?`, fr(n - k, n), ['Quantos números fazem perder?', `São ${n} − ${k} = ${n - k}.`, `Compare com os ${n}.`], [`Perdem ${n - k} números.`, `Chance de não ganhar: ${tf(n - k, n)}${mdc(n - k, n) > 1 ? ` = ${mostra(fr(n - k, n))}` : ''}.`], [[fr(k, n), 'Essa é a chance de ganhar.'], [fr(k, n - k), 'Embaixo vai o total de números.']], { texto: true });
      },
      roleta(r) {
        const n = r.um([8, 9, 10, 12, 15, 20]), k = r.int(2, 5), s = Math.floor(n / k), f = (a, b) => mostra(fr(a, b));
        return esco(r, `Uma roleta tem os números de 1 a ${n}, todos com a mesma chance. Qual é a chance de sair um múltiplo de ${k}?`, f(s, n), [[f(1, n), 'Essa é a chance de um número só.'], [f(k, n), `Conte quantos múltiplos de ${k} existem até ${n}.`], [f(n - s, n), 'Essa é a chance de não ser múltiplo.'], [f(s + 1, n), 'Contou um a mais. O zero não está na roleta.'], [f(1, k + 1), 'Conte os que servem e divida pelo total.']], [`Escreva a tabuada do ${k} até ${n}.`, `São ${s} números.`, `Compare com os ${n} da roleta.`], [`Múltiplos: ${Array.from({ length: s }, (_, i) => k * (i + 1)).join(', ')}.`, `São ${s} em ${n}: ${f(s, n)}.`]);
      },
    },
  },
];
