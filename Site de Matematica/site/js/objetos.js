// Um objeto 3D por assunto. Cada um tem dois momentos, e a passagem entre eles mostra a ideia do degrau.
// Devolve { g, larg, alt, inclina, giro, anima(a, t) }. a vai de 0 a 1 (momento), t é o tempo em segundos.
export function criarObjetos(K) {
  const { T, PI, V, torno, caixa, tela, grao, mat, pint, M, G, pizza } = K;
  const suave = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
  const atraso = (a, i, n) => suave(a * (1 + n * .12) - i * .12);
  let veio;
  const madeira = cor => {
    veio ||= tela(256, 256, (x, w) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, w); for (let i = 0; i < 70; i++) { x.strokeStyle = `rgba(70,35,10,${.03 + (i % 5) * .018})`; x.lineWidth = 1 + (i * 7) % 4; x.beginPath(); const y = (i * 37) % w; x.moveTo(0, y); x.bezierCurveTo(80, y + (i % 9) - 4, 170, y - (i % 7), w, y + (i % 5) - 2); x.stroke(); } }, [.7, .7]);
    return mat(cor, { map: veio, roughness: .55, clearcoat: .2, clearcoatRoughness: .4 });
  };
  const CU = ['#f7f1e6', '#e0372c', '#8fcf4a', '#b04fa8', '#ffd21f', '#1e8a4a', '#2a2a30', '#94562f', '#2f6be0', '#ff8a1f'];
  const letra = (txt, w, h, o = {}) => { const t = tela(w, h, (x, a, b) => { x.fillStyle = o.fundo || '#fff'; x.fillRect(0, 0, a, b); x.fillStyle = o.cor || '#241606'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `${o.tam || 120}px "Bagel Fat One","Arial Black",sans-serif`; x.fillText(txt, a / 2, b / 2 + (o.dy || 0)); }); return t; };

  return {
    // Escada de barrinhas: os blocos sobem um a um
    inicio() {
      const g = new T.Group(), b = [1, 2, 3, 4, 5].map((n, i) => { const o = M(caixa(.62, .62 * n, .62, .07), madeira(CU[[4, 1, 8, 2, 9][i]])); g.add(o); return [o, n, i]; });
      return { g, larg: 3.7, alt: 3.9, inclina: .18, giro: -.5, anima(a, t) { for (const [o, n, i] of b) { const s = .12 + .88 * atraso(a, i, 5); o.scale.y = s; o.position.set((i - 2) * .64, -1.55 + .31 * n * s, 0); } } };
    },
    // Pizza de 8 pedaços: 3 saem
    ideia() {
      const g = new T.Group(), ps = pizza(); ps.forEach(p => g.add(p.obj));
      return { g, larg: 4.1, alt: 3.3, inclina: .95, giro: .2, anima(a) { ps.forEach((p, i) => { const k = i < 3 ? atraso(a, i, 3) : 0; p.obj.position.set(p.dir[0] * k * .55, k * .12, p.dir[1] * k * .55); }); } };
    },
    // Barra de chocolate: metade cortada em mais pedaços continua sendo metade
    equiv() {
      const g = new T.Group(), ps = [], esc = mat('#5a2a10', { roughness: .5, clearcoat: .2, clearcoatRoughness: .4 }), cl = mat('#f6dcae', { roughness: .35, clearcoat: .5 });
      for (let l = 0; l < 4; l++) for (let c = 0; c < 2; c++) { const m = c ? cl : esc, o = G(M(caixa(1.3, .3, .72, .06), m)); const t = M(caixa(1.02, .1, .46, .05), m); t.position.y = .18; o.add(t); g.add(o); ps.push([o, l, c]); }
      return { g, larg: 3.5, alt: 3.5, inclina: 1.02, giro: .22, anima(a) { const k = suave(a); for (const [o, l, c] of ps) o.position.set((c ? .67 : -.67), 0, (l - 1.5) * .735 + (l < 2 ? -1 : 1) * .09 * k + (l === 0 ? -.13 : l === 3 ? .13 : 0) * k); } };
    },
    // Balança: um terço pesa mais que um quinto
    comparar() {
      const lat = mat('#f0b429', { metalness: .75, roughness: .24, clearcoat: .6 }), g = new T.Group();
      const base = M(torno([[0, 0], [.7, 0], [.75, .1], [.45, .2], [.13, .34], [.09, .8], [.09, 2.3], [.16, 2.42], [0, 2.6]], 48, 60), lat); base.position.y = -1.4;
      const eixo = new T.Group(); eixo.position.y = .95; const trave = M(new T.CapsuleGeometry(.06, 2.4, 6, 16).rotateZ(PI / 2), lat); eixo.add(trave);
      const prato = (n, cor) => { const p = new T.Group(); const d = M(torno([[0, 0], [.4, .03], [.62, .14], [.66, .2], [.6, .17], [.38, .07], [0, .05]], 48, 30), Object.assign(lat.clone(), { side: T.DoubleSide })); d.position.y = -1.25; p.add(d);
        for (let i = 0; i < 3; i++) { const r = i * 2.094 + .5, a = V(0, 0, 0), b = V(Math.cos(r) * .6, -1.08, Math.sin(r) * .6), f = M(new T.CylinderGeometry(.012, .012, a.distanceTo(b), 6), lat); f.position.copy(a.clone().add(b).multiplyScalar(.5)); f.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); p.add(f); }
        const c = M(caixa(.66, n, .5, .06), madeira(cor)); c.position.y = -1.2 + n / 2; p.add(c); return p; };
      const e = prato(.8, CU[1]), d = prato(.48, CU[8]); g.add(base, eixo, e, d);
      return { g, larg: 3.8, alt: 3.2, inclina: .16, giro: -.3, anima(a, t) { const r = .2 * suave(a) + Math.sin(t * 1.6) * .012; eixo.rotation.z = r; e.position.set(-1.2 * Math.cos(r), .95 - 1.2 * Math.sin(r), 0); d.position.set(1.2 * Math.cos(r), .95 + 1.2 * Math.sin(r), 0); } };
    },
    // Um inteiro de 6 e, em cima, meio mais um terço
    somar() {
      const g = new T.Group(), u = .54, bl = (n, cor) => { const o = new T.Group(); for (let i = 0; i < n; i++) { const c = M(caixa(u - .015, .54, .8, .05), madeira(cor)); c.position.x = (i - (n - 1) / 2) * u; o.add(c); } g.add(o); return o; };
      const todo = bl(6, CU[0]), a3 = bl(3, CU[9]), a2 = bl(2, CU[8]); todo.position.y = -.62;
      return { g, larg: 3.5, alt: 2.5, inclina: .32, giro: -.35, anima(a) { const k = suave(a), j = suave(a * 1.3 - .3); a3.position.set(-1.5 * u, .95 - 1.02 * k, 0); a2.position.set(1 * u + (1 - j) * .32, 1.25 - 1.32 * j, 0); a3.rotation.z = .14 * (1 - k); a2.rotation.z = -.2 * (1 - j); } };
    },
    // 12 cubos: dois terços deles se levantam
    multiplicar() {
      const g = new T.Group(), ps = []; for (let c = 0; c < 4; c++) for (let l = 0; l < 3; l++) { const o = M(caixa(.66, .66, .66, .08), madeira(l < 2 ? CU[4] : CU[8])); g.add(o); ps.push([o, c, l]); }
      return { g, larg: 3.5, alt: 2.7, inclina: .62, giro: -.55, anima(a) { for (const [o, c, l] of ps) o.position.set((c - 1.5) * .72, (l < 2 ? .62 : 0) * atraso(a, c, 4) - .2, (l - 1) * .72 + (l === 2 ? .12 * suave(a) : 0)); } };
    },
    // O sinal de porcentagem
    converter() {
      const g = new T.Group(), v = mat('#ff3d5a', { roughness: .2, clearcoat: 1, clearcoatRoughness: .1 }), b = mat('#fffaf0', { roughness: .2, clearcoat: 1, clearcoatRoughness: .1 });
      const r = [1, -1].map(s => { const o = M(new T.TorusGeometry(.5, .23, 32, 72), v); g.add(o); return [o, s]; }), h = M(new T.CapsuleGeometry(.21, 2.5, 12, 32), b); h.rotation.z = -.6; g.add(h);
      return { g, larg: 3, alt: 3, inclina: .1, giro: -.45, anima(a, t) { const k = suave(a); for (const [o, s] of r) { o.position.set(-s * (.82 + .16 * k), s * (.78 + .1 * k), 0); o.rotation.y = k * PI * s; } h.rotation.y = k * PI; } };
    },
    // Dez moedas: três sobem
    porcento() {
      const g = new T.Group(), ouro = mat('#ffc02e', { metalness: .78, roughness: .26, clearcoat: .5 }), face = mat('#fff', { map: letra('10', 256, 256, { fundo: '#ffc02e', cor: '#a86a00', tam: 130, dy: 6 }), metalness: .6, roughness: .32 });
      const m = Array.from({ length: 10 }, (_, i) => { const o = G(M(new T.CylinderGeometry(.8, .8, .2, 72), [ouro, face, face])); const an = M(new T.TorusGeometry(.75, .05, 12, 72).rotateX(PI / 2), ouro); an.position.y = .1; o.add(an); o.rotation.y = i * .7; g.add(o); return [o, i]; });
      return { g, larg: 2.8, alt: 3.2, inclina: .42, giro: 0, anima(a) { const s = suave(a); for (const [o, i] of m) { const k = i > 6 ? atraso(a, 9 - i, 3) : 0; o.position.set(Math.sin(i * 2.3) * .035 + (i > 6 ? .1 * k : 0), -1.25 + i * .235 + (i > 6 ? .55 * k : 0) - .2 * s, Math.cos(i * 1.7) * .035); } } };
    },
    // Etiqueta de preço que vira
    variacao() {
      const s = new T.Shape(), w = .95, h = 1.45; s.moveTo(-w, -h + .2); s.quadraticCurveTo(-w, -h, -w + .2, -h); s.lineTo(w - .2, -h); s.quadraticCurveTo(w, -h, w, -h + .2); s.lineTo(w, .75); s.lineTo(.42, h); s.lineTo(-.42, h); s.lineTo(-w, .75); s.closePath();
      const f = new T.Path(); f.absarc(0, 1.08, .15, 0, PI * 2, true); s.holes.push(f);
      const g = new T.Group(), c = new T.Group(), corpo = M(new T.ExtrudeGeometry(s, { depth: .12, bevelSize: .04, bevelThickness: .04, bevelSegments: 4, curveSegments: 24 }).translate(0, 0, -.06), mat('#ffe14a', { roughness: .4, clearcoat: .35 }));
      const placa = (txt, cor, z) => { const o = new T.Mesh(new T.PlaneGeometry(1.75, 1.3), new T.MeshStandardMaterial({ map: tela(448, 332, (x, a, b) => { x.clearRect(0, 0, a, b); x.fillStyle = cor; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '78px "Bagel Fat One","Arial Black",sans-serif'; x.fillText('R$', a / 2, 62); x.font = '190px "Bagel Fat One","Arial Black",sans-serif'; x.fillText(txt, a / 2, 212); }), transparent: true, roughness: .5 })); o.position.set(0, -.42, z); if (z < 0) o.rotation.y = PI; return o; };
      const arg = M(new T.TorusGeometry(.2, .045, 12, 48), mat('#fff', { metalness: .9, roughness: .2 })); arg.position.y = 1.08;
      const cor = M(new T.TubeGeometry(new T.CatmullRomCurve3([V(0, 1.1, .05), V(.12, 1.5, .1), V(.42, 1.75, 0), V(.3, 2, -.1), V(-.05, 1.8, -.05), V(0, 1.1, -.05)]), 60, .035, 10), mat('#fff', { roughness: .8 }));
      c.add(corpo, placa('100', '#1f1530', .105), placa('80', '#d4202f', -.105), arg, cor); c.position.y = -.2; g.add(c);
      return { g, larg: 2.7, alt: 3.5, inclina: .06, giro: -.3, anima(a, t) { c.rotation.y = suave(a) * PI; c.rotation.z = -.1 + Math.sin(t * 1.3) * .03; } };
    },
    // Casinhas: a mesma casa em três tamanhos
    razao() {
      const g = new T.Group(), casa = cor => { const o = new T.Group(), par = M(caixa(1, .85, .9, .04), madeira('#fff3dc')); par.position.y = .42; const s = new T.Shape(); s.moveTo(-.66, 0); s.lineTo(.66, 0); s.lineTo(0, .62); s.closePath(); const te = M(new T.ExtrudeGeometry(s, { depth: 1, bevelSize: .03, bevelThickness: .03, bevelSegments: 3 }).translate(0, 0, -.5), madeira(cor)); te.position.y = .86; const po = M(caixa(.26, .46, .06, .025), madeira(CU[7])); po.position.set(-.18, .24, .46); const ja = M(caixa(.24, .24, .06, .025), madeira('#7fd0ff')); ja.position.set(.22, .5, .46); const ch = M(caixa(.16, .5, .16, .02), madeira(CU[0])); ch.position.set(.32, 1.3, -.1); o.add(par, te, po, ja, ch); g.add(o); return o; };
      const p = casa(CU[1]), m = casa(CU[8]), q = casa(CU[9]);
      return { g, larg: 3.8, alt: 3, inclina: .24, giro: -.4, anima(a) { const k = suave(a), e = [.42, .42 + .28 * k, .42 + .84 * k]; [p, m, q].forEach((o, i) => o.scale.setScalar(e[i])); p.position.set(-1.25 - .08 * k, -1, .35); m.position.set(-.55 - .06 * k + .2 * (1 - k), -1, .1); q.position.set(.72 + .05 * k - .3 * (1 - k), -1, -.2 + .2 * (1 - k)); } };
    },
    // Engrenagens: a menor, com metade dos dentes, gira duas vezes mais
    regra3() {
      const roda = (n, r, cor) => { const s = new T.Shape(), d = .17; for (let i = 0; i < n; i++) { const a = i / n * PI * 2, u = PI * 2 / n; [[r - d * .6, 0], [r - d * .6, .24], [r + d * .5, .33], [r + d * .5, .62], [r - d * .6, .71]].forEach(([q, k], j) => { const x = Math.cos(a + u * k) * q, y = Math.sin(a + u * k) * q; i || j ? s.lineTo(x, y) : s.moveTo(x, y); }); } s.closePath(); const f = new T.Path(); f.absarc(0, 0, r * .2, 0, PI * 2, true); s.holes.push(f); for (let i = 0; i < 5; i++) { const h = new T.Path(), a = i * PI * 2 / 5; h.absarc(Math.cos(a) * r * .54, Math.sin(a) * r * .54, r * .17, 0, PI * 2, true); s.holes.push(h); } const o = M(new T.ExtrudeGeometry(s, { depth: .3, bevelSize: .03, bevelThickness: .03, bevelSegments: 3, curveSegments: 20 }).translate(0, 0, -.15), mat(cor, { roughness: .45, clearcoat: .3, clearcoatRoughness: .3 })); return o; };
      const g = new T.Group(), A = roda(20, 1.1, '#2f6be0'), B = roda(10, .55, '#fff6e6'), am = mat('#1d1633', { roughness: .35, metalness: .4 }), pA = M(new T.CylinderGeometry(.2, .2, .55, 32).rotateX(PI / 2), am), pB = M(new T.CylinderGeometry(.1, .1, .55, 32).rotateX(PI / 2), am);
      A.position.set(-.55, -.3, 0); pA.position.copy(A.position); B.position.set(.62, .85, 0); pB.position.copy(B.position); g.add(A, B, pA, pB);
      // encaixe: na direção entre os centros, um dente da menor fica no vão da maior
      const dir = Math.atan2(1.15, 1.17), meio = .475;
      return { g, larg: 3.5, alt: 3.3, inclina: .05, giro: -.42, viva: true, anima(a, t) { const r = t * .5 + suave(a) * PI; const pa = PI * 2 / 20, pb = PI * 2 / 10, f = (dir + r) / pa; A.rotation.z = -r; B.rotation.z = dir + PI + (f - meio + .5) * pb - meio * pb; } };
    },
    /* ---------- Níveis seguintes ---------- */
    // Termômetro que desce abaixo do zero
    termometro() {
      const g = new T.Group(), verm = mat('#ff2f3f', { roughness: .2, clearcoat: 1 }), base = M(caixa(1.5, 3.3, .22, .1), madeira('#fff3dc')), bulbo = M(new T.SphereGeometry(.34, 40, 30), verm), col = M(new T.CylinderGeometry(.13, .13, 1, 24).translate(0, .5, 0), verm);
      bulbo.position.set(-.2, -1.15, .2); col.position.set(-.2, -1.15, .2); g.add(base, bulbo, col);
      for (let i = 0; i < 9; i++) { const z = i === 4, t = M(caixa(z ? .62 : .32, z ? .07 : .045, .05, .015), mat(z ? '#e0372c' : '#241606')); t.position.set(z ? .4 : .3, -.7 + i * .25, .13); g.add(t); }
      return { g, larg: 2.7, alt: 3.7, inclina: .06, giro: -.4, anima(a) { col.scale.y = 1.95 - 1.2 * suave(a); } };
    },
    // Cubo 3 x 3 x 3 que se abre
    cubo() {
      const g = new T.Group(), ps = []; for (let i = 0; i < 27; i++) { const p = [i % 3 - 1, Math.floor(i / 3) % 3 - 1, Math.floor(i / 9) - 1], o = M(caixa(.62, .62, .62, .08), madeira(CU[[1, 4, 8][p[1] + 1]])); g.add(o); ps.push([o, p]); }
      return { g, larg: 3.5, alt: 3.3, inclina: .45, giro: -.6, anima(a) { const d = .64 + .22 * suave(a); for (const [o, p] of ps) o.position.set(p[0] * d, p[1] * d, p[2] * d); } };
    },
    // Duas retas que se cruzam em um ponto, sobre um quadro
    plano() {
      const g = new T.Group(), q = M(caixa(3, 3, .14, .1), madeira('#fff3dc')); g.add(q); const f = mat('#cdbf9f'); for (let i = -2; i <= 2; i++) { const h = M(caixa(2.7, i ? .02 : .055, .03, .008), i ? f : mat('#241606')), v = M(caixa(i ? .02 : .055, 2.7, .03, .008), i ? f : mat('#241606')); h.position.set(0, i * .55, .08); v.position.set(i * .55, 0, .08); g.add(h, v); }
      const r = c => { const o = new T.Group(); o.add(M(new T.CapsuleGeometry(.06, 2.7, 8, 20).rotateZ(PI / 2), mat(c, { roughness: .25, clearcoat: .8 }))); g.add(o); return o; }, A = r('#e0372c'), B = r('#2f6be0'), p = M(new T.SphereGeometry(.17, 32, 24), mat('#ffd21f', { roughness: .2, clearcoat: 1 })); g.add(p); p.position.set(.55, .55, .26);
      A.position.set(.35, .35, .2); B.position.set(.3, .6, .2);
      return { g, larg: 3.6, alt: 3.5, inclina: .1, giro: -.4, anima(a) { const k = suave(a); A.rotation.z = .785 - .5 * (1 - k); B.rotation.z = -.2 - .5 * (1 - k); p.scale.setScalar(.01 + k); } };
    },
    // Leque: o ângulo abre
    angulo() {
      const g = new T.Group(), b = c => { const o = new T.Group(), x = M(caixa(2.6, .3, .2, .08), madeira(c)); x.position.x = 1.3; o.add(x); g.add(o); return o; }, A = b(CU[8]), B = b(CU[1]), pino = M(new T.CylinderGeometry(.26, .26, .5, 40).rotateX(PI / 2), mat('#ffd21f', { metalness: .6, roughness: .25 })); g.add(pino); B.position.z = .02;
      const bol = Array.from({ length: 9 }, () => { const o = M(new T.SphereGeometry(.09, 20, 16), mat('#fffaf0', { roughness: .2, clearcoat: 1 })); g.add(o); return o; }); for (const o of [A, B, pino]) o.position.x = -1.1, o.position.y = -1;
      return { g, larg: 3.4, alt: 3.2, inclina: .12, giro: -.35, anima(a) { const t = .55 + 1.02 * suave(a); B.rotation.z = t; bol.forEach((o, i) => { const u = t * (i + 1) / 10; o.position.set(-1.1 + Math.cos(u) * 1.25, -1 + Math.sin(u) * 1.25, .12); }); } };
    },
    // Quadrados 3, 4 e 5 em volta do triângulo
    pitagoras() {
      const g = new T.Group(), u = .3, quad = (n, c, x, y, r) => { const o = new T.Group(), m = madeira(c); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const b = M(caixa(u * .94, u * .94, .28, .035), m); b.position.set((i + .5) * u, (j + .5) * u, 0); o.add(b); } o.position.set(x, y, 0); o.rotation.z = r; g.add(o); return o; };
      const x0 = -.55, y0 = -.45, A = quad(3, CU[1], x0 - 3 * u, y0, 0), B = quad(4, CU[4], x0, y0 - 4 * u, 0), C = quad(5, CU[8], x0 + 4 * u, y0, PI / 2 - Math.atan2(3, 4) + 0); C.rotation.z = Math.atan2(4, 3); C.rotation.z = PI / 2 - Math.atan2(3, 4);
      C.position.set(x0, y0 + 3 * u, 0); C.rotation.z = -Math.atan2(3, 4);
      const s = new T.Shape(); s.moveTo(0, 0); s.lineTo(4 * u, 0); s.lineTo(0, 3 * u); s.closePath(); const t = M(new T.ExtrudeGeometry(s, { depth: .2, bevelSize: .01, bevelThickness: .02 }).translate(0, 0, -.1), madeira('#fff3dc')); t.position.set(x0, y0, 0); g.add(t);
      return { g, larg: 3.7, alt: 3.7, inclina: .1, giro: -.35, anima(a) { const k = suave(a) * .28; A.position.set(x0 - 3 * u - k, y0, 0); B.position.set(x0, y0 - 4 * u - k, 0); C.position.set(x0 + .6 * k, y0 + 3 * u + .8 * k, 0); } };
    },
    // Tapete de ladrilhos: contorno e área
    ladrilho() {
      const g = new T.Group(), ps = []; for (let i = 0; i < 20; i++) { const x = i % 5, y = Math.floor(i / 5), b = x === 0 || x === 4 || y === 0 || y === 3, o = M(caixa(.6, .2, .6, .05), madeira(b ? CU[1] : CU[4])); g.add(o); ps.push([o, x, y, b]); }
      return { g, larg: 3.8, alt: 2.9, inclina: .85, giro: -.4, anima(a) { const k = suave(a); for (const [o, x, y, b] of ps) o.position.set((x - 2) * .64, b ? .42 * k : 0, (y - 1.5) * .64); } };
    },
    // Colunas desiguais que se nivelam na média
    media() {
      const h = [2.6, 1, 2, .8, 1.6], g = new T.Group(), b = h.map((n, i) => { const o = M(caixa(.58, 1, .62, .07), madeira(CU[[9, 4, 1, 2, 8][i]])); g.add(o); return [o, n, i]; });
      return { g, larg: 3.6, alt: 3.2, inclina: .2, giro: -.45, anima(a) { for (const [o, n, i] of b) { const y = n + (1.6 - n) * suave(a); o.scale.y = y; o.position.set((i - 2) * .64, -1.3 + y / 2, 0); } } };
    },
    // Dado que rola
    dado() {
      const g = new T.Group(), d = new T.Group(), c = M(caixa(1.5, 1.7, 1.5, .24), mat('#fffaf0', { roughness: .22, clearcoat: 1, clearcoatRoughness: .1 })), p = mat('#e0372c', { roughness: .25, clearcoat: .6 }); d.add(c);
      const F = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, 1], [-1, 1], [1, -1]], 5: [[-1, -1], [1, 1], [-1, 1], [1, -1], [0, 0]], 6: [[-1, -1], [1, 1], [-1, 1], [1, -1], [-1, 0], [1, 0]] };
      const R = { 1: [0, 0, 0], 6: [0, PI, 0], 2: [-PI / 2, 0, 0], 5: [PI / 2, 0, 0], 3: [0, PI / 2, 0], 4: [0, -PI / 2, 0] };
      for (const k in F) { const f = new T.Group(); for (const [x, y] of F[k]) { const o = M(new T.SphereGeometry(k === '1' ? .24 : .155, 28, 20).scale(1, 1, .22), p); o.position.set(x * .46, y * .46, .862); f.add(o); } f.rotation.set(...R[k]); d.add(f); } g.add(d);
      return { g, larg: 3, alt: 2.9, inclina: .42, giro: -.55, anima(a) { const k = suave(a); d.rotation.set(-k * PI * 1.5, 0, -k * PI); d.position.y = Math.sin(k * PI) * .55; } };
    },
    // Dois anéis: o que é dos dois
    aneis() {
      const g = new T.Group(), an = c => { const o = M(new T.TorusGeometry(1, .17, 28, 90), mat(c, { roughness: .2, clearcoat: 1 })); g.add(o); return o; }, A = an('#ff3d5a'), B = an('#2f6be0'), b = [[0, .35], [0, -.35], [0, 0]].map(([x, y]) => { const o = M(new T.SphereGeometry(.17, 30, 22), mat('#ffd21f', { roughness: .2, clearcoat: 1 })); g.add(o); return [o, x, y]; });
      return { g, larg: 3.9, alt: 2.8, inclina: .12, giro: -.3, anima(a) { const k = suave(a), d = 1.15 - .6 * k; A.position.set(-d, 0, 0); B.position.set(d, 0, .05); A.rotation.y = .18; B.rotation.y = -.18; b.forEach(([o, x, y]) => { o.position.set(x, y * (.4 + .6 * k), 0); o.scale.setScalar(.01 + k); }); } };
    },
    // Bola lançada: a parábola
    parabola() {
      const g = new T.Group(), n = 13, bs = Array.from({ length: n }, (_, i) => { const x = (i / (n - 1) - .5) * 3.1, o = M(new T.SphereGeometry(.1, 24, 18), mat('#fffaf0', { roughness: .2, clearcoat: 1 })); o.position.set(x, 1.25 - x * x * 1.05, 0); g.add(o); return o; }), gd = M(new T.SphereGeometry(.34, 40, 30), mat('#ff6a1f', { roughness: .35, clearcoat: .6 })), ch = M(caixa(3.5, .18, 1, .07), madeira(CU[2])); ch.position.y = -1.45; g.add(gd, ch);
      return { g, larg: 3.9, alt: 3.4, inclina: .12, giro: -.3, anima(a) { const x = -1.5 + 1.5 * suave(a); gd.position.set(x, 1.25 - x * x * 1.05, 0); gd.rotation.z = -x * 2; } };
    },
    // Pilhas que dobram: 1, 2, 4, 8
    dobra() {
      const g = new T.Group(), b = []; [1, 2, 4, 8].forEach((n, i) => { for (let j = 0; j < n; j++) { const o = M(caixa(.6, .34, .6, .05), madeira(CU[[4, 9, 1, 3][i]])); g.add(o); b.push([o, i, j]); } });
      return { g, larg: 3.5, alt: 3.5, inclina: .2, giro: -.45, anima(a) { for (const [o, i, j] of b) { const k = i ? atraso(a, i + j * .3, 6) : 1; o.position.set((i - 1.5) * .74, -1.4 + j * .36 * k, 0); o.scale.setScalar(.35 + .65 * k); } } };
    },
    // Roda-gigante
    roda() {
      const g = new T.Group(), r = new T.Group(), br = mat('#fffaf0', { roughness: .3, clearcoat: .6 }); r.add(M(new T.TorusGeometry(1.25, .06, 16, 90), br)); const cab = [];
      for (let i = 0; i < 8; i++) { const a = i * PI / 4, h = M(new T.CylinderGeometry(.03, .03, 1.25, 10).translate(0, .625, 0), br); h.rotation.z = a; r.add(h); const c = M(caixa(.36, .34, .36, .1), mat(CU[[1, 4, 8, 2, 9, 3, 5, 1][i]], { roughness: .3, clearcoat: .7 })); g.add(c); cab.push([c, a]); }
      const pe = s => { const o = M(new T.CylinderGeometry(.06, .08, 1.85, 14), mat('#2f6be0', { roughness: .3 })); o.position.set(s * .5, -.88, 0); o.rotation.z = s * .55; g.add(o); }; pe(1); pe(-1); const m = M(new T.CylinderGeometry(.16, .16, .4, 30).rotateX(PI / 2), mat('#ffd21f', { metalness: .5, roughness: .3 })); g.add(r, m);
      return { g, larg: 3.5, alt: 3.6, inclina: .08, giro: -.5, anima(a, t) { const z = t * .25 + suave(a) * PI / 2; r.rotation.z = z; for (const [c, u] of cab) c.position.set(-Math.sin(u + z) * 1.25, Math.cos(u + z) * 1.25 - .16, 0); } };
    },
    // Cilindro, cone e esfera
    solidos() {
      const g = new T.Group(), ac = c => mat(c, { roughness: .25, clearcoat: .9, clearcoatRoughness: .15 }), cil = M(new T.CylinderGeometry(.55, .55, 1.5, 60), ac('#2f6be0')), cone = M(new T.ConeGeometry(.55, 1.5, 60), ac('#ffd21f')), esf = M(new T.SphereGeometry(.5, 48, 36), ac('#ff3d5a')); g.add(cil, cone, esf);
      return { g, larg: 3.8, alt: 2.7, inclina: .22, giro: -.35, anima(a) { const k = suave(a); cil.position.set(-1.05 + .2 * k, -.3, -.2); cone.position.set(.35 - .1 * k, -.3 + Math.sin(k * PI) * .5, .15); esf.position.set(1.35, -.55 + .25 * k, -.1); } };
    },
    // Combinações: 3 cores em 3 formas
    combina() {
      const g = new T.Group(), ps = []; for (let i = 0; i < 9; i++) { const f = i % 3, c = ['#ff3d5a', '#ffd21f', '#2f6be0'][Math.floor(i / 3)], o = M([caixa(.56, .56, .56, .08), new T.SphereGeometry(.32, 36, 26), new T.ConeGeometry(.34, .62, 40)][f], mat(c, { roughness: .28, clearcoat: .8 })); g.add(o); ps.push([o, f, Math.floor(i / 3), i]); }
      return { g, larg: 3.3, alt: 3.3, inclina: .5, giro: -.4, anima(a) { for (const [o, f, l, i] of ps) { const k = l ? atraso(a, i - 3, 6) : 1; o.scale.setScalar(.02 + .98 * k); o.position.set((f - 1) * .92, 0, (l - 1) * .92); o.rotation.y = k * PI; } } };
    },
    // Curva do sino feita de barras
    sino() {
      const g = new T.Group(), b = Array.from({ length: 11 }, (_, i) => { const x = i - 5, o = M(caixa(.29, 1, .55, .05), madeira(Math.abs(x) < 2 ? CU[1] : Math.abs(x) < 4 ? CU[9] : CU[4])); g.add(o); return [o, x]; });
      return { g, larg: 3.8, alt: 3.1, inclina: .16, giro: -.35, anima(a) { const s = 3.2 - 1.6 * suave(a); for (const [o, x] of b) { const h = .12 + (4 / s) * Math.exp(-x * x / (2 * s * s)); o.scale.y = h; o.position.set(x * .31, -1.3 + h / 2, 0); } } };
    },
    // Hélice: girar e crescer
    helice() {
      const g = new T.Group(), n = 30, b = Array.from({ length: n }, (_, i) => { const o = M(new T.SphereGeometry(.09 + i * .0045, 26, 20), mat(new T.Color().setHSL(.95 - i / n * .5, .9, .56).getStyle(), { roughness: .2, clearcoat: 1 })); g.add(o); return o; });
      return { g, larg: 3.5, alt: 3.3, inclina: .5, giro: 0, anima(a, t) { const k = .55 + .45 * suave(a); b.forEach((o, i) => { const u = i * .42 * k + t * .3, r = .15 + i * .046; o.position.set(Math.cos(u) * r, (i / n - .5) * 1.7 * k, Math.sin(u) * r); }); } };
    },
    // Relógio: os restos dão a volta
    relogio() {
      const g = new T.Group(), c = M(new T.CylinderGeometry(1.35, 1.35, .3, 80).rotateX(PI / 2), mat('#fffaf0', { roughness: .3, clearcoat: .6 })), ar = M(new T.TorusGeometry(1.38, .14, 24, 90), mat('#e0372c', { roughness: .22, clearcoat: 1 })); g.add(c, ar);
      for (let i = 0; i < 12; i++) { const m = M(caixa(.09, i % 3 ? .16 : .3, .06, .02), mat('#1d1633')); m.position.set(Math.sin(i * PI / 6) * 1.05, Math.cos(i * PI / 6) * 1.05, .17); m.rotation.z = -i * PI / 6; g.add(m); }
      const p = (w, h, cor, z) => { const o = new T.Group(), x = M(caixa(w, h, .07, .03), mat(cor, { roughness: .3 })); x.position.y = h / 2 - .12; o.position.z = z; o.add(x); g.add(o); return o; }, h = p(.15, .75, '#1d1633', .22), m = p(.1, 1.05, '#2f6be0', .3);
      return { g, larg: 3.4, alt: 3.3, inclina: .08, giro: -.45, anima(a) { const k = suave(a); m.rotation.z = -k * PI * 4; h.rotation.z = -(10 + 4 * k) * PI / 6; } };
    },
    // Triângulo de Pascal com bolas
    pascal() {
      const g = new T.Group(), b = []; for (let l = 0; l < 5; l++) for (let i = 0; i <= l; i++) { const o = M(new T.SphereGeometry(.31, 40, 30), mat(CU[[1, 9, 4, 2, 8][l]], { roughness: .2, clearcoat: 1 })); g.add(o); b.push([o, l, i]); }
      return { g, larg: 3.5, alt: 3.3, inclina: .06, giro: -.35, anima(a) { for (const [o, l, i] of b) { const k = l < 2 ? 1 : atraso(a, l - 2, 3); o.scale.setScalar(.45 + .55 * k); o.position.set((i - l / 2) * .66, 1.25 - l * .58, 0); } } };
    },
    // Onda
    onda() {
      const g = new T.Group(), n = 21, b = Array.from({ length: n }, (_, i) => { const o = M(new T.CapsuleGeometry(.065, .5, 8, 18), mat(new T.Color().setHSL(.55 + i / n * .4, .85, .6).getStyle(), { roughness: .22, clearcoat: 1 })), e = M(new T.SphereGeometry(.12, 24, 18), mat('#fffaf0', { roughness: .2, clearcoat: 1 })); g.add(o, e); return [o, e, i]; });
      return { g, larg: 3.9, alt: 2.7, inclina: .2, giro: -.4, viva: true, anima(a, t) { const f = .5 + .5 * suave(a); for (const [o, e, i] of b) { const x = (i / (n - 1) - .5) * 3.3, y = Math.sin(x * 3.4 * f + t * .9) * .85; o.scale.y = Math.max(.06, Math.abs(y) * 1.4); o.position.set(x, y / 2, 0); e.position.set(x, y, 0); } } };
    },
    // Circunferência e tangente
    tangente() {
      const g = new T.Group(), d = M(new T.CylinderGeometry(1, 1, .26, 80).rotateX(PI / 2), mat('#2f6be0', { roughness: .25, clearcoat: .9 })), v = (c, r = .055) => { const o = M(new T.CapsuleGeometry(r, 1, 8, 18), mat(c, { roughness: .25, clearcoat: .8 })); g.add(o); return o; }, A = v('#ffd21f'), B = v('#ff3d5a'), p = M(new T.SphereGeometry(.16, 30, 22), mat('#fffaf0', { roughness: .2, clearcoat: 1 })); d.position.x = -.6; g.add(d, p); p.position.set(1.7, 0, 0);
      const liga = (o, a, b) => { o.position.copy(a.clone().add(b).multiplyScalar(.5)); o.scale.y = a.distanceTo(b); o.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); };
      return { g, larg: 3.9, alt: 2.9, inclina: .1, giro: -.3, anima(a) { const k = suave(a), P = V(1.7, 0, .2), t = Math.acos(1 / 2.3), u = PI + .3 + (t - PI - .3) * (0), h = (.12 + (t - .12) * k); liga(A, P, V(-.6 + Math.cos(t) * 1, -Math.sin(t), .2)); liga(B, P, V(-.6 + Math.cos(PI - .5 + (t - PI + .5) * k), Math.sin(PI - .5 + (t - PI + .5) * k), .2)); p.position.copy(P); } };
    },
    // Matriz de blocos que gira cada linha
    matriz() {
      const g = new T.Group(), ps = []; for (let i = 0; i < 9; i++) { const o = M(caixa(.74, .74, .42, .09), madeira(CU[[1, 4, 8, 9, 2, 3, 5, 1, 4][i]])); g.add(o); ps.push([o, i % 3, Math.floor(i / 3)]); } const ab = s => { const c = M(new T.TorusGeometry(1.5, .07, 16, 50, 1.5), mat('#fffaf0', { roughness: .3 })); c.rotation.z = s > 0 ? -.75 : PI - .75; c.position.x = -s * -.05; g.add(c); }; ab(1); ab(-1);
      return { g, larg: 3.8, alt: 3.2, inclina: .12, giro: -.4, anima(a) { const k = suave(a); for (const [o, x, y] of ps) { const X = x - 1, Y = 1 - y, u = k * PI / 2; o.position.set((X * Math.cos(u) - Y * Math.sin(u)) * .8, (X * Math.sin(u) + Y * Math.cos(u)) * .8, Math.sin(k * PI) * .3); } } };
    },
    // Barras embaixo da curva
    area() {
      const g = new T.Group(), n = 16, f = x => 1.1 + .75 * Math.sin(x * 1.5 + .4), b = Array.from({ length: n }, (_, i) => { const o = M(caixa(1, 1, .6, .02), madeira(CU[i % 2 ? 4 : 9])); g.add(o); return [o, i]; }), c = M(new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({ length: 30 }, (_, i) => { const x = -1.6 + i / 29 * 3.2; return V(x, f(x) - 1.1, .34); })), 90, .06, 14), mat('#e0372c', { roughness: .2, clearcoat: 1 })); g.add(c);
      return { g, larg: 3.8, alt: 2.9, inclina: .16, giro: -.32, anima(a) { const m = 4 + Math.round(12 * suave(a)), w = 3.2 / m; for (const [o, i] of b) { o.visible = i < m; if (i >= m) continue; const x = -1.6 + (i + .5) * w, h = f(x); o.scale.set(w * .95, h, 1); o.position.set(x, -1.1 + h / 2, 0); } } };
    },
    // Xícara de café que esfria
    cafe() {
      const g = new T.Group(), lou = mat('#fffaf0', { roughness: .18, clearcoat: 1, clearcoatRoughness: .08, side: T.DoubleSide }), x = M(torno([[0, 0], [.55, 0], [.62, .06], [.8, .5], [.92, 1.15], [.95, 1.3], [.9, 1.3], [.84, 1.1], [.7, .45], [0, .12]], 64, 60), lou), pi = M(torno([[0, 0], [.7, .02], [1.25, .16], [1.45, .28], [1.4, .3], [1.15, .2], [.6, .08], [0, .07]], 64, 50), lou), al = M(new T.TorusGeometry(.34, .085, 18, 50, PI * 1.2), lou), caf = M(new T.CylinderGeometry(.86, .8, .06, 60), mat('#4a220c', { roughness: .12, clearcoat: 1 }));
      x.position.y = -.75; pi.position.y = -.95; al.position.set(1.02, .02, 0); al.rotation.z = -PI * .6; caf.position.y = .32; g.add(x, pi, al, caf);
      const v = [-.35, 0, .35].map((z, i) => { const o = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([0, 1, 2, 3, 4].map(k => V(Math.sin(k * 1.6 + i) * .14, k * .26, 0))), 40, .055, 12), new T.MeshStandardMaterial({ color: '#fff', transparent: true, roughness: 1 })); o.position.set(z, .55, 0); g.add(o); return o; });
      return { g, larg: 3.5, alt: 3.1, inclina: .32, giro: -.4, anima(a, t) { const k = 1 - suave(a); v.forEach((o, i) => { o.material.opacity = .75 * k; o.scale.set(1, .3 + .7 * k, 1); o.position.y = .5 + Math.sin(t * 1.4 + i) * .05; }); } };
    },
    // Morro com uma bola que procura o ponto mais baixo
    morro() {
      const g = new T.Group(), f = (x, z) => .5 * (x * x + z * z) * .75 - .55 + .14 * Math.sin(3 * x) * Math.cos(2.5 * z), n = 13, ps = []; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = (i / (n - 1) - .5) * 2.7, z = (j / (n - 1) - .5) * 2.7, h = Math.max(.1, f(x, z) + .9), c = new T.Color().setHSL(.62 - Math.min(1, h / 1.9) * .62, .85, .57); const o = M(caixa(.2, h, .2, .02), mat(c.getStyle(), { roughness: .35, clearcoat: .5 })); o.position.set(x, h / 2 - 1, z); g.add(o); }
      const b = M(new T.SphereGeometry(.24, 36, 28), mat('#fffaf0', { roughness: .15, clearcoat: 1 })); g.add(b);
      return { g, larg: 4, alt: 3.2, inclina: .55, giro: -.7, anima(a) { const k = suave(a), r = 1.2 * (1 - k), u = k * 4, x = Math.cos(u) * r, z = Math.sin(u) * r; b.position.set(x, Math.max(.1, f(x, z) + .9) - .78, z); } };
    },
    // Rede de pontos: o caminho mais curto acende
    grafo() {
      const g = new T.Group(), P = [[-1.45, -.7, 0], [-.6, .75, .4], [-.25, -.95, -.4], [.6, .15, .3], [.8, 1.15, -.3], [1.5, -.6, 0]].map(p => V(...p)), L = [[0, 1], [0, 2], [1, 3], [2, 3], [1, 4], [3, 4], [3, 5], [2, 5], [4, 5]], ca = [[0, 2], [2, 5]].map(String), az = mat('#2f6be0', { roughness: .2, clearcoat: 1 }), bola = P.map((p, i) => { const o = M(new T.SphereGeometry(.24, 36, 28), i === 0 || i === 5 ? mat('#e0372c', { roughness: .2, clearcoat: 1 }) : az); o.position.copy(p); g.add(o); return o; }); const acesas = [];
      for (const l of L) { const a = P[l[0]], b = P[l[1]], s = ca.includes(String(l)), m = mat('#fffaf0', { roughness: .3 }), o = M(new T.CylinderGeometry(.055, .055, 1, 16), m); o.position.copy(a.clone().add(b).multiplyScalar(.5)); o.scale.y = a.distanceTo(b); o.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); g.add(o); if (s) acesas.push(o); }
      const A = new T.Color('#fffaf0'), B = new T.Color('#e0372c'); return { g, larg: 3.8, alt: 3, inclina: .2, giro: -.3, anima(a) { const k = suave(a); for (const o of acesas) { o.material.color.lerpColors(A, B, k); o.scale.x = o.scale.z = 1 + 1.1 * k; } } };
    },
  };
}
