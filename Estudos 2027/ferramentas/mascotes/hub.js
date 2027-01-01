// Mascotes do HUB: Mascotes.montar(elemento, {bicho, estado}) -> {tocar, parar, destruir}
import {T, material, traco, TRACO, luzes, sombra} from './site/mascotes.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {CLIPES} from './clipes.js';
import {pelos, alivia, larga} from './pelo.js';
import {QUEM, FALAS, fala, analisar} from './falas.js';

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), guarda = {};
const limpa = (v, a, b) => Math.max(a, Math.min(b, v));
const JEITO = {l:u=>u, s:u=>u*u*(3-2*u), o:u=>1-(1-u)**3, i:u=>u**2.4, h:u=>u<1?0:1, v:u=>1+2.9*(u-1)**3+1.9*(u-1)**2,
  r:u=>{const w=Math.min(u/.78,1); return w*w*(3-2*w)+(u>.78?Math.sin((u-.78)/.22*Math.PI*2)*.035*(1-u)/.22:0)}};
const FISICA = {nexo:{k:190,c:8,r:120,rc:8}, lume:{k:95,c:11,r:48,rc:8}, byte:{k:520,c:7,r:1,rc:1}};
const PAI = {olhoW:'cabeca',orelhaE:'cabeca',orelhaD:'cabeca',olhoA:'cabeca',olhoF:'cabeca',olhoD:'cabeca',olhoP:'cabeca',boca:'cabeca',antena:'cabeca',moeda:'maoD'};
// Braço de dois ossos: a malha dobra no cotovelo e a pata chega no ponto pedido. Punho em relação ao ombro; polo é para onde o cotovelo aponta.
const PUNHO = {nexo:[.016,-.475,.14], lume:[.016,-.44,.13], byte:[.29,-.32,.1]}, POLO = {nexo:[.75,-.45,-.5], lume:[.75,-.45,-.5], byte:[.5,-.6,-.6]}, ESTICA = 1.42;
const passo3 = (a, b, x) => { x = Math.max(0, Math.min(1, (x-a)/(b-a))); return x*x*(3-2*x); };
// a pata gira em volta do ombro em vez de cortar caminho por dentro do corpo
const gira = (a, b, w) => { const l = a.length()*(1-w)+b.length()*w, d = a.clone().normalize().lerp(b.clone().normalize(), w); d.z += Math.min(.25, a.distanceTo(b)*.8)*Math.sin(w*Math.PI); return a.copy(d.normalize().multiplyScalar(l)); };
class Braco {
  constructor(no, nome, l){
    this.no = no; this.l = l; this.punho = new T.Vector3(...PUNHO[nome]); this.punho.x *= l; this.L = this.punho.length(); this.eixo = this.punho.clone().normalize(); this.polo = new T.Vector3(...POLO[nome]); this.polo.x *= l; this.M = []; this.ult = new T.Vector3(9,9,9); this.recuo = new T.Vector3(-.05*l, .03, -.15);
    no.updateMatrixWorld(true); const inv = no.matrixWorld.clone().invert(), L = []; no.traverse(o => o.isMesh && !(o.parent.isMesh) && L.push(o));
    for (const o of L) { const m = inv.clone().multiply(o.matrixWorld), g = o.geometry.clone(), P = o.geometry.attributes.position, N = o.geometry.attributes.normal, n = P.count, p = new Float32Array(n*3), q = new Float32Array(n*3), nm = new T.Matrix3().getNormalMatrix(m), a = new T.Vector3();
      for (let i = 0; i < n; i++) { a.fromBufferAttribute(P, i).applyMatrix4(m).toArray(p, i*3); a.fromBufferAttribute(N, i).applyMatrix3(nm).normalize().toArray(q, i*3); }
      g.setAttribute('position', new T.BufferAttribute(p.slice(), 3)); g.setAttribute('normal', new T.BufferAttribute(q.slice(), 3)); const Co = o.geometry.attributes.color, cf = new Float32Array(n*3); for (let i = 0; i < n; i++) { cf[i*3] = Co.getX(i); cf[i*3+1] = Co.getY(i); cf[i*3+2] = Co.getZ(i); } g.setAttribute('color', new T.BufferAttribute(cf, 3)); g.boundingSphere = new T.Sphere(new T.Vector3(), 3);
      o.geometry = g; for (const c of o.children) if (c.isMesh) c.geometry = g; no.add(o); o.position.set(0,0,0); o.quaternion.identity(); o.scale.set(1,1,1); this.M.push({g, p, q, n, sola:this.M.length > 0 && o}); }
  }
  // alvo em relação ao ombro; devolve onde a pata ficou
  vai(alvo, reta = 0, fecha = 0){
    const {L, eixo} = this, d0 = alvo.length() || .001, d = Math.max(L*.5, Math.min(d0, L*ESTICA)), A = alvo.clone().multiplyScalar(d/d0); this.falta = d0-d;
    for (const m of this.M) if (m.sola) m.sola.visible = A.distanceTo(this.punho) > .09; // almofadinha só aparece com a pata no ar
    if (A.distanceToSquared(this.ult) < 1e-8 && reta === this.reta && fecha === this.fecha) return A; this.fecha = fecha; this.ult.copy(A); this.reta = reta;
    const sobe = passo3(.04, .3, A.distanceTo(this.punho)), Rx = this.recuo.x*sobe, Ry = this.recuo.y*sobe, Rz = this.recuo.z*sobe, qh = q => reta ? q.clone().multiply(new T.Quaternion().slerp(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, -.1, 1).normalize(), this.eixo), reta)) : q;
    const k = d/(L*.9995), m = L*k/2, dir = A.clone().normalize(), alt = Math.sqrt(Math.max(0, m*m-d*d/4)), lado = this.polo.clone().addScaledVector(dir, -this.polo.dot(dir)).normalize();
    const E = dir.clone().multiplyScalar(d/2).addScaledVector(lado, alt), q1 = new T.Quaternion().setFromUnitVectors(eixo, E.clone().normalize()), q2 = new T.Quaternion().setFromUnitVectors(eixo, A.clone().sub(E).normalize());
    const M1 = new T.Matrix3().setFromMatrix4(new T.Matrix4().makeRotationFromQuaternion(q1)).elements, M2 = new T.Matrix3().setFromMatrix4(new T.Matrix4().makeRotationFromQuaternion(q2)).elements, M3 = new T.Matrix3().setFromMatrix4(new T.Matrix4().makeRotationFromQuaternion(qh(q2))).elements, ex = eixo.x, ey = eixo.y, ez = eixo.z, W = this.punho, H = L/2;
    for (const {g, p, q, n} of this.M) { const P = g.attributes.position.array, N = g.attributes.normal.array;
      for (let i = 0; i < n*3; i += 3) { const x = p[i], y = p[i+1], z = p[i+2], t = x*ex+y*ey+z*ez, s = t/L, a = passo3(.3, .7, s), b = passo3(.68, .9, s), e = Math.max(0, Math.min(t, L))*(k-1), o = 1-passo3(-.1, .5, s);
        const ux = x+ex*e, uy = y+ey*e, uz = z+ez*e, fx = ux-ex*H*k, fy = uy-ey*H*k, fz = uz-ez*H*k, hx = x-W.x, hy = y-W.y, hz = z-W.z > .02 ? .02+(z-W.z-.02)*(1-.85*fecha*b) : z-W.z;
        for (let c = 0; c < 3; c++) { const r1 = M1[c]*ux+M1[c+3]*uy+M1[c+6]*uz+(c ? c === 1 ? Ry : Rz : Rx)*o, r2 = E.getComponent(c)+M2[c]*fx+M2[c+3]*fy+M2[c+6]*fz, r3 = A.getComponent(c)+M3[c]*hx+M3[c+3]*hy+M3[c+6]*hz, r = r1+(r2-r1)*a; P[i+c] = r+(r3-r)*b;
          const n1 = M1[c]*q[i]+M1[c+3]*q[i+1]+M1[c+6]*q[i+2], n2 = M2[c]*q[i]+M2[c+3]*q[i+1]+M2[c+6]*q[i+2], n3 = M3[c]*q[i]+M3[c+3]*q[i+1]+M3[c+6]*q[i+2], nn = n1+(n2-n1)*a; N[i+c] = nn+(n3-nn)*b; } }
      g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; }
    return A;
  }
}

// o site não serve .glb: o modelo vai em .json, com o .glb em base64
const baixa = (base, n) => guarda[base+n] ??= fetch(base + n + '.json').then(r => r.ok ? r.json() : Promise.reject(Error(r.status))).then(b => loader.parseAsync(Uint8Array.from(atob(b), c => c.charCodeAt(0)).buffer, '')).catch(e => { delete guarda[base+n]; throw e; });
const PELO = {nexo:'#5d5478', lume:'#5a3c34'};
// plástico, metal e vidro refletem uma sala: é o que tira a cara de massinha
let sala; const BRILHO = {plastico:[.3,.3], ouro:[.24,1.1], vidro:[.08,.7], lustro:[.3,.45]};
function reflete(m, t, nome){ const b = BRILHO[t]; if (!b || !m.isMeshStandardMaterial) return m; if (!sala) { const g = new T.PMREMGenerator(renderizador()); sala = g.fromScene(new RoomEnvironment(), .03).texture; g.dispose(); }
  m.envMap = sala; m.roughness = b[0]; m.envMapIntensity = b[1]; if (t === 'ouro') m.metalness = .75; if (t === 'plastico') { m.clearcoat = .6; m.clearcoatRoughness = .22; m.color.setScalar(.86); const c = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { c(s, r); s.fragmentShader = s.fragmentShader.replace('#include <lights_physical_fragment>', `#include <lights_physical_fragment>
 float claro = .12+.88*smoothstep(.02,.2,dot(vColor.rgb, vec3(.3,.6,.1))); material.clearcoat *= claro; material.specularColor *= claro;`); }; m.customProgramCacheKey = () => 'pl'; } return m; }
const contorno = m => { m = m.clone(); m.vertexShader = 'attribute vec4 raiz;'+m.vertexShader.replace('*.0135', '*(raiz.w > .03 ? -.03 : .0135)'); return m; }; // onde tem pelo não tem traço de tinta
function veste(cena, nome){ // troca os materiais e põe o traço de tinta
  const mats = {}, tr = traco(TRACO[nome]), L = []; cena.traverse(o => o.isMesh && L.push(o));
  for (const o of L) { const t = o.material.name; o.material = mats[t] ??= reflete(material(t, nome), t, nome); if (t === 'pele' && PELO[nome]) { if (/^(corpo|boca)/.test(o.name)) o.add(new T.Mesh(o.geometry, o.name[0] === 'c' ? contorno(tr) : tr)); if (/^(corpo|cabeca|orelha|rabo|braco)/.test(o.name)) o.add(pelos(o, nome, o.name.split('_')[0], PELO[nome])); } else if (t === 'pele' || t === 'plastico' || nome === 'coisas' && (t === 'lustro' || t === 'ouro')) o.add(new T.Mesh(o.geometry, tr)); }
}
function valor(chaves, t, padrao){
  let a = [0, 0];
  if (chaves[0][0] === 0) a = chaves[0];
  for (const b of chaves) { if (t < b[0]) return a[1] + (b[1]-a[1]) * JEITO[b[2] || padrao]((t-a[0])/(b[0]-a[0])); a = b; }
  return a[1];
}
const aplica = (n, c, v) => { const b = n.userData.b;
  if (c === 'x' || c === 'y' || c === 'z') n.position[c] = b.p[c] + v;
  else if (c === 'rx') n.rotation.x = b.r.x + v; else if (c === 'ry') n.rotation.y = b.r.y + v; else if (c === 'rz') n.rotation.z = b.r.z + v;
  else if (c === 's') n.scale.multiplyScalar(Math.max(.001, 1+v)); else if (c === 'sy') n.scale.y *= 1+v; };

// piscadela: um olho aberto e o outro fechado, cortados dos dois jogos de olhos
function piscadela(c){ const W = new T.Group(); W.name = 'olhoW'; const A = c.getObjectByName('olhoA'); W.position.copy(A.position);
  for (const [n, s] of [['olhoA', -1], ['olhoF', 1]]) { const O = c.getObjectByName(n); for (const o of O.children) { const g = new T.BufferGeometry(), P = o.geometry.attributes.position, I = o.geometry.index.array, L = []; for (const k in o.geometry.attributes) g.setAttribute(k, o.geometry.attributes[k]); o.updateMatrix(); const v = new T.Vector3();
    for (let i = 0; i < I.length; i += 3) if (v.fromBufferAttribute(P, I[i]).applyMatrix4(o.matrix).x*s > 0) L.push(I[i], I[i+1], I[i+2]); g.setIndex(L); const m = new T.Mesh(g, o.material); m.position.copy(o.position).add(O.position).sub(A.position); m.quaternion.copy(o.quaternion); m.scale.copy(o.scale); W.add(m); } }
  return W; }
class Bicho {
  constructor(nome, g, coisas, x0, escala){
    this.nome = nome; this.coisas = coisas; this.raiz = new T.Group(); this.corpo = new T.Group(); this.N = {corpo:this.corpo}; this.raiz.add(this.corpo, this.chao = sombra());
    this.raiz.position.x = x0; this.raiz.scale.setScalar(escala);
    const c = g.scene.clone(true); veste(c, nome);
    if (nome !== 'byte') c.add(piscadela(c));
    for (const o of [...c.children]) { this.N[o.name === 'corpo' ? 'tronco' : o.name] = o; this.corpo.add(o); }
    c.updateMatrixWorld(true); this.B = {}; this.mao = {}; this.maoDe = {};
    for (const l of 'DE') { const b = this.N['braco'+l]; this.B[l] = new Braco(b, nome, l === 'D' ? 1 : -1); const g = this.N['mao'+l] = new T.Group(); g.position.copy(b.position).add(this.B[l].punho); this.corpo.add(g); }
    for (const f in PAI) if (this.N[f]) { const p = this.N[PAI[f]]; this.N[f].position.sub(p.position); p.add(this.N[f]); }
    for (const k in this.N) this.base(this.N[k]);
    this.olho('F'); this.N.boca && (this.N.boca.visible = false);
    this.de = {}; this.agora = {}; this.fim = {}; this.usados = {}; this.mola = {e:[0,0,0,0], d:[0,0,0,0], r:[0,0,0,0], a:[0,0]}; this.ant = null; this.t = 9; this.clipe = null; this.desc = 3; this.pisca = 2; this.vida = Math.random()*9; this.enq = {x:0, w:1, a:[0,1]};
  }
  base(o){ o.userData.b = {p:o.position.clone(), r:o.rotation.clone(), s:o.scale.clone()}; }
  olho(n){ if (n === '_') n = this.olhoBase || 'F'; this.olhoQ = n; for (const k of 'AFDPW') { const o = this.N['olho'+k]; if (o) o.visible = k === n; } }
  tocar(nome, gesto){
    const c = CLIPES[this.nome][nome]; if (!c) return 0;
    this.de = {...this.agora}; if (this.de['corpo.ry']) this.de['corpo.ry'] = Math.atan2(Math.sin(this.de['corpo.ry']), Math.cos(this.de['corpo.ry'])); if (!gesto) { for (const n in this.usados) { const u = this.usados[n]; u.sai ??= 0; } this.fim = {}; this.solta(c.solta); for (const l of 'DE') this.maoDe[l] = this.N['mao'+l].position.clone(); for (const l of 'DE') this.mao[l] = c.mao?.[l] || null; }
    this.gesto = gesto; this.clipe = c; this.nomeC = nome; this.t = 0; this.evO = 0; this.evB = 0; if (this.N.boca) this.N.boca.visible = false; this.desc = 4 + Math.random()*6;
    for (const n in c.usa || {}) this.pega(n, c.usa[n]);
    const [a,b,v] = c.volta || [0,0,1]; return this.total = c.d + (b-a)*(v-1);
  }
  solta(L){ const m = this.N.moeda; if (!m) return; const fora = L?.includes('moeda'), p = fora ? this.corpo : this.N.maoD; if (m.parent === p) return;
    const b = m.userData.b.p; fora ? b.add(this.N.maoD.userData.b.p) : b.sub(this.N.maoD.userData.b.p); p.add(m); }
  pega(n, u){
    const velho = this.usados[n]; if (velho) velho.o.removeFromParent();
    const fonte = this.coisas.getObjectByName(n); if (!fonte) return; const o = fonte.clone(true), pai = u.em === 'corpo' ? this.corpo : this.N[u.em] || this.usados[u.em]?.o; if (!pai) return;
    o.position.set(...(u.abs ? [-pai.userData.b.p.x, -pai.userData.b.p.y, -pai.userData.b.p.z] : u.p)); o.rotation.set(...(u.r || [0,0,0])); o.scale.setScalar(u.s || 1); this.base(o); o.visible = false; pai.add(o);
    this.usados[n] = {o, u, s:0, clipe:this.clipe, fora:false};
  }
  anda(dt, parado){
    dt = Math.max(0, dt); this.t += dt; this.vida += dt; const C = this.clipe, v = {};
    if (C) {
      const [a,b,n] = C.volta || [0,0,1], L = b-a; let t = this.t;
      if (L && t > a) t = t < a+L*n ? a+(t-a)%L : t-L*(n-1);
      const pad = this.nome === 'byte' ? 'r' : 's', tt = Math.min(t, C.d);
      for (const k in C.k || {}) v[k] = valor(C.k[k], tt, pad);
      C.fn?.(tt, v);
      if (this.gesto) for (const k in this.fim) v[k] = (v[k] || 0) + this.fim[k];
      const O = C.olho || []; let q = null; for (const [x,o] of O) if (tt >= x) q = o; if (q && q !== this.qAnt) this.olho(q); this.qAnt = q;
      if (this.N.boca) { let m = 0; for (const [x,o] of C.boca || []) if (tt >= x) m = o; this.N.boca.visible = !!m; }
      if (this.t >= this.total) { // acabou: guarda a pose final e volta a ficar quieto
        if (!this.gesto) { this.ficou = C.fica ? C.enq || [0,1] : [0,1]; this.fim = {}; if (C.fica) for (const k in v) this.fim[k] = v[k]; this.olhoBase = this.olhoQ === 'D' ? 'F' : this.olhoQ; }
        this.clipe = null; this.qAnt = null; this.aoFim?.();
      }
    } else {
      Object.assign(v, this.fim);
      if (!parado && (this.desc -= dt) < 0) { const G = CLIPES[this.nome]._gestos; let i; do i = Math.random()*G.length|0; while (i === this.ultimo); this.ultimo = i;
        if (!Object.keys(this.usados).some(n => this.usados[n].u.em === 'corpo') || i < 2) this.tocar(G[i], true); }
    }
    const tg = this.gesto || !C ? 99 : this.t, m = limpa(this.t/.17, 0, 1), mm = m*m*(3-2*m); // emenda sem pulo
    if (m < 1 && !(C && C.k?.['corpo.x']?.[0][0] === 0 && this.nomeC === 'boasvindas')) { for (const k in this.de) v[k] = this.de[k]*(1-mm) + (v[k] || 0)*mm; for (const k in v) if (!(k in this.de)) v[k] *= mm; }
    this.agora = v;
    for (const k in this.N) { const o = this.N[k], b = o.userData.b; o.position.copy(b.p); o.rotation.copy(b.r); o.scale.copy(b.s); }
    for (const k in this.usados) this.coisa(k, dt, parado);
    let q = (v['corpo.q'] || 0) + (parado || this.nome === 'byte' ? 0 : Math.sin(this.vida*1.9)*.008);
    for (const k in v) { const [n,c] = k.split('.'); if (c === 'q' || n.startsWith('mao') || n.startsWith('braco')) continue; const o = this.N[n] || this.usados[n]?.o; o && aplica(o, c, v[k]); }
    this.patas(v, tg, m, parado);
    this.corpo.scale.set(1-q*.55, 1+q, 1-q*.55);
    const alto = Math.max(0, this.corpo.position.y); this.chao.position.x = this.corpo.position.x; this.chao.position.z = this.corpo.position.z; this.chao.scale.setScalar(1-Math.min(.5, alto*.6));
    this.segue(dt, v);
    const E = this.enq, al = this.clipe && !this.gesto ? this.clipe.enq || [0,1] : this.gesto || !this.ficou ? E.a : this.ficou; E.a = al; const g = parado ? 1 : 1-Math.exp(-dt*7); E.x += (al[0]-E.x)*g; E.w += (al[1]-E.w)*g;
    if (this.N.faiscas) this.N.faiscas.visible = false; // os riscos soltos ao lado da cabeça pareciam desligados do bicho
    // pisca: intervalo irregular, às vezes duas vezes
    if (this.olhoQ === 'A' && !parado) { this.pisca -= dt; if (this.pisca < 0) { const f = -this.pisca/.14; this.N.olhoA.scale.y *= Math.max(.06, Math.abs(1-2*f)); if (Math.abs(1-2*f) < .45) { this.N.olhoA.visible = false; this.N.olhoD.visible = true; } else { this.N.olhoA.visible = true; this.N.olhoD.visible = false; } if (f >= 1) this.pisca = Math.random() < .22 ? .12 : 1.6 + Math.random()*4.2; } }
  }
  // a pata vai até o objeto (mao: {D:{em, p, de, ate}}) ou segue os ângulos do braço; o cotovelo sai da conta
  patas(v, t, m, parado){
    const C = this.clipe, [a,b,n] = !this.gesto && C?.volta || [0,0,1]; if (t !== 99 && t > b && n > 1) t -= (b-a)*(n-1);
    for (const l of 'DE') { const B = this.B[l], o = B.no.position, rx = v[`braco${l}.rx`] || 0, rz = v[`braco${l}.rz`] || 0, sy = v[`braco${l}.sy`] || 0;
      const alvo = B.punho.clone().applyEuler(new T.Euler(rx, 0, rz)).multiplyScalar((1+sy)*(1-.16*Math.min(1, Math.hypot(rx, rz)))), M = this.mao[l]; let w = 0;
      if (M) { w = passo3(M.de || 0, (M.de || 0)+(M.em ? .28 : .26), t) * (M.ate ? 1-passo3(M.ate, M.ate+.3, t) : 1);
        if (w > 0) { const q = new T.Vector3(M.p[0]+(v[`mao${l}.x`] || 0), M.p[1]+(v[`mao${l}.y`] || 0), M.p[2]+(v[`mao${l}.z`] || 0)); let c = M.em && (this.N[M.em] || this.usados[M.em]?.o); const s = c && this.usados[M.em] ? c.scale.x/(this.usados[M.em].u.s || 1) : 1; if (c && s < .5) c = null, w = 0;
          for (; c && c !== this.corpo; c = c.parent) { c.updateMatrix(); q.applyMatrix4(c.matrix); } if (w) gira(alvo, q.sub(o), w); } }
      const de = this.maoDe[l]; if (de && !this.gesto && C && !parado) { const e = passo3(0, .24, this.t); if (e < 1) gira(alvo, de.clone().sub(o), 1-e); }
      this.N['mao'+l].position.copy(B.vai(alvo, w*(M?.reta || 0), 0)).add(o); B.w = w;
      if (l === 'D' && this.N.moeda) this.N.moeda.visible = this.N.moeda.scale.x > .02; }
  }
  coisa(n, dt, parado){
    const c = this.usados[n], t = c.clipe === this.clipe ? this.t : 99, [a,b,v] = c.clipe.volta || [0,0,1], tt = t > b && v > 1 ? t-(b-a)*(v-1) : t;
    const fim = c.sai !== undefined || (c.u.ate && tt > c.u.ate); if (!fim && tt < (c.u.t || 0)) return;
    c.s = parado ? (fim ? 0 : 1) : limpa(c.s + dt*(fim ? -9 : 5), 0, 1); c.o.visible = c.s > 0;
    if (c.s === 0 && c.sai !== undefined) { c.o.removeFromParent(); delete this.usados[n]; return; }
    const B = c.o.userData.b; c.o.position.copy(B.p); c.o.rotation.copy(B.r); c.o.scale.copy(B.s);
    if (c.u.cresce) { const [i,f,e] = c.u.cresce, w = limpa((tt-i)/(f-i), .001, 1); // o traço nasce na ponta certa
      const o = {x:[-.26,.1], y:[0,.32], e:[-.01,.09], d:[.01,.09]}[e]; const S = c.u.s || 1, esc = e === 'x' ? [w,1] : e === 'y' ? [1,w] : [w,w];
      c.o.scale.set(S*esc[0], S*esc[1], S); c.o.position.x += o[0]*S*(1-esc[0]); c.o.position.y += o[1]*S*(1-esc[1]); if (fim) c.o.scale.multiplyScalar(c.s || .001);
    } else c.o.scale.multiplyScalar(Math.max(.001, fim ? c.s : JEITO.v(c.s)));
  }
  segue(dt, v){ // orelha, rabo e antena atrasam em relação ao corpo
    const a = {y:this.corpo.position.y, x:this.corpo.position.x, hx:v['cabeca.rx'] || 0, hy:(v['cabeca.ry'] || 0)+(v['corpo.ry'] || 0), hz:(v['cabeca.rz'] || 0)+(v['corpo.rz'] || 0), q:v['corpo.q'] || 0}, p = this.ant || a, d = Math.max(dt, .004);
    const V = {}; for (const k in a) V[k] = limpa((a[k]-p[k])/d, -9, 9); this.ant = a; const F = FISICA[this.nome], M = this.mola, N = this.N;
    const passo = (s, i, alvo, k, c) => { let r = Math.min(dt, .05); while (r > 0) { const h = Math.min(r, 1/120); s[i+1] += ((alvo-s[i])*k - s[i+1]*c)*h; s[i] += s[i+1]*h; r -= h; } s[i] = limpa(s[i], -.9, .9); return s[i]; };
    if (N.orelhaE) { for (const [n,s,l] of [['orelhaE',M.e,-1],['orelhaD',M.d,1]]) { const f = l > 0 ? 1 : .82;
      N[n].rotation.x += passo(s, 0, -V.hx*.05 - V.y*.075 - V.q*.05, F.k*f, F.c); N[n].rotation.z += passo(s, 2, -V.hz*.05 - V.x*.05 + l*V.y*.05, F.k*f, F.c); }
      N.rabo.rotation.y += passo(M.r, 0, -V.hy*.045 - V.x*.06, F.r, F.rc); N.rabo.rotation.z += passo(M.r, 2, -V.y*.09*(this.nome === 'nexo' ? -1 : 1), F.r, F.rc); }
    if (N.antena) N.antena.rotation.z += passo(M.a, 0, -V.hy*.03 - V.hz*.04 - V.y*.05 + V.hx*.03, F.k, F.c);
  }
}

let R; const TODOS = new Set(); let ligado = false, ant = 0, media = 16, conta = 0;
function renderizador(){ if (!R) { R = new T.WebGLRenderer({antialias:true, alpha:true, powerPreference:'low-power'}); R.toneMapping = T.NeutralToneMapping; } return R; }
function laco(a){ let vivo = false; const dt = limpa((a-ant)/1000, 0, .05); if (a-ant < 400 && !document.hidden) { media += ((a-ant)-media)*.04; if (++conta > 50 && media > 34) { conta = 0; media = 16; alivia(); } } ant = a; if (!document.hidden) for (const m of TODOS) if (m.vis && m.pronto && m.anim) { vivo = true; m.quadro(dt); } if (vivo) requestAnimationFrame(laco); else ligado = false; }
const liga = () => { if (!ligado) { ligado = true; ant = performance.now(); requestAnimationFrame(laco); } };
document.addEventListener('visibilitychange', () => document.hidden || liga());

export function montar(el, op = {}){
  const base = op.base ?? 'mascotes/', dupla = op.bicho === 'dupla', nomes = dupla ? ['nexo','lume'] : [op.bicho || 'nexo'];
  const caixa = document.createElement('div'); caixa.className = 'mascote'; caixa.style.cssText = 'position:relative;width:100%;height:100%';
  const img = new Image(); img.alt = op.alt ?? ''; img.src = base + (dupla ? 'dupla' : nomes[0]) + '.webp'; img.draggable = false; const cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true');
  for (const x of [img, cv]) x.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:contain'; cv.style.opacity = 0; caixa.append(img, cv); el.append(caixa);
  const mov = op.mov ?? !matchMedia('(prefers-reduced-motion:reduce)').matches;
  const cena = new T.Scene(), cam = new T.PerspectiveCamera(24, 1, 2, 30); luzes(cena); const giro = op.giro ?? (dupla ? 0 : (op.lado ?? 1)*.36);
  const m = {vis:true, pronto:false, anim:mov, B:[], fila:op.estado || null, morto:false,
    quadro(dt, parado){ for (const b of this.B) b.anda(dt, parado); this.pinta(); },
    pinta(){ const w = caixa.clientWidth, h = caixa.clientHeight; if (!w || !h) return; const q = Math.min(devicePixelRatio || 1, 2), W = Math.round(w*q), H = Math.round(h*q);
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } const tam = R.getSize(new T.Vector2()); if (tam.x !== W || tam.y !== H) R.setSize(W, H, false);
      const asp = W/H, E = this.B[0].enq, fx = !dupla && giro < 0 && nomes[0] === 'lume' ? .2 : 0, mh = dupla ? 1.48 : 1.4*E.w, mw = dupla ? 2.3 : (1.4 + fx*.45)*E.w; cam.clearViewOffset(); cam.aspect = asp; cam.fov = Math.atan(Math.max(mh, mw/asp)/6.7)*360/Math.PI; const cx = dupla ? 0 : E.x + fx, cy = dupla ? 1.2 : 1.12 + (E.w-1)*.9; cam.position.set(cx, cy+.38, 6.7); cam.lookAt(cx, cy, 0); cam.updateProjectionMatrix();
      R.render(cena, cam); const g = cv.getContext('2d'); g.clearRect(0, 0, W, H); g.drawImage(R.domElement, 0, 0); cv.style.opacity = 1; img.style.opacity = 0; }};
  const eu = {
    tocar(nome){ if (m.morto) return Promise.resolve(); m.fila = nome; if (!m.pronto) return Promise.resolve(); let d = 0; for (const b of m.B) d = Math.max(d, b.tocar(nome));
      if (!m.anim) { for (const b of m.B) { b.t = 0; b.anda(0, true); b.t = b.total; b.anda(0, true); b.anda(0, true); } m.pinta(); return Promise.resolve(); }
      m.vis && liga(); return new Promise(r => setTimeout(r, d*1000)); },
    parar(){ m.anim = false; }, seguir(){ m.anim = mov; liga(); },
    destruir(){ m.morto = true; TODOS.delete(m); larga(cena); ob.disconnect(); caixa.remove(); }, get carregado(){ return m.carga; }, _m:m };
  const ob = new IntersectionObserver(L => { m.vis = L.at(-1).isIntersecting; if (m.vis) liga(); }); ob.observe(caixa);
  m.carga = (async () => { try { renderizador(); const [c, ...G] = await Promise.all([baixa(base, 'coisas'), ...nomes.map(n => baixa(base, n))]); if (m.morto) return false;
      if (!c.vestido) { veste(c.scene, 'coisas'); c.vestido = true; }
      const giroG = new T.Group(); giroG.rotation.y = giro; cena.add(giroG); nomes.forEach((n, i) => { const b = new Bicho(n, G[i], c.scene, dupla ? (i ? .82 : -.82) : 0, dupla ? .92 : 1); if (dupla) b.raiz.rotation.y = i ? -.2 : .2; giroG.add(b.raiz); m.B.push(b); });
      m.pronto = true; TODOS.add(m); m.fila ? eu.tocar(m.fila) : m.quadro(0, !mov); liga(); return true;
    } catch (e) { console.warn('Mascote em imagem parada:', e?.message || e); return false; } })();
  return eu;
}
export {CLIPES, QUEM, FALAS, fala, analisar};
