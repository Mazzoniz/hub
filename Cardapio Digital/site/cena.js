// Estúdio 3D: luz, câmera e o "palco" que acompanha a rolagem.
{
const T = THREE;
window.criaEstudio = canvas => {
  const r = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.setClearColor(0, 0); r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = .92;
  r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
  // estúdio fotográfico: painéis de luz que aparecem no brilho dos produtos
  const est = new T.Scene(), sala = new T.Mesh(new T.BoxGeometry(20, 14, 20), new T.MeshBasicMaterial({ color: '#5e5750', side: T.BackSide })); est.add(sala);
  const painel = (w, h, f, x, y, z) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(f, f, f * .97), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); est.add(m); };
  painel(9, 5, 5.5, 0, 6.5, 2); painel(3, 8, 5, -8, 1.5, 4); painel(2, 8, 4, 8.5, 1, 1); painel(8, 2, 3, 0, 1, -9);
  const chao = new T.Mesh(new T.PlaneGeometry(20, 20).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#5b5149' })); chao.position.y = -4; est.add(chao);
  const pm = new T.PMREMGenerator(r), amb = pm.fromScene(est, .03).texture; pm.dispose();
  const cena = new T.Scene(); cena.environment = amb;
  const cam = new T.PerspectiveCamera(24, 1, .1, 80); cam.position.z = 16;
  const sol = new T.DirectionalLight('#fff3e0', 1.75); sol.position.set(-3.2, 7.5, 5); sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); sol.shadow.bias = -.0006; sol.shadow.normalBias = .025; sol.shadow.radius = 5;
  Object.assign(sol.shadow.camera, { left: -4, right: 4, top: 6.5, bottom: -6.5, near: .5, far: 24 }); cena.add(sol, sol.target);
  const contra = new T.DirectionalLight('#ffe2c4', 1.1); contra.position.set(4, 3, -5); cena.add(contra);
  const est3 = { r, cena, cam, sol, amb, W: 1, H: 1, un: 1 };
  est3.mede = (W, H, dpr) => { r.setPixelRatio(dpr); r.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); est3.W = W; est3.H = H; est3.un = 2 * cam.position.z * Math.tan(cam.fov * Math.PI / 360) / H; };
  // miniatura quadrada de um produto, para listas e sacola
  est3.miniatura = (m, px = 200) => {
    const alvo = new T.WebGLRenderTarget(px, px, { samples: 4, type: T.UnsignedByteType, colorSpace: T.SRGBColorSpace }), c2 = new T.Scene(), k = new T.PerspectiveCamera(24, 1, .1, 60); k.position.z = 16; c2.environment = amb; c2.add(sol, sol.target, contra);
    const pai = m.raiz.parent, vis = m.raiz.visible, st = [m.raiz.position.clone(), m.raiz.scale.x, m.raiz.rotation.x, m.giro.rotation.y, m.abre, sol.position.clone(), sol.target.position.clone()];
    const vs = m.partes.map(q => [q.v, q.vel]); m.abre = 0; m.pos(0); c2.add(m.raiz); m.raiz.visible = true; m.raiz.position.set(0, 0, 0); m.raiz.rotation.x = m.inclina; m.giro.rotation.y = m.giroIni || 0;
    m.raiz.scale.setScalar(5.6 / Math.max(m.alt * (m.inclina > .7 ? .85 : 1), m.largo)); sol.position.set(-3.2, 7.5, 5); sol.target.position.set(0, 0, 0);
    r.setRenderTarget(alvo); r.clear(); r.render(c2, k); const b = new Uint8Array(px * px * 4); r.readRenderTargetPixels(alvo, 0, 0, px, px, b); r.setRenderTarget(null); alvo.dispose();
    cena.add(sol, sol.target, contra); sol.position.copy(st[5]); sol.target.position.copy(st[6]);
    if (pai) pai.add(m.raiz); else c2.remove(m.raiz); m.raiz.visible = vis; m.raiz.position.copy(st[0]); m.raiz.scale.setScalar(st[1]); m.raiz.rotation.x = st[2]; m.giro.rotation.y = st[3]; m.abre = st[4]; m.partes.forEach((q, i) => [q.v, q.vel] = vs[i]);
    const c = document.createElement('canvas'); c.width = c.height = px; const x = c.getContext('2d'), d = x.createImageData(px, px);
    // o alvo sai em luz linear: aplica brilho e gama aqui
    const f = v => { v = Math.pow(v / 255 * .9, 1 / 2.2); return mixa(v, v * v * (3 - 2 * v), .75); }, mixa = (a, b, t) => a + (b - a) * t;
    for (let j = 0; j < px; j++) for (let i = 0; i < px; i++) { const a = ((px - 1 - j) * px + i) * 4, e = (j * px + i) * 4; const R = f(b[a]), G = f(b[a + 1]), B = f(b[a + 2]), l = R * .3 + G * .59 + B * .11; [R, G, B].forEach((v, k) => d.data[e + k] = 255 * mixa(l, v, 1.18)); d.data[e + 3] = b[a + 3]; }
    x.putImageData(d, 0, 0); return c.toDataURL('image/png');
  };
  return est3;
};
}
