import * as THREE from 'three';
THREE.ColorManagement.enabled=false;
const V=(x,y,z)=>new THREE.Vector3(x,y,z), sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
// ---------- corpo: formas fundidas numa pele só
const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25};
const elip=(x,y,z,c,r)=>{const a=(x-c[0])/r[0],b=(y-c[1])/r[1],d=(z-c[2])/r[2],k0=Math.hypot(a,b,d),k1=Math.hypot(a/r[0],b/r[1],d/r[2]);return k0<1e-6?-Math.min(...r):k0*(k0-1)/k1};
const cone=(x,y,z,a,b,r1,r2)=>{const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],px=x-a[0],py=y-a[1],pz=z-a[2],t=Math.min(1,Math.max(0,(px*dx+py*dy+pz*dz)/(dx*dx+dy*dy+dz*dz)));return Math.hypot(px-dx*t,py-dy*t,pz-dz*t)-(r1+(r2-r1)*t)};
function malha(f,min,max,h){const n=[0,1,2].map(i=>Math.ceil((max[i]-min[i])/h)+1),[X,Y,Z]=n,v=new Float32Array(X*Y*Z),id=(i,j,k)=>i+X*(j+Y*k);
 for(let k=0;k<Z;k++)for(let j=0;j<Y;j++)for(let i=0;i<X;i++)v[id(i,j,k)]=f(min[0]+i*h,min[1]+j*h,min[2]+k*h);
 const cel=new Int32Array(X*Y*Z).fill(-1),pos=[],ind=[],E=[[0,1],[0,2],[0,4],[1,3],[1,5],[2,3],[2,6],[3,7],[4,5],[4,6],[5,7],[6,7]];
 for(let k=0;k<Z-1;k++)for(let j=0;j<Y-1;j++)for(let i=0;i<X-1;i++){const c=[];for(let q=0;q<8;q++)c.push(v[id(i+(q&1),j+(q>>1&1),k+(q>>2))]);let a=0,b=0,d=0,m=0;
  for(const[p,q]of E)if((c[p]<0)!==(c[q]<0)){const t=c[p]/(c[p]-c[q]);a+=(p&1)+((q&1)-(p&1))*t;b+=(p>>1&1)+((q>>1&1)-(p>>1&1))*t;d+=(p>>2)+((q>>2)-(p>>2))*t;m++}
  if(m){cel[id(i,j,k)]=pos.length/3;pos.push(min[0]+(i+a/m)*h,min[1]+(j+b/m)*h,min[2]+(k+d/m)*h)}}
 const quad=(a,b,c,d,s)=>s?ind.push(a,b,c,a,c,d):ind.push(a,c,b,a,d,c);
 for(let k=1;k<Z-1;k++)for(let j=1;j<Y-1;j++)for(let i=1;i<X-1;i++){const o=v[id(i,j,k)]<0;
  if(o!==(v[id(i+1,j,k)]<0))quad(cel[id(i,j-1,k-1)],cel[id(i,j,k-1)],cel[id(i,j,k)],cel[id(i,j-1,k)],o);
  if(o!==(v[id(i,j+1,k)]<0))quad(cel[id(i-1,j,k-1)],cel[id(i-1,j,k)],cel[id(i,j,k)],cel[id(i,j,k-1)],o);
  if(o!==(v[id(i,j,k+1)]<0))quad(cel[id(i-1,j-1,k)],cel[id(i,j-1,k)],cel[id(i,j,k)],cel[id(i-1,j,k)],o)}
 const nor=[],e=.004;for(let p=0;p<pos.length;p+=3){const[x,y,z]=[pos[p],pos[p+1],pos[p+2]];const g=V(f(x+e,y,z)-f(x-e,y,z),f(x,y+e,z)-f(x,y-e,z),f(x,y,z+e)-f(x,y,z-e)).normalize();nor.push(g.x,g.y,g.z)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setIndex(ind);return g}
// ---------- tinta
const NO=`float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){return no(p)*.55+no(p*2.1+7.)*.3+no(p*4.3+3.)*.15;}`;
const U={brilho:{value:0},pisca:{value:0},olhar:{value:new THREE.Vector2()},sb:{value:V(1,1,0)},luz:{value:V(-.45,.75,.6).normalize()},tempo:{value:0},vento:{value:V(0,0,0)}};
const VS=`#include <common>
#include <skinning_pars_vertex>
attribute float baixo;varying vec3 vN,vP,vV;varying float vB,vW;uniform float grosso,ombro;
void main(){vP=position;
#include <beginnormal_vertex>
#include <skinbase_vertex>
#include <skinnormal_vertex>
vec3 transformed=position;
#include <skinning_vertex>
vB=baixo;vW=(modelMatrix*vec4(transformed,1.)).y;vec4 mv=modelViewMatrix*vec4(transformed,1.);vN=normalize(mat3(modelMatrix)*objectNormal);vec3 nv=normalize(normalMatrix*objectNormal);
if(grosso>0.)mv.xyz+=nv*grosso*(1.-ombro*baixo)*(.75+.5*sin(position.y*3.+position.x*2.));vV=mv.xyz;gl_Position=projectionMatrix*mv;}`;
const FS=(tipo,k=1)=>`precision highp float;varying vec3 vN,vP,vV;varying float vB,vW;uniform float brilho,pisca;uniform vec2 olhar;uniform vec3 luz,sb;uniform float ombro;${NO}
float cap(vec3 p,vec3 a,vec3 b){vec3 d=b-a;return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.));}
vec3 c(float r,float g,float b){return vec3(r,g,b)/255.;}
float el(vec2 p,vec2 o,vec2 r,float s){return 1.-smoothstep(1.-s,1.+s,length((p-o)/r));}
void main(){if(vW<-.006)discard;vec3 n=normalize(vN);float l=dot(n,luz);vec3 col;float a=atan(vP.x,vP.z);
${tipo=='corpo'?`
 float gr=fb(vP.xy*vec2(7.,3.5)+vP.z*3.)-.5;l+=gr*mix(.34,.12,smoothstep(1.15,1.35,vP.y));
 vec3 cl=mix(c(249.,241.,222.),c(243.,240.,252.),brilho),md=mix(c(238.,222.,190.),c(216.,213.,240.),brilho),es=mix(c(206.,182.,154.),c(172.,172.,218.),brilho);
 col=mix(md,cl,smoothstep(.16,.27,l));col=mix(es,col,smoothstep(-.20,-.10,l));col*=1.+gr*.05;
 float chap=smoothstep(1.62,1.9,vP.y+gr*.1);col=mix(col,es*.97,chap*.85);
 col=mix(col,es,(1.-smoothstep(.0,.3,vP.y))*.45);
 if(ombro<.5){for(int k=0;k<2;k++){float s=k==0?1.:-1.;vec3 q=vec3((vP.x-.035)*s,vP.y+.075,vP.z);float d=min(cap(q,vec3(.56,1.06,.06),vec3(.675,.895,.088)),cap(q,vec3(.675,.895,.088),vec3(.79,.73,.115)));
  col=mix(col,es*.98,(1.-smoothstep(.12,.25,d))*.8*(k==0?sb.x:sb.y));}}
 if(ombro<.5&&vP.z>0.){vec3 vQ=vP;vQ.xy-=olhar*smoothstep(1.2,1.4,vP.y);vec2 p=vec2(abs(vQ.x),vQ.y);
  float bo=el(p,vec2(.43,1.42),vec2(.12,.075),.55);col=mix(col,mix(c(244.,178.,150.),c(196.,176.,240.),brilho),bo*.26);
  float ab=max(.07,1.-pisca);vec2 q=vec2(.285,1.565);
  float eye=el(p,q,vec2(.07,.094*ab),.07);vec3 oc=mix(c(58.,34.,28.),c(34.,36.,86.),brilho);
  vec3 iris=mix(oc*1.0,mix(c(120.,72.,50.),c(90.,104.,190.),brilho),el(p,q+vec2(0.,-.055),vec2(.04,.03),.6)*.55);
  col=mix(col,iris,eye);col=mix(col,vec3(1.),el(vQ.xy,vec2(sign(vQ.x)*.285-.022,1.607),vec2(.024,.028),.15)*step(pisca,.4));
  vec2 m=vec2(vQ.x,vQ.y-1.435);float bx=m.x*m.x*6.;float ln=1.-smoothstep(.008,.016,abs(m.y-bx));col=mix(col,oc*1.3,ln*(1.-smoothstep(.06,.075,abs(m.x))));
 }`:tipo=='chapeu'?`
 float r=length(vP.xz)*KK;float st=fb(vec2(a*9.,r*2.5));float dv=0.;for(int k=0;k<4;k++){float c0=k==0?-.52:k==1?.62:k==2?2.3:3.9;float da=abs(atan(sin(a-c0),cos(a-c0)));dv+=(1.-smoothstep(.006,.02,da))*smoothstep(.93,1.06,r);}float gr=fb(vec2(a*4.,vP.y*5.));
 float fw=max(fwidth(vB),1e-4),ba=clamp((vB-.5)/fw+.5,0.,1.);vec3 topo;{l+=(st-.5)*.62;
  vec3 cl=mix(c(236.,146.,118.),c(112.,132.,214.),brilho),md=mix(c(212.,98.,80.),c(74.,92.,182.),brilho),es=mix(c(170.,72.,70.),c(48.,56.,130.),brilho);
  col=mix(md,cl,smoothstep(.60,.74,l)*.9);col=mix(es,col,smoothstep(-.02,.10,l));
  col=mix(col,es,(1.-smoothstep(-.06,.2,vP.y+(gr-.5)*.16))*.5);col=mix(col,mix(c(112.,50.,44.),c(44.,48.,100.),brilho),min(1.,dv)*.85);topo=col;
 }{float gi=abs(sin(a*23.+sin(r*5.)*.25));float li=smoothstep(.0,.42,gi);
  vec3 cl=mix(c(244.,226.,192.),c(206.,222.,240.),brilho),es=mix(c(196.,158.,118.),c(122.,138.,196.),brilho);
  float f=smoothstep(.45,1.05,r);col=mix(es,cl,.25+.75*f);col=mix(mix(c(160.,116.,84.),c(92.,104.,170.),brilho),col,.45+.55*li);col=mix(topo,col,ba);}`:`
 vec3 cl=mix(c(250.,226.,200.),c(240.,242.,255.),brilho),es=mix(c(222.,172.,142.),c(168.,178.,226.),brilho);col=mix(es,cl,smoothstep(.02,.12,l));`}
 gl_FragColor=vec4(col,1.);}`;
const tinta=(t,om=0,k=1)=>new THREE.ShaderMaterial({uniforms:{...U,grosso:{value:0},ombro:{value:om}},vertexShader:VS,fragmentShader:FS(t).replace('KK',k.toFixed(3)),side:THREE.DoubleSide});
const traco=(g,om=0)=>new THREE.ShaderMaterial({uniforms:{...U,grosso:{value:g},ombro:{value:om}},vertexShader:VS,side:THREE.BackSide,fragmentShader:`varying float vW;uniform float brilho;void main(){if(vW<-.006)discard;gl_FragColor=vec4(mix(vec3(104.,58.,44.),vec3(44.,44.,92.),brilho)/255.,1.);}`});
// ---------- montagem: cada peca inteira, nada de pele esticando
const branco=(g,f)=>{const p=g.attributes.position,b=[];for(let i=0;i<p.count;i++)b.push(f?f(p.getX(i),p.getY(i),p.getZ(i)):0);g.setAttribute('baixo',new THREE.Float32BufferAttribute(b,1));return g};
const peca=(g,pai,piv,om,tr)=>{const h=new THREE.Group();h.position.set(-piv[0],-piv[1],-piv[2]);pai.add(h);const ms=[tinta('corpo',om),traco(tr,1)].map(m=>{const q=new THREE.Mesh(g,m);q.frustumCulled=false;h.add(q);return q});return ms[0]};
const ponto=(perf,RM,u,a)=>{const p=perf.getPoint(u),r=p.x,q=r/RM;return V(Math.sin(a)*r*(1+q*(.022*Math.sin(3*a+.6)+.012*Math.sin(5*a))),p.y+q*q*(.035*Math.sin(2*a+1.2)+.02*Math.sin(5*a+2)),Math.cos(a)*r*(1+q*(.022*Math.sin(3*a+.6)+.012*Math.sin(5*a))))};
const dobra=(a,c,w)=>{let d=Math.atan2(Math.sin(a-c),Math.cos(a-c))/w;return Math.exp(-d*d)};
function geoChapeu(perf,RM,dobras){const A=288,B=72,p=[],b=[],I=[];let corte=0;for(let j=0;j<=B;j++){const u=j/B,q=perf.getPoint(u);if(u>.4&&q.x<1.05*RM/1.13&&!corte)corte=j;for(let i=0;i<A;i++){const a=i/A*Math.PI*2,v=ponto(perf,RM,u,a),qf=sm(.72,1.12,q.x*1.13/RM)*(u<.62?1:0);let fo=0;for(const[c,w,h]of dobras)fo+=dobra(a,c,w)*h;v.multiplyScalar(1-fo*qf*.05);v.y+=fo*qf*.05;p.push(v.x,v.y,v.z);b.push(corte&&j>corte?1:0)}}
 for(let j=0;j<B;j++)for(let i=0;i<A;i++){const a=j*A+i,c=j*A+(i+1)%A;I.push(a,a+A,c,c,a+A,c+A)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('baixo',new THREE.Float32BufferAttribute(b,1));g.setIndex(I);g.computeVertexNormals();return g}
const S=Math.sin,PI=Math.PI,vai=(a,b,x)=>Math.min(1,Math.max(0,(x-a)/(b-a))),sai=x=>1-(1-x)**3,entra=x=>x*x*x,tri=(t,ks)=>{for(let i=1;i<ks.length;i++)if(t<=ks[i][0]){const[a,va]=ks[i-1],[b,vb,e=x=>x*x*(3-2*x)]=ks[i];return va+(vb-va)*e(vai(a,b,t))}return ks.at(-1)[1]};

// ---------- pecas novas: lamina (folha, petala, placa), tubo (osso, cauda) e tinta por cor
const g3=([r,g,b])=>`(vec3(${r}.,${g}.,${b}.)/255.)`,mx=([n,s])=>`mix(${g3(n)},${g3(s)},brilho)`;
const VS2=`attribute float baixo;varying vec3 vN,vP,vM;varying vec2 vU;varying float vB;uniform float grosso,bal,tempo,fase,sopro;uniform vec3 vento;
void main(){vec3 p=position;if(sopro>0.)p+=normal*sopro*(sin(dot(p,vec3(2.6,3.4,3.0))+tempo*1.5)+.6*sin(dot(p,vec3(-4.3,2.7,3.9))-tempo*1.1));vU=uv;vP=p;vB=baixo;if(bal>0.){float w=uv.y*uv.y;p+=bal*w*(vec3(sin(tempo*1.9-uv.y*2.6+fase),.25*sin(tempo*1.3+fase),cos(tempo*1.5-uv.y*2.2+fase*1.7))+vento);}
vec4 m=modelMatrix*vec4(p,1.);vM=m.xyz;vN=normalize(mat3(modelMatrix)*normal);vec4 mv=viewMatrix*m;if(grosso>0.)mv.xyz+=normalize(normalMatrix*normal)*grosso*(.75+.5*sin(position.y*5.+position.x*3.));gl_Position=projectionMatrix*mv;}`;
const cab=`precision highp float;varying vec3 vN,vP,vM;varying vec2 vU;varying float vB;uniform float brilho,pisca,tempo;uniform vec2 olhar;uniform vec3 luz;${NO}vec3 c(float r,float g,float b){return vec3(r,g,b)/255.;}float el(vec2 p,vec2 o,vec2 r,float s){return 1.-smoothstep(1.-s,1.+s,length((p-o)/r));}float linha(float d,float w){return 1.-smoothstep(w*.5,w,abs(d));}`;
const unis=(x={})=>({...U,grosso:{value:0},bal:{value:x.bal||0},fase:{value:x.fase||0},sopro:{value:x.sopro||0}});
const mat=({cl,md,es,lim=[-.2,-.08,.22,.34],ruido=.32,facetas=false,extra='',...x})=>new THREE.ShaderMaterial({uniforms:unis(x),side:THREE.DoubleSide,vertexShader:VS2,fragmentShader:cab+`void main(){if(vM.y<-.006)discard;vec3 n=normalize(${facetas?'cross(dFdx(vM),dFdy(vM))':'vN'});float gr=fb(vP.xy*vec2(7.,3.5)+vP.z*4.)-.5,l=dot(n,luz)+gr*${ruido.toFixed(3)};vec3 cl=${mx(cl)},md=${mx(md)},es=${mx(es)},col=mix(md,cl,smoothstep(${lim[2].toFixed(3)},${lim[3].toFixed(3)},l));col=mix(es,col,smoothstep(${lim[0].toFixed(3)},${lim[1].toFixed(3)},l));${extra}gl_FragColor=vec4(col,1.);}`});
const risco=(cor,g,x={})=>{const u=unis(x);u.grosso={value:g};return new THREE.ShaderMaterial({uniforms:u,side:THREE.BackSide,vertexShader:VS2,fragmentShader:`varying vec3 vM;uniform float brilho;void main(){if(vM.y<-.006)discard;gl_FragColor=vec4(${mx(cor)},1.);}`})};
const luzir=(cor,x={})=>new THREE.ShaderMaterial({uniforms:unis(x),side:THREE.DoubleSide,vertexShader:VS2,fragmentShader:cab+`void main(){if(vM.y<-.006)discard;gl_FragColor=vec4(${mx(cor)}*(.94+.10*sin(tempo*2.3+vP.y*2.)),1.);}`});
const fecha=(p,uv,I)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(I);g.computeVertexNormals();return g};
// folha fina fechada: f(u,v) da o meio, a espessura morre na beirada
function lamina(f,nu,nv,esp){const p=[],uv=[],I=[],C=[],B=[],e=.004;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=i/nu,v=j/nv,c=f(u,v),a=f(Math.min(1,u+e),v).sub(f(Math.max(0,u-e),v)),b=f(u,Math.min(1,v+e)).sub(f(u,Math.max(0,v-e))),n=a.cross(b);if(n.lengthSq()<1e-16)n.set(0,0,0);else n.normalize();const bd=i==0||j==0||i==nu||j==nv,h=bd?0:esp/2;C.push(p.length/3);p.push(c.x+n.x*h,c.y+n.y*h,c.z+n.z*h);uv.push(u,v);if(bd)B.push(C.at(-1));else{B.push(p.length/3);p.push(c.x-n.x*h,c.y-n.y*h,c.z-n.z*h);uv.push(u,v)}}
 const w=nu+1;for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*w+i,b=a+1,c=a+w,d=c+1;I.push(C[a],C[b],C[d],C[a],C[d],C[c],B[a],B[d],B[b],B[a],B[c],B[d])}return fecha(p,uv,I)}
const X=V(1,0,0),eixo=(t,r=X)=>{const s=r.clone().addScaledVector(t,-t.dot(r)).normalize();return[s,s.clone().cross(t)]};// lado e costas de quem anda em t
// tubo por pontos; r = numero ou [lado, costas, barriga]; chev = bico na barriga
function tubo(P,R,{n=10,chev=0,ref=X}={}){const p=[],uv=[],I=[],m=P.length;for(let i=0;i<m;i++){const t=P[Math.min(m-1,i+1)].clone().sub(P[Math.max(0,i-1)]).normalize(),[s,c]=eixo(t,ref),r=R[i],[a,b,d]=Array.isArray(r)?[r[0],r[1],r[2]??r[1]]:[r,r,r];for(let k=0;k<n;k++){const q=k/n*2*PI,x=Math.sin(q),y=Math.cos(q),o=P[i].clone().addScaledVector(s,x*a).addScaledVector(c,y*(y>0?b:d)).addScaledVector(t,y<.2?chev*(1-Math.abs(x)):0);p.push(o.x,o.y,o.z);uv.push(k/n,i/(m-1))}}
 for(let i=0;i<m-1;i++)for(let k=0;k<n;k++){const a=i*n+k,b=i*n+(k+1)%n;I.push(a,b,a+n,b,b+n,a+n)}for(const[i,o]of[[0,0],[m-1,1]]){const c=p.length/3;p.push(P[i].x,P[i].y,P[i].z);uv.push(.5,o);for(let k=0;k<n;k++){const a=i*n+k,b=i*n+(k+1)%n;o?I.push(a,b,c):I.push(b,a,c)}}return fecha(p,uv,I)}
const mist=(a,b,t)=>a.clone().lerp(b,t),bez=(a,b,c,t)=>mist(mist(a,b,t),mist(b,c,t),t);
const osso=(a,b,r1,rm,r2,n=8)=>{const T=[0,.05,.14,.28,.6,.84,.95,1],R=[.55*r1,r1,.95*r1,(r1+rm*1.5)/2.5,rm,.85*r2,r2,.55*r2];return tubo(T.map(t=>mist(a,b,t)),R,{n})};
// folha com serrilha: caminho A-B-C, largura W, 'fora' = para onde a frente olha
const folha=(A,B,C,W,fora,{dentes=5,ser=.2,concha=.35,nv=34,gordo=.62,onda=0}={})=>lamina((u,v)=>{const c=bez(A,B,C,v),t=bez(A,B,C,Math.min(1,v+.01)).sub(bez(A,B,C,Math.max(0,v-.01))).normalize(),s=t.clone().cross(fora).normalize(),n=s.clone().cross(t),k=2*u-1,w=W*(Math.sin(PI*Math.min(1,v**gordo*.97+.03))**.8+.015)*(1-ser*((v*dentes)%1)*Math.abs(k));return c.addScaledVector(s,k*w).addScaledVector(n,-concha*k*k*w+onda*Math.sin(v*11+k*2)*k*W)},12,nv,.022);
// capsula gorda de a ate b
const capsula=(a,b,r1,r2,{n=16,rm,ref}={})=>{const d=b.clone().sub(a).normalize(),P=[],R=[];for(const q of[0,.35,.7,1.05,PI/2]){P.push(a.clone().addScaledVector(d,-r1*Math.cos(q)));R.push(Math.max(.004,r1*Math.sin(q)))}if(rm)for(const t of[.3,.5,.7]){P.push(mist(a,b,t));R.push(rm)}for(const q of[PI/2,1.05,.7,.35,0]){P.push(b.clone().addScaledVector(d,r2*Math.cos(q)));R.push(Math.max(.004,r2*Math.sin(q)))}return tubo(P,R,{n,ref})};
// bola com vertices juntos; f(p) devolve a posicao final
const bola=(det,f)=>{const g=new THREE.IcosahedronGeometry(1,det),q=g.attributes.position,M=new Map(),p=[],I=[];for(let i=0;i<q.count;i++){const v=V(q.getX(i),q.getY(i),q.getZ(i)).normalize(),k=[v.x,v.y,v.z].map(a=>Math.round(a*2e4)).join();if(!M.has(k)){M.set(k,p.length/3);const w=f(v);p.push(w.x,w.y,w.z)}I.push(M.get(k))}return fecha(p,new Array(p.length/3*2).fill(0),I)};
const sorte=s=>()=>(s=(s*16807)%2147483647)/2147483647;
const pedra=(c,r,s,det=1,amp=.16)=>{const R=sorte(s*977+13);for(let i=0;i<5;i++)R();const e=new THREE.Euler(R()*.5-.25,R()*6,R()*.5-.25);return bola(det,v=>{const k=1-amp+amp*2*R();return v.multiplyScalar(k).applyEuler(e).multiply(V(...r)).add(c)})};
// tubo que se dobra a cada quadro sem esticar (cauda, fita, broto)
const tuboVivo=(R,pai,mats,{n=14,ref=X,solto=false}={})=>{const m=R.length,g=tubo(R.map((_,i)=>V(0,-.01*i,-.1*i)),R,{n}),p=g.attributes.position,N=g.attributes.normal,ms=mats.map(a=>{const q=new THREE.Mesh(g,a);q.frustumCulled=false;pai.add(q);return q});return{m:ms[0],ms,g,vai(P,rolo=0){let rf=ref;for(let i=0;i<m;i++){const t=P[Math.min(m-1,i+1)].clone().sub(P[Math.max(0,i-1)]).normalize(),[s,c]=eixo(t,rf),_=solto&&(rf=s),r=R[i],[a,b]=Array.isArray(r)?r:[r,r],w=typeof rolo=='function'?rolo(i/(m-1)):rolo,cw=Math.cos(w),sw=Math.sin(w);for(let k=0;k<n;k++){const q=k/n*2*PI,x=Math.sin(q)*a,y=Math.cos(q)*b,X1=x*cw-y*sw,Y1=x*sw+y*cw,nx=Math.sin(q)*b,ny=Math.cos(q)*a,l=Math.hypot(nx,ny)||1,A=(nx*cw-ny*sw)/l,B=(nx*sw+ny*cw)/l,j=i*n+k;p.setXYZ(j,P[i].x+s.x*X1+c.x*Y1,P[i].y+s.y*X1+c.y*Y1,P[i].z+s.z*X1+c.z*Y1);const ra=q=>Array.isArray(q)?(q[0]+q[1])/2:q,i0=Math.max(0,i-1),i1=Math.min(m-1,i+1),f=Math.max(-4,Math.min(4,(ra(R[i0])-ra(R[i1]))/Math.max(1e-4,P[i0].distanceTo(P[i1]))));N.setXYZ(j,s.x*A+c.x*B+t.x*f,s.y*A+c.y*B+t.y*f,s.z*A+c.z*B+t.z*f)}}p.setXYZ(m*n,P[0].x,P[0].y,P[0].z);p.setXYZ(m*n+1,P[m-1].x,P[m-1].y,P[m-1].z);const t0=P[0].clone().sub(P[1]).normalize();N.setXYZ(m*n,t0.x,t0.y,t0.z);p.needsUpdate=N.needsUpdate=true}}};
const fazMola=()=>{const mo={};return(k,a,dt,K=130,D=13)=>{const m=mo[k]??={x:a,v:0};for(let i=0;i<4;i++){m.v+=((a-m.x)*K-m.v*D)*dt/4;m.x+=m.v*dt/4}return m.x}},li=(v,m)=>Math.max(-m,Math.min(m,v));
// perna de dois ossos
const base=(d,ref)=>{const y=d.clone().normalize(),z=ref.clone().addScaledVector(y,-ref.dot(y)).normalize(),x=y.clone().cross(z);return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z))};
const membro=(pai,a0,b0,ref,gs)=>{const g=new THREE.Group();pai.add(g);const q0=base(b0.clone().sub(a0),ref).invert();const m=gs.map(([geo,mats])=>poe(geo,g,a0,mats))[0];return{g,m,L:a0.distanceTo(b0),vai(a,b,r=ref){g.position.copy(a);g.quaternion.copy(base(b.clone().sub(a),r)).multiply(q0)}}};
const joelho=(H,F,a,b,pole)=>{const d=F.clone().sub(H),l=Math.min(a+b-.004,Math.max(Math.abs(a-b)+.02,d.length()));d.normalize();const x=(a*a-b*b+l*l)/(2*l),h=Math.sqrt(Math.max(0,a*a-x*x)),p=pole.clone().addScaledVector(d,-pole.dot(d)).normalize();return[H.clone().addScaledVector(d,x).addScaledVector(p,h),H.clone().addScaledVector(d,l)]};
const M4=new THREE.Matrix4(),emRaiz=(raiz,g,p)=>{g.updateWorldMatrix(true,false);return p.clone().applyMatrix4(g.matrixWorld).applyMatrix4(M4.copy(raiz.matrixWorld).invert())};
const piscar=(t,T=4.5)=>{const p=(t+.6)%T;U.pisca.value=p<.14?Math.sin(p/.14*PI):0};
// cada peca inteira presa num pivo
const poe=(g,pai,piv,mats)=>{const h=new THREE.Group();h.position.set(-piv.x,-piv.y,-piv.z);pai.add(h);const r=mats.map(m=>{const q=new THREE.Mesh(g,m);q.frustumCulled=false;h.add(q);return q});return r[0]};
// passo: no apoio o pe anda junto com o chao; na volta sai e chega na mesma velocidade
const passo=(f,len,ap,alt)=>{f=((f%1)+1)%1;if(f<ap)return[len/2-len*f/ap,0,0];const k=(f-ap)/(1-ap),m=-len/ap*(1-ap),a=-len/2,b=len/2,k2=k*k,k3=k2*k;return[a*(2*k3-3*k2+1)+m*(k3-2*k2+k)+b*(3*k2-2*k3)+m*(k3-k2),alt*Math.sin(PI*k)*(1.1-.2*k),k]};
const soma=(o,n)=>{for(const k in n)o[k]=(o[k]||0)+n[k];return o};
// luzinhas que boiam
function vagalumes(n,raio,y0,y1,cor){const g=new THREE.Group(),m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{...U},vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);float s=length(modelMatrix[0].xyz);p.xy+=position.xy*s;gl_Position=projectionMatrix*p;}',fragmentShader:`varying vec2 u;uniform float brilho;void main(){float d=length(u);gl_FragColor=vec4(mix(vec3(1.,.98,.86),${mx(cor)},smoothstep(.18,.5,d)),max(1.-smoothstep(.26,.34,d),(1.-smoothstep(.2,1.,d))*.5));}`}),pl=new THREE.PlaneGeometry(2,2),L=[];for(let i=0;i<n;i++){const q=new THREE.Mesh(pl,m);q.frustumCulled=false;q.renderOrder=9;g.add(q);L.push([i*2.4,raio*(.8+.35*((i*.618)%1)),y0+(y1-y0)*((i*.38)%1),.035+.03*((i*.73)%1),i*1.7])}
 g.userData.anda=t=>L.forEach(([a,r,y,s,f],i)=>{const b=a+t*.10+.2*S(t*.5+f),q=g.children[i];q.position.set(S(b)*r,y+.13*S(t*.6+f),-Math.abs(Math.cos(b))*r*.7);q.scale.setScalar(s*(1+.35*S(t*1.9+f)))});return g}
export{THREE,V,sm,smin,elip,cone,malha,NO,U,tinta,traco,branco,peca,ponto,dobra,geoChapeu,S,PI,vai,sai,entra,tri,mat,risco,luzir,lamina,tubo,osso,folha,poe,passo,soma,vagalumes,eixo,mist,bez,X,fecha,capsula,bola,sorte,pedra,tuboVivo,fazMola,li,membro,joelho,emRaiz,piscar};
