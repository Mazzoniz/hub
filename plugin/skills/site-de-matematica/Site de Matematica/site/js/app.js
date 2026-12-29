// Telas do site.
import { HABS, habPorId, PROVAS } from './conteudo.js';
import { MODELOS, gerar } from './questoes.js';
import * as A from './aprende.js';
import { texto, tex, esc } from './formula.js';
import { ler, fr, mostra, decimal } from './conta.js';
import { montarMexe } from './mexe.js';
import { VISUAL, imagem } from './visual.js';
import { NIVEIS, habsDe, nivelDe } from './niveis.js';
import * as palco from './palco.js';

const CHAVE = 'degrau.v1';
const tela = document.getElementById('tela'), abas = document.getElementById('abas'), resumo = document.getElementById('resumo');
const agora = () => Date.now();
let salvou = true;

function abrir() { try { return A.validar(JSON.parse(localStorage.getItem(CHAVE))) || A.novo(); } catch { return A.novo(); } }
let est = abrir();
function salvar() { try { localStorage.setItem(CHAVE, JSON.stringify(est)); salvou = true; } catch { salvou = false; } }

const semente = () => { est.conta += 1; return (est.conta * 2654435 + (agora() % 1e6)) % 2147483647; };
const FORMATO = Object.fromEntries(Object.entries(MODELOS).map(([h, ms]) => [h, Object.fromEntries(Object.keys(ms).map(m => [m, gerar(h, m, 1).tipo]))]));
const NOME_ST = { nova: '', praticando: 'praticando', provavel: 'parece que já sabe', aprendida: 'aprendida', firme: 'firme' };
const $id = i => document.getElementById(i);
const $ = s => tela.querySelector(s);
const plural = (n, um, mais) => `${n} ${n === 1 ? um : mais}`;

// cor: chave de VISUAL que pinta a tela
function mostrar(html, estudando = false, foco, cor = 'inicio') {
  palco.desligar(); const v = VISUAL[cor] || VISUAL.inicio, b = document.body;
  b.className = estudando ? 'estudando' : ''; b.style.setProperty('--cor', v.cor); b.style.setProperty('--tc', v.tc);
  document.querySelectorAll('meta[name=theme-color]').forEach(m => m.content = v.cor);
  tela.innerHTML = html; scrollTo(0, 0);
  const n = A.feitasNaSemana(est, agora()); resumo.textContent = `${Math.min(n, 99)} de ${est.meta} missões na semana`;
  if (foco !== false) (foco ? $(foco) : tela)?.focus({ preventScroll: true });
}
const foto = (id, classe = '') => `<img class="${classe}" src="${imagem(id)}" alt="" width="480" height="480">`;
const ao = (s, f) => tela.querySelectorAll(s).forEach(b => b.addEventListener('click', () => f(b)));

/* ---------- Níveis, módulos e degraus ---------- */
// Quatro marcas: os acertos que faltam para completar o degrau
function marcas(id) {
  const x = est.hab[id], st = x?.st || 'nova', n = A.sabe(est, id) ? 4 : Math.min(4, (x?.t || []).slice(-5).filter(t => t.ok).length);
  return `<span class="marcas ${st}" aria-hidden="true">${[0, 1, 2, 3].map(i => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span><span>${NOME_ST[st] || 'novo'}</span>`;
}
const feitos = l => l.filter(id => A.sabe(est, id)).length;
const degraus = n => plural(n, 'degrau', 'degraus');
// Primeira tela: os seis níveis de uma vez
function mapa() {
  const p = A.proximo(est, agora()), comecou = Object.keys(est.hab).length > 0;
  const aviso = p.tipo === 'revisao' ? ['Hora de lembrar', `Rever ${degraus(p.habs.length)}`] : !comecou ? ['Por onde começar?', 'Fazer o teste'] : null;
  mostrar(`${aviso ? `<div class="chamada"><strong>${aviso[0]}</strong><button class="principal" id="ch">${aviso[1]}</button></div>` : ''}
    <h1 class="oculto">Níveis</h1><ol class="niveis">${NIVEIS.map((n, i) => { const v = VISUAL['n_' + n.id], hs = habsDe(n), f = feitos(hs), aqui = comecou && p.id && nivelDe[p.id] === i;
    return `<li><button data-n="${n.id}" style="--cor:${v.cor};--tc:${v.tc}"><span><small>Nível ${i + 1}${aqui ? '<b>você está aqui</b>' : ''}</small><strong>${esc(n.nome)}</strong><small>${hs.length ? `${plural(n.mods.length, 'módulo', 'módulos')}, ${f ? `${f} de ${degraus(hs.length)}` : degraus(hs.length)}` : 'treinos e simulado'}</small></span>${foto('n_' + n.id)}</button></li>`; }).join('')}</ol>`, false, false);
  ao('[data-n]', b => { location.hash = b.dataset.n; });
  ao('#ch', () => p.tipo === 'revisao' ? revisar(p.habs) : diagnostico(0));
}
// Um nível: os módulos dele, com todos os degraus
function nivel(k) {
  const n = NIVEIS[k], v = 'n_' + n.id, hs = habsDe(n), prox = hs.find(id => !A.sabe(est, id)), algum = hs.some(id => est.hab[id]); let c = 0;
  const abre = id => { onde = id; location.hash = 'em-' + n.id; };
  mostrar(`<div class="barra-topo"><a class="simples" href="#mapa">Todos os níveis</a></div><div class="alto nivel"><h1>${esc(n.nome)}</h1>${foto(v)}<p>${esc(n.d)}</p>
    ${n.treino ? '<button class="principal" id="te">Treinar 5 problemas</button><button class="segundo" id="sm">Misturar 10 questões dos níveis 1 a 3</button>'
      : `<button class="principal" id="ir">${prox ? `${algum ? 'Continuar' : 'Começar'}: ${esc(habPorId[prox].nome)}` : 'Praticar este nível'}</button>${algum ? '' : '<button class="segundo" id="ts">Já sei um pouco, quero um teste</button>'}`}${n.id === 'ita' ? '<a class="segundo" href="#provas">Questões baseadas na prova do ITA</a>' : ''}</div>
    ${n.mods.map((m, i) => `<section class="modulo"><h2>${/^[IV]+\./.test(m.nome) ? '' : `<span>${i + 1}</span>`}${esc(m.nome)}</h2><ol class="faixas">${m.habs.map(id => `<li><button data-h="${id}" style="--cor:${VISUAL[id].cor};--tc:${VISUAL[id].tc}"><span><strong>${esc(habPorId[id].nome)}</strong><span class="onde"><b>${++c}</b>${marcas(id)}</span></span>${foto(id)}</button></li>`).join('')}</ol></section>`).join('')}`, false, false, v);
  ao('[data-h]', b => abre(b.dataset.h)); ao('#ir', () => abre(prox || hs[0])); ao('#ts', () => diagnostico(k)); ao('#te', treinoEnem); ao('#sm', simulado);
}
// Os degraus de um nível, um por tela
function feed(k) {
  const n = NIVEIS[k], hs = habsDe(n), p = hs.find(id => !A.sabe(est, id));
  const itens = hs.map((id, i) => {
    const x = est.hab[id], st = x?.st || 'nova', comecou = x?.visto || st !== 'nova';
    return { id, obj: VISUAL[id].obj || id, n: i + 1, mod: n.mods.find(m => m.habs.includes(id)).nome, l: VISUAL[id].l, d: VISUAL[id].d, b: !comecou ? 'Começar' : A.sabe(est, id) ? 'Praticar' : 'Continuar', vai: () => comecou ? praticar(id) : p === id || !A.faltaAntes(est, id).length ? aula(id) : habilidade(id) };
  });
  mostrar(itens.map((t, i) => `<section class="item" data-i="${i}" style="--cor:${VISUAL[t.id].cor};--tc:${VISUAL[t.id].tc}">
    <h2 aria-label="${esc(t.l.join(' '))}">${t.l.map(x => `<span>${esc(x)}</span>`).join('')}</h2>${foto(t.id, 'obj')}
    <button class="leg" aria-live="polite">${texto(VISUAL[t.id].leg[0])}</button>
    <div class="pe"><p class="onde"><b>${t.n} de ${hs.length}, ${esc(t.mod)}</b>${marcas(t.id).replace('<span>novo</span>', '')}</p><p>${esc(t.d)}</p>
      <div class="acoes"><button class="principal vai">${esc(t.b)}</button><button class="redondo det" aria-label="Aula e detalhes deste degrau"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.500c3-1.200 5.500-1 8 1 2.500-2 5-2.200 8-1v13c-3-1.200-5.500-1-8 1-2.500-2-5-2.200-8-1zM12 6.500v13"/></svg></button></div></div>
    </section>`).join(''), false, false);
  document.body.classList.add('feed'); $id('lista').href = '#' + n.id; ajustarNomes();
  const secs = [...tela.querySelectorAll('.item')];
  ao('.vai', b => { const t = itens[b.closest('.item').dataset.i]; onde = t.id; t.vai(); });
  ao('.det', b => { const t = itens[b.closest('.item').dataset.i]; onde = t.id; habilidade(t.id); });
  secs.forEach((el, i) => {
    const t = itens[i], leg = el.querySelector('.leg'); let x0 = null, y0, mx = 0, k = 0;
    const troca = () => { k = 1 - k; leg.innerHTML = texto(VISUAL[t.id].leg[k]); palco.mudar(t.id, k); };
    leg.addEventListener('click', troca);
    el.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; x0 = e.clientX; y0 = e.clientY; mx = 0; });
    el.addEventListener('pointermove', e => { if (x0 === null) return; const d = e.clientX - x0; x0 = e.clientX; mx += Math.abs(d) + Math.abs(e.clientY - y0); y0 = e.clientY; palco.girar(t.id, d); });
    const solta = toque => { if (x0 === null) return; x0 = null; palco.girar(t.id, 0, true); if (toque && mx < 8) troca(); };
    el.addEventListener('pointerup', () => solta(true)); el.addEventListener('pointercancel', () => solta(false)); el.addEventListener('pointerleave', () => solta(false));
  });
  const alvo = Math.max(0, itens.findIndex(t => t.id === (onde && A.sabe(est, onde) && acabou === onde ? hs[hs.indexOf(onde) + 1] || onde : onde || p))); onde = acabou = null;
  document.documentElement.style.scrollBehavior = 'auto'; secs[alvo].scrollIntoView();
  palco.ligar(secs.map((el, i) => ({ id: itens[i].id, obj: itens[i].obj, el })));
}
let onde = null, acabou = null;
// O topo e as abas usam a cor do assunto que está na tela
addEventListener('scroll', () => {
  if (!document.body.classList.contains('feed')) return;
  const s = tela.children[Math.round(scrollY / innerHeight)]; if (!s) return;
  for (const c of ['--cor', '--tc']) document.body.style.setProperty(c, s.style.getPropertyValue(c));
  document.querySelector('meta[name=theme-color]').content = s.style.getPropertyValue('--cor');
}, { passive: true });
// O nome ocupa a largura toda, sem passar da tela
function ajustarNomes() {
  tela.querySelectorAll('.item h2').forEach(h => {
    h.style.fontSize = '100px'; const w = Math.max(...[...h.children].map(x => x.offsetWidth));
    h.style.fontSize = Math.min(104, (Math.min(innerWidth, 560) - 32) / w * 100, innerHeight * .115) + 'px';
    // o objeto fica entre o nome e a legenda
    const s = h.parentElement, a = h.offsetTop + h.offsetHeight - 6, b = s.querySelector('.leg').offsetTop - 4;
    s._y = (a + b) / 2; s._h = b - a; s.style.setProperty('--y', s._y + 'px'); s.style.setProperty('--h', s._h / .86 + 'px');
  });
}
addEventListener('resize', ajustarNomes); document.fonts?.ready.then(ajustarNomes);
const EXPLICA_ST = {
  nova: 'Você ainda não começou este degrau.', praticando: 'Para completar: 4 acertos nas últimas 5, sem dica, digitando e escolhendo.',
  provavel: 'Você acertou no teste inicial. A revisão vai confirmar.', aprendida: 'Aprendida. Fica firme quando você acertar de novo depois de uma semana.', firme: 'Firme: você lembrou depois de uma semana.',
};
function habilidade(id) {
  const h = habPorId[id], st = est.hab[id]?.st || 'nova', falta = A.faltaAntes(est, id);
  mostrar(`<div class="barra-topo"><button class="simples" id="volta">Voltar</button></div><div class="alto"><h1>${esc(h.nome)}</h1>${foto(id, 'media')}</div>
    <div class="folha"><p>${EXPLICA_ST[st]}</p>
    ${falta.length ? `<p class="aviso">Este degrau usa <strong>${falta.map(f => esc(habPorId[f].nome)).join('</strong> e <strong>')}</strong>. Vale passar por lá antes, mas você pode tentar.</p>` : ''}
    <button class="principal" id="a">${st === 'nova' ? 'Começar a aula' : 'Praticar'}</button><button class="segundo" id="b">${st === 'nova' ? 'Já sei, quero praticar' : 'Ver a aula de novo'}</button>
    ${h.bncc.length ? `<p class="fonte">Habilidade da BNCC: ${h.bncc.join(', ')}</p>` : ''}</div>`, true, undefined, id);
  ao('#volta', ir); ao('#a', () => st === 'nova' ? aula(id) : praticar(id)); ao('#b', () => st === 'nova' ? praticar(id) : aula(id));
}

/* ---------- Moldura do estudo ---------- */
const topo = (rot, i, n) => `<div class="barra-topo"><button class="simples" id="sair">Sair</button><progress max="${n}" value="${i}" aria-label="${esc(rot)}"></progress><span class="suave">${i}/${n}</span></div>`;

/* ---------- Aula ---------- */
function aula(id) {
  const h = habPorId[id]; let p = 0;
  const partes = [
    () => {
      mostrar(`${topo('Aula', 1, 3)}<div class="alto"><h1>${esc(h.nome)}</h1>${foto(id, 'media')}</div><div class="folha"><div class="texto">${h.aula.map(t => `<p>${texto(t)}</p>`).join('')}</div>${h.brinca ? '<div class="mexe"></div>' : ''}<button class="principal" id="vai">Ver um exemplo</button></div>`, true, undefined, id);
      if (h.brinca) montarMexe($('.mexe'), h.brinca, h.mexa);
    },
    () => {
      let k = 0; const e = h.exemplo;
      mostrar(`${topo('Aula', 2, 3)}<div class="alto"><h1>Exemplo</h1><p class="enun">${texto(e.enun)}</p></div><div class="folha"><ol class="passos" aria-live="polite"></ol><button class="principal" id="mais">Mostrar o primeiro passo</button><button class="principal" id="vai" hidden>Agora é comigo</button></div>`, true, undefined, id);
      ao('#mais', b => {
        const [t, q] = e.passos[k++], li = document.createElement('li'); li.innerHTML = `${texto(t)}<small>${texto(q)}</small>`; $('.passos').append(li);
        b.textContent = 'Mostrar o próximo passo'; if (k === e.passos.length) { b.hidden = true; $('#vai').hidden = false; $('#vai').focus({ preventScroll: true }); }
      });
    },
    () => {
      const c = h.completar, resp = Array.isArray(c.resp) ? fr(...c.resp) : fr(c.resp);
      est.diag = true; est.nivel = nivelDe[id]; A.doHab(est, id).visto = true; salvar();
      const q = { id: 'completar', tipo: 'digitar', enun: `${c.enun}`, passosDados: c.passos, pede: c.pede, resp, irredutivel: c.irredutivel, pct: c.pct, unid: c.unid, dicas: ['Leia os passos já feitos. Eles param logo antes do fim.', 'Volte ao exemplo: qual foi o último passo dele?'], passos: [...c.passos, `Resposta: ${c.unid === 'R$' ? 'R$ ' : ''}${mostra(resp)}${c.unid && c.unid !== 'R$' ? (c.unid === '%' ? '%' : ' ' + c.unid) : ''}.`], erros: [] };
      questao(q, { cor: id, topo: topo('Aula', 3, 3), titulo: 'Complete o exemplo', botao: 'Ir para a prática', fim: () => praticar(id) });
    }];
  const abre = () => { partes[p](); ao('#sair', ir); ao('#vai', () => { p++; abre(); }); };
  abre();
}

/* ---------- Questão ---------- */
// fim({ ok: de primeira e sem dica, certo, dicas })
function questao(q, o) {
  let dicas = 0, tent = 0, acabou = false, marcada = null;
  const op = q.tipo === 'escolher';
  mostrar(`${o.topo}<div class="alto">
    ${o.titulo ? `<h2>${esc(o.titulo)}</h2>` : ''}
    <div class="enun" tabindex="-1">${texto(q.enun)}</div>
    ${q.formula ? `<div class="formula">${tex(q.formula)}</div>` : ''}${q.fig ? `<div class="quadro">${q.fig}</div>` : ''}</div><div class="folha">
    ${q.passosDados ? `<ol class="passos">${q.passosDados.map(t => `<li>${texto(t)}</li>`).join('')}</ol><p><strong>${texto(q.pede)}</strong></p>` : ''}
    ${op ? `<div class="ops" role="group" aria-label="Alternativas">${q.ops.map((x, i) => `<button class="op" data-i="${i}" aria-pressed="false"><span>${texto(x.t)}</span></button>`).join('')}</div>`
      : `<form id="f"><div class="campo-resp"><input id="r" inputmode="none" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="16" aria-label="Sua resposta${q.unid ? ` (${q.unid})` : ''}" placeholder="Resposta"><span class="previa" aria-hidden="true">${esc(q.unid || '')}</span></div></form>
         <div class="teclas">${['7', '8', '9', '⌫', '4', '5', '6', '/', '1', '2', '3', ',', '0', '−', '%', 'Limpar'].map(t => `<button type="button" data-t="${t}" ${{ '⌫': 'aria-label="Apagar"', '/': 'aria-label="Barra de fração"', ',': 'aria-label="Vírgula"', '−': 'aria-label="Sinal de menos"' }[t] || ''}>${t}</button>`).join('')}</div>`}
    <div id="dicas" aria-live="polite" style="display:grid;gap:10px"></div><div id="ret" aria-live="polite"></div>
    <button class="principal" id="ok" disabled>Conferir</button>
    <div class="fila" id="ajuda">${o.teste ? '<button class="segundo" id="ns">Não sei</button>' : '<button class="segundo" id="dica">Preciso de uma dica</button><button class="simples" id="ver" hidden>Ver a solução</button>'}</div>
    ${q.link ? `<p class="fonte">Baseada na questão ${q.n} de Matemática, ${esc(q.nome)}. Enunciado reescrito. <a href="${q.link}" target="_blank" rel="noopener">Abrir a prova original</a></p>` : ''}
    ${q.matriz ? `<p class="fonte">Questão criada para este site. Habilidade ${q.matriz} da Matriz de Referência do Enem (Inep).</p>` : ''}
  </div>`, true, '.enun', o.cor || q.hab);
  const ok = $('#ok'), ret = $('#ret'), r = $('#r');
  const limpaRet = () => { if (!acabou) ret.innerHTML = ''; };
  function digitou() {
    limpaRet(); ok.disabled = !r.value.trim();
    const l = ler(r.value), m = r.value.replace('−', '-').match(/^(-?\d+)\/(\d+)$/);
    $('.previa').innerHTML = l && m ? tex(`\\frac{${m[1]}}{${m[2]}}`) + (q.unid ? ' ' + esc(q.unid) : '') : esc(q.unid || '');
  }
  if (op) ao('.op', b => {
    if (acabou || b.classList.contains('nao')) return;
    limpaRet(); marcada = +b.dataset.i; tela.querySelectorAll('.op').forEach(x => x.setAttribute('aria-pressed', x === b)); ok.disabled = false;
  });
  else {
    r.addEventListener('input', digitou);
    $('#f').addEventListener('submit', e => { e.preventDefault(); if (!ok.disabled) ok.click(); });
    ao('.teclas button', b => { if (acabou) return; const t = b.dataset.t; r.value = t === 'Limpar' ? '' : t === '⌫' ? r.value.slice(0, -1) : (r.value + t).slice(0, 16); digitou(); });
  }
  const solucao = () => `<ol class="passos">${q.passos.map(t => `<li>${texto(t)}</li>`).join('')}</ol>${q.reconhecer ? `<p><strong>Como reconhecer:</strong> ${texto(q.reconhecer)}</p>` : ''}`;
  function encerra(certo, html) {
    acabou = true; ret.innerHTML = html;
    if (op) tela.querySelectorAll('.op').forEach((b, i) => { b.disabled = true; if (q.ops[i].ok) { b.classList.add('sim'); b.insertAdjacentHTML('beforeend', '<em>Certa</em>'); } });
    else { r.readOnly = true; $('.teclas').hidden = true; }
    $('#ajuda').hidden = true; ok.disabled = false; ok.textContent = o.botao || 'Continuar'; ok.focus({ preventScroll: true }); ret.scrollIntoView({ block: 'nearest' });
    ok.onclick = () => o.fim({ ok: certo && tent === 1 && dicas === 0, certo, dicas });
  }
  ok.onclick = () => {
    const c = op ? { ok: !!q.ops[marcada].ok, msg: q.ops[marcada].msg } : A.corrigir(q, r.value);
    if (c.nada || c.quase) { ret.innerHTML = `<div class="ret meio"><strong>${c.quase ? 'Quase lá' : 'Confira o que digitou'}</strong><p>${esc(c.nada || c.quase)}</p></div>`; return; }
    tent++;
    if (o.teste) return o.fim({ ok: c.ok, certo: c.ok });
    if (c.ok) return encerra(true, `<div class="ret sim"><strong>✓ Certo</strong>${tent > 1 || dicas ? '<p>Você corrigiu o caminho. Isso também é aprender.</p>' : ''}<details><summary>Ver a solução passo a passo</summary>${solucao()}</details>${q.reconhecer ? `<p><strong>Como reconhecer:</strong> ${texto(q.reconhecer)}</p>` : ''}</div>`);
    const msg = c.msg ? texto(c.msg) : dicas < q.dicas.length ? 'Releia a pergunta com calma. Uma dica pode ajudar.' : 'Refaça a conta seguindo as dicas.';
    if (tent >= 2) return encerra(false, `<div class="ret nao"><strong>✕ Ainda não</strong>${c.msg ? `<p>${texto(c.msg)}</p>` : ''}<p>Veja um caminho:</p>${solucao()}</div>`);
    if (op) { const b = tela.querySelectorAll('.op')[marcada]; b.classList.add('nao'); b.setAttribute('aria-pressed', 'false'); b.insertAdjacentHTML('beforeend', '<em>✕ Não é esta</em>'); marcada = null; ok.disabled = true; }
    ret.innerHTML = `<div class="ret nao"><strong>✕ Ainda não</strong><p>${msg}</p><p>Tente mais uma vez.</p></div>`; $('#ver').hidden = false; ret.scrollIntoView({ block: 'nearest' });
  };
  ao('#dica', b => {
    $('#dicas').insertAdjacentHTML('beforeend', `<p class="dica">${texto(q.dicas[dicas++])}</p>`);
    b.textContent = 'Mais uma dica'; if (dicas === q.dicas.length) { b.hidden = true; $('#ver').hidden = false; }
  });
  ao('#ver', () => { tent = Math.max(tent, 1); encerra(false, `<div class="ret meio"><strong>Um caminho possível</strong>${solucao()}</div>`); });
  ao('#ns', () => o.fim({ ok: false, certo: false }));
  ao('#sair', ir);
}

function anotarErro(q) {
  if (!q.modelo) return;
  est.erros = est.erros.filter(x => !(x.hab === q.hab && x.modelo === q.modelo));
  est.erros.unshift({ hab: q.hab, modelo: q.modelo, semente: q.semente, d: agora() }); est.erros = est.erros.slice(0, 60);
}
function pontuar(r, revisao) { const p = r.ok ? (revisao ? 15 : 10) : r.certo ? 5 : 0; est.pontos += p; return p; }

/* ---------- Teste inicial ---------- */
function diagnostico(k) {
  const l = habsDe(NIVEIS[k]), certos = []; let i = 0, seguidas = 0;
  const abre = () => {
    const id = l[i], ms = Object.keys(MODELOS[id]).filter(m => FORMATO[id][m] === 'digitar');
    questao(gerar(id, ms[est.conta % ms.length], semente()), {
      teste: true, topo: topo('Teste', i + 1, l.length), fim: r => {
        if (r.ok) { certos.push(id); seguidas = 0; } else seguidas++;
        if (++i >= l.length || seguidas >= 3) return fecha(); abre();
      },
    });
  };
  const fecha = () => {
    A.aplicarDiagnostico(est, certos, agora()); est.nivel = k; est.missoes.push(agora()); salvar();
    const p = l.find(id => !A.sabe(est, id));
    mostrar(`<div class="fim">${foto(p || 'inicio', 'media salta')}<h1>${p ? `Comece por: ${esc(habPorId[p].nome)}` : 'Você já conhece este nível'}</h1>
      <p>${certos.length ? `Você acertou ${plural(certos.length, 'pergunta', 'perguntas')}. Esses degraus já aparecem marcados, e uma revisão em 2 dias vai confirmar.` : 'Vamos construir desde o começo, sem pressa.'}</p>
      <p>Este resultado é só um começo: ele muda conforme você pratica.</p><button class="principal" id="v">Ver os módulos</button></div>`, true, undefined, p);
    ao('#v', () => { location.hash === '#' + NIVEIS[k].id ? ir() : location.hash = NIVEIS[k].id; });
  };
  abre();
}

/* ---------- Prática, revisão e treinos ---------- */
function resultado(titulo, frase, acertos, total, pts, cor = 'inicio', festa = false) {
  est.missoes.push(agora()); est.missoes = est.missoes.slice(-400); salvar();
  const n = A.feitasNaSemana(est, agora());
  mostrar(`<div class="fim">${festa ? `<div class="festa" aria-hidden="true">${Array.from({ length: 18 }, (_, i) => `<i style="--x:${(i * 37) % 100}%;--q:${i % 6};--g:${(i * 53) % 360}deg"></i>`).join('')}</div>` : ''}${foto(cor, 'media salta')}
    <p class="placar"><span>${acertos} de ${total}</span> ${total === 1 ? 'certa' : 'certas'} de primeira e sem dica</p><h1>${esc(titulo)}</h1><p>${esc(frase)}</p>
    <p>+${pts} pontos. ${n >= est.meta ? `Meta da semana cumprida: ${plural(n, 'missão', 'missões')}.` : `Missões na semana: ${n} de ${est.meta}.`}</p>
    ${salvou ? '' : '<p class="aviso">Este navegador não deixou salvar o progresso. Se a página fechar, ele se perde.</p>'}
    <p>Bom ponto para parar. Se quiser seguir, o próximo passo já está esperando.</p>
    <button class="principal" id="v">Continuar</button></div>`, true, undefined, cor);
  ao('#v', ir);
}
function praticar(id) {
  const usados = [], jaSabia = ['aprendida', 'firme'].includes(est.hab[id]?.st); let i = 0, certas = 0, pts = 0;
  const max = jaSabia ? 5 : 8;
  est.diag = true; A.doHab(est, id).visto = true; salvar();
  const abre = () => {
    const m = A.escolherModelo(id, usados, FORMATO[id]); usados.push(m);
    const q = gerar(id, m, semente());
    questao(q, { topo: topo('Prática', i + 1, max), fim: r => {
      i++; if (r.ok) certas++; else anotarErro(q); pts += pontuar(r);
      A.registrar(est, id, { ok: r.ok, f: q.tipo }, agora()); salvar();
      const pronto = !jaSabia && A.sabe(est, id) && est.hab[id].st !== 'provavel';
      if (pronto) acabou = id;
      if (pronto) return resultado(`Degrau completo: ${habPorId[id].nome}`, 'Você mostrou que sabe, de dois jeitos diferentes. A primeira revisão é em 2 dias.', certas, i, pts, id, true);
      if (i >= max) return resultado(jaSabia ? 'Prática feita' : 'Boa prática', jaSabia ? 'Praticar o que já sabe também conta.' : 'Este degrau ainda não fechou, e tudo bem. Reveja a aula ou volte outro dia.', certas, i, pts, id);
      abre();
    } });
  };
  abre();
}
function sequencia(rotulo, fila, cada, fim) {
  let i = 0, certas = 0, pts = 0;
  const abre = () => questao(fila[i], { topo: topo(rotulo, i + 1, fila.length), fim: r => {
    const q = fila[i]; i++; if (r.ok) certas++; else anotarErro(q); pts += pontuar(r, rotulo === 'Revisão'); cada?.(q, r); salvar();
    i < fila.length ? abre() : fim(certas, i, pts);
  } });
  abre();
}
function revisar(habs) {
  const l = habs.slice(0, 8), fila = l.map(id => { const ms = Object.keys(MODELOS[id]); return gerar(id, ms[Math.floor(Math.random() * ms.length)], semente()); });
  for (let i = fila.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [fila[i], fila[j]] = [fila[j], fila[i]]; }
  sequencia('Revisão', fila, (q, r) => A.registrar(est, q.hab, { ok: r.ok, f: q.tipo, revisao: true }, agora()),
    (c, n, p) => resultado('Revisão feita', c === n ? 'Você lembrou de tudo. A próxima revisão fica mais distante.' : 'O que escapou volta amanhã, com outra questão. Misturar assuntos é mais difícil, e é assim mesmo.', c, n, p));
}
function treinoEnem() {
  const ms = Object.keys(MODELOS.enem), ini = est.conta, fila = [0, 1, 2, 3, 4].map(k => gerar('enem', ms[(ini + k) % ms.length], semente()));
  sequencia('Treino', fila, null, (c, n, p) => resultado('Treino feito', 'São problemas com mais de um passo. Leia a solução dos que escaparam na aba Erros.', c, n, p, 'enem'));
}
// Dez questões de degraus diferentes dos três primeiros níveis
function simulado() {
  const l = NIVEIS.slice(0, 3).flatMap(habsDe); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
  const fila = l.slice(0, 10).map(id => { const ms = Object.keys(MODELOS[id]); return gerar(id, ms[Math.floor(Math.random() * ms.length)], semente()); });
  sequencia('Mistura', fila, null, (c, n, p) => resultado('Mistura feita', 'Trocar de assunto a cada questão é o que mais parece com a prova.', c, n, p, 'n_enem'));
}
function treinarErros() {
  const l = est.erros.slice(0, 6);
  sequencia('Erros', l.map(x => gerar(x.hab, x.modelo, semente())), (q, r) => { if (r.ok) est.erros = est.erros.filter(x => !(x.hab === q.hab && x.modelo === q.modelo)); },
    (c, n, p) => resultado('Erros revistos', c ? 'As que você acertou saíram da lista.' : 'Elas continuam na lista para outro dia.', c, n, p));
}

/* ---------- Provas ---------- */
function provas() {
  const lista = p => `<ul class="lista">${PROVAS.filter(q => q.prova === p).map(q => `<li><button data-q="${q.id}"><span>${esc(q.tema)}</span><small>${q.id in est.provas ? est.provas[q.id] ? '✓ resolvida' : 'tentar de novo' : 'questão ' + q.n}</small></button></li>`).join('')}</ul>`;
  const bloco = (id, nome, frase, corpo) => `<section class="bloco" style="--cor:${VISUAL[id].cor};--tc:${VISUAL[id].tc}"><div class="cab"><div><h2>${nome}</h2><p>${frase}</p></div>${foto(id)}</div>${corpo}</section>`;
  mostrar(`<h1 class="titulo">Provas</h1>
    ${bloco('enem', 'ENEM', 'Cinco problemas no estilo da prova, com dados que sobram e mais de um passo.', '<button class="principal" id="e">Treinar 5 problemas</button>')}
    ${bloco('ESA', 'ESA', 'Ensino médio, baseado na prova do concurso de 2024.', lista('ESA'))}
    ${bloco('ITA', 'ITA', 'Nível alto, baseado na 1ª fase de 2025. Aprenda a reconhecer cada tipo.', lista('ITA'))}`, false, false);
  ao('#e', treinoEnem);
  ao('[data-q]', b => { const q = PROVAS.find(x => x.id === b.dataset.q); questao(q, { cor: q.prova, topo: topo(q.prova, 1, 1), titulo: q.tema, botao: 'Voltar às provas', fim: r => { est.provas[q.id] = r.certo ? 1 : 0; pontuar(r); salvar(); ir(); } }); });
}

/* ---------- Erros ---------- */
function erros() {
  const nome = id => habPorId[id]?.nome || 'Estilo do ENEM';
  const itens = est.erros.slice(0, 30).map(x => gerar(x.hab, x.modelo, x.semente));
  mostrar(`<h1 class="titulo">Caderno de erros</h1><div class="folha">${itens.length ? `<p>Aqui fica o que ainda pede atenção. Ao acertar uma parecida, sem dica, ela sai da lista.</p><button class="principal" id="t">Treinar ${plural(Math.min(6, itens.length), 'questão parecida', 'questões parecidas')}</button>
    <ul class="lista">${itens.map(q => `<li><details><summary><strong style="--cor:${VISUAL[q.hab].cor}" class="etiqueta">${esc(nome(q.hab))}</strong> ${texto(q.enun.split('\n')[0])}</summary>${q.enun.includes('\n') ? `<p class="enun">${texto(q.enun.split('\n').slice(1).join('\n'))}</p>` : ''}${q.formula ? `<div class="formula">${tex(q.formula)}</div>` : ''}${q.fig || ''}<p><strong>Um caminho:</strong></p><ol class="passos">${q.passos.map(t => `<li>${texto(t)}</li>`).join('')}</ol></details></li>`).join('')}</ul>`
    : '<p>Nada por aqui ainda. Quando uma questão escapar, ela aparece com a solução, para você treinar uma parecida.</p>'}</div>`, false, false);
  ao('#t', treinarErros);
}

/* ---------- Progresso ---------- */
function progresso() {
  const n = A.feitasNaSemana(est, agora()), sabe = l => l.filter(id => ['aprendida', 'firme'].includes(est.hab[id]?.st)).length;
  const quando = h => { const x = est.hab[h.id]; if (!x || !A.sabe(est, h.id)) return ''; const d = Math.round((A.dia(x.prox) - A.dia(agora())) / A.DIA); return d <= 0 ? 'rever hoje' : d === 1 ? 'rever amanhã' : `rever em ${d} dias`; };
  mostrar(`<h1 class="titulo">Progresso</h1><div class="folha">
    <section class="texto"><h2>Esta semana</h2><div class="semana" role="img" aria-label="${n} de ${est.meta} missões feitas">${Array.from({ length: Math.max(est.meta, Math.min(n, 14)) }, (_, i) => `<i class="${i < n ? 'on' : ''}">${i < n ? '✓' : ''}</i>`).join('')}</div>
      <p>A meta recomeça toda segunda. Semana sem estudar não tira nada de você.</p>
      <div class="fila"><span>Missões por semana</span><span class="conta"><button id="me" aria-label="Diminuir a meta">−</button><strong aria-live="polite">${est.meta}</strong><button id="ma" aria-label="Aumentar a meta">+</button></span></div></section>
    <section class="texto"><h2>Degraus</h2><p><span class="grande">${sabe(HABS.map(h => h.id))} de ${HABS.length}</span><br>aprendidos. Você tem ${decimal(fr(est.pontos))} pontos.</p>
      <ul class="barras">${NIVEIS.filter(n => n.mods.length).map(n => { const l = habsDe(n), f = sabe(l); return `<li style="--cor:${VISUAL['n_' + n.id].cor}"><span>${esc(n.nome)}</span><small>${f} de ${l.length}</small><progress max="${l.length}" value="${f}" aria-label="${esc(n.nome)}"></progress></li>`; }).join('')}</ul>
      <ul class="lista">${HABS.filter(h => est.hab[h.id] && est.hab[h.id].st !== 'nova').map(h => `<li class="fila" style="justify-content:space-between;padding:10px 0"><span>${esc(h.nome)}</span><small>${[NOME_ST[est.hab[h.id].st], quando(h)].filter(Boolean).join(', ')}</small></li>`).join('')}</ul></section>
    <section class="texto"><h2>Cópia de segurança</h2><p>Seu progresso fica só neste navegador, sem cadastro. O navegador pode apagá-lo, principalmente no iPhone. Copie este código e guarde em um lugar seu, como uma mensagem para você.</p>
      <textarea id="cod" readonly aria-label="Código da cópia de segurança">${A.exportar(est)}</textarea><div class="fila"><button class="segundo" id="cop">Copiar o código</button><span id="copr" role="status"></span></div>
      <details><summary>Trazer de volta uma cópia</summary><div class="texto"><textarea id="ent" aria-label="Cole aqui o código guardado" placeholder="Cole aqui o código guardado"></textarea><p id="entr" role="status">O progresso atual deste aparelho será trocado pelo da cópia.</p><button class="segundo" id="tra">Trocar pelo progresso da cópia</button></div></details></section>
    <section class="texto"><h2>Sobre</h2><p>As questões dos degraus, incluindo as do nível ITA, e as do estilo ENEM foram criadas para este site e têm a resposta conferida por programa. As da aba Provas são baseadas nas provas citadas em cada uma, com enunciado reescrito.</p>
      <p>A ordem dos degraus, a divisão da Matemática Aplicada em seis partes e as regras de revisão são sugestão do site. Usar o Degrau não garante aprovação em nenhuma prova, e o site não tem ligação com Inep, ITA ou Exército.</p>
      <p>Para usar como aplicativo, abra o menu do navegador e escolha adicionar à tela inicial.</p></section></div>`, false, false);
  ao('#me', () => { est.meta = Math.max(1, est.meta - 1); salvar(); progresso(); $('#me').focus({ preventScroll: true }); });
  ao('#ma', () => { est.meta = Math.min(7, est.meta + 1); salvar(); progresso(); $('#ma').focus({ preventScroll: true }); });
  ao('#cop', async () => { try { await navigator.clipboard.writeText($('#cod').value); $('#copr').textContent = 'Copiado.'; } catch { $('#cod').select(); $('#copr').textContent = 'Código selecionado. Copie pelo menu do aparelho.'; } });
  ao('#tra', () => { const n2 = A.importar($('#ent').value); if (!n2) { $('#entr').textContent = 'Esse código não funcionou. Confira se copiou tudo, do começo ao fim.'; return; } est = n2; salvar(); location.hash = 'mapa'; });
}

/* ---------- Abas ---------- */
const TELAS = { mapa, provas, erros, progresso };
NIVEIS.forEach((n, k) => { TELAS[n.id] = () => nivel(k); if (n.mods.length) TELAS['em-' + n.id] = () => feed(k); });
function ir() {
  const t = TELAS[location.hash.slice(1)] ? location.hash.slice(1) : 'mapa';
  abas.querySelectorAll('a').forEach(a => a.hash === '#' + (['provas', 'erros', 'progresso'].includes(t) ? t : 'mapa') ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  TELAS[t]();
}
addEventListener('hashchange', ir);
// Outra aba do navegador salvou: usa o progresso mais novo, sem atrapalhar uma questão aberta.
addEventListener('storage', e => { if (e.key === CHAVE && !document.body.classList.contains('estudando')) { est = abrir(); ir(); } });
ir();
navigator.storage?.persist?.().catch(() => {});
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
