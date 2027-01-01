// O mapa inteiro em medidas de passo. x cresce para a direita, z para baixo (sul). Porta sempre virada para o sul.
export const W = 76, H = 60;
// chão: [tipo, x, z, largura, altura], os de baixo cobrem os de cima
export const CHAO = [
  ['mato', 0, 0, W, H], ['pedra', 26, 0, 50, 20], ['calcada', 26, 21, 26, 22], ['madeira', 26, 44, 28, 11], ['lodo', 54, 28, 22, 27], ['agua', 0, 55, W, 5], ['agua', 66, 28, 10, 32],
  ['rua', 36, 28, 4, 15], ['rua', 24, 30, 28, 3], ['rua', 42, 18, 4, 14], ['rua', 36, 43, 4, 8], ['rua', 28, 51, 32, 2], ['terra', 6, 30, 20, 3], ['terra', 12, 18, 3, 24], ['terra', 42, 8, 4, 11], ['terra', 30, 9, 34, 3], ['madeira', 44, 53, 4, 6], ['madeira', 32, 53, 3, 5],
];
export const ALTO = { mata: [[3, 16, 8, 12], [16, 17, 8, 11], [3, 35, 8, 10], [16, 35, 8, 10]], mangue: [[56, 30, 9, 8], [57, 41, 8, 9]], pedreira: [[28, 3, 11, 5], [28, 13, 12, 5], [48, 13, 10, 5]] }; // capim alto: onde elas ficam
export const PREDIOS = [
  { id: 'taca1', t: 'arena', x: 31, z: 21, w: 10, d: 6, h: 4.2, cor: '#8c2f22', teto: '#c9950f', nome: 'TAÇA DA PRAÇA' },
  { id: 'loja1', t: 'loja', x: 26, z: 23, w: 5, d: 4, h: 3, cor: '#2f6b62', teto: '#c8481a', nome: 'CRIATURAS' },
  { t: 'casa', x: 47, z: 22, w: 4, d: 4, h: 3.4, cor: '#b08a4a', teto: '#5b2f2a' }, { t: 'casa', x: 47, z: 27, w: 4, d: 3, h: 2.8, cor: '#7d4a3c', teto: '#2f4a52' },
  { t: 'casa', x: 27, z: 35, w: 5, d: 4, h: 2.8, cor: '#a5603a', teto: '#34404a' }, { t: 'casa', x: 43, z: 35, w: 4, d: 4, h: 3.2, cor: '#4d6a78', teto: '#7a2f26' }, { t: 'casa', x: 48, z: 36, w: 4, d: 4, h: 2.6, cor: '#b0984e', teto: '#4a2f3a' },
  { id: 'loja2', t: 'loja', x: 28, z: 45, w: 6, d: 4, h: 3.2, cor: '#473460', teto: '#1f7fa6', nome: 'LOJA DA NOITE', noite: 1 },
  { id: 'taca2', t: 'arena', x: 42, z: 44, w: 10, d: 6, h: 4.2, cor: '#1f5870', teto: '#d9c27a', nome: 'TAÇA DO PORTO' },
  { id: 'taca3', t: 'arena', x: 58, z: 2, w: 11, d: 6, h: 5, cor: '#55504c', teto: '#8c2f22', nome: 'TAÇA DA PEDREIRA' },
  { t: 'casa', x: 48, z: 3, w: 5, d: 4, h: 2.8, cor: '#7d7058', teto: '#3f4a3a' },
];
export const PORTOES = [{ id: 'porto', x: 36, z: 43, w: 4, pede: 1, diz: 'O portão do Porto só abre para quem venceu a Taça da Praça.' }, { id: 'pedreira', x: 42, z: 20, w: 4, pede: 2, diz: 'O portão da Pedreira só abre para quem venceu a Taça do Porto.' }];
export const MUROS = [[24, 43, 12, 1], [40, 43, 14, 1], [26, 20, 16, 1], [46, 20, 30, 1], [25, 0, 1, 29], [25, 34, 1, 21], [53, 21, 1, 22], [54, 27, 22, 1]];
export const FONTE = { x: 38, z: 34 }, INICIO = { x: 38, z: 38 }, BANCO = { x: 33.5, z: 33.8 };
// gente: fala normal, ou desafio com equipe
const T = (...l) => l.map(([e, n]) => ({ esp: e, nivel: n }));
export const GENTE = [
  { id: 'bento', nome: 'Bento', x: 35.5, z: 36, cor: '#6d3b2c', chapeu: 'palha' },
  { id: 'feirante', nome: 'Feirante', x: 32.5, z: 28.6, cor: '#2f5f4a', chapeu: 'bone', fala: ['Na loja você compra criatura pronta. Na Mata você ganha a confiança dela.', 'A vitrine muda todo dia. Se viu uma rara, não demore.'] },
  { id: 'varredor', nome: 'Varredora', x: 46, z: 33.8, cor: '#5b4a75', chapeu: 'lenco', fala: ['Água apaga Brasa, Brasa queima Mata, Mata racha Pedra, Pedra segura Raio, Raio corre na Água.', 'Se a sua está em desvantagem, troque. Trocar não gasta a barra.'] },
  { id: 'rui', nome: 'Rui', x: 22.5, z: 29.2, cor: '#a5482a', chapeu: 'bone', ouro: 70, ia: 0, time: T(['musgo', 3]), antes: 'Ei, você também tem uma? Mostra aí na luta.', depois: 'Certo, a sua bate forte.' },
  { id: 'nair', nome: 'Nair', x: 13.5, z: 24, cor: '#3b5f2a', chapeu: 'palha', ouro: 100, ia: 0, time: T(['pingo', 4], ['musgo', 4]), antes: 'Quem anda na Mata comigo anda lutando.', depois: 'Volte amanhã. Vou treinar hoje.' },
  { id: 'ciro', nome: 'Ciro', x: 13.5, z: 41, cor: '#37485a', chapeu: 'capuz', ouro: 130, ia: 1, time: T(['tiko', 5], ['lume', 5]), antes: 'Estou aquecendo para a Taça da Praça. Serve você.', depois: 'Você já está pronto para a Taça.' },
  { id: 'marujo', nome: 'Marujo', x: 35.4, z: 50.2, cor: '#1f4f6b', chapeu: 'bone', ouro: 220, ia: 1, time: T(['pingo', 8], ['tiko', 8]), antes: 'Aqui no Porto a maré escolhe quem fica de pé.', depois: 'Maré virou. Boa luta.' },
  { id: 'rendeira', nome: 'Rendeira', x: 55.5, z: 51.5, cor: '#7a3350', chapeu: 'lenco', ouro: 260, ia: 1, time: T(['filo', 9], ['pingo', 9], ['tofu', 9]), antes: 'Para entrar no mangue, passe por mim.', depois: 'Pode ir. Cuidado com o que anda de noite.' },
  { id: 'vigia', nome: 'Vigia', x: 45.8, z: 52.6, cor: '#3a3f4f', chapeu: 'capuz', fala: ['Interrompa o golpe pesado: quando o outro está preparando, acerte com um golpe que interrompe.', 'Filo e Mimo aparecem mais de noite. Dá para esperar a noite no banco da praça.'] },
  { id: 'britador', nome: 'Britador', x: 46.8, z: 12.6, cor: '#6b5a2e', chapeu: 'capacete', ouro: 380, ia: 1, time: T(['tofu', 13], ['lume', 13], ['tofu', 14]), antes: 'Pedra não corre. Nem eu.', depois: 'Rachou meu bloco. Respeito.' },
  { id: 'escaladora', nome: 'Escaladora', x: 56, z: 10.4, cor: '#8a3a2a', chapeu: 'capacete', ouro: 440, ia: 2, time: T(['filo', 15], ['mimo', 15], ['tiko', 15]), antes: 'Último aviso antes da Taça lá em cima.', depois: 'Suba. Você aguenta.' },
];
export const TACAS = [
  { id: 1, nome: 'Taça da Praça', min: 2, ouro: 400, premio: { esp: 'tiko', nivel: 6 }, abre: 'O portão do Porto abriu, ao sul da fonte.', rivais: [
    { nome: 'Padeiro', cor: '#a5603a', chapeu: 'lenco', ia: 0, time: T(['musgo', 5], ['pingo', 5]) }, { nome: 'Ciclista', cor: '#2f6b62', chapeu: 'capacete', ia: 1, time: T(['lume', 5], ['tofu', 6]) }, { nome: 'Dona da Praça', cor: '#8c2f22', chapeu: 'palha', ia: 1, time: T(['pingo', 6], ['tiko', 6], ['musgo', 7]) }] },
  { id: 2, nome: 'Taça do Porto', min: 3, ouro: 900, premio: { esp: 'mimo', nivel: 11 }, abre: 'O portão da Pedreira abriu, ao norte da praça.', rivais: [
    { nome: 'Estivador', cor: '#4d6a78', chapeu: 'bone', ia: 1, time: T(['tofu', 9], ['pingo', 9], ['musgo', 10]) }, { nome: 'Faroleira', cor: '#b0984e', chapeu: 'capuz', ia: 1, time: T(['tiko', 10], ['filo', 10], ['lume', 11]) }, { nome: 'Capitã', cor: '#1f5870', chapeu: 'bone', ia: 2, time: T(['pingo', 11], ['filo', 11], ['mimo', 12]) }] },
  { id: 3, nome: 'Taça da Pedreira', min: 3, ouro: 2500, premio: { esp: 'nexo', nivel: 16 }, abre: 'Você venceu as três taças.', rivais: [
    { nome: 'Dinamiteiro', cor: '#8a3a2a', chapeu: 'capacete', ia: 1, time: T(['lume', 14], ['tofu', 15], ['tiko', 15]) }, { nome: 'Geóloga', cor: '#5b4a75', chapeu: 'palha', ia: 2, time: T(['musgo', 15], ['mimo', 16], ['filo', 16]) }, { nome: 'Campeão', cor: '#2a2226', chapeu: 'capuz', ia: 2, time: T(['filo', 16], ['mimo', 17], ['nexo', 18]) }] },
];
// quem aparece em cada lugar, em partes de 100
export const SELVAGEM = {
  mata: { nivel: [2, 5], dia: { musgo: 42, lume: 28, pingo: 20, tiko: 10 }, noite: { musgo: 34, lume: 26, tiko: 30, filo: 10 } },
  mangue: { nivel: [7, 11], dia: { pingo: 42, tiko: 28, musgo: 20, filo: 10 }, noite: { pingo: 30, tiko: 26, filo: 24, mimo: 20 } },
  pedreira: { nivel: [12, 16], dia: { tofu: 50, lume: 32, tiko: 14, nexo: 4 }, noite: { tofu: 42, lume: 22, mimo: 14, filo: 14, nexo: 8 } },
};
export const LOJAS = { loja1: { nome: 'Criaturas da Praça', nivel: [4, 9, 13], vitrine: [['lume', 'pingo', 'musgo'], ['tofu', 'tiko'], ['tofu', 'tiko', 'lume', 'pingo']] }, loja2: { nome: 'Loja da Noite', nivel: [8, 9, 13], vitrine: [['filo', 'mimo'], ['tofu', 'tiko'], ['nexo', 'filo', 'mimo', 'mimo', 'filo']] } };
// onde não dá para pisar
export function solidos() {
  const g = new Uint8Array(W * H), m = (x, z, w, d, v = 1) => { for (let j = Math.floor(z); j < z + d; j++) for (let i = Math.floor(x); i < x + w; i++) if (i >= 0 && j >= 0 && i < W && j < H) g[j * W + i] = v; };
  for (const [t, x, z, w, d] of CHAO) if (t === 'agua') m(x, z, w, d); else if (t === 'madeira') m(x, z, w, d, 0);
  for (const q of MUROS) m(...q); for (const p of PREDIOS) m(p.x, p.z, p.w, p.d);
  m(FONTE.x - 2, FONTE.z - 2, 4, 4); m(0, 0, W, 1); m(0, 0, 1, H); m(W - 1, 0, 1, H);
  for (const a of arvores()) m(a.x, a.z, 1, 1); for (const o of OBJETOS) m(o.x, o.z, 1, 1);
  return g;
}
export const OBJETOS = [['poste', 34, 29], ['poste', 41, 29], ['poste', 34, 40], ['poste', 41, 40], ['poste', 31, 33], ['poste', 45, 33], ['poste', 40, 50], ['poste', 30, 53], ['poste', 50, 53], ['caixa', 35, 47], ['caixa', 34, 46], ['caixa', 52, 54], ['caixa', 53, 54], ['caixa', 53, 50], ['barril', 27, 50], ['barril', 27, 51], ['barril', 41, 48], ['caixa', 32, 26], ['barril', 46, 29], ['pedra', 40, 5], ['pedra', 41, 15], ['pedra', 27, 11], ['pedra', 62, 14], ['pedra', 65, 11], ['pedra', 68, 15], ['pedra', 72, 9], ['pedra', 46, 5], ['pedra', 71, 17], ['pedra', 60, 17], ['pedra', 27, 18], ['poste', 57, 9], ['poste', 69, 9], ['banco', 33, 33], ['poste', 21, 29], ['poste', 15, 33]].map(([t, x, z]) => ({ t, x, z }));
let arv; export function arvores() {
  if (arv) return arv; arv = []; let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const livre = (x, z) => !(x >= 5 && x < 26 && z >= 29 && z < 34) && !(x >= 11 && x < 16 && z >= 17 && z < 43) && !Object.values(ALTO).flat().some(([a, b, c, d]) => x >= a && x < a + c && z >= b && z < b + d);
  const borda = (x, z) => x < 3 || z < 15 || z > 45;
  for (let z = 1; z < 55; z++) for (let x = 1; x < 25; x++) if (livre(x, z) && r() < (borda(x, z) ? 0.5 : 0.13)) arv.push({ x, z, e: 0.8 + r() * 0.7, v: r() });
  for (const [x, z] of [[28, 29], [33, 41], [43, 41], [30, 41], [50, 32], [50, 34], [27, 33]]) arv.push({ x, z, e: 0.85, v: r() });
  for (let z = 28; z < 54; z++) for (const x of [55, 65]) if (r() < 0.3 && !(z > 48 && z < 54)) arv.push({ x, z, e: 0.9 + r() * 0.3, v: r(), mangue: 1 });
  return arv;
}
