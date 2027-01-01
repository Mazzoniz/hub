// cogumelo do manto de folhas: baixinho, chapeu largo com luzinhas embaixo
import{THREE,V,sm,smin,elip,cone,malha,U,tinta,traco,ponto,geoChapeu,S,PI,vai,sai,tri,mat,risco,luzir,folha,poe,passo,vagalumes}from'./base.js';
const CREME={cl:[[250,241,220],[244,241,252]],md:[[239,222,190],[217,214,240]],es:[[207,182,152],[172,172,218]]},TR=[[104,58,44],[44,44,92]],VERDE={cl:[[176,194,118],[122,196,176]],md:[[134,160,84],[78,160,142]],es:[[90,116,66],[48,112,110]]};
export const VEIA=`float m0=abs(vU.x-.5);col=mix(col,es*.9,linha(m0,.035)*.75*(1.-smoothstep(.8,1.,vU.y)));float vx=fract(vU.y*5.-m0*2.6);col=mix(col,es,linha(vx-.5,.10)*.5*smoothstep(.03,.1,m0));`;
export default function(){const raiz=new THREE.Group(),esq=new THREE.Group(),Q=V(0,.30,0);raiz.add(esq);
const corpo=(x,y,z)=>smin(elip(x,y,z,[0,.60,0],[.60,.50,.52]),elip(x,y,z,[0,1.40,0],[.60,.45,.53]),.24);
const mb=mat({...CREME,lim:[-.2,-.1,.16,.27],extra:`
 col=mix(col,es*.98,smoothstep(1.56,1.76,vP.y+gr*.1)*.8);col=mix(col,es,(1.-smoothstep(1.0,1.10,abs(vP.y-.99)+.94+gr*.06))*.35);col=mix(col,es,(1.-smoothstep(.1,.3,vP.y))*.4);
 if(vP.z>0.&&vP.y>1.02){vec3 q=vP;q.xy-=olhar;vec2 p=vec2(abs(q.x),q.y);vec3 oc=mix(c(62.,36.,30.),c(34.,38.,88.),brilho);
  col=mix(col,mix(c(244.,178.,150.),c(196.,176.,240.),brilho),el(p,vec2(.40,1.24),vec2(.12,.07),.55)*.36);
  float ab=max(.06,1.-pisca);col=mix(col,oc,el(p+vec2(0.,(p.x-.27)*.12),vec2(.275,1.37),vec2(.088,.066*ab+.004),.08));col=mix(col,mix(c(128.,78.,56.),c(92.,108.,196.),brilho),el(p,vec2(.275,1.345),vec2(.05,.026*ab),.5)*.6);
  col=mix(col,vec3(1.),el(q.xy,vec2(sign(q.x)*.275+.03,1.40),vec2(.020,.019),.2)*step(pisca,.4));col=mix(col,es,el(p,vec2(.215,1.50),vec2(.035,.016),.4)*.55);
  vec2 m=vec2(q.x,q.y-1.215);col=mix(col,oc*1.25,(1.-smoothstep(.007,.014,abs(m.y-m.x*m.x*2.2)))*(1.-smoothstep(.10,.118,abs(m.x))));}`}),tr=risco(TR,.0145);
const mCorpo=poe(malha(corpo,[-.75,.0,-.7],[.75,1.95,.7],.032),esq,Q,[mb,tr]);
const OM=[.49,.82,.16],MA=[.20,.655,.50],LA=[-1,1].reverse().map(s=>{const b=new THREE.Group(),p=new THREE.Group();b.position.set(OM[0]*s,OM[1]-Q.y,OM[2]);b.rotation.order='ZYX';esq.add(b);p.position.set(.44*s,.34,.12);raiz.add(p);
 const mx=malha((x,y,z)=>{x*=s;return smin(cone(x,y,z,OM,MA,.165,.095),elip(x,y,z,[.23,.735,.475],[.055,.075,.05]),.05)},s>0?[0,.42,-.1]:[-.75,.42,-.1],s>0?[.75,1.1,.72]:[0,1.1,.72],.022);
 const mp=malha((x,y,z)=>{x*=s;return Math.max(smin(elip(x,y,z,[.46,.35,.14],[.25,.24,.27]),cone(x,y,z,[.40,.24,.34],[.27,.105,.52],.15,.10),.12),-y+.004)},s>0?[.04,-.05,-.2]:[-.8,-.05,-.2],s>0?[.8,.7,.72]:[-.04,.7,.72],.026);
 const esp=o=>mat({...CREME,lim:[-.2,-.1,.16,.27],extra:`vec2 e=vec2((abs(vP.x)-${o[0]}),vP.y-${o[1]});float r=length(e),a=atan(e.y,e.x);col=mix(col,es,linha(r-.016-.011*(a+3.14),.009)*step(r,.085)*.55*step(0.,vP.z));`});
 const bm=poe(mx,b,V(...[OM[0]*s,OM[1],OM[2]]),[esp(['.415','.765']),tr]),pm=poe(mp,p,V(.44*s,.34,.12),[esp(['.53','.36']),tr]);return{b,p,bm,pm,s}});
// manto
const manto=new THREE.Group();manto.position.set(0,1.0-Q.y,0);esq.add(manto);const PM=V(0,1.0,0);let fi=0;
const F=(a,b,c,w,n,op)=>{for(const s of a[0]||b[0]||c[0]?[1,-1]:[1]){const m=p=>V(p[0]*s,p[1],p[2]),x={bal:.035,fase:(fi+=1.3)};poe(folha(m(a),m(b),m(c),w,m(n).normalize(),op),manto,PM,[mat({...VERDE,extra:VEIA,ruido:.4,...x}),risco(TR,.013,x)])}};
F([0,.98,-.40],[0,.72,-.78],[0,.10,-.88],.33,[0,.25,-1]);F([.26,.96,-.34],[.62,.72,-.66],[.72,.10,-.74],.30,[.6,.25,-.8]);F([.42,.94,-.08],[.80,.76,-.22],[1.05,.15,-.14],.25,[.75,.35,.35]);
F([0,1.03,-.36],[0,1.05,-.62],[0,.66,-.84],.26,[0,.8,-.6]);F([.28,1.03,-.28],[.62,1.06,-.48],[.80,.68,-.60],.25,[.5,.8,-.5]);
F([.05,.87,.50],[.50,1.05,.56],[.93,.72,.14],.215,[.30,.75,.60]);F([.10,.96,.46],[.44,1.14,.42],[.78,1.02,-.02],.15,[.2,.9,.45],{dentes:4});
// chapeu
const cabeca=new THREE.Group(),perf=new THREE.CatmullRomCurve3([[0,.98],[.2,.965],[.42,.87],[.68,.64],[.92,.42],[1.12,.22],[1.25,.04],[1.27,-.06],[1.21,-.13],[1.08,-.08],[.92,.03],[.74,.11],[.58,.08],[.48,-.06],[.3,-.10],[0,-.10]].map(p=>V(p[0],p[1],0)),false,'centripetal'),RM=1.26;cabeca.position.y=1.62-Q.y;esq.add(cabeca);
const chapeu=new THREE.Group();cabeca.add(chapeu);const gch=geoChapeu(perf,RM,[[-.48,.05,1],[.48,.05,1],[-1.05,.04,.6],[1.05,.045,.7],[2.4,.05,.4],[3.8,.05,.4]]);for(const m of[tinta('chapeu',0,1.13/RM),traco(.0155)]){const q=new THREE.Mesh(gch,m);q.frustumCulled=false;chapeu.add(q)}
const esf=new THREE.SphereGeometry(1,20,14);esf.setAttribute('baixo',new THREE.Float32BufferAttribute(new Float32Array(esf.attributes.position.count),1));const mp=tinta('pinta'),mt=traco(.008);
const cola=(u,a)=>{const P=(u,a)=>ponto(perf,RM,u,a),c=P(u,a),t1=P(u+.01,a).sub(c),t2=P(u,a+.01).sub(c);return[c,t2.cross(t1).normalize()]};
for(const[u,a,r]of[[.17,-.45,.105],[.18,.5,.10],[.26,-.22,.055],[.27,.12,.032],[.33,-.75,.05],[.33,.72,.055],[.30,1.25,.11],[.30,-1.3,.12],[.38,1.7,.12],[.38,-1.75,.11],[.10,.1,.035],[.2,2.3,.12],[.33,2.9,.1],[.28,-2.5,.12],[.4,-2.9,.09],[.4,2.2,.07]]){const[c,n]=cola(u,a);if(n.y<0)n.negate();const g=new THREE.Group();g.position.copy(c);g.quaternion.setFromUnitVectors(V(0,0,1),n);g.scale.set(r,r*.86,r*.42);for(const m of[mp,mt])g.add(new THREE.Mesh(esf,m));chapeu.add(g)}
// luzinhas presas embaixo
const lz=vagalumes(13,1,0,0,[[250,214,110],[150,240,214]]);chapeu.add(lz);const LZ=[...Array(13)].map((_,i)=>{const a=-1.45+i*.24+(i%2)*.06,[c]=cola(.70+.06*((i*.618)%1),a);return[c.multiplyScalar(1).add(V(S(a)*.0,-.035,Math.cos(a)*.03)),.04+.035*((i*.73)%1)]});
const ar=vagalumes(8,1.25,.6,1.5,[[250,214,110],[150,240,214]]);raiz.add(ar);
// movimento
const zero=()=>({x:0,y:0,z:0,rx:0,ry:0,rz:0,nx:0,ny:0,nz:0,ad:0,ae:0,pd:0,pe:0,dz:0,dy:0,dr:0,ez:0,ey:0,er:0});
const DUR={parado:6.4,andar:.84,pular:1.7,festa:2},LEN=.30,VEL=LEN/(.52*.84);
const MOV={
 parado(t){const u=t%6.4,o=zero(),r=u%3.2,a=tri(r,[[0,0],[1,1],[1.4,1],[3.2,0]]),p=tri(u,[[0,-1],[1.6,-1],[2.4,1],[4.9,1],[5.6,-1],[6.4,-1]]);o.y=-.035+a*.014;o.rz=-p*.03;o.x=p*.02;o.nx=-a*.03;o.nz=p*.02;o.ny=tri(u,[[0,0],[2.5,0],[2.85,.26],[4,.26],[4.3,-.2],[5,-.2],[5.5,0],[6.4,0]]);
  const ta=(c,s)=>tri(u,[[0,0],[c,0],[c+.16,s,sai],[c+.34,0],[c+.50,s*.9,sai],[c+.68,0],[6.4,0]]);o.pd=ta(1.5,.30)+a*.03;o.pe=ta(1.72,.26)+a*.03;return o},
 andar(t){const T=.84,f=(t/T)%1,o=zero();let[z,y,k]=passo(f,LEN,.52,.10);o.dz=z;o.dy=y;[z,y,k]=passo(f+.5,LEN,.52,.10);o.ez=z;o.ey=y;const ap=S(2*PI*(f-.02));o.y=.045+.032*Math.abs(S(2*PI*f))**1.3;o.x=.05*ap;o.rz=-.075*ap;o.rx=.05;o.ry=.09*Math.cos(2*PI*f);o.nz=.05*ap;o.ny=-.06*Math.cos(2*PI*f);o.ad=.16+.13*Math.cos(2*PI*(f-.08));o.ae=.16-.13*Math.cos(2*PI*(f-.13));return o},
 pular(t){const u=t%1.7,o=zero(),a=.36,b=.84,v=vai(a,b,u),no=u>a&&u<b,h=no?4*v*(1-v)*.52:0;o.y=tri(u,[[0,-.035],[.25,-.11],[.31,-.11],[a,.05,x=>x],[b,.05],[b+.07,-.11,sai],[b+.15,-.10],[b+.45,-.02],[b+.62,-.035],[1.7,-.035]])+h;const p=no?Math.max(0,h-.02*S(PI*v)):0;o.dy=p+(no?.05*S(PI*v):0);o.ey=p+(no?.025*S(PI*v):0);o.dr=no?-.22*S(PI*v):0;o.er=no?-.30*S(PI*v):0;
  o.rx=tri(u,[[0,0],[.27,.13],[a,-.02],[b,.03],[b+.08,.13,sai],[b+.45,0],[1.7,0]]);o.ad=tri(u,[[0,0],[.27,.06],[.54,1.25],[.74,1.05],[b+.16,.3],[b+.55,0],[1.7,0]]);o.ae=tri(u,[[0,0],[.3,.05],[.60,1.02],[.78,1.0],[b+.22,.24],[b+.62,0],[1.7,0]]);o.nx=tri(u,[[0,0],[.26,-.08],[.5,.05],[b,-.03],[b+.1,.08],[b+.4,0],[1.7,0]]);return o},
 festa(t){const u=t%2,m=u>=1,w=u-(m?1:0),o=zero(),g=m?-1:1,no=vai(.18,.50,w),h=w>.18&&w<.50?4*no*(1-no)*.13:0;o.y=h+tri(w,[[0,.0],[.14,-.06],[.19,.03],[.50,.03],[.58,-.05,sai],[.82,0],[1,0]]);o.dy=o.ey=h;o[m?'ey':'dy']+=h*.6;const pu=tri(w,[[0,0],[.14,0],[.42,1.35,sai],[.54,1.2],[.66,1.35],[.84,0],[1,0]]);o[m?'ae':'ad']=pu;o[m?'ad':'ae']=tri(w,[[0,0],[.3,.35],[.6,.1],[1,0]]);
  o.rz=g*tri(w,[[0,0],[.15,-.04],[.44,.12],[.62,.11],[1,0]]);o.nz=g*tri(w,[[0,0],[.52,.08],[.7,.07],[1,0]]);o.ry=g*tri(w,[[0,0],[.42,.2],[.64,.18],[1,0]]);return o}};
const mo={};const mola=(k,a,dt,K=300,D=19)=>{const m=mo[k]??={x:a,v:0};for(let i=0;i<4;i++){m.v+=((a-m.x)*K-m.v*D)*dt/4;m.x+=m.v*dt/4}return m.x},li=(v,m)=>Math.max(-m,Math.min(m,v));
function aplica(o,t,dt){esq.position.set(o.x,Q.y+o.y,o.z);esq.rotation.set(o.rx,o.ry,o.rz);for(const[L,a,p,z,y,r]of[[LA[0],o.ad,o.pd,o.dz,o.dy,o.dr],[LA[1],o.ae,o.pe,o.ez,o.ey,o.er]]){L.b.rotation.set(-p*.6,Math.min(1,a/.7)*1.75*L.s+p*.5*L.s,a*.62*L.s);L.p.position.set(.44*L.s,.34+y,.12+z);L.p.rotation.x=r}
 const mx=mola('x',o.rx+o.nx,dt),mz=mola('z',o.rz+o.nz,dt),my=mola('y',o.y,dt,160,12),ry=mola('r',o.ry,dt,140,12);chapeu.rotation.set(-.24+o.nx+li((mx-o.rx-o.nx)*.55,.09),o.ny,.015+o.nz+li((mz-o.rz-o.nz)*.6,.07));
 manto.rotation.set(li((mx-o.rx)*.4,.06),li((ry-o.ry)*.6,.12),li((mz-o.rz)*.5,.06));U.vento.value.set(li((mz-o.rz)*9,1.2),li((my-o.y)*7,1.6),0);U.olhar.value.set(o.ny*.30,-o.nx*.25);const p=(t+.6)%4.3;U.pisca.value=p<.15?S(p/.15*PI):p>2.1&&p<2.24?S((p-2.1)/.14*PI):0;
 LZ.forEach(([c,s],i)=>{const q=lz.children[i];q.position.copy(c);q.scale.setScalar(s*(1+.25*S(t*1.7+i*2.1)))});ar.userData.anda(t)}
const m=(p,s)=>[p[0]*s,p[1],p[2]],CO=OM.map((v,i)=>(v+MA[i])/2);
return{raiz,DUR,MOV,VEL,aplica,acoes:[['parado','Parado'],['andar','Andar'],['pular','Pular'],['festa','Festa']],giro:.12,caixa:{w:1.5,h:3.15,cy:1.28},abre:{pular:1.16,festa:1.05},sombra:o=>[o.x,o.z,1.35,1.05,Math.max(0,Math.min(o.dy,o.ey))],
 partes:{corpo:{malha:mCorpo,tipo:'corpo'},pe_D:{malha:LA[0].pm,tipo:'pe'},pe_E:{malha:LA[1].pm,tipo:'pe'},braco_D:{malha:LA[0].bm,tipo:'braco'},braco_E:{malha:LA[1].bm,tipo:'braco'},chapeu:{malha:chapeu.children[0],tipo:'chapeu'}},info:k=>({tipo:{pular:'pulo',festa:'festa'}[k]}),
 juntas:()=>LA.map(l=>[OM,CO,MA].map(p=>l.bm.localToWorld(V(...m(p,l.s))).toArray())),ossos:{B:[1,-1].map(s=>[m(OM,s),m(CO,s),m(MA,s),m([.14,.64,.56],s)]),P:[1,-1].map(s=>[[.46*s,.35,.14],[.40*s,.24,.34],[.3*s,.13,.48],[.27*s,0,.52]])}}}
