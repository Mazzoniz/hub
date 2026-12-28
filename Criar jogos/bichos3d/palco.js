// Palco: céu, chão quadriculado, luz, sombra e faíscas.
import * as THREE from 'three';
export function palco(canvas) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.NoToneMapping;
  const cena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .1, 300);
  const FIM = 0xb9d3e8; cena.fog = new THREE.Fog(FIM, 26, 95);
  const ceu = new THREE.Mesh(new THREE.SphereGeometry(140, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec3 p;void main(){float h=clamp(p.y*2.6,0.,1.);gl_FragColor=vec4(mix(vec3(.725,.827,.91),vec3(.27,.6,.9),pow(h,.75)),1.);}' }));
  cena.add(ceu);
  const t = document.createElement('canvas'); t.width = t.height = 512; const g = t.getContext('2d');
  [[0, 0], [1, 1]].forEach(([x, y]) => { g.fillStyle = '#8286a8'; g.fillRect(x * 256, y * 256, 256, 256); g.fillStyle = '#6d7196'; g.fillRect((1 - x) * 256, y * 256, 256, 256); });
  g.strokeStyle = '#9ba0c0'; g.lineWidth = 2; for (let i = 0; i <= 512; i += 64) { g.globalAlpha = i % 256 ? .28 : .9; g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.moveTo(0, i); g.lineTo(512, i); g.stroke(); }
  const tx = new THREE.CanvasTexture(t); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(30, 30); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), new THREE.MeshStandardMaterial({ map: tx, roughness: .95, envMapIntensity: .3 })); chao.rotation.x = -Math.PI / 2; chao.receiveShadow = true; cena.add(chao);
  cena.add(new THREE.HemisphereLight(0xe4f1ff, 0x8a80a8, 1.25));
  const sol = new THREE.DirectionalLight(0xfff3df, 2.5); sol.position.set(6, 12, 7); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -6, right: 6, top: 7, bottom: -5, near: 1, far: 30 }); sol.shadow.radius = 5; sol.shadow.normalBias = .03; cena.add(sol);
  const contra = new THREE.DirectionalLight(0xa9c8ff, .9); contra.position.set(-7, 5, -6); cena.add(contra);
  // reflexo suave do céu na pintura
  const pm = new THREE.PMREMGenerator(r), ce = new THREE.Scene(), cl = ceu.clone(); ce.add(cl); const pi = new THREE.Mesh(new THREE.CircleGeometry(130, 24), new THREE.MeshBasicMaterial({ color: 0x7d80a6 })); pi.rotation.x = -Math.PI / 2; pi.position.y = -8; ce.add(pi);
  const lz = new THREE.Mesh(new THREE.PlaneGeometry(50, 26), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 5, 5), side: THREE.DoubleSide })); lz.position.set(20, 55, 25); lz.lookAt(0, 0, 0); ce.add(lz);
  cena.environment = pm.fromScene(ce, .03, .1, 300).texture; cena.environmentIntensity = .55;
  return { r, cena, cam };
}
// Movimento de respirar: funciona com qualquer bicho
export function mexer(g, t) {
  const p = g.partes, s = Math.sin(t * 2);
  if (p.corpo) p.corpo.scale.y = 1 + s * .012;
  if (p.cabeca) { p.cabeca.rotation.set(Math.sin(t * 2 - .6) * .045, Math.sin(t * .8) * .1, 0); }
  if (p.cauda) p.cauda.rotation.set(Math.sin(t * 1.6) * .05, Math.sin(t * 1.3) * .09, 0);
  if (p.bracoE) { p.bracoE.rotation.x = s * .035; p.bracoD.rotation.x = -s * .035; }
  if (p.asaE) { p.asaE.rotation.z = s * .07; p.asaD.rotation.z = -s * .07; }
  if (p.bandeira) p.bandeira.rotation.y = Math.sin(t * 2.4) * .3;
  ['bolha1', 'bolha2'].forEach((n, i) => { if (p[n]) { const k = (t * .45 + i * .5) % 1; p[n].position.y = p[n].userData.y0 ??= p[n].position.y; p[n].position.y += k * 1.1 - .4; p[n].scale.setScalar(Math.sin(k * Math.PI) * 1.2 + .01); } });
}
