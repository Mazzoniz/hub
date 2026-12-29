// Noite de lua cheia: terraço do observatório, cidade, água, neve, e os efeitos de gelo
import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
const RUIDO = `float hh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+7.1;a*=.5;}return s;}`;
export const LUA = new THREE.Vector3(-.34, .27, -.89).normalize();
const PI2 = Math.PI * 2, rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);

// corpo: dois tons de tinta, brilho de gelo e aço, borda acesa pela lua
export function materiais() {
  const u = { uT: { value: 0 }, uCarga: { value: 0 }, uLua: { value: new THREE.Vector3() }, uPx: { value: .002 }, uCongela: { value: 0 } };
  const corpo = new THREE.MeshLambertMaterial({ vertexColors: true });
  corpo.onBeforeCompile = s => { Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 mat;varying vec4 vMat;varying vec3 vRep;varying vec3 vMundo;').replace('#include <project_vertex>', '#include <project_vertex>\nvMat=mat;vRep=position;vMundo=transformed;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec4 vMat;varying vec3 vRep;varying vec3 vMundo;uniform float uT,uCarga;uniform vec3 uLua;${RUIDO}`)
      .replace('#include <opaque_fragment>', `
vec3 base=diffuseColor.rgb;float l=dot(reflectedLight.directDiffuse,vec3(.3333))/max(dot(base,vec3(.3333)),.004)*PI*.3183;
vec3 V=normalize(vViewPosition),R=reflect(-V,normal);float fr=pow(1.-clamp(dot(normal,V),0.,1.),3.);
float g=fbm(vRep.xy*2.1+vRep.z*1.7),gr=fbm(vRep.zy*vec2(9.,2.2)+vRep.x*5.);
float pele=1.-step(.01,vMat.y+vMat.z+vMat.x);
base*=1.+(gr-.5)*.22*pele;
// chapa dourada: emendas
if(vMat.w>.5){vec3 q=abs(fract(vRep*1.55+.13)-.5);vec3 fw=fwidth(vRep*1.55);float li=min(min(q.x/fw.x,q.y/fw.y),q.z/fw.z);base*=mix(.62,1.,smoothstep(.4,1.3,li));base*=.92+.16*g;}
float s1=smoothstep(.30,.36,l+(g-.5)*.12*pele),s2=smoothstep(1.02,1.08,l+(gr-.5)*.25*pele);
vec3 som=mix(base*vec3(.30,.31,.60),vec3(.018,.02,.075),.25);
vec3 c=mix(som,base,s1);c=mix(c,min(base*1.35+.05,vec3(1.)),s2*.75);
// ceu refletido no aco e no gelo
vec3 rw=inverseTransformDirection(R,viewMatrix);float lua=pow(max(dot(rw,uLua),0.),26.);float faixa=smoothstep(.02,.09,rw.y)*smoothstep(.62,.2,rw.y);
vec3 ceu=mix(vec3(.01,.02,.10),vec3(.10,.28,.85),faixa)+vec3(.7,.9,1.)*smoothstep(.35,.5,lua)*.8;
c=mix(c,ceu*mix(vec3(1.),base*2.,vMat.w)+base*.25,vMat.y*(.22+.5*fr)*(1.-vMat.x)*(1.-.5*vMat.w));
if(vMat.z>.5){float v=fbm(vRep.yx*3.+vRep.z*2.);float tr=smoothstep(.49,.52,v)*smoothstep(.56,.53,v);c+=vec3(.35,.7,.9)*tr*.55;c+=base*(.12+.35*pow(max(dot(-V,normalize((viewMatrix*vec4(uLua,0.)).xyz)),0.),3.));c+=vec3(.55,.9,1.)*smoothstep(.45,.6,lua)*.7;}
// geada por cima
vec3 nw=inverseTransformDirection(normal,viewMatrix);float gd=smoothstep(.55,.8,nw.y+(g-.5)*.9)*(1.-vMat.x);c=mix(c,vec3(.80,.91,1.)*mix(.42,1.,s1),gd*.55);
// contraluz da lua
float bd=smoothstep(.38,.62,1.-dot(normal,V))*smoothstep(-.1,.45,dot(nw,uLua));c+=vec3(.36,.72,1.)*bd*.95*(1.-vMat.x);
c+=vec3(.2,.75,1.)*uCarga*(.10+.55*smoothstep(.3,.8,1.-dot(normal,V)));
if(vMat.x>.1){float p=.88+.12*sin(uT*2.4);c=diffuseColor.rgb*(1.35+uCarga*1.3)*p;if(vMat.x>.9)c*=.75+.5*step(0.,dot(normal,normalize(vec3(-.3,.6,.5))))+.3*fr;}
outgoingLight=c;
#include <opaque_fragment>`); };
  // traço de tinta: a mesma malha, inchada e virada do avesso
  const tinta = new THREE.MeshBasicMaterial({ color: '#07061a', side: THREE.BackSide });
  tinta.onBeforeCompile = s => { s.uniforms.uPx = u.uPx; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 liso;uniform float uPx;').replace('#include <skinning_vertex>', `#include <skinning_vertex>
vec3 nl=liso;
#ifdef USE_SKINNING
nl=(skinMatrix*vec4(liso,0.)).xyz;
#endif
vec4 cc=modelViewMatrix*vec4(transformed,1.);transformed+=normalize(nl)*min(.12,uPx*-cc.z);`); };
  return { corpo, tinta, u }; }

export function criaCena(cena, render, leve) {
  const S = { tempo: 0 }, u = { uT: { value: 0 }, uLua: { value: LUA } };
  // céu
  const ceu = new THREE.Mesh(new THREE.SphereGeometry(900, 48, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: u, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 d;uniform float uT;uniform vec3 uLua;${RUIDO}
void main(){vec3 r=normalize(d);float h=r.y;vec3 c=mix(vec3(.012,.05,.30),vec3(.006,.010,.055),smoothstep(-.02,.55,h));c=mix(c,vec3(.02,.16,.62),smoothstep(.22,-.06,h)*.75);
float a=acos(clamp(dot(r,uLua),-1.,1.));vec3 X=normalize(cross(vec3(0,1,0),uLua)),Yy=cross(uLua,X);vec2 p=vec2(dot(r,X),dot(r,Yy))/.205;float R=length(p);
vec2 sp=vec2(atan(r.x,r.z)*60.,h*70.);vec2 ci=floor(sp);float st=hh(ci);vec2 of=fract(sp)-.5-(vec2(hh(ci+3.),hh(ci+9.))-.5)*.6;c+=vec3(.7,.85,1.)*step(.93,st)*smoothstep(.09,.02,length(of))*(.55+.45*sin(uT*1.6+st*90.))*smoothstep(.05,.3,h);
c+=vec3(.05,.22,.70)*step(R,1.62)*.42;c+=vec3(.05,.22,.70)*step(R,1.30)*.38;c+=vec3(.08,.28,.8)*exp(-max(R-1.,0.)*2.4)*.5;
float nu=fbm(vec2(atan(r.x,r.z)*5.+uT*.006,h*26.));float nv=smoothstep(.52,.56,nu)*smoothstep(.02,.1,h)*smoothstep(.34,.16,h);
if(R<1.){vec2 q=p+(fbm(p*3.)-.5)*.08;float m=smoothstep(.50,.53,fbm(q*1.7+4.2));vec3 L=mix(vec3(.93,.985,1.),vec3(.66,.86,.97),m*.8);for(int i=0;i<7;i++){vec2 k=(vec2(hh(vec2(float(i),2.)),hh(vec2(float(i),7.)))-.5)*1.5;float z=.05+.11*hh(vec2(float(i),5.));float e=length(q-k);L=mix(L,vec3(.60,.80,.94),smoothstep(z,z-.015,e)*.55);L=mix(L,vec3(1.),smoothstep(z+.02,z+.005,e)*smoothstep(z-.02,z,e)*step(0.,dot(q-k,vec2(.7,-.7)))*.8);}L*=mix(1.,.86,smoothstep(.5,1.,R));c=mix(c,L*vec3(.90,.95,.98),smoothstep(1.,.992,R));}
c=mix(c,vec3(.07,.24,.70)+.25*exp(-R),nv*.7);
gl_FragColor=vec4(c,1.);}` })); ceu.renderOrder = -10; cena.add(ceu); S.ceu = ceu;
  // cidade
  const pre = [], cor = []; for (let i = 0; i < 170; i++) { const a = rnd(PI2), lonj = i % 3, r = 190 + lonj * 75 + rnd(50), dz = Math.abs(Math.atan2(Math.sin(a - Math.atan2(LUA.x, LUA.z)), Math.cos(a - Math.atan2(LUA.x, LUA.z)))), h = (18 + rnd(34) + lonj * 16) * (dz < .5 ? .62 : 1); pre.push([Math.sin(a) * r, h, Math.cos(a) * r, 14 + rnd(16), 14 + rnd(14), a, lonj]); }
  const cid = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0), new THREE.ShaderMaterial({ uniforms: u, vertexShader: 'varying vec3 p;varying vec3 n;varying float id;varying vec3 e;void main(){e=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));p=position*e;n=normal;id=instanceMatrix[3].x*.37+instanceMatrix[3].z*.11;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 p;varying vec3 n;varying float id;varying vec3 e;uniform float uT;${RUIDO}
void main(){float k=fract(id*.173);vec3 c=mix(vec3(.010,.035,.20),vec3(.018,.085,.42),k);c*=n.x>.5?1.35:n.z>.5?.9:.7;c=mix(vec3(.02,.13,.50),c,smoothstep(-4.,22.,p.y));vec2 q=vec2(abs(n.x)>.5?p.z:p.x,p.y)/vec2(2.3,3.1);vec2 i=floor(q),f=fract(q);float on=step(.86,hh(i+floor(id*7.)));float w=step(.28,f.x)*step(f.x,.72)*step(.25,f.y)*step(f.y,.72)*step(abs(n.y),.5)*step(p.y,e.y-2.);c+=mix(vec3(.30,.75,1.),vec3(1.,.80,.42),step(.72,hh(i*1.7+id)))*w*on*.85;gl_FragColor=vec4(c,1.);}` }), pre.length);
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(); pre.forEach(([x, h, z, w, d, a], i) => cid.setMatrixAt(i, M.compose(new THREE.Vector3(x, -9, z), q.setFromEuler(e.set(0, a, 0)), new THREE.Vector3(w, h + 9, d)))); cid.frustumCulled = false; cena.add(cid);
  // água
  const agua = new THREE.Mesh(new THREE.RingGeometry(30, 420, 96, 1).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: u, vertexShader: 'varying vec3 p;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: `varying vec3 p;uniform float uT;uniform vec3 uLua;${RUIDO}
void main(){vec3 v=normalize(p-cameraPosition);float lo=length(p-cameraPosition);vec3 c=mix(vec3(.008,.035,.20),vec3(.02,.14,.52),smoothstep(40.,330.,lo));vec2 az=normalize(v.xz),lz=normalize(uLua.xz);float d=acos(clamp(dot(az,lz),-1.,1.));float y=log(lo)*22.;float faixa=vn(vec2(d*26.*sign(az.x*lz.y-az.y*lz.x)+floor(y)*7.3,floor(y)*3.+uT*.6));float larg=.34;c+=vec3(.55,.88,1.)*step(.52+d*1.05,faixa)*smoothstep(larg,larg*.6,d)*.85;c+=vec3(.05,.25,.75)*step(.80,vn(vec2(atan(v.x,v.z)*40.+floor(y)*3.7,floor(y)+uT*.4)))*.55;gl_FragColor=vec4(c,1.);}` })); agua.position.y = -8; cena.add(agua);
  // chão: placas de pedra polida que refletem
  const RAIO = 34, refl = new Reflector(new THREE.CircleGeometry(RAIO, 64), { textureWidth: 512, textureHeight: 512, clipBias: .02, multisample: 0 }); refl.rotation.x = -Math.PI / 2; refl.position.y = -.02; cena.add(refl); S.refl = refl;
  const chaoM = new THREE.MeshLambertMaterial({ color: '#ffffff' }); chaoM.onBeforeCompile = s => { s.uniforms.uT = u.uT; s.uniforms.tR = { value: refl.getRenderTarget().texture }; s.uniforms.mR = refl.material.uniforms.textureMatrix; s.uniforms.uOnda = S.uOnda; s.uniforms.uLua = u.uLua;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform mat4 mR;varying vec4 vR;varying vec3 vP;').replace('#include <project_vertex>', '#include <project_vertex>\nvec4 wq=modelMatrix*vec4(transformed,1.);vP=wq.xyz;vR=mR*vec4(position,1.);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
uniform sampler2D tR;uniform float uT;uniform vec4 uOnda;uniform vec3 uLua;varying vec4 vR;varying vec3 vP;${RUIDO}`).replace('#include <opaque_fragment>', `
float l=dot(reflectedLight.directDiffuse,vec3(.3333))*PI*.3183;float r=length(vP.xz),an=atan(vP.x,vP.z);
float an_=floor(r/4.2),nd=max(6.,floor(an_*6.+.5)),ax=an/6.2832*nd+an_*.5;vec2 cel=vec2(floor(ax),an_);vec2 f=vec2(fract(ax),fract(r/4.2));float arco=6.2832*max(r,.5)/nd;float bx=min(f.x,1.-f.x)*arco,by=min(f.y,1.-f.y)*4.2;float jx=min(an_<.5?9.:bx,by);float junta_=smoothstep(.05,.09,jx);
float hc=hh(cel+3.1),g=fbm(vP.xz*.55),g2=fbm(vP.xz*3.1);
vec3 b=mix(vec3(.030,.055,.20),vec3(.055,.10,.32),hc*.7+g*.3);b*=.9+.2*g2;b=mix(b*1.7,b,smoothstep(.09,.16,jx));
float mol=abs(r-21.)<.32||abs(r-31.2)<.4?1.:0.;b=mix(b,vec3(.48,.30,.07),mol);
float gelo=smoothstep(.62,.68,g+.08*(g2-.5)+smoothstep(17.,33.,r)*.15);vec3 bg=mix(vec3(.34,.55,.80),vec3(.62,.82,.96),g2);b=mix(b,bg,gelo*.82*(1.-mol*.6));
float s1=smoothstep(.34,.40,l+(g2-.5)*.04);vec3 c=mix(b*vec3(.36,.38,.62),b*1.12,s1);
vec2 uv=vR.xy/vR.w+(vec2(g2,vn(vP.xz*4.))-.5)*.012;vec3 rf=vec3(0.);for(int i=0;i<4;i++)rf+=texture2D(tR,uv+vec2(0.,float(i)-1.5)*.004).rgb;rf*=.25;vec3 V=normalize(vViewPosition);float fre=pow(1.-clamp(dot(normal,V),0.,1.),2.2);c=mix(c,rf,clamp((.20+.62*fre)*(1.-gelo*.72)*(1.-mol*.3),0.,.85));
c=mix(vec3(.006,.010,.045),c,junta_*.8+.2);
float on=abs(r-0.);if(uOnda.w>0.){float dd=length(vP.xz-uOnda.xy);float an2=smoothstep(1.6,0.,abs(dd-uOnda.z))*uOnda.w;c+=vec3(.35,.85,1.)*an2*.9;c=mix(c,vec3(.72,.92,1.),smoothstep(uOnda.z,uOnda.z-2.5,dd)*uOnda.w*.45*smoothstep(.42,.5,fbm(vP.xz*1.3)));}
outgoingLight=c;
#include <opaque_fragment>`); };
  S.uOnda = { value: new THREE.Vector4(0, 0, 0, 0) };
  const chao = new THREE.Mesh(new THREE.CircleGeometry(RAIO, 96), chaoM); chao.rotation.x = -Math.PI / 2; chao.receiveShadow = true; cena.add(chao); const rO = refl.onBeforeRender; refl.onBeforeRender = (...a) => { chao.visible = false; rO.apply(refl, a); chao.visible = true; };
  const pedra = c => new THREE.MeshLambertMaterial({ color: c }), beira = new THREE.Mesh(new THREE.CylinderGeometry(RAIO + .6, RAIO - 3, 9, 96, 1, true), pedra('#0c1a4c')); beira.position.y = -4.55; cena.add(beira);
  // mureta baixa e pilares com lanterna
  const aro = new THREE.Mesh(new THREE.TorusGeometry(RAIO + .1, .42, 6, 120), pedra('#1a2f74')); aro.rotation.x = Math.PI / 2; aro.position.y = .12; cena.add(aro);
  const NP = 12, pil = new THREE.InstancedMesh(new THREE.CylinderGeometry(.62, .92, 3.4, 6).translate(0, 1.7, 0), pedra('#2a3f8e'), NP), cap = new THREE.InstancedMesh(new THREE.CylinderGeometry(1.0, .8, .5, 6).translate(0, 3.6, 0), pedra('#c98a2c'), NP), cri = new THREE.InstancedMesh(new THREE.OctahedronGeometry(.62).scale(1, 1.7, 1).translate(0, 5.1, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color(.75, 1.5, 1.75) }), NP);
  for (let i = 0; i < NP; i++) { const a = (i + .5) / NP * PI2; M.makeRotationY(a).setPosition(Math.sin(a) * (RAIO - .4), 0, Math.cos(a) * (RAIO - .4)); for (const x of [pil, cap, cri]) x.setMatrixAt(i, M); } cena.add(pil, cap, cri);
  // some com o pilar que fica entre a câmera e ele
  const some = Array(NP).fill(1); S.pilares = (cam, foco, dt) => { const dx = foco.x - cam.position.x, dz = foco.z - cam.position.z, L = Math.hypot(dx, dz); for (let i = 0; i < NP; i++) { const a = (i + .5) / NP * PI2, x = Math.sin(a) * (RAIO - .4), z = Math.cos(a) * (RAIO - .4), t = ((x - cam.position.x) * dx + (z - cam.position.z) * dz) / L, l = Math.abs((x - cam.position.x) * dz - (z - cam.position.z) * dx) / L, quer = t < L * .8 && l < 9 ? 0 : 1; some[i] += (quer - some[i]) * Math.min(1, dt * 9); M.makeRotationY(a).scale(new THREE.Vector3(1, 1, 1).multiplyScalar(some[i] < .02 ? 0 : some[i])).setPosition(x, 0, z); for (const o of [pil, cap, cri]) o.setMatrixAt(i, M); } for (const o of [pil, cap, cri]) o.instanceMatrix.needsUpdate = true; };
  // luz da lua (atrás) e luz de frente
  const lua = new THREE.DirectionalLight('#ffffff', 3.1); S.lua = lua; lua.castShadow = true; lua.shadow.mapSize.set(leve ? 1024 : 2048, leve ? 1024 : 2048); Object.assign(lua.shadow.camera, { left: -13, right: 13, top: 15, bottom: -11, near: 1, far: 80 }); lua.shadow.bias = -.0006; lua.shadow.normalBias = .06; lua.shadow.radius = 1.5; cena.add(lua, lua.target); cena.add(new THREE.AmbientLight('#ffffff', .35));
  // neve
  const NN = leve ? 500 : 1100, np = new Float32Array(NN * 4); for (let i = 0; i < np.length; i++) np[i] = Math.random(); const ng = new THREE.BufferGeometry(); ng.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NN * 3), 3)); ng.setAttribute('s', new THREE.BufferAttribute(np, 4)); u.uC = { value: new THREE.Vector3() }; u.uA = { value: 900 };
  const neve = new THREE.Points(ng, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: u, vertexShader: 'attribute vec4 s;uniform float uT,uA;uniform vec3 uC;varying float a;void main(){vec3 b=vec3(56.,34.,56.);vec3 p=s.xyz*b;p.y-=uT*(1.1+s.w*1.6);p.x+=sin(uT*.6+s.w*30.)*1.4+uT*.9;p.z+=cos(uT*.5+s.x*30.)*1.2;p=mod(p-uC+b*.5,b)-b*.5+uC;p.y=mod(p.y,34.);vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=min(uA*.012,uA*(.05+.09*s.w)/-v.z);a=smoothstep(1.5,7.,-v.z)*smoothstep(60.,30.,-v.z);}', fragmentShader: 'varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(.80,.93,1.,smoothstep(.5,.32,d)*a*.8);}' })); neve.frustumCulled = false; cena.add(neve);

  // ----- efeitos de gelo -----
  const pool = (n, geo, mat, mk) => { const im = new THREE.InstancedMesh(geo, mat, n); im.frustumCulled = false; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); const it = Array.from({ length: n }, () => ({ v: 0 })); M.makeScale(0, 0, 0); for (let i = 0; i < n; i++) im.setMatrixAt(i, M); let k = 0; cena.add(im); return { im, it, novo: o => { Object.assign(it[k], { t: 0, v: 1 }, o); k = (k + 1) % n; }, anda: (dt, f) => { it.forEach((o, i) => { if (!o.v) return; o.t += dt; if (o.t >= o.dur) { o.v = 0; M.makeScale(0, 0, 0); } else f(o, M); im.setMatrixAt(i, M); }); im.instanceMatrix.needsUpdate = true; } }; };
  const T3 = new THREE.Vector3(), E3 = new THREE.Vector3(), Q3 = new THREE.Quaternion();
  const marca = pool(48, new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, vertexShader: 'varying vec2 q;varying float a;varying float id;void main(){q=uv*2.-1.;a=instanceMatrix[1].y;id=instanceMatrix[3].x+instanceMatrix[3].z;mat4 m=instanceMatrix;m[1]=vec4(0.,1.,0.,0.);gl_Position=projectionMatrix*viewMatrix*m*vec4(position,1.);}', fragmentShader: `varying vec2 q;varying float a;varying float id;${RUIDO}void main(){float r=length(q),t=atan(q.y,q.x)+id;float k=abs(fract(t*6./6.2832)-.5)*2.;float br=smoothstep(.16,.10,(1.-k)*r*1.1)*step(r,.95);float ra=smoothstep(.12,.07,abs(fract(r*3.6-(1.-k)*r*1.3)-.5)*.6)*step(.72-r*.3,k)*step(r,.8);float n=smoothstep(.45,.5,fbm(q*5.+id)*(1.25-r));float s=max(max(br,ra),n*.55);gl_FragColor=vec4(.74,.94,1.,s*clamp(a,0.,1.)*.75);}` }));
  const lascaG = new THREE.OctahedronGeometry(1).scale(.45, 1, .3), lascaM = new THREE.MeshLambertMaterial({ color: '#c8f3ff', emissive: '#1f7fd0', emissiveIntensity: .8, flatShading: true }), lascas = pool(140, lascaG, lascaM);
  const po = pool(70, new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec2 q;varying float a;varying float id;void main(){q=uv*2.-1.;float s=instanceMatrix[0].x;a=instanceMatrix[1].y;id=instanceMatrix[3].x*3.1+instanceMatrix[2].z;vec4 c=viewMatrix*vec4(instanceMatrix[3].xyz,1.);c.xy+=position.xy*s;gl_Position=projectionMatrix*c;}', fragmentShader: `varying vec2 q;varying float a;varying float id;${RUIDO}void main(){float n=fbm(q*1.8+id);float m=smoothstep(.30,.36,(1.-length(q))*(.55+n)-.25*(1.-a));vec3 c=mix(vec3(.30,.55,.92),vec3(.86,.96,1.),step(.02,q.y*.4+n-.42));gl_FragColor=vec4(c,m*clamp(a*1.6,0.,1.)*.62);}` }));
  const espG = new THREE.ConeGeometry(1, 1, 5, 1).translate(0, .5, 0).toNonIndexed(); espG.computeVertexNormals(); const espM = new THREE.MeshLambertMaterial({ color: '#7fd4ff', emissive: '#1650b8', emissiveIntensity: .7 }); espM.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vh;varying vec3 vq;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvh=position.y;vq=position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vh;varying vec3 vq;').replace('#include <opaque_fragment>', 'outgoingLight=mix(outgoingLight,vec3(.86,.98,1.),smoothstep(.45,1.,vh)*.75);outgoingLight+=vec3(.2,.6,.95)*pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);\n#include <opaque_fragment>'); };
  const esp = pool(90, espG, espM); esp.im.castShadow = true; const espT = new THREE.InstancedMesh(espG, new THREE.MeshBasicMaterial({ color: '#07061a', side: THREE.BackSide }), 90); espT.frustumCulled = false; cena.add(espT);
  // lua crescente de vento
  const cr = new THREE.Shape(); cr.absarc(0, 0, 4.6, .15, Math.PI - .15); cr.absarc(0, -1.7, 4.75, Math.PI - .42, .42, true); const crM = () => new THREE.ShaderMaterial({ transparent: true, side: THREE.DoubleSide, depthWrite: false, uniforms: { a: { value: 1 }, uT: u.uT }, vertexShader: 'varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 q;uniform float a,uT;${RUIDO}void main(){float r=length(q)/4.6;float f=smoothstep(.62,.99,r);float n=fbm(vec2(atan(q.y,q.x)*7.,r*9.-uT*14.));vec3 c=mix(vec3(.05,.35,.95),vec3(.45,.95,1.25),f);c=mix(c,vec3(1.3),smoothstep(.93,.96,r));gl_FragColor=vec4(c,a*(.35+.65*smoothstep(.25,.6,f+n*.5)));}` });
  const ondas = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(new THREE.ShapeGeometry(cr, 40).rotateX(Math.PI / 2), crM()); m.visible = false; m.frustumCulled = false; cena.add(m); return m; });
  S.pegada = (p, f) => { marca.novo({ p: p.clone(), s: 1.7 + f * 1.5, dur: 5, g: rnd(6) }); if (f > .45) { const n = f > .9 ? 4 : 2; for (let i = 0; i < n; i++) po.novo({ p: p.clone().add(T3.set(rnd(-.4, .4), .3, rnd(-.4, .4))), vel: new THREE.Vector3(rnd(-1.5, 1.5), rnd(.8, 2), rnd(-1.5, 1.5)), s: 1 + f * 1.6, dur: rnd(.35, .65), g: rnd(9) }); for (let i = 0; i < n; i++) S.lasca(p, 4 * f, .1); } };
  S.lasca = (p, v, s, sobe = 1) => lascas.novo({ p: p.clone(), vel: new THREE.Vector3(rnd(-1, 1), rnd(.5, 1.6) * sobe, rnd(-1, 1)).multiplyScalar(v), s: s * rnd(.7, 1.7), dur: rnd(.6, 1.2), r: rnd(9), e: rnd(5, 14) });
  S.estouro = (p, n, v, s) => { for (let i = 0; i < n; i++) S.lasca(p, v, s); };
  S.onda = (p, yaw, h) => { const m = ondas.find(o => !o.visible) ?? ondas[0]; m.visible = true; m.position.copy(p); m.rotation.set(0, yaw, 0); m.rotateZ((h - .8) * .5); m.userData = { t: 0, d: new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw)) }; S.estouro(p, 8, 7, .14); };
  S.terra = (p, yaw) => { S.uOnda.value.set(p.x, p.z, 0, 1); S.ondaT = 0; for (let a = 0; a < 5; a++) { const n = [5, 9, 13, 18, 22][a], r = 4.2 + a * 3.6; for (let i = 0; i < n; i++) { const t = (i + rnd(.6)) / n * PI2, rr = r + rnd(-.8, .8), h = [3.6, 5, 6.2, 5.4, 4][a] * rnd(.6, 1.25), x = p.x + Math.sin(t) * rr, z = p.z + Math.cos(t) * rr; if (Math.hypot(x, z) > 32) continue; esp.novo({ p: new THREE.Vector3(x, -.3, z), h, w: h * rnd(.15, .22), at: a * .07 + rnd(.05), dur: 2.6 + rnd(.5), q: new THREE.Quaternion().setFromAxisAngle(T3.set(Math.cos(t), 0, -Math.sin(t)).normalize(), .15 + rnd(.35)).multiply(Q3.setFromAxisAngle(E3.set(0, 1, 0), rnd(6))) }); } } for (let i = 0; i < 26; i++) { const t = i / 26 * PI2; po.novo({ p: new THREE.Vector3(p.x + Math.sin(t) * 3, .8, p.z + Math.cos(t) * 3), vel: new THREE.Vector3(Math.sin(t) * 13, rnd(1, 4), Math.cos(t) * 13), s: rnd(3, 5.5), dur: rnd(.7, 1.2), g: rnd(9) }); } S.estouro(T3.set(p.x, .6, p.z).clone(), 50, 13, .26); };
  S.junta = p => { const t = rnd(PI2), r = rnd(4, 8), q0 = new THREE.Vector3(p.x + Math.sin(t) * r, p.y + rnd(-5, 5), p.z + Math.cos(t) * r); lascas.novo({ p: q0, vel: p.clone().sub(q0).multiplyScalar(1.9), s: .13, dur: .5, r: rnd(9), e: 6, semG: 1 }); };
  // rastro das lâminas
  const NR = 34; S.rastros = {}; for (const k of 'DE') { const g = new THREE.BufferGeometry(), P = new Float32Array(NR * 6), U = new Float32Array(NR * 4), I = []; for (let i = 0; i < NR; i++) { U.set([i / (NR - 1), 0, i / (NR - 1), 1], i * 4); if (i) I.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2, i * 2 - 1, i * 2 + 1); } g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); g.setIndex(I); const mt = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { a: { value: 0 } }, vertexShader: 'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 q;uniform float a;${RUIDO}void main(){float t=1.-q.x;float n=vn(vec2(q.y*13.,q.x*5.));float c=step(.12+q.x*.95-(q.y-.5)*.35,n*.35+t*.85+.02);vec3 k=mix(vec3(.04,.30,.95),vec3(.40,.92,1.2),smoothstep(.15,.7,q.y));k=mix(k,vec3(1.35),step(.90,q.y));gl_FragColor=vec4(k,c*a*(.25+.75*q.y));}` }); const me = new THREE.Mesh(g, mt); me.frustumCulled = false; cena.add(me); S.rastros[k] = { me, mt, P, pts: [], a: 0 }; }
  S.risca = (k, liga, par) => { const r = S.rastros[k]; if (liga) { if (r.a < .02) r.pts.length = 0; r.a = 1; r.pts.unshift([par[0].clone(), par[1].clone()]); if (r.pts.length > NR) r.pts.pop(); } else r.pts.pop(); };
  S.anda = (dt, foco, cam, alt) => { u.uT.value += dt; u.uC.value.copy(foco); u.uA.value = alt; ceu.position.copy(cam.position); lua.target.position.set(foco.x, 5, foco.z); lua.position.copy(lua.target.position).add(S.dirLuz ?? T3.set(14, 26, 16));
    marca.anda(dt, (o, m) => { const a = Math.min(1, o.t * 9) * (1 - THREE.MathUtils.smoothstep(o.t, 2, o.dur)); m.makeRotationY(o.g).scale(T3.set(o.s, 1, o.s)).setPosition(o.p.x, .02, o.p.z); m.elements[5] = Math.max(a, .001); });
    lascas.anda(dt, (o, m) => { if (!o.semG) o.vel.y -= 22 * dt; o.p.addScaledVector(o.vel, dt); if (o.p.y < .08 && !o.semG) { o.p.y = .08; o.vel.y *= -.35; o.vel.x *= .6; o.vel.z *= .6; } const s = o.s * (1 - (o.t / o.dur) ** 3); m.compose(o.p, Q3.setFromEuler(e.set(o.r + o.t * o.e, o.r * 2, o.t * o.e * .7)), T3.set(s, s, s)); });
    po.anda(dt, (o, m) => { o.p.addScaledVector(o.vel, dt); o.vel.multiplyScalar(Math.exp(-3 * dt)); const k = o.t / o.dur, s = o.s * (.5 + k * 1.1); m.makeScale(s, Math.max(.001, 1 - k), 1).setPosition(o.p); m.elements[10] = o.g; });
    esp.anda(dt, (o, m) => { const c = Math.min(1, Math.max(0, (o.t - o.at) / .13)), b = c < 1 ? c * c * (3 - 2 * c) * 1.12 : 1 + .12 * Math.exp(-(o.t - o.at - .13) * 14), f = o.dur - o.t; if (f < .12 && !o.q0) { o.q0 = 1; if (Math.random() < .5) S.estouro(T3.set(o.p.x, o.h * .5, o.p.z).clone(), 2, 4, .22); } const w = f < .12 ? f / .12 : 1; m.compose(o.p, o.q, T3.set(o.w * w * Math.min(1, b + .2), Math.max(.001, o.h * b * w), o.w * w)); }); esp.it.forEach((o, i) => { if (!o.v) { espT.setMatrixAt(i, M.makeScale(0, 0, 0)); o.q0 = 0; return; } esp.im.getMatrixAt(i, M); M.scale(T3.set(1.16, 1.035, 1.16)); espT.setMatrixAt(i, M); }); espT.instanceMatrix.needsUpdate = true;
    for (const m of ondas) if (m.visible) { const d = m.userData; d.t += dt; m.position.addScaledVector(d.d, 34 * dt); m.scale.setScalar(.75 + d.t * .8); m.material.uniforms.a.value = Math.min(1, d.t * 14) * (1 - THREE.MathUtils.smoothstep(d.t, .55, .95)); if (Math.random() < dt * 40) S.lasca(m.position, 3, .13); if (d.t > .95) m.visible = false; }
    for (const k of 'DE') { const r = S.rastros[k]; r.a *= Math.exp(-7 * dt); r.mt.uniforms.a.value = r.a; r.me.visible = r.a > .02 && r.pts.length > 2; if (!r.me.visible) continue; for (let i = 0; i < NR; i++) { const p = r.pts[Math.min(i, r.pts.length - 1)]; p[0].toArray(r.P, i * 6); p[1].toArray(r.P, i * 6 + 3); } r.me.geometry.attributes.position.needsUpdate = true; }
    if (S.ondaT !== undefined) { S.ondaT += dt; S.uOnda.value.z = S.ondaT * 26; S.uOnda.value.w = Math.max(0, 1 - S.ondaT / 2.6); } };
  return S; }
