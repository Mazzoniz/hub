// Pelo: a pele é desenhada em camadas, cada uma um pouco mais para fora, e só os fios passam
import {T} from './site/mascotes.js';
let fios; const N = {value:matchMedia('(pointer:coarse)').matches ? 12 : 18}, L = new Set();
// aparelho lento: menos camadas de pelo
export function alivia(){ if (N.value <= 7) return false; N.value = N.value > 12 ? 12 : 7; for (const i of L) i.count = N.value; return true; }
export const larga = raiz => raiz.traverse(o => L.delete(o));
function textura(){ // cubo que se repete: distância até o fio mais próximo, altura e tom de cada fio
  if (fios) return fios; const S = 48, C = 9, D = new Uint8Array(S*S*S*2); let s = 7; const r = () => (s = (s*16807)%2147483647)/2147483647, P = Array.from({length:C**3}, () => [r(), r(), r(), r()]);
  for (let z = 0, i = 0; z < S; z++) for (let y = 0; y < S; y++) for (let x = 0; x < S; x++, i += 2) { const X = x/S*C, Y = y/S*C, Z = z/S*C; let m = 9, h = 0;
    for (let c = -1; c < 2; c++) for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const u = (X|0)+a, v = (Y|0)+b, w = (Z|0)+c, q = P[(u+C)%C+C*((v+C)%C)+C*C*((w+C)%C)], d = (u+q[0]-X)**2+(v+q[1]-Y)**2+(w+q[2]-Z)**2; if (d < m) { m = d; h = q[3]; } }
    D[i] = Math.max(0, 1-Math.sqrt(m)/.85)*255; D[i+1] = h*255; }
  fios = new T.Data3DTexture(D, S, S, S); fios.format = T.RGFormat; fios.wrapS = fios.wrapT = fios.wrapR = T.RepeatWrapping; fios.minFilter = T.LinearMipmapLinearFilter; fios.magFilter = T.LinearFilter; fios.generateMipmaps = true; fios.needsUpdate = true; return fios;
}
const PENTE = {cabeca:'vec3(raiz.x*1.3, raiz.y-.42, -.35)', orelhaE:'vec3(-.3,1.,0.)', orelhaD:'vec3(.3,1.,0.)', rabo:'vec3(raiz.x*.15, 1., -.1)'}, LONGO = .085;
export function pelos(o, nome, parte, borda){
  const g = o.geometry; o.updateMatrix();
  if (!g.attributes.raiz) { const P = g.attributes.position, C = g.attributes.color, n = P.count, R = new Float32Array(n*4), v = new T.Vector3(); for (let i = 0; i < n; i++) { v.fromBufferAttribute(P, i).applyMatrix4(o.matrix).toArray(R, i*4); R[i*4+3] = C.getW(i); } g.setAttribute('raiz', new T.BufferAttribute(R, 4)); }
  const m = new T.MeshStandardMaterial({vertexColors:true, roughness:.86, alphaToCoverage:true, blending:T.CustomBlending, blendSrc:T.OneFactor, blendDst:T.ZeroFactor, blendSrcAlpha:T.OneFactor, blendDstAlpha:T.OneFactor}), pente = PENTE[parte] || 'vec3(0.,-1.,.0)';
  m.onBeforeCompile = s => { s.uniforms.camadas = N; s.uniforms.fios = {value:textura()}; s.uniforms.borda = {value:new T.Color(borda)};
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      uniform float camadas; attribute vec4 raiz; varying vec3 vR; varying float vH, vC;`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
      vH = (float(gl_InstanceID)+1.)/camadas; vC = raiz.w; vR = raiz.xyz; vec3 pn = normalize(objectNormal), pt = ${pente}; pt -= pn*dot(pt, pn); pt /= max(length(pt), .35);
      objectNormal = normalize(pn + pt*.35*vH);`)
      .replace('#include <project_vertex>', `vec4 mvPosition = modelViewMatrix*vec4(transformed,1.);
      mvPosition.xyz += (normalize(normalMatrix*pn)*vH*.8 + normalize(normalMatrix*(pt+pn*1e-4))*length(pt)*vH*vH*.75)*raiz.w*${LONGO}; gl_Position = projectionMatrix*mvPosition;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      precision highp sampler3D; uniform sampler3D fios; uniform vec3 borda; varying vec3 vR; varying float vH, vC;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      if (vC < .01) discard; vec2 f = texture(fios, vR*7.2).rg; float alto = (.55+.45*f.g)*smoothstep(.0,.55,f.r); float cob = (alto-vH*.93)/max(fwidth(alto), .02)+.5; if (cob < .1) discard;
      diffuseColor.a = min(cob, 1.); diffuseColor.rgb *= mix(.62, 1.1, vH)*mix(.9, 1.1, f.g);`)
      .replace('#include <opaque_fragment>', `float fr = 1.-clamp(dot(normalize(normal), normalize(vViewPosition)),0.,1.); outgoingLight += borda*pow(fr,2.2)*vH*(.5+.5*clamp(normal.y+.4,0.,1.));
      #include <opaque_fragment>`); };
  m.customProgramCacheKey = () => 'pelo'+pente;
  const I = new T.InstancedMesh(g, m, 18), M = new T.Matrix4(); for (let i = 0; i < 18; i++) I.setMatrixAt(i, M); I.count = N.value; L.add(I); I.frustumCulled = false; return I;
}
