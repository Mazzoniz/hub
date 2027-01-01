// Elementos em roda: cada um vence o seguinte. Água apaga Brasa, Brasa queima Mata, Mata racha Pedra, Pedra segura Raio, Raio corre na Água.
export const RODA = ['agua', 'brasa', 'mata', 'pedra', 'raio'];
export const ELEM = { agua: { nome: 'Água', cor: '#1f7fa6' }, brasa: { nome: 'Brasa', cor: '#c8481a' }, mata: { nome: 'Mata', cor: '#4d7d22' }, pedra: { nome: 'Pedra', cor: '#9a8d6c' }, raio: { nome: 'Raio', cor: '#c9950f' } };
// Raridade diz o quanto é difícil de achar, não o quanto é forte: a soma dos atributos é igual para todas.
export const RARO = { comum: { nome: 'Comum', cor: '#a9b0a2', segue: 0.55, preco: 180 }, incomum: { nome: 'Incomum', cor: '#57a05a', segue: 0.38, preco: 380 }, raro: { nome: 'Raro', cor: '#3f8fd0', segue: 0.24, preco: 800 }, epico: { nome: 'Épico', cor: '#c05fc0', segue: 0.14, preco: 2200 } };
// custo: quanto da barra gasta. prep: segundos preparando, quando pode ser interrompido.
const leve = (nome, o) => ({ nome, custo: 28, forca: 34, prep: 0.3, tipo: 'leve', ...o }), medio = (nome, o) => ({ nome, custo: 52, forca: 66, prep: 0.6, tipo: 'medio', ...o }), pesado = (nome, o) => ({ nome, custo: 88, forca: 138, prep: 1.1, tipo: 'pesado', ...o });
export const ESPECIES = {
  lume: { nome: 'Lume', elem: 'brasa', raro: 'comum', vida: 62, ataque: 70, defesa: 54, rapidez: 74, golpes: [leve('Mordida'), medio('Brasa viva', { forca: 54, efeito: 'queima' }), pesado('Crina em chamas', { efeito: 'queima' })], texto: 'Lobo-guará que guarda fogo na crina. Quanto mais bravo, mais ela acende.' },
  pingo: { nome: 'Pingo', elem: 'agua', raro: 'comum', vida: 62, ataque: 72, defesa: 54, rapidez: 72, golpes: [leve('Bicada'), medio('Jato', { forca: 62, efeito: 'quebra' }), pesado('Mergulho')], texto: 'Martim-pescador de pouca paciência. As penas cortam como água em pressão.' },
  musgo: { nome: 'Musgo', elem: 'mata', raro: 'comum', vida: 80, ataque: 60, defesa: 68, rapidez: 52, golpes: [leve('Garra'), medio('Casca de musgo', { forca: 0, efeito: 'escudo' }), pesado('Abraço de raiz', { forca: 116, efeito: 'suga' })], texto: 'Preguiça que não tem pressa nenhuma. O musgo das costas fecha os cortes dela.' },
  tofu: { nome: 'Tofu', elem: 'pedra', raro: 'incomum', vida: 72, ataque: 60, defesa: 86, rapidez: 42, golpes: [leve('Cabeçada'), medio('Muralha', { forca: 0, efeito: 'escudo' }), pesado('Desabamento', { efeito: 'quebra' })], texto: 'Tatu que empilha blocos de pedra clara no lombo. Dorme em pé, feito muro.' },
  tiko: { nome: 'Tiko', elem: 'raio', raro: 'incomum', vida: 62, ataque: 64, defesa: 54, rapidez: 80, golpes: [leve('Tapa'), medio('Ronco', { forca: 50, efeito: 'lento' }), pesado('Trovão')], texto: 'Bugio que ronca antes da chuva. O pelo estala quando ele esfrega as mãos.' },
  filo: { nome: 'Filo', elem: 'mata', raro: 'raro', vida: 58, ataque: 80, defesa: 50, rapidez: 72, golpes: [leve('Bote'), medio('Folha navalha', { crit: 0.35 }), pesado('Aperto', { forca: 122, efeito: 'lento' })], texto: 'Serpente de folhas afiadas. Passa pela mata sem balançar um galho.' },
  mimo: { nome: 'Mimo', elem: 'agua', raro: 'raro', vida: 70, ataque: 76, defesa: 60, rapidez: 54, golpes: [leve('Patada'), medio('Emboscada', { forca: 62, efeito: 'furia' }), pesado('Enchente')], texto: 'Onça do mangue, com manchas que se mexem como maré. O nome é piada de quem nunca a viu.' },
  nexo: { nome: 'Nexo', elem: 'raio', raro: 'epico', vida: 64, ataque: 72, defesa: 68, rapidez: 56, golpes: [leve('Pinça'), medio('Curto', { forca: 56, efeito: 'quebra' }), pesado('Descarga', { forca: 122, efeito: 'furia' })], texto: 'Besouro de placas soltas. Só a faísca entre elas mantém o corpo junto.' },
};
export const EFEITO = { queima: 'queima', quebra: 'interrompe', escudo: 'escudo', suga: 'recupera vida', lento: 'atrasa a barra', furia: 'aumenta a força' };
export const EVOLUI = [0, 7, 15]; // nível para o estágio 2 e para o 3
export const TETO = 22;
