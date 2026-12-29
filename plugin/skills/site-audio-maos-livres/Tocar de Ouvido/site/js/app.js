// Telas. Cada endereço (#inicio, #licao-graus-5, #maos...) desenha uma tela.
import { LICOES, TODAS_AS_LICOES, CAMPOS, nomeDoCampo, acordesDoCampo, JEITOS, licaoPorId, criarPergunta, sorteio, duracao } from './licoes.js';
import { nomeDaNota, nomeDoAcorde, tonica, nota, TONS, campo, acordeCurto } from './teoria.js';
import { FALAS } from './falas.js';
import { NOME } from './marca.js';
import * as P from './progresso.js';
import * as S from './som.js';
import { roteiro, marcaEm } from './sessao.js';
import { HINOS, hinoInteiro } from './hinos.js';
import { coral, tonicaDoCoro } from './coro.js';
import * as Pontos from './pontos.js';
import * as Midi from './midi.js';
import { INSTRUMENTOS, instrumento } from './instrumentos.js';
import { lerAcorde } from './escrita.js';
import { PASSOS, DICAS, CAMINHO } from './dicas.js';
import { criarTeclado, tocarDeFora, acordar, dormir, soando } from './teclado.js';

const tela = document.getElementById('tela');
const $ = s => tela.querySelector(s);
const $$ = s => [...tela.querySelectorAll(s)];
const cfg = () => P.estado.cfg;
const nn = n => nomeDaNota(n, cfg().estilo);
const inst = () => instrumento(cfg().instrumento);
const novoSorteio = () => sorteio((Math.random() * 2 ** 32) >>> 0);

let sair = () => {}; // limpeza da tela que está aberta
let vezAviso;
function avisar(txt) {
  const a = document.getElementById('aviso');
  a.textContent = txt; a.classList.add('ver');
  clearTimeout(vezAviso); vezAviso = setTimeout(() => a.classList.remove('ver'), 4000);
}

function desenhar(html, escuro = false) {
  document.body.classList.toggle('escuro', escuro);
  document.body.classList.toggle('com-pe', html.includes('id="pe"'));
  tela.innerHTML = html;
  scrollTo(0, 0);
}
const barra = (volta, meio = '') => `<div class="barra"><button class="leve voltar" data-ir="${volta}">Voltar</button>${meio}</div>`;
const telaDaLicao = id => (!id ? 'inicio' : id === 'meus-campos' ? 'campos' : `licao-${id}`);
const ir = h => { if (location.hash === `#${h}`) rota(); else location.hash = h; };

const dataCurta = d => new Date(d).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
const listaRanking = (id, esta = -1) => `<ol class="ranking">${P.ranking(id).map((x, i) => `<li${i === esta ? ' class="esta"' : ''}><b>${i + 1}º</b><span>${Pontos.faixa(x.p, x.max)}<small>${i === esta ? 'esta rodada' : dataCurta(x.d)}</small></span><b>${x.p}<small> de ${x.max}</small></b></li>`).join('')}</ol>`;
const COMO_PONTUA = 'Acertar vale 10. Ouvindo uma vez só, mais 5. Sem tocar no instrumento, mais 3. Sem pedir ajuda nem comparar as opções, mais 2. Achar a nota do desafio vale até 10, e cada tentativa errada diminui. No modo difícil, dizer também o campo vale mais 5.';

// Toca e trata os dois problemas possíveis: som bloqueado e falha ao baixar.
async function tocar(eventos, botao, aoAndar) {
  // Cliques repetidos no mesmo botão não recomeçam o som: a pessoa ouviria notas a mais.
  if (botao?.classList.contains('tocando')) return false;
  $$('.tocando').forEach(b => b.classList.remove('tocando'));
  botao?.classList.add('tocando');
  const vez = {}; // o som anterior, ao terminar, não pode apagar a marca do novo no mesmo botão
  if (botao) botao.vez = vez;
  try { return await S.tocar(eventos, cfg(), aoAndar); }
  catch (e) {
    if (e.name === 'NotAllowedError') avisar('Toque no botão de ouvir para liberar o som.');
    else if (e.name !== 'AbortError') avisar('Não consegui carregar os sons. Confira a internet e toque de novo.');
    return false;
  } finally { if (botao?.vez === vez) botao.classList.remove('tocando'); }
}

const tocarAcendendo = (t, som, botao) => tocar(som, botao, s => t.acender(s == null ? [] : soando(som, s)));

function piano(notas, contexto = []) {
  const ms = [...notas, ...contexto].map(n => n.m);
  let a = Math.floor(Math.min(...ms) / 12) * 12;
  let b = Math.ceil((Math.max(...ms) + 1) / 12) * 12;
  if (b - a < 24) { if (a >= 60) a -= 12; else b += 12; }
  const preta = m => [1, 3, 6, 8, 10].includes(m % 12);
  const total = (b - a) / 12 * 7;
  let k = 0, h = '';
  for (let m = a; m < b; m++) {
    const n = notas.find(x => x.m === m);
    const ref = contexto.some(x => x.m === m);
    const p = preta(m);
    const esq = p ? (k - 0.31) / total * 100 : k / total * 100;
    h += `<i class="${p ? 'pr' : 'br'}${n ? ' on' : ''}${ref ? ' ref' : ''}" style="left:${esq}%;width:${(p ? 0.62 : 1) / total * 100}%">${n ? nn(n) : ''}</i>`;
    if (!p) k++;
  }
  return `<div class="piano" role="img" aria-label="Teclado mostrando ${notas.map(nn).join(', ')}">${h}</div>`;
}

const LEGENDA = { primeira: 'Tecla marcada: a primeira nota', casa: 'Tecla marcada: a casa', grave: 'Tecla marcada: a nota mais grave' };
const marcada = qual => (inst().tipo === 'teclas' ? LEGENDA[qual] : LEGENDA[qual].replace('Tecla marcada', 'Bolinha'));
const novoTeclado = (marca, legenda, aoTocar) => criarTeclado({ cfg: cfg(), marca, legenda, aoTocar, aoFalhar: () => avisar('Não consegui carregar os sons. Confira a internet e toque de novo.') });
const dicaPc = () => (inst().tipo === 'teclas' && matchMedia('(hover: hover)').matches ? '<p class="suave">No computador, toque também pelas letras: A é o Dó central, W é a tecla preta seguinte, S é o Ré, e assim por diante.</p>' : '');

// ---------- teclado de verdade ----------
const caixaMidi = () => `<div class="midi"><button class="b largo" id="midi">Conectar um teclado (MIDI)</button><p class="suave" id="midi-estado" role="status"></p>${liga('midiSom', 'O som do teclado conectado sai pelo site')}</div>`;
function pintarMidi() {
  const e = $('#midi-estado');
  if (!e) return;
  const n = Midi.nomes();
  e.textContent = n.length ? `Conectado: ${n.join(', ')}` : cfg().midi ? 'Nenhum teclado encontrado. Ligue o cabo e ligue o teclado: ele aparece sozinho.' : 'Para teclados com saída USB ou Bluetooth.';
  $('#midi').hidden = n.length > 0;
}
function ligarMidi() {
  pintarMidi();
  $('#midi').addEventListener('click', async () => {
    if (!Midi.existe()) return avisar('Este navegador não aceita teclado MIDI. Use o Chrome no computador ou no Android. No iPhone não funciona.');
    try { cfg().midi = true; await Midi.conectar(); P.salvar(); } catch {
      cfg().midi = false;
      avisar(window.claude ? 'Aqui dentro a conexão é bloqueada. Abra o Near pelo endereço próprio dele.' : 'O navegador não liberou o teclado. Permita o acesso a MIDI e tente de novo.');
    }
    pintarMidi();
  });
}
Midi.quando(n => { if (n.tipo === 'desce') S.destravar(); tocarDeFora(n); }, pintarMidi);

// ---------- início ----------
const BRANCAS = [60, 62, 64, 65, 67, 69, 71]; // de cima para baixo no teclado em pé
function inicio() {
  const agora = P.atual();
  desenhar(`
    <div class="barra"><nav><button class="leve" data-ir="progresso">Progresso</button><button class="leve" data-ir="opcoes">Ajustes</button><button class="leve" data-ir="ajuda">Ajuda</button></nav></div>
    <div class="abre"><h1>${NOME}</h1><p>Aprenda a tocar de ouvido.</p></div>
    ${seletorDeInstrumento()}
    <button class="b forte largo" data-ir="treino">Treinar agora<small>${agora.titulo}</small></button>
    <div class="dupla quatro"><button class="b" data-ir="campos">Campos</button><button class="b" data-ir="hinos">Hinos</button><button class="b" data-ir="maos">Mãos livres</button><button class="b" data-ir="dicas">Dicas</button></div>
    <button class="b largo" data-ir="teclado">Tocar livre: ${inst().nome}</button>
    ${ligaDificil()}
    <h2>Lições</h2>
    ${[...new Set(LICOES.map(l => l.modulo))].map(m => {
      const ls = LICOES.filter(l => l.modulo === m);
      return `<details class="modulo" name="modulo"${ls.includes(agora) ? ' open' : ''}><summary><b>${m}</b><span>${ls.filter(l => P.dominada(l.id)).length} de ${ls.length}</span></summary>
      <ol class="teclado">${ls.map((l, i) => {
        const estado = P.dominada(l.id) ? 'aprendida' : P.estado.licoes[l.id] ? `${P.acertosRecentes(l.id)} de ${P.META.acertos}` : '';
        const temPreta = ![2, 6].includes(i % 7) && i < ls.length - 1;
        return `<li><button class="tecla${l === agora ? ' agora' : ''}" data-ir="licao-${l.id}"><span><b>${l.titulo}</b></span><span class="pontos">${estado}</span></button>${temPreta ? `<button class="preta" data-som="${BRANCAS[i % 7] + 12 * Math.floor(i / 7) + 1}" tabindex="-1" aria-hidden="true"></button>` : ''}</li>`;
      }).join('')}</ol></details>`;
    }).join('')}`);
  ligarCampos();
  ligarInstrumento(() => { inicio(); $('#instrumento').focus(); });
  $$('[data-som]').forEach(b => b.addEventListener('click', () => tocar([{ t: 0, m: +b.dataset.som, dur: 1.2 }])));
}

// ---------- lição ----------
const proximaLicao = id => { const i = LICOES.findIndex(l => l.id === id); return i >= 0 ? LICOES[i + 1] : undefined; };
const ligaDificil = () => liga('dificil', 'Modo difícil: escrever a resposta, sem saber o campo');
function licao(id) {
  const l = licaoPorId(id);
  const r = novoSorteio();
  const ops = l.opcoes(cfg().estilo);
  desenhar(`${barra('inicio')}
    <h1>${l.titulo}</h1><p>${l.explica}</p>
    ${l.semExemplos ? '' : `<h2>Exemplos</h2><div class="amostras">${ops.map(o => `<button class="b" data-op="${o.id}">${o.rotulo}</button>`).join('')}</div>`}
    ${l.hinos ? comoOuvir() : ''}
    <div id="lugar"></div>
    ${l.modulo === 'Hinos' ? '<button class="b largo" data-ir="hinos">Ouvir os hinos inteiros</button>' : ''}
    <details class="mais"><summary>Outros jeitos de treinar</summary><div class="pilha">
      <button class="b" data-ir="revelar-${id}">Pensar e revelar<small>Cante ou ache ${inst().onde}, depois confira</small></button>
      <button class="b" data-ir="maos-${id}">Mãos livres<small>A resposta vem falada, sem tocar na tela</small></button></div></details>
    ${P.ranking(id).length ? `<details class="mais"><summary>Suas melhores rodadas</summary>${listaRanking(id)}</details>` : ''}
    <details class="mais"><summary>Pontos e ajustes</summary><p>${COMO_PONTUA}</p>
    <p>A lição conta como aprendida com ${P.META.acertos} acertos nas últimas ${P.META.janela} perguntas, sem chutar.</p>
    ${ligaDificil()}${liga('teclado', 'Mostrar o instrumento durante o treino')}${liga('desafio', 'Desafio: achar a nota no instrumento depois de responder')}</details>${PE}`);
  pe(`<div class="dupla${proximaLicao(id) ? '' : ' so-uma'}">${proximaLicao(id) ? `<button class="b" data-ir="licao-${proximaLicao(id).id}">Próxima lição</button>` : ''}<button class="b forte" data-ir="treino-${id}">Treinar</button></div>`);
  ligarCampos();
  S.preparar(cfg()).catch(() => {});
  // Os exemplos usam sempre o mesmo tom e tocam só o som em questão: assim dá para comparar um com o outro.
  const tom = [cfg().tons[0]];
  const t = novoTeclado(null, 'Toque nos exemplos e veja as notas');
  $('#lugar').append(t.el);
  t.centrar(65);
  sair = () => { t.fechar(); S.calar(); };
  $$('[data-op]').forEach(b => b.addEventListener('click', () => {
    let q;
    for (let i = 0; i < 400; i++) { q = criarPergunta(id, r, { tons: tom }); if (q.resposta === b.dataset.op) break; }
    const som = q.exemplo ?? q.curto;
    t.mostrar([], som.map(e => e.m).filter(m => m >= 48));
    tocarAcendendo(t, som, b);
  }));
}

// ---------- hinos inteiros ----------
const comoOuvir = () => escolhas('ouvirHino', 'Como quer ouvir', JEITOS, cfg().ouvirHino);
const TONS_DOS_HINOS = [0, 2, 3, 5, 7, 9, 10];
function hinos() {
  const lista = [...HINOS].sort((a, b) => (b.id === 'bondoso-amigo') - (a.id === 'bondoso-amigo') || a.partes.length - b.partes.length);
  const r = novoSorteio();
  // O tom é sorteado e fica escondido, sem acender as notas, até a pessoa pedir.
  let hino = lista[0].id, pc = r.de(TONS_DOS_HINOS), revelado = false;
  desenhar(`${barra('inicio')}
    <h1>Hinos</h1><p>Ouça, cante junto e descubra o tom ${inst().onde}.</p>
    <label class="rotulo" for="hino">Hino</label><select id="hino">${lista.map(h => `<option value="${h.id}">${h.nome}</option>`).join('')}</select>
    ${comoOuvir()}
    <button class="ouvir para" id="ouvir">Ouvir</button>
    <button class="b largo" id="revelar-tom">Mostrar o tom</button>
    <div id="tons" hidden><p class="rotulo">Tom: <span id="nome-tom"></span></p><div class="linha-tons" role="group" aria-label="Trocar o tom">${TONS_DOS_HINOS.map(x => `<button class="b" data-tom="${x}">${nomeDaNota(nota(TONS.maior[x]), cfg().estilo)}</button>`).join('')}</div></div>
    <p class="acorde-agora" id="agora"></p><div id="lugar"></div>
    <p class="suave">Todos em domínio público, sem letra. Louvores atuais, como os do Get Worship, têm dono e precisam de autorização para entrar aqui.</p>${PE}`);
  pe('<div class="dupla"><button class="b" id="outro-hino">Próximo hino</button><button class="b forte" data-ir="treino-hino-tom">Treinar o tom</button></div>');
  ligarCampos();
  S.preparar(cfg()).catch(() => {});
  S.carregarCoro().catch(() => {});
  const t = novoTeclado(null, 'Procure o tom aqui');
  $('#lugar').append(t.el);
  t.centrar(65);
  sair = () => { t.fechar(); S.calar(); };
  const pintar = () => {
    S.calar();
    $('#hino').value = hino;
    $('#tons').hidden = !revelado;
    $('#revelar-tom').hidden = revelado;
    $('#agora').textContent = '';
    if (!revelado) return;
    $('#nome-tom').textContent = nomeDoAcorde(tonica(pc), 'maior', cfg().estilo);
    $$('[data-tom]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.tom === pc));
    t.mostrar([], coral(hino, tonicaDoCoro(hino, pc), { soMelodia: true }).map(e => e.m));
  };
  const trocar = id => { hino = id; pc = r.de(TONS_DOS_HINOS.filter(x => x !== pc)); revelado = false; pintar(); };
  $('#hino').addEventListener('change', e => trocar(e.target.value));
  $('#outro-hino').addEventListener('click', () => trocar(lista[(lista.findIndex(h => h.id === hino) + 1) % lista.length].id));
  $('#revelar-tom').addEventListener('click', () => { revelado = true; pintar(); $('#tons [aria-pressed=true]').focus({ preventScroll: true }); });
  $$('[data-tom]').forEach(b => b.addEventListener('click', () => { pc = +b.dataset.tom; pintar(); }));
  const ouvir = () => {
    const b = $('#ouvir'), modo = cfg().ouvirHino;
    if (b.classList.contains('tocando')) return S.calar();
    const acender = (som, x) => { if (revelado) t.acender(x == null ? [] : soando(som, x)); };
    if (modo !== 'instrumento' || !HINOS.find(h => h.id === hino).partes.length) {
      const som = coral(hino, tonicaDoCoro(hino, pc), { soMelodia: modo === 'melodia' }).map(x => ({ ...x, coro: modo !== 'instrumento' }));
      const melodia = som.filter(e => e.vel === 1);
      return tocar(som, b, x => acender(melodia, x));
    }
    const h = hinoInteiro(hino, pc);
    const cs = campo(h.tom);
    let antes;
    tocar(h.som, b, x => {
      acender(h.som, x);
      const a = revelado && x != null && h.acordes.find(y => x >= y.t && x < y.t + y.dur);
      if (a === antes || !$('#agora')) return;
      antes = a;
      const c = a && cs.find(y => y.grau === a.grau);
      $('#agora').textContent = c ? `${c.grau} · ${acordeCurto(c.notas[0], c.tipo, cfg().estilo)}` : '';
    });
  };
  $('#ouvir').addEventListener('click', ouvir);
  $$('[name=ouvirHino]').forEach(i => i.addEventListener('change', () => { S.calar(); $('#ouvir').classList.remove('tocando'); ouvir(); }));
  pintar();
}

const PARTES = '<button class="b" data-parte="junto">Acorde junto</button><button class="b" data-parte="separado">Nota por nota</button>';

// ---------- acertou e errou ----------
const SELO = {
  certo: '<svg class="selo certo" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18"/><path pathLength="1" d="M11 21l6.5 6.5L29.5 14"/></svg>',
  errado: '<svg class="selo errado" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18"/><path pathLength="1" d="M13.5 13.5l13 13M26.5 13.5l-13 13"/></svg>',
};
const FIGURA = '<svg viewBox="0 0 24 32" aria-hidden="true"><ellipse cx="8" cy="26" rx="7" ry="5" transform="rotate(-20 8 26)"/><path d="M13.2 24V2h2.4c.6 5 6 5.4 6 11.5-1.5-3-4-3.8-6-4V24z"/></svg>';
// Sem efeito sonoro, de propósito: ele se misturaria com as notas que a pessoa está aprendendo.
function animar(botao, certo) {
  if (!botao) return;
  botao.classList.add(certo ? 'acertou' : 'errou');
  if (!certo) return;
  const voo = document.createElement('span');
  voo.className = 'voo';
  voo.innerHTML = FIGURA.repeat(5);
  botao.append(voo);
  setTimeout(() => voo.remove(), 1300);
}

// ---------- treino na tela ----------
const PE = '<div class="pe" id="pe"></div>'; // os botões principais ficam sempre à vista, em todas as fases
const pe = html => {
  const p = $('#pe');
  p.innerHTML = html;
  // Toque duplo em um botão não pode acertar o botão novo que apareceu no mesmo lugar.
  p.trocou = performance.now();
  if (p.guarda) return;
  p.guarda = true;
  p.addEventListener('click', e => { if (performance.now() - p.trocou < 450 && e.detail) { e.stopPropagation(); e.preventDefault(); } }, true);
};
const SEM_CORRETOR = 'autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" maxlength="40"';
const limpo = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
function treino(id, revelar) {
  const total = cfg().perguntas;
  const proxima = P.sequencia(novoSorteio(), id);
  const volta = telaDaLicao(id);
  let k = 0, certas = 0, comecou = 0, puladas = 0;
  const erros = new Map();
  let vivoT = null, aoTocar = null, achadas = 0, desafios = 0;
  let pontos = 0, maximo = 0, usou = {}; // usou: o que a pessoa precisou nesta pergunta
  const guardarTeclado = () => { vivoT?.fechar(); vivoT = null; aoTocar = null; };

  // O teclado ajuda a procurar o som. Quem responde continua sendo o botão.
  function porTeclado(q) {
    guardarTeclado();
    const fixo = licaoPorId(q.licao).teclado; // achar a nota faz parte da pergunta
    const ver = fixo || cfg().teclado || Midi.conectado();
    document.body.classList.toggle('com-teclado', ver);
    $('#usar').hidden = !!fixo;
    $('#usar').textContent = ver ? 'Esconder instrumento' : inst().nome;
    $('#usar').setAttribute('aria-expanded', ver);
    $('#lugar').replaceChildren();
    if (!ver) return dormir();
    acordar();
    const dita = licaoPorId(q.licao).semTom; // aqui a própria pergunta já diz qual é a primeira nota
    vivoT = novoTeclado(dita ? 60 : null, dita ? marcada('primeira') : 'Procure o som aqui', m => aoTocar?.(m));
    $('#lugar').append(vivoT.el);
    vivoT.centrar(65);
    aoTocar = () => { usou.tocou = true; };
  }

  function perguntar() {
    guardarTeclado();
    if (k >= total) return fim();
    const q = proxima();
    const l = licaoPorId(q.licao);
    const ops = l.opcoes(cfg().estilo, q);
    const longas = ops.some(o => o.rotulo.length > 21);
    const dificil = cfg().dificil && !revelar;
    let escolhida = null;
    const ouvidas = new Set();
    k++;
    usou = {};
    desenhar(`${barra(volta, `<div class="trilho" role="progressbar" aria-label="Andamento" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${k - 1}"><i style="width:${(k - 1) / total * 100}%"></i></div><span class="suave">${k} de ${total}</span>${revelar ? '' : `<b class="placar" id="placar">${pontos} pts</b>`}`)}
      <div class="pergunta"><h1>${l.pergunta}</h1>${q.aviso ? `<p class="suave">${dificil ? 'Campo escondido' : q.aviso(cfg().estilo)}</p>` : ''}</div>
      <button class="ouvir${q.jeitos ? ' para' : ''}" id="ouvir">Ouvir de novo</button>
      ${q.jeitos ? `<div class="jeitos" role="group" aria-label="Como quer ouvir">${JEITOS.filter(([j]) => q.jeitos[j]).map(([j, nome]) => `<button class="b" data-jeito="${j}">${nome}</button>`).join('')}</div>` : ''}
      <div class="atalhos partes" id="partes">${q.partes ? '<button class="b" data-parte="separado">Nota por nota</button>' : ''}${q.repetir ? '<button class="b" id="com-casa">Com a casa antes</button>' : ''}${(q.trechos ?? []).map(([nome], i) => `<button class="b" data-trecho="${i}">${nome}</button>`).join('')}<button class="b" id="usar"></button></div>
      <div id="lugar"></div>
      <div id="area">${revelar
        ? ''
        : dificil
          ? `<form id="escrever" autocomplete="off"><div class="${q.campoCerto ? 'dupla' : ''}"><div><label class="rotulo" for="texto">Resposta</label><input type="text" id="texto" ${SEM_CORRETOR}></div>${q.campoCerto ? `<div><label class="rotulo" for="qual-campo">Campo <small>opcional, +${Pontos.DO_CAMPO}</small></label><input type="text" id="qual-campo" ${SEM_CORRETOR}></div>` : ''}</div><p class="suave" id="como">${l.como}</p><button hidden></button></form>`
          : `<div class="opcoes${longas ? ' uma' : ''}">${ops.map(o => `<button class="b" data-op="${o.id}">${o.rotulo}</button>`).join('')}</div>${cfg().umToque ? '' : `<p class="suave centro" id="como">${q.amostras ? 'Toque nas opções para ouvir e comparar. Só vale quando você confirmar.' : 'Escolha e depois confirme.'}</p>`}`}</div>
      ${PE}`, true);
    pe(`<div class="dupla${cfg().umToque && !dificil && !revelar ? ' so-uma' : ''}"><button class="b" id="pular">Próxima</button>${revelar ? '<button class="b forte" id="revelar">Revelar resposta</button>' : cfg().umToque && !dificil ? '' : '<button class="b forte" id="confirmar" disabled>Confirmar</button>'}</div>`);
    // Passar sem responder não conta como erro no progresso, mas a pergunta vale zero na rodada.
    $('#pular').addEventListener('click', () => { puladas++; if (!revelar) maximo += Pontos.MAX_PERGUNTA; S.calar(); perguntar(); });
    porTeclado(q);
    $('#usar').addEventListener('click', () => { cfg().teclado = !cfg().teclado; P.salvar(); porTeclado(q); });
    comecou = performance.now();
    let inicio = q.tela ?? q.som;
    const pintarJeito = () => $$('[data-jeito]').forEach(b => b.setAttribute('aria-pressed', q.jeitos[b.dataset.jeito] === inicio));
    pintarJeito();
    $$('[data-jeito]').forEach(b => b.addEventListener('click', () => {
      cfg().ouvirHino = b.dataset.jeito; // vale também para os próximos
      P.salvar();
      inicio = q.jeitos[b.dataset.jeito];
      pintarJeito();
      $('#ouvir').classList.remove('tocando');
      tocar(inicio, $('#ouvir'));
    }));
    tocar(inicio, $('#ouvir'));
    $('#ouvir').addEventListener('click', e => {
      if (q.jeitos && e.currentTarget.classList.contains('tocando')) return S.calar(); // trecho longo: dá para parar
      if (!e.currentTarget.classList.contains('tocando')) usou.repetiu = true;
      tocar(q.repetir ?? inicio, e.currentTarget);
    });
    $('#com-casa')?.addEventListener('click', e => { usou.ajuda = true; tocar(inicio, e.currentTarget); });
    $$('[data-parte]').forEach(b => b.addEventListener('click', () => { usou.ajuda = true; tocar(q.partes[b.dataset.parte], b); }));
    $$('[data-trecho]').forEach(b => b.addEventListener('click', () => { usou.ajuda = true; tocar(q.trechos[b.dataset.trecho][1], b); }));
    if (revelar) $('#revelar').addEventListener('click', () => mostrar(q, null));
    else if (dificil) {
      const texto = $('#texto');
      texto.addEventListener('input', () => { $('#confirmar').disabled = !texto.value.trim(); });
      const enviar = ev => {
        ev?.preventDefault();
        if (!texto.value.trim()) return;
        const id = q.escrita(texto.value);
        if (id == null) { // não gasta a tentativa quando não deu para entender
          $('#como').textContent = `${id === null ? 'Falta dizer se é maior ou menor. ' : 'Não entendi. '}${l.como}`;
          $('#como').classList.add('alerta');
          return texto.focus();
        }
        const campo = $('#qual-campo')?.value.trim();
        const dito = campo ? lerAcorde(campo) : null;
        document.activeElement?.blur();
        mostrar(q, id, { texto: texto.value.trim(), campo: campo ? !!dito && dito.pc === q.campoCerto.pc && dito.tipo === q.campoCerto.tipo : null });
      };
      $('#escrever').addEventListener('submit', enviar);
      $('#confirmar').addEventListener('click', enviar);
    } else {
      $$('[data-op]').forEach(b => b.addEventListener('click', () => {
        const id = b.dataset.op;
        if (cfg().umToque) return mostrar(q, id);
        escolhida = id;
        $$('[data-op]').forEach(x => x.setAttribute('aria-pressed', x === b));
        $('#confirmar').disabled = false;
        if (!q.amostras?.[id]) return;
        ouvidas.add(id);
        if (ouvidas.size > 1) usou.ajuda = true;
        tocar(q.amostras[id](), b);
      }));
      $('#confirmar')?.addEventListener('click', () => mostrar(q, escolhida));
    }
  }

  function mostrar(q, escolha, escrito) {
    S.calar();
    const ms = Math.max(0, performance.now() - comecou - duracao(q.tela ?? q.som) * 1000);
    const certo = escolha === q.resposta;
    const e = cfg().estilo;
    $$('[data-op]').forEach(b => {
      b.disabled = true;
      b.removeAttribute('aria-pressed');
      if (b.dataset.op === q.resposta) b.classList.add('certa');
      else if (b.dataset.op === escolha) b.classList.add('errada');
      if (b.dataset.op === escolha) animar(b, certo);
      else if (b.dataset.op === q.resposta) b.classList.add('era-esta');
    });
    // Os pontos entram no placar já; "Foi no chute" devolve os da pergunta.
    const ganhos = escolha == null ? [] : Pontos.daPergunta({ certo, ...usou, livre: licaoPorId(q.licao).teclado });
    if (escrito?.campo) ganhos.push([Pontos.DO_CAMPO, 'descobriu o campo']);
    const daPergunta = Pontos.soma(ganhos);
    pontos += daPergunta;
    if (escolha != null) maximo += Pontos.MAX_PERGUNTA + (escrito && q.campoCerto ? Pontos.DO_CAMPO : 0);
    const placar = () => { if ($('#placar')) $('#placar').textContent = `${pontos} pts`; };
    placar();
    const chips = () => `<details class="ganhos" id="ganhos"${ganhos.length ? '' : ' hidden'}><summary>+${Pontos.soma(ganhos)} pontos</summary><ul>${ganhos.map(([p, m]) => `<li><b>+${p}</b> ${m}</li>`).join('')}</ul></details>`;
    const caixa = document.createElement('div');
    caixa.className = 'resposta';
    $('#partes').hidden = true;
    if ($('.jeitos')) $('.jeitos').hidden = true;
    $('.opcoes')?.classList.add('respondida');
    acordar();
    vivoT ??= novoTeclado(null, '', m => aoTocar?.(m));
    const t = vivoT;
    const nomeDoCampoCerto = () => { const { pc, tipo } = q.campoCerto; return nomeDoAcorde(tonica(pc, tipo), tipo, e); };
    const extra = comCampo => (escrito ? `<p>Você escreveu “${limpo(escrito.texto)}”.${q.campoCerto ? ` ${escrito.campo == null ? '' : escrito.campo ? 'E acertou o campo! ' : 'O campo era outro. '}${comCampo ? `Campo de ${nomeDoCampoCerto()}.` : ''}` : ''}</p>` : '');
    if (escrito) $('#escrever').hidden = true;
    const cabeca = (txt, comCampo = true) => `<h2 tabindex="-1">${escolha == null ? '' : certo ? SELO.certo : SELO.errado}<span>${escolha == null ? '' : certo ? 'Isso! ' : 'Ainda não. '}${txt}</span></h2>${extra(comCampo)}`;
    if (revelar) $('#area').replaceChildren(caixa); else $('#area').append(caixa);
    const descer = () => caixa.scrollIntoView({ block: caixa.offsetHeight > innerHeight - 110 ? 'start' : 'end', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });

    if (escolha == null || !cfg().desafio || !q.desafio || !t.tem(q.desafio[1])) return explicar();
    desafiar();

    // Antes de mostrar as notas: achar uma delas no teclado, só de ouvido.
    function desafiar() {
      const [qual, alvo] = q.desafio;
      const l = licaoPorId(q.licao);
      desafios++;
      maximo += Pontos.MAX_DESAFIO;
      let erradas = 0, ouviu = false;
      const ver = /acorde|hino/i.test(l.pergunta + l.modulo) || q.partes?.junto?.length > 2 ? 'Ver o acorde' : q.notas.length > 1 ? 'Ver as notas' : 'Ver a nota';
      S.calar();
      const rotulo = l.opcoes(e, q).find(o => o.id === q.resposta).rotulo;
      caixa.innerHTML = `${cabeca(rotulo)}${chips()}<p class="missao"><b>Desafio:</b> ache ${inst().tipo === 'teclas' ? 'nas teclas' : inst().onde} ${qual}.</p><div id="lugar2"></div>
        <p class="dica" id="dica" role="status">Cante a nota e procure onde ela está.</p>
        <button class="leve sublinhado" id="so-ela">Ouvir só essa nota</button>`;
      pe(`<div class="dupla"><button class="b" id="mostrar">${ver}</button><button class="b forte" data-r="${certo ? 'sim' : 'nao'}">Próxima</button></div>`);
      $('#lugar2').append(t.el);
      t.centrar(65);
      ligarSaida();
      descer();
      caixa.querySelector('h2').focus({ preventScroll: true });
      $('#so-ela').addEventListener('click', ev => { ouviu = true; tocar([{ t: 0, m: alvo, dur: 1.6 }], ev.currentTarget); });
      $('#mostrar').addEventListener('click', explicar);
      let achei = false;
      aoTocar = (m, onde) => {
        if (achei) return;
        if ((m - alvo) % 12 === 0) {
          achei = true; achadas++;
          ganhos.push(Pontos.doDesafio(erradas, ouviu));
          pontos += ganhos.at(-1)[0];
          placar();
          $('#ganhos').outerHTML = chips();
          t.achou(m, onde);
          $('#dica').textContent = m === alvo ? 'Achou!' : 'Achou! É essa nota, em outra oitava.';
          $('#dica').classList.add('boa');
          $('#so-ela').hidden = true;
          descer();
        } else {
          erradas++;
          $('#dica').textContent = m < alvo ? `É mais aguda. ${inst().tipo === 'braco' ? 'Ande pelo braço para a direita ou vá para uma corda mais fina.' : 'Vá para a direita.'}` : `É mais grave. ${inst().tipo === 'braco' ? 'Volte no braço ou vá para uma corda mais grossa.' : 'Vá para a esquerda.'}`;
        }
      };
    }

    function explicar() {
    aoTocar = null;
    caixa.innerHTML = `${cabeca(q.titulo(e), !/(Tom|Campo) de/.test(q.detalhe(e)))}${chips()}
      <p>${q.detalhe(e)}${q.porque ? `. ${FALAS[q.porque]}` : ''}</p><div id="lugar2"></div><button class="leve sublinhado" id="rever">${q.rever ?? (!q.breve ? 'Tocar e mostrar de novo' : licaoPorId(q.licao).hinos ? 'Ouvir o trecho com esse acorde' : 'Ouvir a explicação completa')}</button>
      ${!certo && q.amostras?.[escolha] ? '<button class="b largo" id="as-duas">Ouvir a sua e depois a certa</button>' : ''}
      ${q.partes ? `<div class="dupla partes">${PARTES}</div>` : ''}
      ${q.comparar ? `<details class="mais"><summary>${q.comparar.titulo}</summary><div class="campo${q.comparar.lista.length < 4 ? ' tres' : ''}">${q.comparar.lista.map((c, i) => `<button class="b" data-campo="${i}"><b>${c.rotulo}</b>${c.nome(e)}</button>`).join('')}</div></details>` : ''}`;
    pe(`${escolha == null
        ? '<div class="dupla"><button class="b" data-r="nao">Errei<small>e próxima</small></button><button class="b forte" data-r="sim">Acertei<small>e próxima</small></button></div>'
        : certo ? '<div class="dupla"><button class="b" data-r="chute">Foi no chute</button><button class="b forte" data-r="sim">Próxima</button></div>'
          : '<button class="b forte" style="width:100%" data-r="nao">Próxima</button>'}`);
    $('#lugar2').append(t.el);
    if (q.marca) t.marcar(q.marca[0], marcada(q.marca[1]));
    const notas = q.notas.map(n => n.m);
    t.mostrar(notas, [...notas, ...q.depois.filter(x => !x.livre || x.vel === 1).map(x => x.m)]);
    const demonstrar = () => tocarAcendendo(t, q.depois, $('#rever'));
    $('#rever').addEventListener('click', demonstrar);
    $('#as-duas')?.addEventListener('click', ev => {
      const sua = q.amostras[escolha]();
      tocar([...sua, ...q.amostras[q.resposta]().map(x => ({ ...x, t: x.t + duracao(sua) + 0.6 }))], ev.currentTarget);
    });
    caixa.querySelectorAll('[data-campo]').forEach(b => b.addEventListener('click', () =>
      tocarAcendendo(t, q.comparar.lista[b.dataset.campo].ms.map(m => ({ t: 0, m, dur: 1.8 })), b)));
    caixa.querySelectorAll('[data-parte]').forEach(b => b.addEventListener('click', () => tocarAcendendo(t, q.partes[b.dataset.parte], b)));
    // Sozinho, só o acorde uma vez. A versão longa espera a pessoa pedir.
    if (q.breve) tocarAcendendo(t, q.breve, null); else demonstrar();
    descer();
    ligarSaida();
    $('#pe .forte').focus({ preventScroll: true });
    }

    function ligarSaida() {
    let saindo = false;
    $$('#pe [data-r]').forEach(b => b.addEventListener('click', async () => {
      if (saindo) return;
      saindo = true;
      const sabe = b.dataset.r !== 'nao';
      P.registrar(q, sabe, b.dataset.r === 'chute', ms);
      if (b.dataset.r === 'chute') pontos -= daPergunta - Pontos.NO_CHUTE;
      if (b.dataset.r === 'sim') certas++;
      else { const t = licaoPorId(q.licao).opcoes(e).find(o => o.id === q.resposta).rotulo; erros.set(t, (erros.get(t) ?? 0) + 1); }
      P.somarTempo(Math.min(90, (performance.now() - comecou) / 1000));
      P.salvar();
      if (escolha == null) { // no modo revelar, a animação vem na autoavaliação
        animar(b, sabe);
        await new Promise(ok => setTimeout(ok, 650));
        if (!caixa.isConnected) return;
      }
      perguntar();
    }));
    }
  }

  function fim() {
    guardarTeclado(); dormir();
    S.calar();
    const lista = [...erros].sort((a, b) => b[1] - a[1]).slice(0, 4);
    const feita = id && P.dominada(id);
    const seguinte = proximaLicao(id);
    const lugar = maximo ? P.guardarRodada(id, pontos, maximo) : -1;
    desenhar(`${barra(volta)}${maximo ? `<div class="total"><b>${pontos}</b><span>de ${maximo} pontos<small>${Pontos.faixa(pontos, maximo)}</small></span></div>` : ''}<h1>${certas} de ${total} reconhecidas</h1>
      ${desafios ? `<p>No desafio, você achou ${achadas} de ${desafios} notas.</p>` : ''}
      <p>${feita ? 'Você já reconhece bem os sons desta lição.' : lista.length ? 'O que mais escapou vai voltar com mais frequência nos próximos treinos.' : puladas ? '' : 'Tudo certo desta vez.'}${puladas ? ` Você passou ${puladas} sem responder.` : ''}</p>
      ${maximo ? `<h2>Ranking ${id ? 'desta lição' : 'do treino geral'}</h2>${lugar === 0 && P.ranking(id).length > 1 ? '<p>É a sua melhor rodada até agora!</p>' : ''}${listaRanking(id, lugar)}` : ''}
      ${lista.length ? `<h2>Vale ouvir de novo</h2><ul class="linhas">${lista.map(([t, n]) => `<li><span>${t}</span><span class="suave">${n} ${n > 1 ? 'vezes' : 'vez'}</span></li>`).join('')}</ul>` : ''}
      <div class="nota"><p><b>Dica</b></p><p>${DICAS[Math.floor(Math.random() * DICAS.length)]}</p></div>
      <button class="b largo" data-ir="inicio">Voltar ao início</button>${PE}`, true);
    pe(`<div class="dupla${seguinte ? '' : ' so-uma'}">${feita && seguinte ? `<button class="b" id="mais">Treinar mais ${total}</button><button class="b forte" data-ir="licao-${seguinte.id}">Próxima lição</button>` : `${seguinte ? `<button class="b" data-ir="licao-${seguinte.id}">Próxima lição</button>` : ''}<button class="b forte" id="mais">Treinar mais ${total}</button>`}</div>`);
    $('#mais').addEventListener('click', () => ir(location.hash.slice(1)));
  }

  desenhar('<p class="espera" id="carga">Preparando os sons…</p>', true);
  let vivo = true;
  sair = () => { vivo = false; guardarTeclado(); S.calar(); };
  S.preparar(cfg(), [], p => { const c = $('#carga'); if (c) c.textContent = `Preparando os sons… ${Math.round(p * 100)}%`; })
    .then(() => vivo && perguntar()).catch(() => vivo && falhou());
}

function falhou() {
  desenhar(`${barra('inicio')}<h1>Os sons não carregaram</h1><p>Confira a internet e tente de novo. Depois da primeira vez, o site instalado funciona sem internet.</p>
    <div class="pilha"><button class="b forte" id="de-novo">Tentar de novo</button></div>`, true);
  $('#de-novo').addEventListener('click', rota);
}

// ---------- instrumentos ----------
const seletorDeInstrumento = () => `<label class="rotulo" for="instrumento">Escolha o instrumento</label><select id="instrumento">${Object.entries(INSTRUMENTOS).map(([id, i]) => `<option value="${id}"${id === cfg().instrumento ? ' selected' : ''}>${i.nome}</option>`).join('')}</select>`;
const ligarInstrumento = depois => $('#instrumento').addEventListener('change', e => { cfg().instrumento = e.target.value; P.salvar(); sair(); depois(); });
function tecladoLivre() {
  const i = inst();
  desenhar(`${barra('inicio')}<h1>${i.nome}</h1>
    ${seletorDeInstrumento()}
    <p>Todas as lições passam a usar este som e este desenho.${i.aviso ? ` ${i.aviso}` : ''}</p>
    <div id="lugar"></div>${liga('nomesTeclas', 'Mostrar o nome das notas')}
    <button class="b forte largo" data-ir="treino">Treinar agora</button>
    <h2>Dicas para ${i.nome.toLowerCase()}</h2><ul class="texto">${i.dicas.map(d => `<li>${d}</li>`).join('')}</ul>
    ${dicaPc()}<details class="mais"><summary>Conectar um teclado de verdade</summary>${caixaMidi()}</details>`, true);
  document.body.classList.add('com-teclado');
  acordar();
  const t = novoTeclado(60, 'Marcada: a nota Dó');
  $('#lugar').append(t.el);
  t.centrar(67);
  ligarCampos();
  ligarMidi();
  $('[name=nomesTeclas]').addEventListener('change', t.nomes);
  ligarInstrumento(tecladoLivre);
  S.preparar(cfg()).catch(() => avisar('Não consegui carregar este som. Confira a internet.'));
  sair = () => { t.fechar(); S.calar(); };
}

// ---------- campos ----------
const escolhas = (nome, titulo, ops, valor, tipo = 'radio') => `<fieldset><legend>${titulo}</legend><div class="escolhas">${ops.map(([v, r]) =>
  `<label><input type="${tipo}" name="${nome}" value="${v}" ${(tipo === 'radio' ? v === valor : valor.includes(v)) ? 'checked' : ''}><span>${r}</span></label>`).join('')}</div></fieldset>`;
const liga = (nome, titulo) => `<label class="liga"><span>${titulo}</span><input type="checkbox" name="${nome}" ${cfg()[nome] ? 'checked' : ''}></label>`;
const nivel = (nome, titulo) => `<label class="rotulo" for="${nome}">${titulo}</label><input type="range" id="${nome}" name="${nome}" min="${nome === 'volVoz' ? 0 : 0.1}" max="1.3" step="0.1" value="${cfg()[nome]}">`;
const seg = n => [n, `${n} s`];
const camposMaos = () => `${escolhas('minutos', 'Duração', [1, 5, 10, 15, 20].map(n => [n, `${n} min`]), cfg().minutos)}
  ${escolhas('pensar', 'Tempo para pensar', [3, 5, 8, 10, 15, 20].map(seg), cfg().pensar)}
  ${liga('repetir', 'Tocar o som de novo antes da resposta')}${liga('explicar', 'Explicar a resposta')}${liga('falarSempre', 'Falar a pergunta todas as vezes')}`;
const volumes = () => `<fieldset><legend>Volumes</legend>${nivel('volPiano', 'Instrumento')}${nivel('volVoz', 'Voz')}</fieldset>`;

function ligarCampos() {
  $$('input[name]').forEach(i => i.addEventListener('change', () => {
    const c = cfg();
    if (i.name === 'tons') {
      const m = $$('input[name=tons]:checked').map(x => +x.value);
      if (!m.length) { i.checked = true; return avisar('Deixe pelo menos um tom marcado.'); }
      c.tons = m;
    } else if (i.type === 'checkbox' && i.name) c[i.name] = i.checked;
    else c[i.name] = ['estilo', 'sons', 'ouvirHino'].includes(i.name) ? i.value : +i.value;
    P.salvar();
  }));
}

// ---------- mãos livres ----------
// Escolha dos campos: até 14, sete maiores e sete menores. O treino passa por cada um.
function campos() {
  const marcar = modo => `<div class="linha-campos" role="group" aria-label="Campos de tom ${modo}"><p>${modo === 'maior' ? 'Maiores' : 'Menores'}</p>${CAMPOS.filter(c => c.startsWith(modo)).map(c => `<button class="b" data-campo-id="${c}" aria-label="${nomeDoCampo(c, 'nomes')}">${nomeDoCampo(c, cfg().estilo).split(' ')[0]}</button>`).join('')}</div>`;
  desenhar(`${barra('inicio')}
    <h1>Escolha os campos</h1><p>O Near passa por cada campo marcado. Você descobre o que tocou, e a voz diz a resposta.</p>
    ${marcar('maior')}${marcar('menor')}
    <div class="dupla"><button class="b" id="todos">Marcar os 14</button><button class="b" id="limpar">Deixar só um</button></div>
    ${ligaDificil()}
    ${escolhas('sons', 'O que vai tocar', [['acordes', 'Acordes'], ['notas', 'Notas'], ['os-dois', 'Os dois']], cfg().sons)}
    <p class="suave" id="resumo" role="status"></p>
    <button class="b forte largo" id="comecar">Começar sem encostar</button>
    <button class="b largo" data-ir="treino-meus-campos">Responder na tela</button>
    <details class="mais"><summary>Acordes de cada campo</summary><ul class="linhas" id="lista-campos"></ul></details>
    <details class="mais"><summary>Tempo e voz</summary>${camposMaos()}${volumes()}</details>`);
  ligarCampos();
  S.carregar().catch(() => {});
  const pintar = () => {
    const c = cfg();
    $$('[data-campo-id]').forEach(b => b.setAttribute('aria-pressed', c.campos.includes(b.dataset.campoId)));
    const sons = c.campos.length * (c.sons === 'os-dois' ? 14 : 7);
    $('#resumo').textContent = `${c.dificil && c.campos.length < 2 ? 'No modo difícil, marque vários campos: com um só, você já sabe qual é. ' : ''}${c.campos.length} ${c.campos.length > 1 ? 'campos' : 'campo'}, ${sons} sons para passar por ${c.campos.length > 1 ? 'todos' : 'ele'}.`;
    $('#lista-campos').innerHTML = c.campos.map(x => `<li><span><b>${nomeDoCampo(x, c.estilo)}</b><br>${acordesDoCampo(x, c.estilo).join(', ')}</span></li>`).join('');
  };
  const mudar = lista => { cfg().campos = CAMPOS.filter(c => lista.includes(c)); P.salvar(); pintar(); };
  $$('[data-campo-id]').forEach(b => b.addEventListener('click', () => {
    const atuais = cfg().campos, c = b.dataset.campoId;
    if (atuais.length === 1 && atuais[0] === c) return avisar('Deixe pelo menos um campo marcado.');
    mudar(atuais.includes(c) ? atuais.filter(x => x !== c) : [...atuais, c]);
  }));
  $('#todos').addEventListener('click', () => mudar(CAMPOS));
  $('#limpar').addEventListener('click', () => mudar([cfg().campos[0]]));
  $$('input[name=sons], input[name=dificil]').forEach(i => i.addEventListener('change', pintar));
  $('#comecar').addEventListener('click', () => player('meus-campos'));
  pintar();
}

function maos(id) {
  const l = id && licaoPorId(id);
  desenhar(`${barra(telaDaLicao(id))}
    <h1>Mãos livres</h1>
    <p>O site monta um áudio só, com o som, a pausa para pensar e a resposta falada. Você aperta uma vez, larga o celular e escuta.</p>
    <p class="suave">${l ? `Lição: ${l.titulo}` : `Lição atual (${P.atual().titulo}) com revisão do que já viu`}</p>
    <div class="pilha"><button class="b forte" id="comecar">Começar</button>${id ? '' : '<button class="b" data-ir="campos">Escolher os campos</button>'}</div>
    ${l?.hinos ? comoOuvir() : ''}${camposMaos()}${volumes()}
    <div class="nota"><p><b>Com a tela apagada</b></p><p>${{
      sim: 'Neste aparelho o treino já continuou com a tela apagada.',
      nao: 'Neste aparelho o som já parou com a tela apagada. Use a opção “Manter a tela ligada” durante o treino.',
    }[P.estado.telaApagada] ?? 'Comece o treino, espere o som tocar e apague a tela. Ele deve continuar, como uma música, mas isso depende do celular. Ao voltar, o site diz se funcionou no seu.'}</p></div>`);
  ligarCampos();
  S.carregar().catch(() => {});
  $('#comecar').addEventListener('click', () => player(id));
}

const relogio = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

async function player(id) {
  const volta = telaDaLicao(id);
  let vivo = true;
  const soltar = [];
  sair(); sair = () => { vivo = false; S.calar(); soltar.forEach(f => f()); };
  desenhar(`<p class="espera" id="carga">Montando o seu treino…</p>`, true);
  let x, blob;
  try {
    await S.preparar(cfg(), [], p => { const c = $('#carga'); if (c) c.textContent = `Preparando os sons… ${Math.round(p * 100)}%`; });
    if (!vivo) return;
    x = roteiro(P.sequencia(novoSorteio(), id), cfg(), S.duracaoDaFala);
    await S.preparar(cfg(), x.eventos);
    const pcm = await S.renderizar(x.eventos, x.duracao, cfg(), undefined, p => { const c = $('#carga'); if (c) c.textContent = `Montando o seu treino… ${Math.round(p * 100)}%`; });
    blob = S.paraWav(pcm);
  } catch { if (vivo) falhou(); return; }
  if (!vivo) return;

  desenhar(`<div class="barra"><button class="leve voltar" id="parar">Encerrar</button></div>
    <div class="fase" id="fase"></div>
    <div class="tempo"><span id="t">0:00</span><div class="trilho"><i id="anda" style="width:0"></i></div><span>${relogio(x.duracao)}</span></div>
    <div class="controles"><button class="b" id="antes">Repetir</button><button class="b forte" id="pausa">Começar</button><button class="b" id="depois">Pular</button></div>
    <div style="margin-top:18px">${'wakeLock' in navigator ? '<label class="liga"><span>Manter a tela ligada</span><input type="checkbox" id="acesa"></label>' : ''}</div>
    <p class="suave">O volume muda nos botões do celular. Eles não respondem perguntas.</p>
    <div id="baixar"></div>`, true);

  const a = S.audio;
  const dificil = cfg().dificil; // o áudio já foi montado assim
  const avisoDe = q => (dificil ? 'Qual é o campo?' : q.aviso(cfg().estilo));
  let desenho; // desenho do instrumento na resposta
  soltar.push(() => desenho?.fechar());
  let vista = -2, ultimo = 0, querTocar = true, escondeu = null;
  S.usar(blob);

  const faseEm = () => marcaEm(x.marcas, a.currentTime);
  function pintar() {
    if (!vivo) return;
    const t = a.currentTime;
    const dt = t - ultimo; ultimo = t;
    if (dt > 0 && dt < 5 && !a.paused) P.somarTempo(dt);
    $('#t').textContent = relogio(t);
    $('#anda').style.width = `${t / x.duracao * 100}%`;
    const k = faseEm();
    const m = x.marcas[k];
    if (m?.fase === 'pense' && k === vista) {
      const c = $('.conta'); if (c) c.textContent = Math.max(1, Math.ceil(x.marcas[k + 1].t - t));
    }
    if (k === vista) return;
    vista = k;
    const f = $('#fase');
    if (!m) f.innerHTML = '<h1>Vamos começar</h1><p>Pode deixar o celular de lado.</p>';
    else if (m.fase === 'fim') f.innerHTML = `<h1>Fim do treino</h1><p>${x.perguntas.length} sons treinados.</p>`;
    else {
      const q = x.perguntas[m.i];
      const l = licaoPorId(q.licao);
      if (m.fase === 'ouca') f.innerHTML = `<p class="suave">Som ${m.i + 1} de ${x.perguntas.length}</p><h1>${q.aviso ? avisoDe(q) : 'Ouça'}</h1><p>${l.pergunta}</p>`;
      if (m.fase === 'pense') f.innerHTML = `<p class="suave">${q.aviso ? avisoDe(q) : l.pergunta}</p><div class="conta">${Math.ceil(x.marcas[k + 1].t - t)}</div><p>Pense, cante ou ache no seu instrumento</p>`;
      if (m.fase === 'resposta') f.innerHTML = `<h1>${q.titulo(cfg().estilo)}</h1><p>${q.detalhe(cfg().estilo)}</p>${inst().tipo === 'teclas' ? piano(q.notas, q.contexto) : ''}`;
      desenho?.fechar(); desenho = null;
      if (m.fase === 'resposta' && inst().tipo !== 'teclas') { desenho = novoTeclado(null, ''); f.append(desenho.el); desenho.mostrar(q.notas.map(n => n.m)); }
      if ('mediaSession' in navigator && m.fase === 'ouca') navigator.mediaSession.metadata = new MediaMetadata({
        title: `Som ${m.i + 1} de ${x.perguntas.length}`, artist: l.titulo, album: NOME,
        artwork: [{ src: new URL('icones/icone-512.png', location.href).href, sizes: '512x512', type: 'image/png' }] });
    }
  }
  const pular = d => {
    const i = (x.marcas[faseEm()]?.i ?? -1) + d;
    const m = x.marcas.find(m => m.i === Math.max(0, i));
    if (m) { a.currentTime = m.t; ultimo = m.t; vista = -2; pintar(); }
  };
  const seguir = () => { querTocar = true; return a.play().catch(() => { $('#pausa').textContent = 'Começar'; }); };
  const parar = () => { querTocar = false; a.pause(); };
  const ouvir = (alvo, ev, f) => { alvo.addEventListener(ev, f); soltar.push(() => alvo.removeEventListener(ev, f)); };

  ouvir(a, 'timeupdate', pintar);
  ouvir(a, 'play', () => { $('#pausa').textContent = 'Pausar'; });
  ouvir(a, 'pause', () => { $('#pausa').textContent = a.ended ? 'Ouvir outra vez' : 'Continuar'; P.salvar(); });
  ouvir(a, 'ended', () => { querTocar = false; P.salvar(); });
  $('#pausa').addEventListener('click', () => (a.paused ? seguir() : parar()));
  $('#antes').addEventListener('click', () => pular(0));
  $('#depois').addEventListener('click', () => pular(1));
  $('#parar').addEventListener('click', () => ir(volta));

  if ('mediaSession' in navigator) {
    const acoes = { play: seguir, pause: parar, nexttrack: () => pular(1), previoustrack: () => pular(0), stop: parar };
    for (const [n, f] of Object.entries(acoes)) try { navigator.mediaSession.setActionHandler(n, f); } catch { /* botão não existe aqui */ }
    soltar.push(() => Object.keys(acoes).forEach(n => { try { navigator.mediaSession.setActionHandler(n, null); } catch { /* idem */ } }));
  }

  // Descobre, neste aparelho, se o som sobreviveu enquanto o site estava escondido.
  ouvir(document, 'visibilitychange', () => {
    if (document.hidden) { escondeu = querTocar && !a.paused ? { t: a.currentTime, em: Date.now() } : null; P.salvar(); return; }
    if (trava !== undefined && $('#acesa')?.checked) acender(true);
    if (!escondeu) return;
    const fora = (Date.now() - escondeu.em) / 1000;
    const andou = a.currentTime - escondeu.t;
    escondeu = null;
    pintar();
    if (fora < 20 || !querTocar) return;
    P.estado.telaApagada = andou > fora * 0.8 ? 'sim' : 'nao';
    P.salvar();
    avisar(P.estado.telaApagada === 'sim' ? 'Funcionou: o treino continuou com a tela apagada.' : 'O celular pausou o som. Ligue “Manter a tela ligada”.');
  });

  let trava;
  const acender = async liga => {
    try { if (liga) trava = await navigator.wakeLock.request('screen'); else { await trava?.release(); trava = undefined; } }
    catch { trava = undefined; const c = $('#acesa'); if (c) c.checked = false; avisar('O celular não deixou manter a tela ligada.'); }
  };
  $('#acesa')?.addEventListener('change', e => acender(e.target.checked));
  soltar.push(() => trava?.release().catch(() => {}));

  guardador().then(guardar => {
    if (!guardar || !vivo) return;
    $('#baixar').innerHTML = `<button class="b" style="width:100%">Baixar este treino em áudio<small>${Math.round(blob.size / 1e6)} MB. Toca no app de música, com a tela apagada</small></button>`;
    $('#baixar button').addEventListener('click', () => guardar(blob, `treino-${id ?? 'do-dia'}-${P.hoje()}.wav`));
  });

  pintar();
  seguir();
}

// Baixar arquivo: no site normal é um link; dentro do Claude é pela ponte dele.
async function guardador() {
  if (window.claude?.use) {
    const d = await window.claude.use('downloads').catch(() => null);
    return d && ((blob, nome) => d.save({ filename: nome, data: blob }).catch(() => avisar('O áudio não foi salvo.')));
  }
  return (blob, nome) => {
    const l = document.createElement('a');
    l.href = URL.createObjectURL(blob); l.download = nome; l.click();
    setTimeout(() => URL.revokeObjectURL(l.href), 60000);
  };
}

// ---------- progresso ----------
function progresso() {
  const dias = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return d; });
  const tempo = Object.values(P.estado.dias).reduce((s, d) => s + d.seg, 0);
  const fracos = LICOES.flatMap(l => l.itens.map(it => [l, it, P.estado.itens[`${l.id}/${it}`]])).filter(([, , s]) => s?.n >= 3 && s.ok / s.n < 0.75)
    .sort((a, b) => a[2].ok / a[2].n - b[2].ok / b[2].n).slice(0, 5);
  const vistas = LICOES.filter(l => P.estado.licoes[l.id]);
  desenhar(`${barra('inicio')}<h1>Seu progresso</h1>
    <h2>Últimos sete dias</h2>
    <div class="dias">${dias.map(d => { const x = P.estado.dias[P.hoje(d)]; const m = x ? Math.max(1, Math.round(x.seg / 60)) : 0;
      return `<div class="${m ? 'feito' : ''}"><b>${m || '–'}</b>${['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'][d.getDay()]}</div>`; }).join('')}</div>
    <p class="suave">Minutos por dia. No total, ${Math.round(tempo / 60)} minutos de treino.</p>
    ${vistas.length ? `<h2>Lições praticadas</h2><ul class="linhas">${vistas.map(l => `<li><span>${l.titulo}</span><span class="suave">${P.dominada(l.id) ? 'aprendida' : `${P.acertosRecentes(l.id)} de ${P.META.acertos}`}</span><div class="trilho"><i style="width:${Math.min(100, P.acertosRecentes(l.id) / P.META.acertos * 100)}%"></i></div></li>`).join('')}</ul>`
      : '<div class="nota"><p>Ainda não há respostas. Faça um treino na tela e ele aparece aqui.</p></div>'}
    ${fracos.length ? `<h2>Pontos para reforçar</h2><ul class="linhas">${fracos.map(([l, it, s]) => {
      const q = criarPergunta(l.id, sorteio(1), { tons: [0], item: it });
      return `<li><span>${l.opcoes(cfg().estilo).find(o => o.id === q.resposta).rotulo}</span><span class="suave">${Math.round(s.ok / s.n * 100)}% de acerto</span><span class="suave">${l.titulo}</span></li>`; }).join('')}</ul>` : ''}
    <h2>Levar para outro aparelho</h2>
    <p>O progresso fica salvo só neste aparelho. Copie o texto, mande para você mesmo e cole no outro.</p>
    <div class="pilha"><button class="b" id="copiar">Copiar meu progresso</button></div>
    <label class="rotulo" for="colar">Colar um progresso copiado</label><textarea id="colar" spellcheck="false"></textarea>
    <div class="pilha"><button class="b" id="trazer">Usar este progresso</button><button class="leve" id="apagar">Apagar meu progresso</button></div>`);
  $('#copiar').addEventListener('click', async () => {
    const txt = JSON.stringify(P.estado);
    try { await navigator.clipboard.writeText(txt); avisar('Copiado.'); }
    catch { $('#colar').value = txt; $('#colar').select(); avisar('Copie o texto que apareceu no campo.'); }
  });
  $('#trazer').addEventListener('click', () => {
    let e = null; try { e = P.conferir(JSON.parse($('#colar').value)); } catch { /* texto que não é progresso */ }
    if (!e) return avisar('Esse texto não é um progresso copiado daqui.');
    P.trocar(e); progresso(); avisar('Progresso carregado.');
  });
  duasVezes($('#apagar'), 'Toque de novo para apagar tudo', () => { P.zerar(); progresso(); avisar('Progresso apagado.'); });
}
function duasVezes(b, txt, f) {
  const antes = b.textContent; let armado = false;
  b.addEventListener('click', () => { if (armado) return f(); armado = true; b.textContent = txt; setTimeout(() => { armado = false; b.textContent = antes; }, 4000); });
}

// ---------- ajustes ----------
function opcoes() {
  desenhar(`${barra('inicio')}<h1>Ajustes</h1>
    ${seletorDeInstrumento()}
    ${ligaDificil()}${liga('umToque', 'Responder com um toque, sem confirmar')}
    ${escolhas('tons', 'Tons usados nos treinos', TONS.maior.map((t, i) => [i, nn(nota(t))]), cfg().tons, 'checkbox')}
    <div class="escolhas"><button class="b" data-tons="0">Só ${nn(nota('C'))}</button><button class="b" data-tons="0,7,5">Três fáceis</button><button class="b" data-tons="${TONS.maior.map((_, i) => i)}">Todos os 12</button></div>
    ${escolhas('estilo', 'Nome das notas', [['nomes', 'Dó, Ré, Mi'], ['cifras', 'C, D, E']], cfg().estilo)}
    ${liga('teclado', 'Mostrar o instrumento durante o treino')}${liga('desafio', 'Desafio: achar a nota no instrumento depois de responder')}${liga('nomesTeclas', 'Mostrar o nome das notas')}
    ${caixaMidi()}
    ${escolhas('perguntas', 'Perguntas por treino', [5, 10, 20, 30].map(n => [n, n]), cfg().perguntas)}
    ${volumes()}<button class="b" id="provar">Testar o volume</button>
    <h2>Mãos livres</h2>${camposMaos()}`);
  ligarCampos();
  ligarMidi();
  $$('[name=estilo]').forEach(i => i.addEventListener('change', opcoes));
  ligarInstrumento(() => { const y = scrollY; opcoes(); scrollTo(0, y); });
  $$('[data-tons]').forEach(b => b.addEventListener('click', () => { cfg().tons = b.dataset.tons.split(',').map(Number); P.salvar(); opcoes(); }));
  $('#provar').addEventListener('click', e => { const q = criarPergunta('maior-menor', sorteio(2), { tons: [0], item: 'maior:0' });
    tocar([...q.som, { t: 2.4, id: 'ac.C.maior' }], e.currentTarget); });
}

// ---------- ajuda ----------
function ajuda() {
  desenhar(`${barra('inicio')}<h1>Ajuda</h1>
    <h2>Como treinar</h2>
    <p>Dez minutos por dia rendem mais do que uma hora no domingo. Tente cantar a resposta antes de conferir, mesmo baixinho, e depois procure a nota no seu instrumento. Se não tiver um por perto, use o da tela.</p>
    <button class="b largo" data-ir="dicas">Dicas para tocar de ouvido</button>
    <h2>Modo difícil</h2>
    <p>O Near não diz qual é o campo, e você escreve a resposta. Vale com ou sem acento, em cifra ou por extenso: “fá#”, “F#” e “fa sustenido” são iguais. Sem dizer se é maior ou menor, conta como maior.</p>
    <p>Nenhum exercício sozinho ensina a tocar de ouvido. Junte o treino com músicas simples que você já conhece de cabeça.</p>
    <h2>Teclado de verdade</h2>
    <p>Ligue o teclado por USB ou Bluetooth e toque em “Conectar um teclado (MIDI)”, na tela do instrumento. Funciona no Chrome, Edge e Firefox do computador e no Chrome do Android. O iPhone e o Safari não permitem.</p>
    <h2>Pontos</h2>
    <p>${COMO_PONTUA} Se marcar “Foi no chute”, a pergunta vale só 2. O ranking guarda as suas cinco melhores rodadas de cada lição, só neste aparelho.</p>
    <h2>Guardar na tela do celular</h2>
    <ul class="texto"><li><b>iPhone:</b> abra no Safari, toque em Compartilhar e depois em Adicionar à Tela de Início.</li>
    <li><b>Android:</b> abra no Chrome, toque nos três pontos e depois em Instalar app ou Adicionar à tela inicial.</li></ul>
    <p>Instalado, ele abre sem internet. Isso não garante o som com a tela apagada.</p>
    <h2>Tela apagada</h2>
    <p>O treino de mãos livres é um áudio só, para o celular tratá-lo como música. Mas quem manda é o aparelho, e alguns param o som para poupar bateria.</p>
    <ol><li>Comece o treino e espere o som tocar.</li><li>Apague a tela e escute por meio minuto.</li><li>Se parou, ligue “Manter a tela ligada” no treino e deixe o celular virado para baixo.</li><li>Outra saída é baixar o treino em áudio e ouvir no app de música.</li></ol>
    <p>No iPhone, se você pausar por mais de meio minuto com a tela apagada, talvez precise abrir o site para continuar.</p>
    <p>Os botões de volume só mudam o volume. Em muitos fones, o botão de avançar pula para o próximo som.</p>
    <h2>Créditos</h2>
    <p>Piano: <a href="https://sfzinstruments.github.io/pianos/salamander" target="_blank" rel="noopener">Salamander Grand Piano</a>, de Alexander Holm, licença <a href="https://creativecommons.org/licenses/by/3.0/deed.pt-br" target="_blank" rel="noopener">CC BY 3.0</a>. As gravações foram encurtadas, convertidas e igualadas em volume.</p>
    <p>Outros instrumentos: FluidR3, de Frank Wen, licença <a href="https://creativecommons.org/licenses/by/3.0/deed.pt-br" target="_blank" rel="noopener">CC BY 3.0</a>. Afinados, encurtados e igualados em volume. Cavaquinho e ukulele usam sons de violão.</p>
    <p>Voz: feita por computador com <a href="https://github.com/hexgrad/kokoro" target="_blank" rel="noopener">Kokoro</a>, licença Apache 2.0. Letras: Gabarito e Atkinson Hyperlegible Next, licença OFL.</p>
    <p>Hinos: músicas em domínio público, conferidas nas partituras do <a href="http://openhymnal.org" target="_blank" rel="noopener">Open Hymnal Project</a>. Os acordes foram simplificados para o treino. Vozes: coro da FluidR3, de Frank Wen, licença <a href="https://creativecommons.org/licenses/by/3.0/deed.pt-br" target="_blank" rel="noopener">CC BY 3.0</a>, afinadas e encurtadas para este site.</p>`);
}

// ---------- dicas ----------
function dicas() {
  const i = inst();
  desenhar(`${barra('inicio')}<h1>Tocar de ouvido</h1>
    <p>Dez a quinze minutos por dia: dois cantando, uns oito nas lições e o resto em uma música de verdade.</p>
    <h2>Tirar uma música, passo a passo</h2>
    <ol class="passos">${PASSOS.map(([t, d]) => `<li><b>${t}.</b> ${d}</li>`).join('')}</ol>
    <button class="b forte largo" data-ir="hinos">Praticar com um hino</button>
    <details class="mais"><summary>Caminho de oito semanas</summary><p class="suave">É uma sugestão. Fique mais tempo onde precisar.</p>${CAMINHO.map(([s, ls, a]) => `<div class="semana"><b>${s}</b><p>${a}</p><div class="amostras">${ls.map(x => `<button class="b" data-ir="licao-${x}">${licaoPorId(x).titulo}</button>`).join('')}</div></div>`).join('')}</details>
    <details class="mais"><summary>Dez dicas curtas</summary><ul class="texto">${DICAS.map(d => `<li>${d}</li>`).join('')}</ul></details>
    <details class="mais"><summary>Dicas para ${i.nome.toLowerCase()}</summary><ul class="texto">${i.dicas.map(d => `<li>${d}</li>`).join('')}</ul></details>`);
}

// ---------- caminhos ----------
const existe = id => !id || TODAS_AS_LICOES.some(l => l.id === id);
function rota() {
  sair(); sair = () => S.calar();
  dormir();
  document.body.classList.remove('com-teclado');
  const h = location.hash.slice(1);
  const [, nome, id] = h.match(/^(\w+)-?(.*)$/) ?? [];
  const telas = { licao, treino: i => treino(i, false), revelar: i => treino(i, true), maos: i => (i === 'meus-campos' ? campos() : maos(i)), progresso, opcoes, ajuda, hinos, campos, dicas, teclado: tecladoLivre };
  if (!telas[nome] || !existe(id) || (nome === 'licao' && (!id || id === 'meus-campos'))) inicio(); else telas[nome](id || undefined);
}

P.abrir();
if (cfg().midi && Midi.existe()) Midi.conectar().catch(() => {});
document.addEventListener('click', e => {
  S.destravar();
  const b = e.target.closest('[data-ir]');
  if (b) ir(b.dataset.ir);
}, true);
addEventListener('hashchange', () => { rota(); tela.focus({ preventScroll: true }); });
addEventListener('pagehide', P.salvar);
rota();
if ('serviceWorker' in navigator && location.protocol === 'https:' && !window.claude) {
  // Chegou versão nova: recarrega sozinho, mas nunca no meio de um treino.
  let nova = false;
  const atualizar = () => {
    if (!nova || !S.audio.paused || /^(treino|revelar|maos|campos)/.test(location.hash.slice(1))) return;
    nova = false;
    P.salvar();
    location.reload();
  };
  if (navigator.serviceWorker.controller) navigator.serviceWorker.addEventListener('controllerchange', () => { nova = true; atualizar(); });
  addEventListener('hashchange', atualizar);
  navigator.serviceWorker.register('sw.js').then(r => document.addEventListener('visibilitychange', () => { if (!document.hidden) r.update().catch(() => {}); })).catch(() => {});
}
