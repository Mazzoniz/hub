import{THREE,V,sm,smin,elip,cone,malha,NO,U,tinta,traco,branco,peca,ponto,geoChapeu,S,PI,vai,sai,entra,tri}from'./base.js';
export default function(){const raizN=new THREE.Group();
const OM=[.56,1.06,.06],MA=[.79,.73,.115],CO=OM.map((v,i)=>(v+MA[i])/2);// toquinho inteiro: sem cotovelo, sem mao
const braco=(x,y,z,s)=>cone(x*s,y,z,OM,MA,.15,.088);
const perna=(x,y,z,s)=>{x*=s;return Math.max(smin(cone(x,y,z,[.31,.5,0],[.35,.15,.0],.22,.175),elip(x,y,z,[.36,.09,.06],[.20,.11,.25]),.08),-y+.004)};
function corpo(x,y,z){return smin(elip(x,y,z,[0,.80,0],[.69,.58,.60]),elip(x,y,z,[0,1.60,0],[.625,.54,.57]),.2)}
const bicho=new THREE.Group(),QY=.34,esq=new THREE.Group(),cabeca=new THREE.Group();bicho.add(esq);esq.add(cabeca);cabeca.position.y=1.17-QY;
const mCorpo=peca(branco(malha(corpo,[-.85,.1,-.75],[.85,2.3,.75],.034)),esq,[0,QY,0],0,.0145);
const lado=s=>{const b=new THREE.Group(),p=new THREE.Group();b.position.set(OM[0]*s,OM[1]-QY,OM[2]);b.rotation.order='ZXY';esq.add(b);p.position.set(.33*s,.42,0);bicho.add(p);
 const gb=malha((x,y,z)=>braco(x,y,z,s),s>0?[.3,.42,-.2]:[-1,.42,-.2],s>0?[1,1.32,.32]:[-.3,1.32,.32],.022),gp=malha((x,y,z)=>perna(x,y,z,s),s>0?[.02,-.05,-.3]:[-.62,-.05,-.3],s>0?[.62,.78,.38]:[-.02,.78,.38],.026);
 const mb=peca(branco(gb,(x,y)=>sm(1.08,1.17,y)),b,[OM[0]*s,OM[1],OM[2]],1,.0145);return{b,p,mb,tr:mb.parent.children[1].material.uniforms.ombro,mp:peca(branco(gp,(x,y)=>sm(.34,.5,y)),p,[.33*s,.42,0],1,.0145)}};
const Dir=lado(1),Esq=lado(-1);
const perf=new THREE.CatmullRomCurve3([[0,1.02],[.2,1.0],[.46,.89],[.72,.67],[.94,.38],[1.1,.12],[1.15,-.03],[1.1,-.13],[1.0,-.11],[.9,.02],[.76,.15],[.58,.24],[.3,.28],[0,.28]].map(p=>V(p[0],p[1],0)),false,'centripetal');
const chapeu=new THREE.Group(),gch=geoChapeu(perf,1.13,[[-.52,.05,1],[.62,.045,.8],[2.3,.05,.3],[3.9,.05,.3]]);cabeca.add(chapeu);
for(const m of[tinta('chapeu'),traco(.0155)])chapeu.add(new THREE.Mesh(gch,m));
const gp=new THREE.SphereGeometry(1,24,16);gp.setAttribute('baixo',new THREE.Float32BufferAttribute(new Float32Array(gp.attributes.position.count),1));
const pintas=[[.16,.30,.10],[.27,-.25,.13],[.25,.75,.12],[.33,.35,.075],[.36,-.75,.10],[.40,1.05,.09],[.38,0,.05],[.12,-1.6,.11],[.30,1.6,.13],[.41,-1.35,.10],[.2,2.4,.14],[.33,2.9,.1],[.37,2.2,.08],[.28,-2.4,.13],[.39,-2.0,.09],[.4,-2.8,.1],[.2,-1.0,.06],[.41,.62,.055],[.06,2.9,.08],[.42,1.9,.07]];
const mp=tinta('pinta'),mt=traco(.008);for(const[u,a,r]of pintas){const c=ponto(perf,1.13,u,a),e=.01,t1=ponto(perf,1.13,u+e,a).sub(c),t2=ponto(perf,1.13,u,a+e).sub(c),n=t2.cross(t1).normalize();if(n.dot(V(c.x,c.y+.3,c.z))<0)n.negate();
 const g=new THREE.Group();g.position.copy(c);g.quaternion.setFromUnitVectors(V(0,0,1),n);g.scale.set(r,r*.86,r*.42);for(const m of[mp,mt])g.add(new THREE.Mesh(gp,m));chapeu.add(g)}
const zero=()=>({x:0,y:0,z:0,rx:0,ry:0,rz:0,nx:0,ny:0,nz:0,cy:0,ct:0,cr:0,olho:0,ad:0,ae:0,bd:0,be:0,dz:0,dy:0,dr:0,ez:0,ey:0,er:0});
const DUR={parado:6.4,andar:.8,pular:1.7,cabecada:2,nuvem:3.9,festa:1.8},VEL=.34/.4;
const MOV={
 parado(t){const u=t%6.4,o=zero(),r=u%3.2,ar=tri(r,[[0,0],[1,1,x=>x*x*(3-2*x)],[1.35,1],[3.2,0]]);const p=tri(u,[[0,-1],[1.9,-1],[2.5,1],[5.1,1],[5.8,-1],[6.4,-1]]);
  o.x=p*.035;o.rz=-p*.022;o.y=ar*.012;o.nx=-ar*.03+tri(u,[[0,0],[3,0],[3.3,.05],[3.8,.05],[4.2,0],[6.4,0]]);o.ny=tri(u,[[0,0],[2.7,0],[3.0,.30],[4.3,.30],[4.55,-.1],[5.2,-.1],[5.6,0],[6.4,0]]);
  o.ad=ar*.05+(p>0?p*.03:0);o.ae=ar*.04-(p<0?p*.03:0);o.bd=-.03*p;o.be=tri(u,[[0,.02],[4.5,.02],[4.8,-.22],[5.2,-.18],[5.7,.02],[6.4,.02]]);return o},
 andar(t){const T=.8,f=(t/T)%1,o=zero();const pe=f=>{f=((f%1)+1)%1;if(f<.5)return[.085*2*(1-f/.25*1)+0,0,0];const k=(f-.5)/.5,e=k*k*(3-2*k),q=S(PI*k)**2;return[-.17+.34*e-.34*(k*(1-k)*(1-k)-k*k*(1-k)),.115*S(PI*k)*(1-.2*k),.30*q*(1-k)-.16*q*k]};
  let[z,y,r]=pe(f);o.dz=z;o.dy=y;o.dr=r;[z,y,r]=pe(f+.5);o.ez=z;o.ey=y;o.er=r;const ap=S(2*PI*(f-.02));
  o.y=-.018+.030*Math.abs(S(2*PI*f))**1.3;o.x=.045*ap;o.rz=-.05*ap;o.rx=.05;o.ry=.07*Math.cos(2*PI*f);o.nz=.035*ap;o.ny=-.05*Math.cos(2*PI*f);
  o.bd=.30*Math.cos(2*PI*(f-.06))+.07*Math.cos(4*PI*(f-.1))-.03;o.be=-.26*Math.cos(2*PI*(f-.10))+.06*Math.cos(4*PI*(f-.16))-.03;o.ad=.07+.03*S(4*PI*f);o.ae=.06-.03*S(4*PI*f+.6);return o},
 pular(t){const u=t%1.7,o=zero(),a=.34,b=.84;const v=vai(a,b,u),no=u>a&&u<b,h=no?4*v*(1-v)*.62:0;
  const ag=tri(u,[[0,0],[.24,-.13],[.30,-.13],[a,0,x=>x],[b,0],[b+.07,-.13,sai],[b+.14,-.12],[b+.42,.012],[b+.6,0],[1.7,0]]);o.y=ag+h;const pe=no?Math.max(0,h-.03*S(PI*v)):0;o.dy=pe+(no?.045*S(PI*v):0);o.ey=pe+(no?.02*S(PI*v):0);
  o.rx=tri(u,[[0,0],[.26,.16],[a,-.02],[.56,-.05],[b,.03],[b+.08,.16,sai],[b+.45,0],[1.7,0]]);o.dr=no?.30*S(PI*v):0;o.er=no?.18*S(PI*v):0;
  o.bd=tri(u,[[0,0],[.26,.55],[a+.08,-.35],[.62,-.2],[b+.05,.1],[b+.2,.22],[b+.55,0],[1.7,0]]);o.be=tri(u,[[0,0],[.29,.48],[a+.12,-.22],[.66,-.3],[b+.1,.16],[b+.28,.14],[b+.6,0],[1.7,0]]);
  o.ad=tri(u,[[0,0],[.28,.1],[.52,.95],[.74,.8],[b+.14,.28],[b+.5,0],[1.7,0]]);o.ae=tri(u,[[0,0],[.28,.08],[.58,.72],[.78,.74],[b+.2,.2],[b+.6,0],[1.7,0]]);o.nx=tri(u,[[0,0],[.26,-.1],[.5,.06],[b,-.04],[b+.1,.09],[b+.4,0],[1.7,0]]);return o},
 cabecada(t){const u=t%2,o=zero(),L=.46;// cabecada: recua, trava, bate, segura, volta em dois passos
  o.rx=tri(u,[[0,0],[.34,-.27,sai],[.46,-.30,x=>x],[.58,.475],[.61,.49,sai],[.76,.47],[.98,.16],[1.45,-.02],[1.7,0],[2,0]]);o.z=tri(u,[[0,0],[.34,-.10,sai],[.46,-.11,x=>x],[.58,L-.01],[.61,L,sai],[.76,L],[1.06,.20],[1.16,.19],[1.48,0],[2,0]]);
  o.y=tri(u,[[0,0],[.34,-.05],[.46,-.06],[.53,.03],[.61,-.035],[.74,-.045],[.9,.0],[1.1,-.02],[1.3,0],[1.5,-.015],[1.7,0],[2,0]]);o.ry=tri(u,[[0,0],[.36,.16],[.46,.17],[.61,-.07],[.76,-.06],[1.2,0],[2,0]]);
  const q=u>.61&&u<.76?S((u-.61)*75)*.007*(1-vai(.61,.76,u)):0;o.x=q;
  const ps=(k)=>{let z=0,y=0;for(const[a,b,de,pa,h]of k){if(u>=a){const v=vai(a,b,u),e=v*v*(3-2*v);z=de+(pa-de)*e;y=u<b?h*S(PI*v):0}}return[z,y]};
  [o.dz,o.dy]=ps([[.44,.60,0,L+.05,.12],[.80,1.06,L+.05,.16,.08],[1.24,1.46,.16,0,.05]]);[o.ez,o.ey]=ps([[.48,.64,0,L-.14,.07],[.98,1.24,L-.14,0,.09]]);o.er=u>.47&&u<.6?.3*S(PI*vai(.47,.6,u)):0;
  o.nx=tri(u,[[0,0],[.34,-.08],[.47,-.1],[.58,.06],[.75,.05],[1.3,0],[2,0]]);o.bd=tri(u,[[0,0],[.34,-.25],[.47,-.3],[.62,.85],[.76,.72],[1.2,-.08],[1.6,0],[2,0]]);o.be=tri(u,[[0,0],[.38,.34],[.48,.36],[.66,.60],[.84,.62],[1.32,-.06],[1.7,0],[2,0]]);
  o.ad=tri(u,[[0,0],[.36,.25],[.48,.25],[.62,.42],[.8,.36],[1.3,.04],[2,0]]);o.ae=tri(u,[[0,0],[.34,.14],[.48,.16],[.68,.55],[.9,.4],[1.4,.03],[2,0]]);return o},
 nuvem(t){const u=t%3.9,o=zero();// segura o chapeu, se fecha nele, treme, solta a nuvem, espia e sai
  o.y=tri(u,[[0,0],[.30,.03],[.44,.035],[.60,-1.15,x=>x*x*(2-x)],[2.45,-1.15],[2.72,-.25,sai],[3.18,-.25],[3.42,.03],[3.60,0],[3.9,0]]);
  o.cy=tri(u,[[0,0],[.30,.03],[.44,.035],[.60,-.46],[.67,-.40],[.76,-.48],[1.10,-.50],[1.16,-.27,sai],[1.32,-.48],[1.46,-.495],[1.52,-.35,sai],[1.66,-.48],[2.45,-.48],[2.72,-.15],[3.18,-.15],[3.45,.03],[3.65,0],[3.9,0]]);
  o.ct=tri(u,[[0,0],[.44,0],[.60,1],[2.45,1],[2.72,.3],[3.18,.3],[3.5,0],[3.9,0]]);o.cr=u>.80&&u<1.12?S(u*62)*.04*vai(.80,1.08,u):0;
  o.nx=tri(u,[[0,0],[.32,-.06],[.46,-.05],[.6,0],[3.2,0],[3.45,-.04],[3.7,0],[3.9,0]]);o.ny=tri(u,[[0,0],[2.72,0],[2.84,.34],[2.95,.34],[3.08,-.30],[3.18,-.28],[3.38,0],[3.9,0]]);
  o.ad=tri(u,[[0,0],[.06,0],[.30,1.72,sai],[.46,1.72],[.62,1.1],[2.5,.2],[3.2,.2],[3.5,.3],[3.75,0],[3.9,0]]);o.ae=tri(u,[[0,0],[.10,0],[.36,1.55,sai],[.47,1.58],[.63,1.0],[2.5,.1],[3.2,.1],[3.56,.36],[3.82,0],[3.9,0]]);
  o.olho=tri(u,[[0,0],[.30,0],[.42,1],[2.5,1],[2.68,0],[3.9,0]]);return o},
 festa(t){const u=t%1.8,m=u>=.9,w=u-(m?.9:0),o=zero(),g=m?-1:1;// um passo para cada lado, um braco de cada vez
  const no=vai(.16,.48,w),h=w>.16&&w<.48?4*no*(1-no)*.15:0;o.y=h+tri(w,[[0,0],[.13,-.06],[.17,0],[.48,0],[.56,-.055,sai],[.78,0],[.9,0]]);o.dy=o.ey=Math.max(0,h);o[m?'ey':'dy']+=h*.5;o[m?'er':'dr']=h*1.6;
  const pu=tri(w,[[0,0],[.12,-.15],[.40,1.0,sai],[.52,.92],[.62,1.0],[.74,.0],[.9,0]]);o[m?'ae':'ad']=pu*1.55;o[m?'ad':'ae']=tri(w,[[0,0],[.3,.35],[.55,.12],[.9,0]]);o[m?'bd':'be']=tri(w,[[0,0],[.2,.3],[.45,-.25],[.9,0]]);
  o.rz=g*tri(w,[[0,0],[.14,-.03],[.42,.10],[.58,.09],[.9,0]]);o.nz=g*tri(w,[[0,0],[.5,.07],[.66,.06],[.9,0]]);o.ry=g*tri(w,[[0,0],[.4,.16],[.6,.15],[.9,0]]);return o}};
// ---------- nuvem toxica: muitas bolas macias numa camada so, meio transparente, que sobem, encolhem e somem
const SOLTA=1.12;let nuvT=-99;const NP=92,NE=26,bolas=[];{let q=11;const R1=()=>(q=(q*16807)%2147483647)/2147483647;
 for(let i=0;i<NP;i++){const b=i>=60,alto=R1();bolas.push({a:i*2.39996+R1()*.6,n:SOLTA+(b?.37:0)+R1()*.16,r:(b?.35:.55)+Math.sqrt(R1())*(1.15-alto*.45),h:.10+alto*.62,sobe:.16+R1()*.30,s:.15+R1()*R1()*.33,v:1.3+R1()*.85,g:(R1()-.3)*.5,e:R1()*9})}
 for(let i=0;i<NE;i++)bolas.push({a:R1()*6.28,n:SOLTA+R1()*.6,r:.8+R1()*1.1,h:.4+R1()*.8,sobe:.3+R1()*.4,s:.014+R1()*.022,v:1.3+R1()*.9,g:(R1()-.5)*.6,e:R1()*9})}
const gN=new THREE.InstancedBufferGeometry(),ico=new THREE.IcosahedronGeometry(1,4);gN.setAttribute('position',ico.attributes.position);gN.instanceCount=bolas.length;const aO=new THREE.InstancedBufferAttribute(new Float32Array(bolas.length*4),4),aE=new THREE.InstancedBufferAttribute(new Float32Array(bolas.length*2),2);gN.setAttribute('onde',aO);gN.setAttribute('gasto',aE);
const UN={...U,tempo:{value:0}},VN=`attribute vec4 onde;attribute vec2 gasto;varying vec3 vN,vP;varying float vG;uniform float tempo,borda,fundo;
void main(){vec3 p=normalize(position);float o=.07*sin(p.x*3.1+gasto.y*5.+tempo*.9)+.06*sin(p.y*3.7-tempo*1.1+gasto.y*3.)+.05*sin(p.z*4.3+gasto.y);vG=gasto.x;vec3 w=p*(1.+o)*onde.w+onde.xyz;w.y=max(w.y,.0);vP=w;
vN=normalize(p+normalize(vec3(onde.x,(onde.y-.25)*2.2,onde.z))*.55);vec4 mv=viewMatrix*modelMatrix*vec4(w,1.);mv.xyz+=normalize(mat3(viewMatrix)*p)*borda*min(1.,onde.w*6.);mv.xyz*=1.+fundo/max(1.,length(mv.xyz));gl_Position=projectionMatrix*mv;}`,
 comum=`precision highp float;varying vec3 vN,vP;varying float vG;uniform float brilho,tempo;uniform vec3 luz;${NO}vec3 c(float r,float g,float b){return vec3(r,g,b)/255.;}`;
const nuv=new THREE.Group();raizN.add(nuv);const pint=`void main(){float g=fb(vP.xy*3.2+vec2(vP.z*2.,-tempo*.5))-.5,l=dot(normalize(vN),luz)+g*.5+(vP.y-.45)*.28;vec3 cl=mix(c(221.,226.,140.),c(232.,192.,240.),brilho),md=mix(c(178.,194.,98.),c(190.,138.,214.),brilho),es=mix(c(128.,142.,86.),c(134.,96.,174.),brilho);vec3 k=mix(es,md,smoothstep(-.16,.10,l));k=mix(k,cl,smoothstep(.44,.70,l));gl_FragColor=vec4(k,vG*.92);}`;
[[0,0,THREE.FrontSide,'void main(){if(vG<.02)discard;gl_FragColor=vec4(0.);}',{colorWrite:false}],[0,0,THREE.FrontSide,pint,{depthWrite:false,depthFunc:THREE.LessEqualDepth}],[.015,.42,THREE.BackSide,'void main(){gl_FragColor=vec4(mix(c(92.,100.,52.),c(84.,54.,124.),brilho),vG*.9);}',{depthWrite:false}]].forEach(([bo,fu,lado,fr,x],i)=>{const m=new THREE.Mesh(gN,new THREE.ShaderMaterial({uniforms:{...UN,borda:{value:bo},fundo:{value:fu}},vertexShader:VN,fragmentShader:comum+fr,side:lado,transparent:true,...x}));m.frustumCulled=false;m.renderOrder=5+i;nuv.add(m)});
function nuvem(u,t){nuv.visible=u>SOLTA&&u<3.9;if(!nuv.visible)return;UN.tempo.value=t;const some=1-.75*vai(2.35,3.35,u);bolas.forEach((b,i)=>{const k=u-b.n,f=k/b.v;if(k<=0||f>=1){aO.setXYZW(i,0,-9,0,0);aE.setXY(i,0,b.e);return}const r=.42+b.r*(1-Math.exp(-4.4*k)),a=b.a+b.g*k,cr=1-Math.exp(-8*k),fim=vai(.5,1,f);aO.setXYZW(i,S(a)*r,b.h*(.35+.65*cr)+b.sobe*k*(1+.5*k),Math.cos(a)*r,b.s*(.3+.7*cr)*(1+.28*k)*(1-fim**1.6));aE.setXY(i,some,b.e)});aO.needsUpdate=aE.needsUpdate=true}
const mola={x:0,z:0,vx:0,vz:0};function aplica(o,t,dt,modo,s){
 esq.position.set(o.x,QY+o.y,o.z);esq.rotation.set(o.rx,o.ry,o.rz);cabeca.rotation.set(0,0,0);
 for(const[L,a,b,z,y,r,g]of[[Dir,o.ad,o.bd,o.dz,o.dy,o.dr,1],[Esq,o.ae,o.be,o.ez,o.ey,o.er,-1]]){L.b.rotation.set(b,0,a*g);L.tr.value=1-sm(.15,.5,Math.abs(a)+Math.abs(b)*.5);L.p.position.set(.33*g,.42+y,z);L.p.rotation.x=r}
 U.sb.value.set(1-sm(.15,.6,Math.abs(o.ad)),1-sm(.15,.6,Math.abs(o.ae)),0);
 for(const[k,a]of[['x',o.rx+o.nx],['z',o.rz+o.nz]]){const v='v'+k;for(let i=0;i<4;i++){mola[v]+=((a-mola[k])*420-mola[v]*26)*dt/4;mola[k]+=mola[v]*dt/4}}
 const li=(v,m)=>Math.max(-m,Math.min(m,v));chapeu.scale.setScalar(.97);chapeu.position.set(-.04*(1-o.ct),.60+o.cy,-.03*(1-o.ct));chapeu.rotation.set(-.27*(1-o.ct)+o.nx+li((mola.x-o.rx-o.nx)*.55,.09),o.ny,.07*(1-o.ct)+o.cr+o.nz+li((mola.z-o.rz-o.nz)*.6,.07));U.olhar.value.set(o.ny*.35,-o.nx*.25);
const p=(t+.6)%4.3;U.pisca.value=Math.max(o.olho,p<.15?S(p/.15*PI):p>2.1&&p<2.24?S((p-2.1)/.14*PI):0);if(modo=='nuvem'){const u=s%DUR.nuvem;if(u>SOLTA-.02||t-nuvT<0)nuvT=t-u;else if(t-nuvT>3.9)nuvT=-99}nuvem(t-nuvT,t);}
const P={corpo:{malha:mCorpo,tipo:'corpo'},pe_D:{malha:Dir.mp,tipo:'pe'},pe_E:{malha:Esq.mp,tipo:'pe'},braco_D:{malha:Dir.mb,tipo:'braco'},braco_E:{malha:Esq.mb,tipo:'braco'},chapeu:{malha:chapeu.children[0],tipo:'chapeu'}};
return{raiz:bicho,solto:raizN,DUR,MOV,VEL,aplica,acoes:[['parado','Parado'],['andar','Andar'],['pular','Pular'],['festa','Festa'],['cabecada','1. Cabeçada'],['nuvem','2. Nuvem tóxica']],giro:.2,caixa:{w:1.5,h:3.3,cy:1.33},abre:{nuvem:1.67,cabecada:1.15},sombra:o=>[o.x,o.z,1.3,1.05,Math.max(0,Math.min(o.dy,o.ey))],partes:P,
 info:k=>({eixo:k=='nuvem'?'-y':'z',aceita:k=='nuvem'?['atravessa:pe_D','atravessa:pe_E']:[],tipo:{pular:'pulo',cabecada:'golpe',nuvem:'golpe',festa:'festa'}[k]}),
 juntas:()=>[[Dir,1],[Esq,-1]].map(([l,s])=>[OM,CO,MA].map(p=>l.mb.localToWorld(V(p[0]*s,p[1],p[2])).toArray())),ossos:(()=>{const m=(p,s)=>[p[0]*s,p[1],p[2]];return{B:[1,-1].map(s=>[m(OM,s),m(CO,s),m(MA,s),m([.83,.66,.12],s)]),P:[1,-1].map(s=>[[.33*s,.42,0],[.34*s,.28,0],[.35*s,.15,0],[.36*s,0,.05]])}})()}}
