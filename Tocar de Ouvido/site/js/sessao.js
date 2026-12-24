// Modo mãos livres: transforma uma lista de perguntas em um roteiro contínuo (som, pausa, resposta falada).
import { duracao, licaoPorId } from './licoes.js';

const MAXIMO = 25 * 60; // áudio maior que isso pesa demais no celular

export function roteiro(proxima, cfg, durFala) {
  const eventos = [];
  const marcas = [];
  const perguntas = [];
  const limite = cfg.minutos * 60;
  // Nos campos à escolha, vai até passar por todos, mesmo que demore mais que o tempo pedido.
  const minimo = proxima.passada ?? 0;
  let t = 0.4;
  const falar = (...ids) => ids.filter(Boolean).forEach(id => { eventos.push({ t, id }); t += durFala(id) + 0.25; });
  const tocar = som => { som.forEach(e => eventos.push({ ...e, t: t + e.t })); t += duracao(som) + 0.3; };
  const marcar = fase => marcas.push({ t, i: perguntas.length - 1, fase });

  falar('s.inicio');
  t += 0.4;
  let anterior;
  while (t < limite || (perguntas.length < minimo && t < MAXIMO)) {
    const q = proxima();
    perguntas.push(q);
    marcar('ouca');
    const mudou = q.licao !== anterior;
    if (mudou && anterior) falar('s.muda');
    if (mudou || cfg.falarSempre) { falar(licaoPorId(q.licao).fala); t += 0.2; }
    if (q.antes?.length && !cfg.dificil) { falar(...q.antes); t += 0.1; }
    anterior = q.licao;
    tocar(q.som);
    marcar('pense');
    if (cfg.repetir) {
      t += cfg.pensar / 2;
      tocar(q.curto);
      t += cfg.pensar / 2;
    } else t += cfg.pensar;
    marcar('resposta');
    falar(...q.falas, cfg.dificil && q.falaDoCampo, cfg.explicar && q.porque);
    t += 0.1;
    tocar(q.depois);
    t += 1.2;
  }
  marcas.push({ t, i: perguntas.length, fase: 'fim' });
  falar('s.fim');
  return { eventos, marcas, perguntas, duracao: t + 0.5 };
}

export function marcaEm(marcas, t) {
  let k = -1;
  while (k + 1 < marcas.length && marcas[k + 1].t <= t + 0.05) k++;
  return k;
}
