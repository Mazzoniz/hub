// Palco: céu, chão quadriculado, luz, sombra e faíscas.
import * as THREE from 'three';
import { cenario } from './cenarios.js';
export function palco(canvas) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.NoToneMapping;
  const cena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .1, 300);
  cena.fog = new THREE.Fog(0xd6d3bd, 18, 72);
  const u = { topo: { value: new THREE.Color() }, base: { value: new THREE.Color() } };
  const ceu = new THREE.Mesh(new THREE.SphereGeometry(140, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: u,
    vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec3 p;uniform vec3 topo;uniform vec3 base;void main(){gl_FragColor=vec4(mix(base,topo,pow(clamp(p.y*2.2,0.,1.),.7)),1.);\n#include <colorspace_fragment>\n}' }));
  cena.add(ceu); u.topo.value.set(0x7ba2a0); u.base.value.set(0xd6d3bd);
  const amb = new THREE.HemisphereLight(0xf3efdc, 0x7a705e, 1.45); cena.add(amb);
  const sol = new THREE.DirectionalLight(0xffe9c4, 2.5); sol.position.set(6, 12, 7); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -6, right: 6, top: 7, bottom: -5, near: 1, far: 30 }); sol.shadow.radius = 5; sol.shadow.normalBias = .03; cena.add(sol);
  const contra = new THREE.DirectionalLight(0xa8cfc9, .8); contra.position.set(-7, 5, -6); cena.add(contra);
  // reflexo suave do céu na pintura
  const pm = new THREE.PMREMGenerator(r), ce = new THREE.Scene(), cl = ceu.clone(); ce.add(cl); const pi = new THREE.Mesh(new THREE.CircleGeometry(130, 24), new THREE.MeshBasicMaterial({ color: 0x7d7868 })); pi.rotation.x = -Math.PI / 2; pi.position.y = -8; ce.add(pi);
  const lz = new THREE.Mesh(new THREE.PlaneGeometry(50, 26), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 5, 5), side: THREE.DoubleSide })); lz.position.set(20, 55, 25); lz.lookAt(0, 0, 0); ce.add(lz);
  cena.environment = pm.fromScene(ce, .03, .1, 300).texture; cena.environmentIntensity = .55;
  // troca de lugar: monta uma vez e guarda
  const feitos = {}; let atual;
  const lugar = (nome) => { const L = feitos[nome] ??= (() => { const x = cenario(nome); cena.add(x.g); return x; })(); if (atual) atual.g.visible = false; atual = L; L.g.visible = true; u.topo.value.set(L.topo); u.base.value.set(L.base); cena.fog.color.set(L.base); sol.color.set(L.sol); amb.color.set(L.amb); };
  return { r, cena, cam, lugar };
}
// Movimento de respirar: funciona com qualquer bicho
export function mexer(g, t) {
  const p = g.partes, s = Math.sin(t * 2);
  if (p.isca) p.isca.rotation.set(Math.sin(t * 1.4) * .07, Math.sin(t * .9) * .12, 0);
  if (p.corpo) p.corpo.scale.y = 1 + s * .012;
  if (p.cabeca) { p.cabeca.rotation.set(Math.sin(t * 2 - .6) * .045, Math.sin(t * .8) * .1, 0); }
  if (p.cauda) p.cauda.rotation.set(Math.sin(t * 1.6) * .05, Math.sin(t * 1.3) * .09, 0);
  if (p.bracoE) { p.bracoE.rotation.x = s * .035; p.bracoD.rotation.x = -s * .035; }
  if (p.asaE) { p.asaE.rotation.z = s * .07; p.asaD.rotation.z = -s * .07; }
  if (p.bandeira) p.bandeira.rotation.y = Math.sin(t * 2.4) * .3;
  ['bolha1', 'bolha2'].forEach((n, i) => { if (p[n]) { const k = (t * .45 + i * .5) % 1; p[n].position.y = p[n].userData.y0 ??= p[n].position.y; p[n].position.y += k * 1.1 - .4; p[n].scale.setScalar(Math.sin(k * Math.PI) * 1.2 + .01); } });
}
