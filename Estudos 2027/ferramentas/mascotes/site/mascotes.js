// Mascotes 3D do HUB. Uso: const b = await carregar('nexo'); cena.add(b.raiz); b.anima(t, dt)
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
// brilho de borda por bicho: cor e força
const BORDA = {nexo:['#b9aec6',.34], pingo:['#b8e4ff',1.15], lume:['#ffd9c0',.3], zuzu:['#ffffff',.25], baku:['#c3a9dd',.26], byte:['#cfd4ff',.3], byteF:['#d6f5e4',.3], coisas:['#ffe9d0',.22]};
export const TRACO = {nexo:'#0b090f', lume:'#2a1216', baku:'#120a1b', byte:'#1d1830', byteF:'#1d1830', coisas:'#1a1320'};

export function material(tipo, nome){
  const [cor, forca] = BORDA[nome];
  if (tipo === 'luz' || tipo === 'brilho') return new T.MeshBasicMaterial({vertexColors:true, toneMapped:false});
  const m = new T.MeshPhysicalMaterial({vertexColors:true, roughness:.72, metalness:0});
  if (tipo === 'pele2') m.roughness = .55;
  if (tipo === 'lustro') { m.roughness = .4; m.clearcoat = .5; m.clearcoatRoughness = .25; }
  if (tipo === 'plastico') { m.roughness = .38; m.clearcoat = .35; m.clearcoatRoughness = .3; }
  if (tipo === 'ouro') { m.roughness = .32; m.clearcoat = .6; }
  if (tipo === 'vidro') { m.roughness = .12; m.clearcoat = 1; }
  if (tipo === 'gelatina') { m.roughness = .16; m.clearcoat = 1; m.clearcoatRoughness = .08; }
  if (tipo === 'fantasma') { m.roughness = .6; m.emissive = new T.Color('#8f78cf'); m.emissiveIntensity = .22; }
  const f = tipo === 'vidro' || tipo === 'lustro' ? .12 : forca;
  m.onBeforeCompile = s => {
    s.uniforms.borda = {value:new T.Color(cor).multiplyScalar(f)};
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 borda;')
      .replace('#include <opaque_fragment>', `float fr = 1. - clamp(dot(normalize(normal), normalize(vViewPosition)), 0., 1.);
        outgoingLight += borda * ${tipo === 'gelatina' ? 'smoothstep(.45,.95,fr)*.8' : 'pow(fr,2.6)*(.45+.55*clamp(normal.y+.35,0.,1.))'};
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => tipo === 'gelatina' ? 'g' : 'p';
  return m;
}
export function traco(cor){ // contorno de tinta: a própria malha, virada do avesso e um pouco maior
  return new T.ShaderMaterial({side:T.BackSide, uniforms:{cor:{value:new T.Color(cor)}},
    vertexShader:`void main(){ vec4 v = modelViewMatrix*vec4(position,1.); v.xyz += normalize(normalMatrix*normal)*.0135; gl_Position = projectionMatrix*v; v.z -= .04; vec4 f = projectionMatrix*v; gl_Position.z = f.z/f.w*gl_Position.w; }`,
    fragmentShader:`uniform vec3 cor; void main(){ gl_FragColor = vec4(cor,1.);
#include <colorspace_fragment>
    }`});
}
export function luzes(cena){
  cena.add(new T.HemisphereLight('#f3ecff', '#948a98', 2.3));
  const a = new T.DirectionalLight('#fff3e2', 2.5); a.position.set(-2.2, 3.4, 3.6); cena.add(a);
  const b = new T.DirectionalLight('#a79bff', 1.5); b.position.set(3, 1.6, -2.6); cena.add(b);
}
let sombraTex;
export function sombra(){
  if (!sombraTex) { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    const r = g.createRadialGradient(64,64,8,64,64,64); r.addColorStop(0,'rgba(6,4,12,.75)'); r.addColorStop(.55,'rgba(6,4,12,.42)'); r.addColorStop(1,'rgba(6,4,12,0)');
    g.fillStyle = r; g.fillRect(0,0,128,128); sombraTex = new T.CanvasTexture(c); }
  const m = new T.Mesh(new T.PlaneGeometry(2.5,1.9), new T.MeshBasicMaterial({map:sombraTex, color:0x000000, opacity:.8, toneMapped:false, transparent:true, depthWrite:false}));
  m.rotation.x = -Math.PI/2; m.position.y = -.005; m.renderOrder = -1; return m;
}
const mola = (v, alvo, dt, k) => v + (alvo - v) * (1 - Math.exp(-dt * k));

export async function carregar(nome, url = nome + '.glb'){
  const g = await (url instanceof ArrayBuffer ? loader.parseAsync(url, '') : loader.loadAsync(url));
  const corpo = new T.Group(), raiz = new T.Group(), chao = sombra(), N = {}, mats = {}, tr = TRACO[nome] && traco(TRACO[nome]);
  const malhas = []; g.scene.traverse(o => o.isMesh && malhas.push(o));
  for (const o of malhas) {
    const tipo = o.material.name; o.material = mats[tipo] ??= material(tipo, nome);
    if (tr && (tipo === 'pele' || tipo === 'plastico')) { const c = new T.Mesh(o.geometry, tr); o.add(c); }
  }
  for (const o of [...g.scene.children]) { N[o.name] = o; o.userData.p = o.position.clone(); corpo.add(o); }
  // a cabeça leva junto o que está preso nela
  for (const k of ['orelhaE','orelhaD','antena']) if (N[k]) { N[k].position.sub(N.cabeca.position); N.cabeca.add(N[k]); N[k].userData.p = N[k].position.clone(); }
  raiz.add(corpo, chao);
  const e = {ox:0, oy:0, pulo:9, fase:Math.random()*6};
  const voa = nome === 'zuzu';
  const S = Math.sin;
  return {nome, raiz, corpo, nos:N, olhar:{x:0,y:0}, pular(){ if (e.pulo > .9) e.pulo = 0; },
    anima(t, dt){
      t += e.fase; e.ox = mola(e.ox, this.olhar.x, dt, 6); e.oy = mola(e.oy, this.olhar.y, dt, 6); e.pulo += dt;
      const u = Math.min(e.pulo/.8, 1), alto = u < 1 ? S(u*Math.PI)*.36 : 0;
      const ama = u < 1 ? (u < .15 ? -u/.15*.12 : u > .85 ? -(1-u)/.15*.12 : .07) : Math.exp(-(e.pulo-.8)*5)*S((e.pulo-.8)*18)*-.06;
      const resp = S(t*2.1)*.012 + ama;
      corpo.scale.set(1-resp*.6, 1+resp, 1-resp*.6);
      corpo.position.y = alto + (voa ? .1 + S(t*1.5)*.05 : 0);
      corpo.rotation.z = voa ? S(t*1.1)*.05 : 0;
      chao.scale.setScalar((voa ? .72 : 1) * (1 - alto*.7));
      const alegre = u < 1 ? 1 : 0, C = N.cabeca;
      if (C) { C.rotation.set(-e.oy*.22 + S(t*1.05)*.018, e.ox*.42, S(t*.7)*.035 + e.ox*-.05); }
      else corpo.rotation.y = e.ox*.35;
      const pisca = Math.max(0, S(t*.9)-.93)*14;
      for (const [k,s] of [['orelhaE',-1],['orelhaD',1]]) if (N[k]) N[k].rotation.z = s*(-.02 + S(t*1.3+s)*.02 - (s>0?pisca*.18*S(t*30):0) - alegre*.14);
      if (N.rabo) { N.rabo.rotation.y = S(t*(1.7+alegre*6))*.13; N.rabo.rotation.z = S(t*1.2)*.03; }
      for (const [k,s] of [['asaE',-1],['asaD',1]]) if (N[k]) { N[k].rotation.y = s*(S(t*1.9)*.08 + alegre*S(t*34)*.5); N[k].rotation.z = s*S(t*1.9)*.05; }
      for (const [k,s] of [['bracoE',-1],['bracoD',1]]) if (N[k]) N[k].rotation.z = s*(.03+S(t*1.6+s)*.04 + alegre*1.5);
      if (N.antena) N.antena.rotation.z = S(t*2.4)*.07 + ama*2;
      if (N.aureola) { N.aureola.position.y = N.aureola.userData.p.y + S(t*1.5-.8)*.035; N.aureola.rotation.z = S(t*1.2)*.05; }
      if (N.faiscas) { N.faiscas.scale.setScalar(1 + S(t*2.6)*.012 + alegre*.08); }
      let i = 0; for (const k of ['gota1','gota2','estrela1','estrela2','pedaco1','pedaco2']) if (N[k]) { i++; N[k].position.y = N[k].userData.p.y + S(t*1.6+i*1.7)*.045 + alto*.3;
        if (k.startsWith('estrela')) N[k].scale.setScalar(.88 + S(t*2.4+i*2)*.16); }
      if (nome === 'pingo') { const w = S(t*2.1)*.022 + ama*1.6; N.corpo.scale.set(1-w*.8, 1+w, 1-w*.8); N.corpo.rotation.z = S(t*1.3)*.018; }
    }};
}
export {T};
