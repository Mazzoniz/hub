// Cenas gravadas para o video: tudo roda no proprio jogo, com golpes e tempos marcados
export function roteiro(J, T) { const { S, ent, ar, fx } = J, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), sua = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
  J.zera(); S.fase = 'cine'; S.H.p.set(.6, 0, 7.5); S.B.p.set(-.5, 0, -9); ar.raiz.position.copy(S.B.p); ar.planta(); J.muda(S.B, 'surge'); S.t = 0; let feito = {}; const uma = (k, f) => { if (!feito[k]) { feito[k] = 1; f(); } }; const H = S.H, B = S.B;
  const cor = J.passo.bind(J);
  J.diretor = (t) => { // cameras de cinema
    if (t < 2.7) { const k = sua(t / 2.7); return [V(H.p.x + 1.5 - .7 * k, .75 + .35 * k, H.p.z + 4.3 - .7 * k), V(B.p.x * .5 + .15, 2.25, B.p.z), 52]; }
    if (t < 4.7) { const k = sua((t - 2.7) / 1.4); return [V(H.p.x - .95 + .35 * k, 1.75 + .08 * k, H.p.z - 2.75 + .95 * k), V(H.p.x, 1.80 - .02 * k, H.p.z), 44]; }
    if (S.fase === 'venceu' && t < 13.0) { const k = sua((t - S.fimT) / 1.6); return [V(B.p.x + 4.6 - .8 * k, 1.1 + .5 * k, B.p.z + 11.5 - 1.2 * k), V(B.p.x + .2, 2.3 - .5 * k, B.p.z), 54]; }
    if (t > 13.0) { const k = sua((t - 13) / 2.6); return [V(H.p.x + 1.5 - 1.1 * k, .8 + .25 * k, H.p.z + 4.6 - .7 * k), V(H.p.x, 1.75, H.p.z), 52]; }
    return null; };
  const vai = (x, z) => { ent.x = x; ent.z = z; };
  return { dur: 15.6, passo(dt) { const t = S.t; vai(0, 0);
      if (t > 2.6) uma('ruge', () => J.muda(H, 'ruge')); if (t > 2.6) uma('para', () => { J.muda(B, 'anda'); });
      if (t > 4.7) uma('luta', () => { S.fase = 'luta'; S.cam = null; H.p.set(.4, 0, 6.2); B.p.set(-.4, 0, -2.6); ar.raiz.position.copy(B.p); ar.planta(); document.body.classList.add('luta'); });
      if (t > 4.75 && t < 5.5) vai(-.1, -1); if (t > 4.95) uma('cr', () => J.muda(B, 'crava')); if (t > 5.55) uma('rl', () => { ent.x = 1; ent.z = -.25; H.v.set(6, 0, -1.5); ent.s = 1; });
      if (t > 6.2 && t < 6.6) vai(-.35, -1); if (t > 6.6 && t < 8.6 && H.est !== 'dor') { if (H.est === 'livre' ? H.p.distanceTo(B.p) < 3.9 : H.te > .2) ent.g = 1; else vai(0, -1); }
      if (t > 8.5) uma('pu', () => { for (const p of ar.pernas) p.livre = null; B.per = null; J.muda(B, 'pula'); }); if (t > 8.75 && t < 9.5) vai(.5, 1); if (t > 9.50) uma('r2', () => { ent.x = .3; ent.z = 1; H.v.set(1.5, 0, 6); ent.s = 1; H.inv = 1.4; });
      if (t > 9.95 && t < 10.3) vai(0, -1); if (t > 10.35) uma('fim', () => { B.vida = Math.min(B.vida, 9); H.p.set(B.p.x + .5, 0, B.p.z + 6.6); H.v.set(0, 0, 0); H.a = Math.PI; S.camA = Math.atan2(.5, 6.6); H.gr = 0; J.muda(H, 'salto'); H.inv = 3; }); if (t > 10.9 && t < 11.35 && S.fase === 'luta') S.lento = .45; else S.lento = 0;
      if (t > 11.55 && S.fase === 'luta' && H.est === 'livre') { if (H.p.distanceTo(B.p) > 3.6) vai(0, -1); else ent.g = 1; }
      if (t > 13.0) uma('r3', () => { H.p.set(B.p.x + .3, 0, B.p.z + 5.4); H.v.set(0, 0, 0); H.a = .1; J.muda(H, 'ruge'); document.body.classList.remove('luta'); });
      cor(dt); } }; }
