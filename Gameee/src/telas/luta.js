// A tela da luta: liga as regras (regras/luta.js) à cena (mundo/arena.js) e aos botões.
import * as L from '../regras/luta.js'; import { h, bt, U, ret, nome, etq } from './ui.js'; import { ELEM, EFEITO } from '../dados/especies.js'; import { contra } from '../regras/bicho.js'; import { criaArena } from '../mundo/arena.js'; import { toca, ambiente } from '../som.js';
const BATE = { agua: 'el_agua', mata: 'el_mata', pedra: 'el_terra', raio: 'el_luz', brasa: 'ef_queima' };
export function lutar(J, { meus, deles, ia, lugar, quem, selvagem }) {
  return new Promise((ok) => {
    const X = L.criaLuta(meus, deles, { ia }), A = criaArena(lugar, J.S.hora), tela = h('div', { cl: 'lu' }), lados = [0, 1].map((l) => { const e = { r: h('div'), n: h('div', { cl: 'nm' }), s: h('s'), m: h('em'), q: h('q'), b: h('b'), st: h('div', { cl: 'est' }), e: h('s') }; e.raiz = h('div', { cl: 'lad ' + 'ab'[l] }, h('div', { cl: 'ln' }, e.r, h('div', { cl: 'cp' }, e.n, h('div', { cl: 'vid' }, e.m, e.s, e.q, e.b), l ? h('div', { cl: 'bar', 'aria-label': 'Barra do outro lado' }, e.e) : null)), e.st); return e; });
    const barra = h('s'), marcas = h('div', { cl: 'bar', 'aria-label': 'Sua barra' }, barra), gs = h('div', { cl: 'gs' }), res = h('div', { cl: 'res' }), sair = bt(selvagem ? 'Fugir' : 'Desistir', () => { if (X.fim === null) { X.fim = 1; acaba(true); } }, 'b'); sair.classList.add('sair'); sair.style.cssText = 'position:absolute;left:50%;top:12px;transform:translateX(-50%);padding:8px 14px;min-height:42px;font-size:17px';
    tela.append(lados[0].raiz, lados[1].raiz, sair, res, h('div', { cl: 'cmd' }, marcas, gs)); U.append(tela);
    let bg = [], br = [], vel = 0, morto = 0, conta = 1.5, fala = 0;
    const num = (l, t, cor, tam = 46) => { const [x, y] = A.tela(l, 0.75), e = h('div', { cl: 'num', style: `left:${(x + (Math.random() - 0.5) * 0.06) * 100}%;top:${y * 100}%;color:${cor};font-size:${tam}px` }, t); tela.append(e); setTimeout(() => e.remove(), 900); };
    const grande = (t) => { const e = h('div', { cl: 'grd' }, t); tela.append(e); setTimeout(() => e.remove(), 1300); };
    const golpe = (i) => { if (conta > 0) return; if (L.usar(X, 0, i)) processa(); else toca('nega', 0.25); }, troca = (k) => { if (conta > 0) return; if (L.trocar(X, 0, k)) processa(); };
    function monta(l) { const f = L.atual(X, l), o = L.atual(X, 1 - l); A.poe(l, f.b); lados[l].r.replaceWith(lados[l].r = ret(f.b, { inv: l })); lados[l].n.textContent = nome(f.b);
      const s = X.lados[0], a = L.atual(X, 0), d = L.atual(X, 1), v = contra(a.elem, d.elem);
      gs.replaceChildren(...(bg = a.golpes.map((g, i) => h('button', { style: '--c:' + ELEM[a.elem].cor, onclick: () => golpe(i) }, g.nome, h('small', {}, g.trancado ? 'Aprende no estágio 2' : (EFEITO[g.efeito] || '') + (g.forca && v !== 1 ? (g.efeito ? ', ' : '') + (v > 1 ? 'forte contra ela' : 'fraco contra ela') : '')), h('kbd', {}, String(i + 1))))));
      marcas.querySelectorAll('i').forEach((e) => e.remove()); a.golpes.forEach((g) => !g.trancado && marcas.append(h('i', { style: `left:${g.custo}%` })));
      res.replaceChildren(...(br = s.time.map((f, k) => { const u = h('s'), e = h('button', { 'aria-label': 'Trocar para ' + nome(f.b), onclick: () => troca(k) }, h('kbd', {}, 'QWE'[k]), ret(f.b), h('u', {}, u)); e.u = u; e.k = k; e.f = f; return e; })));
    }
    function processa() { for (const e of X.ev.splice(0)) {
      if (e.q === 'entra') { monta(e.l); toca('entra', 0.7); }
      if (e.q === 'prepara') { toca(e.g.tipo === 'pesado' ? 'especial' : 'bote', e.g.tipo === 'pesado' ? 0.8 : 0.35); if (e.g.tipo !== 'leve' ) num(e.l, e.g.nome, '#f4e6bd', 26); }
      if (e.q === 'golpe') { const f = L.atual(X, e.l), t = e.g.tipo; A.golpe(e.l, t, ELEM[f.elem].cor, f.elem, e.v > 1 || e.c); toca(t === 'pesado' ? 'pancada' : e.v < 1 ? 'fraco' : 'golpe', t === 'pesado' ? 1 : 0.8); if (t !== 'leve') toca(BATE[f.elem], 0.7); if (e.c) toca('cheio', 0.8); num(1 - e.l, String(e.n), e.v > 1 ? '#ffb21f' : e.v < 1 ? '#b9c2ae' : '#fff', { leve: 40, medio: 54, pesado: 78 }[t] * (e.v < 1 ? 0.8 : 1)); if (e.c) setTimeout(() => num(1 - e.l, 'Em cheio!', '#ff6a3c', 30), 120); if (navigator.vibrate && t === 'pesado') try { navigator.vibrate(60); } catch { /* sem vibração */ } }
      if (e.q === 'quebra') { num(e.l, 'Interrompido!', '#9fe8ff', 32); toca('falhou', 0.7); }
      if (e.q === 'efeito') { toca({ queima: 'ef_queima', escudo: 'ef_escudo', lento: 'ef_lento', furia: 'ef_furia' }[e.e], 0.6); if (e.e === 'escudo') for (let i = 0; i < 12; i++) A.solta('pedra', '#cfc6a6', A.pos(e.l) + Math.cos(i) * 1.3, 0.4 + Math.random() * 2, 0.6, 0, 2, 0.6, 0.3, 1); }
      if (e.q === 'cura') { num(e.l, '+' + e.n, '#9fe05a', 36); toca('ef_dreno', 0.6); } if (e.q === 'arde') { num(e.l, String(e.n), '#ff8a1f', 28); toca('energia', 0.3); }
      if (e.q === 'cai') { const v = A.lados[e.l]; if (v) v.morto = true; toca('cai'); morto = 1; }
      if (e.q === 'fim') acaba(false);
    } }
    function acaba(fuga) { const v = !fuga && X.fim === 0; ambiente(''); if (!fuga) { grande(v ? 'Venceu!' : 'Derrota'); toca(v ? 'vitoria' : 'derrota', 0.9); } setTimeout(async () => { await J.cortina(() => { tela.remove(); removeEventListener('keydown', tec); J.cena = null; A.fecha(); }); const vidas = {}; for (const f of X.lados[0].time) vidas[f.b.id] = [f.vida, f.max]; ok({ venceu: v, fuga, vidas }); }, (fuga ? 150 : 2100) / (J.vel || 1)); }
    const tec = (e) => { const k = e.key.toLowerCase(); if ('123'.includes(k)) golpe(+k - 1); else if ('qwe'.includes(k)) troca('qwe'.indexOf(k)); else return; e.preventDefault(); }; addEventListener('keydown', tec);
    monta(0); monta(1); ambiente('luta'); toca('encontro', 0.8); if (!selvagem) lados[1].raiz.append(h('p', { cl: 't', style: 'text-shadow:0 2px 0 #120d10' }, quem));
    J.luta = { X, A, golpe, troca };
    J.cena = { cena: A.cena, cam: A.cam, passo(dt) {
      if (conta > 0) { conta -= dt; if (conta <= 0) { grande('Lutem!'); toca('ja', 0.7); } } else { const d = A.parado > 0 ? dt * 0.06 : dt; L.passo(X, d); processa(); }
      A.passo(dt, X); const s = X.lados[0], o = X.lados[1]; barra.style.transform = `scaleX(${s.barra / 100})`; lados[1].e.style.transform = `scaleX(${o.barra / 100})`;
      for (const l of [0, 1]) { const f = L.atual(X, l), e = lados[l], r = `scaleX(${f.vida / f.max})`; if (e.s.style.transform !== r) { e.s.style.transform = e.m.style.transform = r; e.s.style.background = f.vida < f.max * 0.3 ? '#d9432a' : f.vida < f.max * 0.55 ? '#e0a01c' : ''; e.b.textContent = `${Math.ceil(f.vida)} / ${f.max}`; } e.q.style.width = Math.min(100, f.escudo / f.max * 100) + '%'; const t = [f.queima > 0 && ['Queimando', '#c8481a'], f.lento > 0 && ['Lenta', '#5566a8'], f.furia > 0 && ['Furiosa', '#a82e1f'], f.escudo > 0 && ['Escudo', '#4f8a9a'], X.lados[l].prep?.g.tipo === 'pesado' && ['Preparando golpe pesado', '#8c2f72']].filter(Boolean), k = t.join(); if (e.k !== k) { e.k = k; e.st.replaceChildren(...t.map((a) => etq(...a))); } }
      bg.forEach((b, i) => { const p = conta <= 0 && L.podeUsar(X, 0, i); if (b.ok !== p) { b.ok = p; b.disabled = !p; b.classList.toggle('ok', p); } }); br.forEach((b) => { b.u.style.width = b.f.vida / b.f.max * 100 + '%'; const p = L.podeTrocar(X, 0, b.k); b.style.display = b.k === s.ativo ? 'none' : ''; b.style.filter = b.f.vida <= 0 ? 'grayscale(1) brightness(.4)' : p ? '' : 'brightness(.6)'; });
    } };
  });
}
