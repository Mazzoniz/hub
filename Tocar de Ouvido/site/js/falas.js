// Todas as frases faladas. O texto é o mesmo que aparece na tela.
// Mudou uma frase? Rode ferramentas/gerar-voz.py para gravar de novo.
import { HINOS } from './hinos.js';
import { NOMES, LETRAS, TONS, INTERVALOS, CAMPO, campo, cifra, nota, nomeFalado } from './teoria.js';

const F = {
  'p.igual': 'As duas notas são iguais ou diferentes?',
  'p.direcao': 'A segunda nota subiu ou desceu?',
  'p.tamanho': 'Foi um passo curto, ou um salto grande?',
  'p.casa': 'A melodia chegou em casa, ou ficou no ar?',
  'p.grau': 'Qual nota do tom você ouviu? Conte a partir da casa, que é o número um.',
  'p.intervalo': 'Qual é a distância entre as duas notas?',
  'p.maiormenor': 'Esse acorde é maior ou menor?',
  'p.inversao': 'Qual é a posição do acorde? Preste atenção na nota mais grave.',
  'p.acordeinv': 'O acorde é maior ou menor, e em qual posição ele está?',
  'p.nome': 'A primeira nota é Dó. Qual é a segunda?',

  's.inicio': 'Vamos começar. Você ouve o som, pensa ou canta a resposta, e depois eu conto qual era. Pode deixar o celular de lado.',
  's.muda': 'Agora vamos mudar de exercício.',
  's.denovo': 'Ouça de novo.',
  's.fim': 'Fim do treino. Descanse um pouco os ouvidos. Se alguma resposta foi difícil, ela é uma boa escolha para amanhã.',

  'r.igual': 'As notas são iguais.',
  'r.diferente': 'As notas são diferentes.',
  'r.sobe': 'A segunda nota subiu.',
  'r.desce': 'A segunda nota desceu.',
  'r.perto': 'Foi um passo curto.',
  'r.longe': 'Foi um salto grande.',
  'r.casa': 'A melodia chegou em casa.',
  'r.ar': 'A melodia ficou no ar.',

  'pq.igual': 'O mesmo som tocou duas vezes.',
  'pq.diferente': 'O som mudou de uma nota para a outra.',
  'pq.sobe': 'O som ficou mais agudo. No teclado, é ir para a direita.',
  'pq.desce': 'O som ficou mais grave. No teclado, é ir para a esquerda.',
  'pq.perto': 'As duas teclas são vizinhas, ou quase.',
  'pq.longe': 'Há várias teclas entre uma nota e a outra.',
  'pq.casa': 'A última nota é a tônica, por isso dá sensação de chegada.',
  'pq.ar': 'A última nota não é a tônica. Ouça como ela caminha até chegar.',

  'pq.g.1': 'É a casa. A música pode parar aqui.',
  'pq.g.2': 'Ela fica um passo acima da casa, e quer voltar.',
  'pq.g.3': 'É a nota que dá a cor maior ao tom.',
  'pq.g.4': 'Ela costuma descer para a nota três.',
  'pq.g.5': 'É firme, e está longe da casa.',
  'pq.g.6': 'Fica um passo acima da nota cinco.',
  'pq.g.7': 'Fica colada na casa, e puxa para ela.',
  'pq.g.m3': 'É a nota que dá a cor menor ao tom.',
  'pq.g.m6': 'Fica bem perto da nota cinco, e costuma descer para ela.',
  'pq.g.m7': 'Aqui ela fica um passo inteiro abaixo da casa, e puxa menos.',

  'pq.i.2m': 'As duas teclas são coladas. É a menor distância do teclado.',
  'pq.i.2M': 'É um passo, com uma tecla no meio.',
  'pq.i.3m': 'São três semitons. É o começo do acorde menor.',
  'pq.i.3M': 'São quatro semitons. É o começo do acorde maior.',
  'pq.i.4J': 'São cinco semitons. O som é aberto, e parece querer andar.',
  'pq.i.TT': 'São seis semitons, bem no meio da oitava. O som é bem tenso.',
  'pq.i.5J': 'São sete semitons. O som é firme e vazio.',
  'pq.i.6m': 'São oito semitons, um a mais do que a quinta.',
  'pq.i.6M': 'São nove semitons. É um salto largo e suave.',
  'pq.i.7m': 'São dez semitons. Fica um passo antes da oitava.',
  'pq.i.7M': 'São onze semitons. Fica colada na oitava, e o som é tenso.',
  'pq.i.8J': 'É a mesma nota, só que mais aguda.',

  'pq.ac.maior': 'A nota do meio está a quatro semitons da primeira.',
  'pq.ac.menor': 'A nota do meio está a três semitons da primeira, uma tecla mais grave que no maior.',

  'inv.0': 'Posição fundamental.',
  'inv.1': 'Primeira inversão.',
  'inv.2': 'Segunda inversão.',
  'pq.inv.0': 'A nota mais grave é a que dá nome ao acorde.',
  'pq.inv.1': 'A nota mais grave é a terça do acorde.',
  'pq.inv.2': 'A nota mais grave é a quinta do acorde.',
};

['um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete'].forEach((n, i) => { F[`g.${i + 1}`] = `Nota número ${n}.`; });
for (const [id, { nome }] of Object.entries(INTERVALOS)) if (id !== '1J') F[`i.${id}`] = `É ${id === 'TT' ? 'um' : 'uma'} ${nome.toLowerCase()}.`;
for (const l of LETRAS) for (const a of ['b', '', '#']) {
  const n = nomeFalado(nota(l + a));
  F[`nota.${l}${a}`] = `O nome da nota é ${n}.`;
  F[`n1.${l}${a}`] = `A primeira nota é ${n}.`;
  F[`n2.${l}${a}`] = `A segunda nota é ${n}.`;
  F[`baixo.${l}${a}`] = `No baixo está a nota ${n}.`;
}
for (const tipo of ['maior', 'menor']) for (const t of TONS[tipo]) F[`ac.${t}.${tipo}`] = `O acorde é ${nomeFalado(nota(t))} ${tipo}.`;

F['hino.qual'] = 'Qual foi o último acorde do trecho?';
F['hino.tom'] = 'Em que tom as vozes estão cantando?';
F['hino.depois'] = 'O trecho parou. Qual acorde vem depois?';
for (const h of HINOS) F[`hino.${h.id}`] = `Você ouviu ${h.nome}.`;

F['tom.pergunta'] = 'Primeiro toca a casa. Depois, descubra o que tocou.';
for (const modo of ['maior', 'menor']) for (const l of LETRAS) F[`tom.${l}.${modo}`] = `Campo de ${nomeFalado(nota(l))} ${modo}.`;

F['campo.pergunta'] = 'Qual acorde do campo harmônico você ouviu?';
['primeiro', 'segundo', 'terceiro', 'quarto', 'quinto', 'sexto', 'sétimo'].forEach((n, i) => { F[`campo.g${i + 1}`] = `É o ${n} grau.`; });
[
  'É o acorde da casa. Tudo descansa nele.',
  'É menor, e costuma levar para o quinto grau.',
  'É menor, e tem duas notas do acorde da casa.',
  'É maior, e dá a sensação de sair de casa.',
  'É maior, e é o que mais puxa de volta para a casa.',
  'É menor, e tem duas notas do acorde da casa.',
  'É diminuto, o mais tenso do campo.',
].forEach((t, i) => { F[`campo.pq${i + 1}`] = t; });
for (const t of TONS.maior) campo(nota(t)).forEach((c, i) => {
  const raiz = c.notas[0];
  F[`campo.ac.${cifra(raiz)}.${CAMPO[i].tipo}`] = `O acorde é ${nomeFalado(raiz)} ${CAMPO[i].tipo}.`;
});

export const FALAS = F;
