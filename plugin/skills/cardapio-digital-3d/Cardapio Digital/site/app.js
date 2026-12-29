// Cardápio: rolagem, 3D, montagem do pedido, sacola e envio pelo WhatsApp.
{
const $ = s => document.querySelector(s), esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const guarda = { le: (k, p) => { try { return JSON.parse(localStorage.getItem('cardapio.' + (window.CARDAPIO.loja.chave || '') + k)) ?? p; } catch { return p; } }, grava: (k, v) => { try { localStorage.setItem('cardapio.' + (window.CARDAPIO.loja.chave || '') + k, JSON.stringify(v)); return true; } catch { return false; } } };
window.PEDIU_PAINEL = location.hash == '#painel';
const D = guarda.le('dados', null) || window.CARDAPIO, L = D.loja, prods = D.produtos.filter(p => !p.oculto), ver = L.modo == 'ver'; // ver = só consulta, sem pedido
const R$ = v => 'R$ ' + (+v || 0).toFixed(2).replace('.', ','), ico = i => `<svg><use href="#i-${i}"/></svg>`;
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches, largo = () => innerWidth >= 900;
const cap = (v, a, b) => Math.min(b, Math.max(a, v)), sua = t => t * t * (3 - 2 * t), clean = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const mesa = (location.hash.match(/^#mesa-([\w-]{1,12})$/) || new URLSearchParams(location.search).get('mesa')?.match(/^([\w-]{1,12})$/) || [])[1];

/* ---------- cores ---------- */
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), lum = c => { const [r, g, b] = c.map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
const tintaDe = h => lum(rgb(h)) > .2 ? '#2a1206' : '#ffffff';
for (const p of prods) { p.rgb = rgb(p.cor); p.tinta = tintaDe(p.cor); }

/* ---------- loja aberta? ---------- */
const min = h => { const [a, b] = h.split(':'); return a * 60 + +b; };
function situacao(d = new Date()) {
  const h = L.horario, m = d.getHours() * 60 + d.getMinutes(), hoje = h[d.getDay()], ontem = h[(d.getDay() + 6) % 7];
  if (ontem?.[0] && min(ontem[1]) < min(ontem[0]) && m < min(ontem[1])) return { on: true, t: 'Aberto até ' + ontem[1] };
  if (hoje?.[0] && m >= min(hoje[0]) && (m < min(hoje[1]) || min(hoje[1]) < min(hoje[0]))) return { on: true, t: 'Aberto até ' + hoje[1] };
  for (let i = 0; i < 8; i++) { const x = h[(d.getDay() + i) % 7]; if (x?.[0] && (i || m < min(x[0]))) return { on: false, t: 'Fechado, abre ' + (i ? i == 1 ? 'amanhã ' : ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'][(d.getDay() + i) % 7] + ' ' : '') + 'às ' + x[0] }; }
  return { on: false, t: 'Fechado' };
}

/* ---------- estado ---------- */
let fav = guarda.le('fav', []), sacola = guarda.le('sacola', []).filter(i => prods.some(p => p.id == i.id && !p.esgotado)), cliente = guarda.le('cliente', {}), atual = 0, folha = null, dentro = false;
for (const p of D.produtos) if (p.categoria && !D.categorias.includes(p.categoria)) D.categorias.push(p.categoria);
const prod = id => prods.find(p => p.id == id), novaSel = p => ({ tirar: [], extras: {}, escolha: p.escolha?.itens[0]?.id });
const unit = i => { const p = prod(i.id); let v = +p.preco; for (const [k, n] of Object.entries(i.sel.extras)) v += (p.extras?.find(e => e.id == k)?.preco || 0) * n; v += p.escolha?.itens.find(e => e.id == i.sel.escolha)?.preco || 0; return v; };
const soma = () => sacola.reduce((s, i) => s + unit(i) * i.qtd, 0), conta = () => sacola.reduce((s, i) => s + i.qtd, 0);
const detalhes = i => { const p = prod(i.id), l = []; const e = p.escolha?.itens.find(x => x.id == i.sel.escolha); if (e) l.push(e.nome); for (const t of i.sel.tirar) { const x = p.tirar?.find(y => y.id == t); if (x) l.push('sem ' + x.nome.toLowerCase()); } for (const [k, n] of Object.entries(i.sel.extras)) { const x = p.extras?.find(y => y.id == k); if (x && n) l.push('com ' + (n > 1 ? n + 'x ' : '') + x.nome.toLowerCase()); } if (i.obs) l.push('obs.: ' + i.obs); return l; };

/* ---------- telas do feed ---------- */
const feed = $('#feed');
feed.innerHTML = prods.map((p, i) => `<article class="item" data-i="${i}" style="color:${p.tinta}" aria-label="${esc(p.nome)}, ${R$(p.preco)}"><h2>${esc(p.nome)}</h2></article>`).join('');
const itens = [...feed.children];
function medeNomes() {
  const W = innerWidth, H = innerHeight, g = largo();
  itens.forEach((it, i) => {
    const h = it.firstChild, pal = prods[i].nome.trim().split(/\s+/), linhas = [];
    if (g || prods[i].nome.length <= 11) linhas.push(pal.join(' ')); else { const alvo = Math.max(5, Math.ceil(prods[i].nome.length / 2)); for (const w of pal) { const u = linhas.at(-1); if (u && (w.length < 4 || u.length < 4 || (u + ' ' + w).length <= alvo)) linhas[linhas.length - 1] = u + ' ' + w; else linhas.push(w); } if (linhas.length > 2) linhas.push(linhas.splice(1).join(' ')); }
    h.innerHTML = linhas.map(l => `<span${/[gjpqyçÇ,]/.test(l) ? ' class="desce"' : ''}>${esc(l)}</span>`).join('');
    for (const s of h.children) { s.style.fontSize = '100px'; s.style.fontSize = Math.min(100 * (g ? W * .84 : W - 30) / s.offsetWidth, g ? H * .33 : H * .155) + 'px'; }
  });
}

/* ---------- palco 3D ---------- */
let E = null; try { E = criaEstudio($('#palco')); } catch (e) { console.warn('Sem 3D neste aparelho', e); document.body.classList.add('sem3d'); }
if (!E) prods.forEach((p, i) => { if (p.foto) { const im = new Image(); im.src = p.foto; im.alt = ''; itens[i].append(im); } });
const modelos = [], minis = {}; let dpr = Math.min(devicePixelRatio || 1, 2), W, H;
function modelo(i) {
  if (!E || !prods[i]) return null;
  if (!modelos[i]) { const m = modelos[i] = criaModelo(prods[i]); Object.assign(m, { y: null, esc: 0, usa: 0, vg: 0, ent: i || calmo ? 1 : 0 }); m.raiz.visible = false; E.cena.add(m.raiz); }
  return modelos[i];
}
const solta3D = m => { m.raiz.removeFromParent(); m.raiz.traverse(o => { o.geometry?.dispose(); for (const x of [o.material].flat()) if (x) { x.map?.dispose(); x.bumpMap?.dispose(); x.dispose(); } }); };
function mini(p) { if (p.foto) return p.foto; if (!E) return ''; if (minis[p.id]) return minis[p.id]; const pronto = modelos[prods.indexOf(p)], m = pronto || criaModelo(p); minis[p.id] = E.miniatura(m, 220); if (!pronto) solta3D(m); return minis[p.id]; }
// miniaturas da lista chegam uma a uma, sem travar a tela
let fila; function enche() { clearTimeout(fila); const el = document.querySelector('[data-mini]'); if (!el) return; el.src = mini(prod(el.dataset.mini)); el.removeAttribute('data-mini'); fila = setTimeout(enche, 16); }
// Fora do cardápio (painel) também serve
window.miniDe = p => p.foto || (E ? (() => { const m = criaModelo(p), u = E.miniatura(m, 160); solta3D(m); return u; })() : '');
const cenaAlvo = { cx: 0, cy: 0, larg: 0, alt: 0 }, cam = { cx: null };
function enquadra() {
  const g = largo(), a = cenaAlvo;
  a.cx = W / 2; a.cy = g ? H * .55 : H * (H < 700 ? .56 : .53); a.larg = g ? Math.min(W * .4, H * .72) : W * .84; a.alt = g ? H * .53 : H * (H < 700 ? .34 : .4);
  if (dentro) { a.cy = g ? H * .475 : H * .485; a.alt = g ? H * .74 : H * .68; a.larg = g ? W * .42 : W * .58; }
  if (folha?.meia) { if (g) { a.cx = (W - 452) / 2; a.larg = Math.min((W - 452) * .7, H * .8); a.alt = H * .72; a.cy = H / 2; } else { a.cy = H * .215; a.alt = H * .31; a.larg = W * .66; } }
}
function mede() { W = innerWidth; H = innerHeight; E?.mede(W, H, dpr); medeNomes(); enquadra(); cam.cx = null; }
const passo = () => itens[0]?.offsetHeight || innerHeight;
let voo = 0, ultimo = 0, lentos = 0, quadros = 0, tempo = 0;
const linhasRot = [];
function rotulos(m) {
  const box = $('#rotulos'); if (!dentro) return;
  const ls = m.partes.filter(q => q.nome && q.v > .5), g = largo(), LW = g ? 170 : 84;
  if (box.childElementCount != ls.length + 1 || box.dataset.k != ls.map(q => q.id).join()) { box.dataset.k = ls.map(q => q.id).join(); box.innerHTML = '<svg></svg>' + ls.map((q, i) => `<div class="${i % 2 ? 'd' : 'e'}">${esc(q.nome)}</div>`).join(''); }
  const v = new THREE.Vector3(), pts = ls.map((q, i) => { v.copy(q.c).multiplyScalar(q.obj.scale.x).add(q.obj.position); m.corpo.localToWorld(v); v.project(E.cam); return { i, w: q.w * m.raiz.scale.x / E.un, x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H, l: i % 2 }; });
  for (const p of pts) { const d = p.x - cam.cx; if (Math.abs(d) > m.largo * m.raiz.scale.x / E.un * .1) p.l = d > 0 ? 1 : 0; box.children[p.i + 1].className = p.l ? 'd' : 'e'; }
  const meia = m.largo * m.raiz.scale.x / E.un / 2; let tr = '';
  for (const lado of [0, 1]) { let ant = -1e4; for (const p of pts.filter(p => p.l == lado).sort((a, b) => a.y - b.y)) { const el = box.children[p.i + 1], h = el.offsetHeight, y = Math.max(p.y - h / 2, ant + 8); ant = y + h; const bx = lado ? Math.min(cam.cx + meia + (g ? 60 : 8), W - LW - 10) : Math.max(cam.cx - meia - LW - (g ? 60 : 8), 10); el.style.transform = `translate(${bx}px,${y}px)`; const x0 = lado ? bx - 4 : bx + LW + 4; const x1 = p.x + (lado ? 1 : -1) * Math.min(meia * .55, p.w * .7); if (lado ? x1 < x0 - 4 : x1 > x0 + 4) tr += `<path d="M${x0} ${y + h / 2}L${x1} ${p.y}"/>`; } }
  box.firstChild.innerHTML = tr;
}
function quadro(t) {
  requestAnimationFrame(quadro);
  const bruto = t - ultimo, dt = Math.min(.033, bruto / 1000 || .016); ultimo = t; tempo += dt;
  if (document.hidden || !$('#painel').hidden) return;
  const p = cap(scrollY / passo(), 0, prods.length - 1), i = Math.round(p); if (i != atual) troca(i);
  // cor do fundo acompanha o dedo
  const a = Math.floor(p), f = sua(cap((p - a - .2) / .6, 0, 1)), A = prods[a].rgb, B = prods[Math.min(a + 1, prods.length - 1)].rgb, cor = `rgb(${A.map((v, k) => Math.round(v + (B[k] - v) * f)).join()})`, rt = document.documentElement.style;
  if (quadro.cor != cor) { quadro.cor = cor; rt.setProperty('--fundo', cor); }
  const perto = 1 - sua(cap((Math.abs(p - i) - .06) / .3, 0, 1)); $('#ficha').style.opacity = perto;
  if (!E) return; if (folha && !folha.meia && !largo()) return;
  const k = 1 - Math.exp(-dt * 9); if (cam.cx == null) Object.assign(cam, cenaAlvo); for (const q in cenaAlvo) cam[q] += (cenaAlvo[q] - cam[q]) * k;
  if (voo) { voo += dt / .55; if (voo >= 1) { voo = 0; const m = modelos[atual]; m.ent = .001; $('#btSacola').classList.add('pula'); } }
  for (let j = 0; j < prods.length; j++) {
    const d = j - p, m = Math.abs(d) < .98 ? modelo(j) : modelos[j]; if (!m) continue; m.raiz.visible = Math.abs(d) < .98; if (!m.raiz.visible) continue;
    m.abre += ((dentro && j == atual ? 1 : 0) - m.abre) * (1 - Math.exp(-dt * 7)); if (m.abre < .001) m.abre = 0;
    if (m.ent < 1) { m.ent = Math.min(1, m.ent + dt / .7); }
    m.pos(dt);
    const alvo = Math.min(cam.larg / m.largo, cam.alt / m.alt), en = m.ent < 1 ? 1 - Math.pow(1 - m.ent, 3) * Math.cos(m.ent * 5) : 1; m.esc = m.esc ? m.esc + (alvo - m.esc) * k : alvo;
    let x = cam.cx, y = cam.cy + d * H * 1.08, s = m.esc * en * (1 - Math.min(.3, Math.abs(d) * .35));
    if (voo && j == atual) { const b = $('#btSacola').getBoundingClientRect(), q = voo * voo; x += (b.x + b.width / 2 - x) * q; y += (b.y + b.height / 2 - y) * q - Math.sin(voo * Math.PI) * H * .06; s *= 1 - q * .94; }
    m.raiz.position.set((x - W / 2) * E.un, (H / 2 - y) * E.un, 0); m.raiz.scale.setScalar(Math.max(.0001, s * E.un));
    if (!gira.on) { m.usa += m.vg * dt; m.vg *= Math.exp(-dt * 2.4); if (j != atual) m.usa *= 1 - k * .4; }
    const lim = m.plano ? .5 : 99; m.giro.rotation.y = (m.giroIni || 0) + cap(m.usa, -lim, lim) + (calmo ? 0 : Math.sin(tempo * .55 + j) * (m.plano ? .12 : .22) - d * 2.4 * (m.plano ? .3 : 1)) + (voo && j == atual ? voo * 5 : 0);
    m.raiz.rotation.x = m.inclina * (1 - m.abre * (m.pilha ? .1 : .3)) + (calmo ? 0 : d * .5); m.chao.material.opacity = .28 * (1 - m.abre * .75) * (1 - Math.min(1, Math.abs(d) * 1.4)) * (voo ? 0 : 1);
  }
  E.r.render(E.cena, E.cam); if (modelos[atual]) rotulos(modelos[atual]);
  // aparelho lento: baixa a nitidez antes de travar
  if (++quadros > 40 && bruto < 200) { lentos = lentos * .95 + bruto * .05; if (quadros > 100 && lentos > 25 && dpr > 1) { dpr = Math.max(1, dpr - .35); E.mede(W, H, dpr); quadros = 41; lentos = 16; } }
}
// prepara os próximos produtos nas folgas
let adT; function adianta(j = 0) { clearTimeout(adT); if (!E) return; if (!j) modelos.forEach((m, i) => { if (m && Math.abs(i - atual) > 3) { solta3D(m); delete modelos[i]; } }); if (j > 3) return; const n = atual + [0, 1, -1, 2][j]; if (!prods[n]) return adianta(j + 1); if (!modelos[n]) { modelo(n); const m = modelos[n], v = m.raiz.visible; m.raiz.visible = true; E.r.compile(E.cena, E.cam); m.raiz.visible = v; } adT = setTimeout(() => adianta(j + 1), 140); }

/* ---------- produto na tela ---------- */
function troca(i) {
  if (dentro) abreDentro(false); atual = i; clearTimeout(adT); adT = setTimeout(adianta, 700); const p = prods[i], rt = document.documentElement.style;
  rt.setProperty('--tinta', p.tinta); rt.setProperty('--anti', p.tinta == '#ffffff' ? '#1d1411' : '#ffffff'); $('meta[name=theme-color]').content = p.cor;
  $('#fDesc').textContent = p.descricao; $('#fInfo').textContent = [p.vegetariano && 'Vegetariano', p.esgotado && 'Esgotado hoje'].filter(Boolean).join(', ');
  $('#fPreco').textContent = R$(p.preco); $('#btAdd').disabled = !!p.esgotado; $('#btAdd span').textContent = p.esgotado ? 'Esgotado' : 'Adicionar'; if (ver) pintaQuero();
  $('#btMontar').hidden = !ver && !!p.esgotado; $('#btDentro').hidden = !E || !!p.foto || !NOMES_MODELOS[p.modelo]; pintaFav();
  for (const b of $('#abas').children) { const on = b.dataset.c == p.categoria; b.setAttribute('aria-current', on); if (on) $('#abas').scrollTo({ left: b.offsetLeft - $('#abas').clientWidth / 2 + b.offsetWidth / 2, behavior: calmo ? 'auto' : 'smooth' }); }
  if (i) { dicaOff(); } if (!mesa && $('#painel').hidden && !(PEDIU_PAINEL && location.hash == '#painel')) try { history.replaceState(null, '', '#' + p.id); } catch {}
}
const quer = id => sacola.find(i => i.id == id);
function pintaQuero() { const p = prods[atual]; if (p.esgotado) return; const on = !!quer(p.id); $('#btAdd span').textContent = on ? 'Escolhido' : 'Quero este'; $('#btAdd').setAttribute('aria-pressed', on); }
const pintaFav = () => $('#btFav').setAttribute('aria-pressed', fav.includes(prods[atual].id));
function dicaOff() { $('#dica').style.opacity = 0; guarda.grava('dica', 1); }
function favorita(liga) { const id = prods[atual].id, tem = fav.includes(id); if (liga && tem) return; fav = tem ? fav.filter(x => x != id) : [...fav, id]; guarda.grava('fav', fav); pintaFav(); navigator.vibrate?.(12); }
function vai(i, suave = true) { i = cap(i, 0, prods.length - 1); scrollTo({ top: i * passo(), behavior: suave && !calmo && Math.abs(i - atual) < 4 ? 'smooth' : 'instant' }); }
function abreDentro(v) { dentro = v; document.body.classList.toggle('dentro', v); $('#btDentro').setAttribute('aria-pressed', v); $('#btDentro span').textContent = v ? 'Fechar' : 'Por dentro'; enquadra(); }
let avT; function avisa(t) { const a = $('#aviso'); a.textContent = t; a.classList.add('on'); clearTimeout(avT); avT = setTimeout(() => a.classList.remove('on'), 2200); }
window.avisa = avisa;

/* ---------- dedo: girar, tocar, tocar duas vezes ---------- */
const gira = { on: false }; let toqueT;
feed.addEventListener('pointerdown', e => { if (e.button) return; Object.assign(gira, { x: e.clientX, y: e.clientY, x0: e.clientX, id: e.pointerId, t: e.timeStamp, pr: true, on: false }); });
addEventListener('pointermove', e => {
  if (!gira.pr || e.pointerId != gira.id) return; const m = modelos[atual], dx = e.clientX - gira.x;
  if (!gira.on) { if (Math.abs(e.clientX - gira.x0) > 7 && Math.abs(e.clientX - gira.x0) > Math.abs(e.clientY - gira.y)) { gira.on = true; feed.classList.add('gira'); } else return; }
  if (m) { m.usa += dx * .011; m.vg = dx * .011 / Math.max(.008, (e.timeStamp - gira.t) / 1000); } gira.x = e.clientX; gira.t = e.timeStamp;
});
const solta = e => {
  if (!gira.pr) return; const tap = !gira.on && e.type == 'pointerup' && Math.hypot(e.clientX - gira.x0, e.clientY - gira.y) < 8; gira.pr = gira.on = false; feed.classList.remove('gira'); if (!tap) return;
  if (toqueT) { clearTimeout(toqueT); toqueT = null; if (ver) { if (!quer(prods[atual].id) && !prods[atual].esgotado) poe({ id: prods[atual].id, qtd: 1, sel: novaSel(prods[atual]), obs: '' }, true); } else favorita(true); const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('class', 'pulso'); s.innerHTML = '<use href="#i-coracao"/>'; s.style.left = e.clientX + 'px'; s.style.top = e.clientY + 'px'; document.body.append(s); setTimeout(() => s.remove(), 950); }
  else toqueT = setTimeout(() => { toqueT = null; if (!$('#btDentro').hidden) abreDentro(!dentro); }, 260);
};
addEventListener('pointerup', solta); addEventListener('pointercancel', solta);
addEventListener('keydown', e => {
  if (!$('#painel').hidden) return; if (e.key == 'Escape') { if (folha) fecha(); else if (dentro) abreDentro(false); return; }
  if (folha) { if (e.key == 'Tab') { const f = [...$('#folha').querySelectorAll('button,input,select,textarea,a[href]')].filter(x => x.offsetParent && !x.disabled), a = f[0], b = f.at(-1); if (e.shiftKey && (document.activeElement == a || document.activeElement == $('#folha'))) { e.preventDefault(); b.focus(); } else if (!e.shiftKey && document.activeElement == b) { e.preventDefault(); a.focus(); } } return; }
  if (['ArrowDown', 'PageDown', 'j'].includes(e.key)) { e.preventDefault(); vai(atual + 1); } if (['ArrowUp', 'PageUp', 'k'].includes(e.key)) { e.preventDefault(); vai(atual - 1); }
  const m = modelos[atual]; if (m && e.key == 'ArrowRight') m.vg = 3; if (m && e.key == 'ArrowLeft') m.vg = -3;
});

/* ---------- folha ---------- */
let volta;
function abre(o) { // {tit, corpo, pe, meia, voltar, depois}
  const nova = !folha; if (nova) volta = document.activeElement; if (dentro) abreDentro(false); folha = o; document.body.classList.add('aberto'); document.body.classList.toggle('cheia', !o.meia); document.documentElement.classList.add('preso');
  const f = $('#folha'); f.inert = false; f.style.transform = ''; f.classList.toggle('meia', !!o.meia); $('#folhaTit').textContent = o.tit; $('#btVolta').hidden = !o.voltar; $('#folhaCorpo').innerHTML = o.corpo; $('#folhaPe').innerHTML = o.pe || ''; if (nova || !o.mesmo) $('#folhaCorpo').scrollTop = 0; o.depois?.(); enquadra(); if (nova) f.focus({ preventScroll: true });
}
function fecha() { if (!folha) return; const m = folha.meia; folha = null; document.body.classList.remove('aberto', 'cheia'); document.documentElement.classList.remove('preso'); $('#folha').inert = true; $('#folha').style.transform = ''; if (m) modelos[atual]?.aplica(null); enquadra(); volta?.focus?.({ preventScroll: true }); }
$('#btFecha').onclick = $('#veu').onclick = fecha; $('#btVolta').onclick = () => folha?.voltar?.();
{ let y0 = null, d = 0; const f = $('#folha'); for (const s of ['#puxa', '#folha>header']) $(s).addEventListener('pointerdown', e => { if (largo() || e.target.closest('button')) return; y0 = e.clientY; d = 0; f.style.transition = 'none'; });
  addEventListener('pointermove', e => { if (y0 == null) return; d = Math.max(0, e.clientY - y0); f.style.transform = `translateY(${d}px)`; }); const s = () => { if (y0 == null) return; y0 = null; f.style.transition = ''; f.style.transform = ''; if (d > 90) fecha(); }; addEventListener('pointerup', s); addEventListener('pointercancel', s); }
const cartao = (p, ac) => { const s = p.foto || minis[p.id] || (E ? 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==' : ''), falta = s.startsWith('data:image/gif'); return `<button class="cartao ${p.esgotado ? 'fora' : ''}" data-${ac}="${esc(p.id)}" style="--c:${p.cor};--t:${p.tinta}">${s ? `<img src="${esc(s)}" alt=""${falta ? ` data-mini="${esc(p.id)}"` : ''}>` : '<span class="sem"></span>'}<b>${esc(p.nome)}</b><small>${p.esgotado ? 'Esgotado' : R$(p.preco)}</small></button>`; };

/* ---------- cardápio completo e busca ---------- */
function lista(foco) {
  let filtro = '', achados = []; const VONT = { gelado: 'Gelado', quente: 'Quente', doce: 'Doce', salgado: 'Salgado' };
  const desenha = () => { const q = clean($('#q').value.trim()), l = prods.filter(p => (!q || clean([p.nome, p.descricao, p.categoria, ...(p.tirar || []).map(x => x.nome)].join(' ')).includes(q)) && (filtro != 'fav' || (ver ? quer(p.id) : fav.includes(p.id))) && (filtro != 'veg' || p.vegetariano) && (!VONT[filtro] || p.vontade?.includes(filtro))); achados = l;
    $('#res').innerHTML = l.length ? D.categorias.map(c => { const x = l.filter(p => p.categoria == c); return x.length ? `<h3>${esc(c)}</h3><div class="lista">${x.map(p => cartao(p, 'ir')).join('')}</div>` : ''; }).join('') : `<div class="vazio"><p>${filtro == 'fav' && !q ? 'Toque duas vezes em um produto para guardar aqui.' : 'Nada encontrado. Tente outro nome ou ingrediente.'}</p></div>`; enche(); };
  abre({ tit: 'Cardápio', corpo: `<div class="busca"><input id="q" type="search" placeholder="Nome ou ingrediente" aria-label="Buscar por nome ou ingrediente" autocomplete="off"></div><div class="op">${[['', 'Tudo'], ...Object.entries(VONT).filter(([k]) => prods.some(p => p.vontade?.includes(k))), ['veg', 'Vegetariano'], ['fav', ver ? 'Escolhidos' : 'Favoritos']].map(([v, n]) => `<label><input type="radio" name="fil" value="${v}" ${v ? '' : 'checked'}><span>${n}</span></label>`).join('')}</div>${ver ? '<button class="sec" id="sorte">Escolha um para mim</button>' : ''}<div id="res"></div>${L.exemplo ? '<p class="nota">Loja, produtos e preços de demonstração. <button class="link" id="irPainel">Trocar pelos meus</button></p>' : ''}`,
    depois() { desenha(); const ip = $('#irPainel'); if (ip) ip.onclick = () => { fecha(); abrePainel(); }; $('#q').oninput = desenha; const so = $('#sorte'); if (so) so.onclick = () => { const l = achados.filter(p => !p.esgotado && p != prods[atual]); if (!l.length) return avisa('Nada para sortear aqui'); const p = l[Math.floor(Math.random() * l.length)]; fecha(); vai(prods.indexOf(p), false); }; for (const r of document.getElementsByName('fil')) r.onchange = () => { filtro = r.value; desenha(); }; if (foco) $('#q').focus(); } });
}

/* ---------- montar ---------- */
const passoHTML = (n, a) => `<div class="passo"><button data-${a}="-1" aria-label="Diminuir">${ico('menos')}</button><b>${n}</b><button data-${a}="1" aria-label="Aumentar">${ico('mais')}</button></div>`;
function montar(editar) {
  if (ver && !editar) editar = quer(prods[atual].id);
  const p = editar ? prod(editar.id) : prods[atual], item = editar ? structuredClone(editar) : { id: p.id, qtd: 1, sel: novaSel(p), obs: '' }, s = item.sel;
  if (editar) vai(prods.indexOf(p), false);
  const pe = () => { $('#folhaPe').innerHTML = (ver ? '' : passoHTML(item.qtd, 'qt')) + `<button class="cheio" id="okMontar"><span>${ver ? 'Quero assim' : editar ? 'Salvar' : 'Adicionar'}</span><b>${R$(unit(item) * item.qtd)}</b></button>`;
    for (const b of $('#folhaPe').querySelectorAll('[data-qt]')) b.onclick = () => { item.qtd = cap(item.qtd + +b.dataset.qt, 1, 50); pe(); };
    $('#okMontar').onclick = () => { if (ver) { const j = sacola.findIndex(i => i.id == item.id); if (j < 0) sacola.push(item); else sacola[j] = item; salvaSacola(); fecha(); if (E && !calmo) voo = .001; return; } item.obs = $('#obs').value.trim().slice(0, 140); if (editar) { sacola[sacola.indexOf(editar)] = item; salvaSacola(); fecha(); verSacola(); } else { fecha(); poe(item); } }; };
  abre({ tit: p.nome, meia: true, corpo: `<p class="fraco">${esc(p.descricao)}</p>${p.alergenos ? `<p class="peq"><b>Alergênicos:</b> ${esc(p.alergenos)}</p>` : ''}
    ${p.escolha?.itens.length ? `<h3>${esc(p.escolha.nome)}</h3><div class="op">${p.escolha.itens.map(e => `<label><input type="radio" name="esc" value="${esc(e.id)}" ${s.escolha == e.id ? 'checked' : ''}><span>${/^#[\da-f]{6}$/i.test(e.cor) ? `<i style="background:${e.cor}"></i>` : ''}${esc(e.nome)}${e.preco ? ' + ' + R$(e.preco) : ''}</span></label>`).join('')}</div>` : ''}
    ${p.tirar?.length ? `<h3>${ver ? 'Veja com ou sem' : 'O que vai dentro'}</h3>${p.tirar.map(t => `<label class="lin"><span>${esc(t.nome)}</span><input type="checkbox" class="chave" data-t="${esc(t.id)}" ${s.tirar.includes(t.id) ? '' : 'checked'}></label>`).join('')}` : ''}
    ${p.extras?.length ? `<h3>${ver ? 'Dá para colocar' : 'Colocar mais'}</h3>${p.extras.map(x => `<label class="lin"><span>${esc(x.nome)}<br><small class="fraco">+ ${R$(x.preco)}</small></span><input type="checkbox" class="chave" data-x="${esc(x.id)}" ${s.extras[x.id] ? 'checked' : ''}></label>`).join('')}` : ''}
    ${ver ? '' : `<label class="campo">Observação<textarea id="obs" maxlength="140" placeholder="Ex.: cortar ao meio">${esc(item.obs)}</textarea></label>`}`,
    depois() { pe(); const at = () => { modelos[atual]?.aplica(s); pe(); }; setTimeout(at, editar ? 60 : 0);
      for (const r of document.getElementsByName('esc')) r.onchange = () => { s.escolha = r.value; at(); };
      for (const c of $('#folhaCorpo').querySelectorAll('[data-t]')) c.onchange = () => { s.tirar = c.checked ? s.tirar.filter(x => x != c.dataset.t) : [...s.tirar, c.dataset.t]; at(); };
      for (const c of $('#folhaCorpo').querySelectorAll('[data-x]')) c.onchange = () => { if (c.checked) s.extras[c.dataset.x] = 1; else delete s.extras[c.dataset.x]; at(); }; } });
}
function salvaSacola() { guarda.grava('sacola', sacola); const n = conta(); $('#qtdSacola').textContent = n; $('#qtdSacola').hidden = !n; if (ver) { pintaQuero(); $('#btSacola').setAttribute('aria-label', `Minhas escolhas, ${n}`); return; } $('#btSacola').setAttribute('aria-label', n ? `Abrir sacola, ${n} ${n > 1 ? 'itens' : 'item'}` : 'Abrir sacola'); }
function poe(item, quieto) {
  const k = JSON.stringify([item.id, item.sel, item.obs]), j = sacola.find(i => JSON.stringify([i.id, i.sel, i.obs]) == k); if (j) j.qtd += item.qtd; else sacola.push(item); salvaSacola();
  if (!quieto) { navigator.vibrate?.(15); $('#btSacola').classList.remove('pula'); if (E && !calmo) voo = .001; else $('#btSacola').classList.add('pula'); if (!ver) avisa(`${prod(item.id).nome} na sacola`); }
}

/* ---------- sacola e pedido ---------- */
function verEscolhas(mesmo) {
  if (!sacola.length) return abre({ tit: 'Minhas escolhas', corpo: '<div class="vazio"><h3>Nada escolhido ainda</h3><p>Role o cardápio e toque em Quero este no que der vontade.</p></div>', pe: '<button class="cheio" id="rolar">Continuar olhando</button>', depois() { $('#rolar').onclick = fecha; } });
  abre({ tit: 'Minhas escolhas', mesmo, corpo: '<p class="fraco">Mostre esta tela para quem for atender você. Nada é enviado.</p>' + sacola.map((i, n) => { const p = prod(i.id), s = mini(p); return `<div class="itemS"><div class="mini" style="--c:${p.cor}">${s ? `<img src="${esc(s)}" alt="">` : ''}</div><div><b>${esc(p.nome)}</b><span class="peq fraco">${esc(detalhes(i).join(', '))}</span><div><button class="link" data-ir="${esc(p.id)}">Ver de novo</button> <span class="peq">${R$(unit(i))}</span></div></div><button class="pBt" data-sai="${n}" aria-label="Tirar ${esc(p.nome)} das escolhas">${ico('x')}</button></div>`; }).join(''),
    pe: sacola.length > 1 ? '<button class="cheio" id="duvida">Na dúvida, escolha um para mim</button>' : '<button class="cheio" id="rolar">Continuar olhando</button>', depois() { for (const b of $('#folhaCorpo').querySelectorAll('[data-sai]')) b.onclick = () => { sacola.splice(+b.dataset.sai, 1); salvaSacola(); verEscolhas(true); }; const r = $('#rolar'), d = $('#duvida'); if (r) r.onclick = fecha; if (d) d.onclick = () => { const i = sacola[Math.floor(Math.random() * sacola.length)]; fecha(); vai(prods.indexOf(prod(i.id)), false); avisa(`Vai de ${prod(i.id).nome}!`); }; } });
}
function verSacola(mesmo) {
  if (ver) return verEscolhas(mesmo);
  if (!sacola.length) { const ult = guarda.le('ultimo', []).filter(i => prod(i.id) && !prod(i.id).esgotado); return abre({ tit: 'Sacola', corpo: `<div class="vazio"><h3>Sua sacola está vazia</h3><p>Role os produtos e toque em Adicionar.</p>${ult.length ? '<button class="sec" id="denovo">Repetir meu último pedido</button>' : ''}</div>`, depois() { const b = $('#denovo'); if (b) b.onclick = () => { sacola = structuredClone(ult); salvaSacola(); verSacola(); }; } }); }
  const cats = new Set(sacola.map(i => prod(i.id).categoria)), sug = prods.filter(p => !cats.has(p.categoria) && !p.esgotado).slice(0, 5), falta = mesa ? 0 : L.minimo - soma();
  abre({ tit: 'Sacola', mesmo, corpo: sacola.map((i, n) => { const p = prod(i.id), s = mini(p); return `<div class="itemS"><div class="mini" style="--c:${p.cor}">${s ? `<img src="${esc(s)}" alt="">` : ''}</div><div><b>${esc(p.nome)}</b><span class="peq fraco">${esc(detalhes(i).join(', '))}</span><div><button class="link" data-ed="${n}">Alterar</button> <span class="peq">${R$(unit(i) * i.qtd)}</span></div></div><div data-n="${n}">${passoHTML(i.qtd, 'q')}</div></div>`; }).join('')
    + (sug.length ? `<h3>Combina com o pedido</h3><div class="sug">${sug.map(p => cartao(p, 'mais')).join('')}</div>` : '') + `<div class="tot"><b>Subtotal</b><b>${R$(soma())}</b></div>${falta > 0 ? `<p class="nota">Faltam ${R$(falta)} para o pedido mínimo de entrega.</p>` : ''}`,
    pe: '<button class="cheio" id="seguir">Continuar</button>', depois() {
      $('#seguir').onclick = dados; enche(); for (const b of $('#folhaCorpo').querySelectorAll('[data-ed]')) b.onclick = () => { const it = sacola[b.dataset.ed]; fecha(); montar(it); };
      for (const b of $('#folhaCorpo').querySelectorAll('[data-q]')) b.onclick = () => { const n = b.closest('[data-n]').dataset.n; sacola[n].qtd += +b.dataset.q; if (sacola[n].qtd < 1) sacola.splice(n, 1); salvaSacola(); verSacola(true); }; } });
}
const taxa = () => cliente.tipo == 'entrega' ? +(L.bairros.find(b => b.nome == cliente.bairro)?.taxa || 0) : 0;
function dados() {
  cliente.tipo = mesa ? 'mesa' : cliente.tipo == 'retirada' || !L.bairros.length ? 'retirada' : 'entrega'; cliente.pag ||= 'Pix';
  const c = cliente, op = (nome, l, v) => `<div class="op">${l.map(([k, n]) => `<label><input type="radio" name="${nome}" value="${k}" ${v == k ? 'checked' : ''}><span>${n}</span></label>`).join('')}</div>`, cp = (id, n, o = '', dica = '') => `<label class="campo">${n}<input id="${id}" value="${esc(c[id])}" ${o}><small>${dica}</small></label>`, st = situacao();
  const tot = () => { $('#tots').innerHTML = `<span>Produtos</span><span>${R$(soma())}</span>${c.tipo == 'entrega' ? `<span>Entrega</span><span>${c.bairro ? R$(taxa()) : 'escolha o bairro'}</span>` : ''}<b>Total</b><b>${R$(soma() + taxa())}</b>`; };
  abre({ tit: mesa ? `Pedido da mesa ${mesa}` : 'Entrega e pagamento', voltar: () => verSacola(), corpo: `${st.on ? '' : `<p class="nota"><b>${esc(st.t)}.</b> Você pode mandar o pedido agora e a loja responde quando abrir.</p>`}
    ${mesa ? '' : op('tipo', [...(L.bairros.length ? [['entrega', 'Entregar']] : []), ['retirada', 'Vou buscar']], c.tipo)}${cp('nome', 'Seu nome', 'autocomplete="name" maxlength="60"')}
    ${c.tipo == 'entrega' ? `<label class="campo">Bairro<select id="bairro"><option value="">Escolha</option>${L.bairros.map(b => `<option ${b.nome == c.bairro ? 'selected' : ''} value="${esc(b.nome)}">${esc(b.nome)} (${R$(b.taxa)})</option>`).join('')}</select><small></small></label>${cp('rua', 'Rua e número', 'autocomplete="street-address" maxlength="120"')}${cp('compl', 'Complemento ou referência', 'maxlength="80"', 'Se precisar')}` : c.tipo == 'retirada' ? `<p class="nota">Retirada em ${esc(L.endereco)}</p>` : ''}
    <h3>Como vai pagar</h3>${op('pag', [['Pix', 'Pix'], ['Cartão', 'Cartão'], ['Dinheiro', 'Dinheiro']], c.pag)}${c.pag == 'Dinheiro' ? cp('troco', 'Troco para quanto?', 'inputmode="decimal" maxlength="10"', 'Deixe vazio se não precisar') : c.pag == 'Cartão' ? '<p class="peq fraco">O pagamento é na maquininha, na hora de receber.</p>' : ''}<div class="tot" id="tots"></div>`,
    pe: '<button class="cheio" id="rever">Revisar pedido</button>', depois() { tot();
      for (const x of $('#folhaCorpo').querySelectorAll('input:not([type=radio]),select')) x.oninput = () => { c[x.id] = x.value; guarda.grava('cliente', c); x.closest('.campo').classList.remove('erro'); tot(); };
      for (const n of ['tipo', 'pag']) for (const r of document.getElementsByName(n)) r.onchange = () => { c[n] = r.value; guarda.grava('cliente', c); const y = $('#folhaCorpo').scrollTop; dados(); $('#folhaCorpo').scrollTop = y; };
      $('#rever').onclick = () => { let pri; const ex = [['nome', 'Diga seu nome para a loja chamar você'], ...(c.tipo == 'entrega' ? [['bairro', 'Escolha o bairro para calcular a entrega'], ['rua', 'Escreva a rua e o número']] : [])]; for (const [k, m] of ex) if (!String(c[k] || '').trim() || (k == 'bairro' && !L.bairros.some(b => b.nome == c[k]))) { const f = $('#' + k).closest('.campo'); f.classList.add('erro'); f.querySelector('small').textContent = m; pri ||= f; } if (pri) { pri.scrollIntoView({ block: 'center' }); pri.querySelector('input,select').focus(); return; } if (c.tipo == 'entrega' && soma() < L.minimo) return avisa(`O mínimo para entrega é ${R$(L.minimo)}`); revisar(); }; } });
}
function mensagem() {
  const c = cliente, l = [`*Pedido, ${L.nome}*`, ''];
  for (const i of sacola) { l.push(`*${i.qtd}x ${prod(i.id).nome}*  ${R$(unit(i) * i.qtd)}`); for (const d of detalhes(i)) l.push(`   ${d}`); }
  l.push('', `Produtos: ${R$(soma())}`); if (c.tipo == 'entrega') l.push(`Entrega: ${R$(taxa())}`); l.push(`*Total: ${R$(soma() + taxa())}*`, '', `Nome: ${c.nome}`);
  if (c.tipo == 'mesa') l.push(`Mesa: ${mesa}`); else if (c.tipo == 'entrega') l.push(`Entregar em: ${c.rua}, ${c.bairro}${c.compl ? ' (' + c.compl + ')' : ''}`); else l.push('Vou buscar na loja');
  l.push(`Pagamento: ${c.pag}${c.pag == 'Dinheiro' && c.troco ? ', troco para ' + c.troco : ''}`); return l.join('\n');
}
// Pix copia e cola (padrão do Banco Central)
const tlv = (i, v) => i + String(v.length).padStart(2, '0') + v, semAc = (t, n) => String(t).normalize('NFD').replace(/[^\x20-\x7e]/g, '').toUpperCase().slice(0, n).trim();
window.pixCode = (chave, nome, cidade, valor) => { const s = tlv('00', '01') + tlv('26', tlv('00', 'BR.GOV.BCB.PIX') + tlv('01', chave)) + tlv('52', '0000') + tlv('53', '986') + (valor ? tlv('54', valor.toFixed(2)) : '') + tlv('58', 'BR') + tlv('59', semAc(nome, 25) || 'LOJA') + tlv('60', semAc(cidade, 15) || 'BRASIL') + tlv('62', tlv('05', '***')) + '6304'; let c = 0xFFFF; for (const x of s) { c ^= x.charCodeAt(0) << 8; for (let i = 0; i < 8; i++) c = c & 0x8000 ? (c << 1 ^ 0x1021) & 0xFFFF : c << 1 & 0xFFFF; } return s + c.toString(16).toUpperCase().padStart(4, '0'); };
window.qrSVG = t => { const q = qrcode(0, 'M'); q.addData(t); q.make(); return q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); };
const copia = async t => { try { await navigator.clipboard.writeText(t); avisa('Copiado'); } catch { avisa('Segure o texto para copiar'); } };
function revisar() {
  const m = mensagem(), n = String(L.whatsapp).replace(/\D/g, ''), pix = cliente.pag == 'Pix' && L.pixChave ? pixCode(L.pixChave, L.pixNome, L.pixCidade, soma() + taxa()) : '';
  abre({ tit: 'Tudo certo?', voltar: dados, corpo: `<p class="fraco">Esta mensagem vai para o WhatsApp da loja. ${cliente.tipo == 'entrega' ? `Entrega em ${esc(L.tempo)}, depois que a loja confirmar.` : 'A loja confirma por lá.'}</p>${n ? '' : '<p class="nota">Loja de demonstração: ainda sem número. O WhatsApp abre para você escolher um contato.</p>'}<div class="msg">${esc(m)}</div><button class="sec" id="cpMsg">Copiar mensagem</button>
    ${pix ? `<h3>Pagar com Pix</h3><p class="fraco">Confira o nome da loja no banco antes de pagar e mande o comprovante na conversa.</p><div class="qr">${qrSVG(pix)}</div><button class="sec" id="cpPix">Copiar código Pix</button>` : cliente.pag == 'Pix' ? '<p class="fraco">A loja envia a chave Pix na conversa.</p>' : ''}`,
    pe: `<a class="cheio" id="zap" href="https://wa.me/${n}?text=${encodeURIComponent(m)}" target="_blank" rel="noopener">Enviar pelo WhatsApp</a>`, depois() { $('#cpMsg').onclick = () => copia(m); if (pix) $('#cpPix').onclick = () => copia(pix);
      $('#zap').onclick = () => { guarda.grava('ultimo', sacola); setTimeout(() => abre({ tit: 'Falta só enviar', voltar: revisar, corpo: '<div class="vazio"><h3>Toque em enviar no WhatsApp</h3><p>O pedido só chega na loja depois que você mandar a mensagem. Já mandou?</p></div>', pe: '<button class="cheio" id="fim">Já mandei, esvaziar sacola</button>', depois() { $('#fim').onclick = () => { sacola = []; salvaSacola(); fecha(); avisa('Bom apetite!'); }; } }), 600); }; } });
}

/* ---------- ligações ---------- */
$('#folhaCorpo').addEventListener('click', e => { const b = e.target.closest('[data-ir],[data-mais]'); if (!b) return; if (b.dataset.ir) { fecha(); vai(prods.indexOf(prod(b.dataset.ir)), false); } else { const p = prod(b.dataset.mais); poe({ id: p.id, qtd: 1, sel: novaSel(p), obs: '' }, true); verSacola(true); enche(); } });
$('#btFav').onclick = () => favorita(); $('#btDentro').onclick = () => abreDentro(!dentro); $('#btMontar').onclick = () => montar(); $('#btLista').onclick = () => lista(); $('#btBusca').onclick = () => lista(true); $('#btSacola').onclick = () => verSacola();
$('#btAdd').onclick = () => { if (ver && quer(prods[atual].id)) { sacola = sacola.filter(i => i.id != prods[atual].id); salvaSacola(); return; } if (!voo) poe({ id: prods[atual].id, qtd: 1, sel: novaSel(prods[atual]), obs: '' }); };
$('#btEnviar').onclick = async () => { const p = prods[atual], u = location.href.split('#')[0] + '#' + p.id, t = `${p.nome}, ${R$(p.preco)}, ${L.nome}`; try { if (navigator.share) { await navigator.share({ title: p.nome, text: t, url: u }); return; } } catch (e) { if (e.name == 'AbortError') return; } copia(`${t}\n${u}`); };
document.title = `${L.nome}, cardápio digital`; $('#lojaNome').textContent = L.nome; const st = () => $('#lojaStatus').textContent = L.horario.some(h => h?.[0]) && !(ver && mesa) ? mesa ? `Mesa ${mesa}` : situacao().t : L.frase || ''; st(); setInterval(st, 60000);
$('#abas').innerHTML = D.categorias.filter(c => prods.some(p => p.categoria == c)).map(c => `<button data-c="${esc(c)}">${esc(c)}</button>`).join('');
$('#abas').onclick = e => { const c = e.target.dataset?.c; if (!c) return; let i = prods.findIndex((p, j) => j > atual && p.categoria == c); if (i < 0) i = prods.findIndex(p => p.categoria == c); vai(i); };
$('#btSacola').addEventListener('animationend', e => e.currentTarget.classList.remove('pula'));
addEventListener('hashchange', () => { const i = prods.findIndex(p => '#' + p.id == location.hash); if (i >= 0 && i != atual) vai(i, false); });
let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { const i = atual; mede(); vai(i, false); }, 120); });
$('#palco').addEventListener('webglcontextlost', e => { e.preventDefault(); setTimeout(() => location.reload(), 400); });
window.addEventListener('foto-pronta', () => { for (const k in minis) if (prod(k)?.foto) delete minis[k]; });
window.APP = { D, L, guarda, esc, R$, ico, copia, tintaDe, modelos, get atual() { return atual; } };

if (ver) { $('#btFav').hidden = true; $('#btMontar span').textContent = 'Detalhes'; $('#btSacola use').setAttribute('href', '#i-coracao'); $('#btSacola').classList.add('amei'); }
if (!prods.length) { feed.innerHTML = '<div class="vazio"><h3>Cardápio vazio</h3><p>Adicione produtos no painel.</p></div>'; for (const s of ['#barra', '#trilho', '#abas']) $(s).hidden = true; }
else {
  salvaSacola(); try { history.scrollRestoration = 'manual'; } catch {}
  mede(); const ini = prods.findIndex(p => '#' + p.id == location.hash); troca(Math.max(0, ini)); if (ini > 0) vai(ini, false);
  // abertura: as partes do primeiro produto caem no lugar
  const m = modelo(atual); if (m && !calmo) { for (const q of m.partes) if (!q.sub && q.alvo) q.v = 0; const ord = m.partes.filter(q => q.alvo); ord.forEach((q, i) => { q.alvo = 0; setTimeout(() => { q.alvo = 1; }, 120 + i * 75); }); m.ent = 1; }
  if (!guarda.le('dica', 0)) setTimeout(() => { if (!atual) $('#dica').style.opacity = 1; }, 1800);
  requestAnimationFrame(quadro); adT = setTimeout(adianta, 1500);
  document.fonts?.ready.then(() => { medeNomes(); for (const x of modelos) if (x?.cor) x.corAtual = null, x.aplica(null); });
}
}
