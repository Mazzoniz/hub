import * as T from 'three';
import { jogo } from './luta.js';
import { semente } from './mundo.js';
import { roteiro } from './roteiro.js';
import dados from './modelos.json';
import bin64 from './modelos.bin';
const q = new URLSearchParams(location.search), gravar = q.has('gravar') || window.GRAVAR, toque = matchMedia('(pointer:coarse)').matches; const $ = i => document.getElementById(i);
const s = atob(bin64), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i);
const op = { gravar, alto: gravar || (!toque && !q.has('leve')), roteiro: gravar }; semente(11);
function hud(S) { $('vu').style.transform = `scaleX(${S.H.vida / 100})`; $('va').style.transform = `scaleX(${S.B.vida / 200})`; }
setTimeout(() => { let J; try { J = jogo($('c'), dados, b.buffer, op, hud); } catch (e) { $('carrega').textContent = 'Este navegador não conseguiu abrir o jogo em 3D. Tente no Chrome do computador.'; console.error(e); return; }
  window.J = J; $('carrega').remove();
  if (gravar) { const R = roteiro(J, T); window.R = R; window.pronto = true; return; }
  let pr = Math.min(devicePixelRatio, op.alto ? 1.5 : 1.25); const aj = () => J.tam(innerWidth, innerHeight, pr); aj(); addEventListener('resize', aj);
  const S = J.S, E = J.ent, tec = {}; const comeca = () => { $('menu').hidden = true; J.zera(); S.fase = 'luta'; document.body.classList.add('luta'); }; $('jogar').onclick = comeca;
  addEventListener('keydown', e => { if (e.repeat) return; tec[e.code] = 1; if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault(); if (e.code === 'KeyJ') E.g = 1; if (e.code === 'KeyK') E.r = 1; if (e.code === 'Space') E.s = 1; if (e.code === 'Enter' && !$('menu').hidden) comeca(); }); addEventListener('keyup', e => tec[e.code] = 0); addEventListener('blur', () => { for (const k in tec) tec[k] = 0; });
  $('c').addEventListener('mousedown', e => { if (e.button === 0) E.g = 1; if (e.button === 2) E.r = 1; }); addEventListener('contextmenu', e => e.preventDefault());
  let jx = 0, jz = 0, jid = null; const al = $('alav'), bo = al.firstElementChild; al.addEventListener('pointerdown', e => { jid = e.pointerId; al.setPointerCapture(jid); mv(e); }); const mv = e => { if (e.pointerId !== jid) return; const r = al.getBoundingClientRect(); jx = (e.clientX - r.left - r.width / 2) / (r.width * .38); jz = (e.clientY - r.top - r.height / 2) / (r.height * .38); const l = Math.hypot(jx, jz); if (l > 1) { jx /= l; jz /= l; } bo.style.transform = `translate(${jx * 38}px,${jz * 38}px)`; }; al.addEventListener('pointermove', mv); const so = () => { jid = null; jx = jz = 0; bo.style.transform = ''; }; al.addEventListener('pointerup', so); al.addEventListener('pointercancel', so); for (const [i, k] of [['bg', 'g'], ['bs', 's'], ['br', 'r']]) $(i).addEventListener('pointerdown', e => { e.preventDefault(); E[k] = 1; });
  let ant = performance.now(), media = 16, n = 0; const roda = agora => { requestAnimationFrame(roda); const ms = agora - ant; ant = agora; const dt = Math.min(.04, ms / 1000); media += (Math.min(ms, 120) - media) * .05; if (++n % 45 === 0 && n > 60) { if (media > 24 && pr > .55) { pr = Math.max(.55, pr * .85); aj(); } else if (media < 13 && pr < Math.min(devicePixelRatio, 1.5)) { pr = Math.min(pr * 1.08, 1.5); aj(); } }
    E.x = (tec.KeyD || tec.ArrowRight ? 1 : 0) - (tec.KeyA || tec.ArrowLeft ? 1 : 0) + jx; E.z = (tec.KeyS || tec.ArrowDown ? 1 : 0) - (tec.KeyW || tec.ArrowUp ? 1 : 0) + jz; J.passo(dt); J.desenha(); if ((S.fase === 'venceu' || S.fase === 'perdeu') && S.t - S.fimT > 3.2 && $('menu').hidden) { $('tit').textContent = S.fase === 'venceu' ? 'Você venceu' : 'Você caiu'; $('jogar').textContent = 'Lutar de novo'; $('menu').hidden = false; document.body.classList.remove('luta'); } }; requestAnimationFrame(roda);
}, 60);
