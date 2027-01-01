// junta as pecas de cada bicho num .glb pequeno
import fs from 'fs';import {Document,NodeIO} from '@gltf-transform/core';import {EXTMeshoptCompression,KHRMeshQuantization} from '@gltf-transform/extensions';
import {meshopt} from '@gltf-transform/functions';import {MeshoptEncoder,MeshoptDecoder} from 'meshoptimizer';
await MeshoptEncoder.ready;
// pelo: o quarto número da cor diz o comprimento (0 a 1) em cada ponto; some perto dos olhos e do focinho e embaixo de outra camada
const sv=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},PELADO=new Set(['boca','olhoA','olhoF','olhoD','faiscas']);
function pelo(J,ab,p){const A=new Float32Array(p.nv),P=new Float32Array(ab,p.p,p.nv*3),N=new Float32Array(ab,p.n,p.nv*3),i0=J.parts.filter(q=>q.node==p.node&&q.mat=='pele'),k=i0.indexOf(p),n=p.node;if(PELADO.has(n)||n=='corpo'&&k>0)return A;
 const cima=(n.startsWith('braco')?J.parts.filter(q=>q.node==n&&q.mat=='pele2'):i0.slice(k+1)).map(q=>new Float32Array(ab,q.p,q.nv*3));
 for(let i=0;i<p.nv;i++){const x=P[i*3],y=P[i*3+1],z=P[i*3+2];let a=.8;
  if(n=='cabeca'){const d=Math.min(Math.hypot(Math.max(0,Math.abs(Math.abs(x)-.25)-.1),y-.33),Math.hypot(x,(y-.26)*.9));a=z>.1?.035+.715*sv(.05,.3,d):.75;if(z>.1)a*=.3+.7*sv(.55,1.25,Math.hypot(x/.1,(y-.185)/.075))}
  else if(n=='corpo')a=(.78-.55*sv(.42,.6,y))*(.45+.55*sv(.06,.24,y));else if(n=='rabo')a=1;else if(n.startsWith('orelha'))a=[.5,.3,.45][k];else if(n.startsWith('braco'))a=.28+.32*sv(-.5,-.3,y);
  for(const B of cima){for(let j=0;j<B.length;j+=3){const X=B[j]-x,Y=B[j+1]-y,Z=B[j+2]-z;if(X*X+Y*Y+Z*Z<.0042&&X*N[i*3]+Y*N[i*3+1]+Z*N[i*3+2]>-.004){a=0;break}}if(!a)break}
  A[i]=a}return A}
for(const f of fs.readdirSync((process.argv[2]||'out')).filter(f=>f.endsWith('.json'))){
 const J=JSON.parse(fs.readFileSync(((process.argv[2]||'out')+'/')+f)),b=fs.readFileSync(((process.argv[2]||'out')+'/')+f.replace('json','bin')),ab=b.buffer.slice(b.byteOffset,b.byteOffset+b.length);
 const d=new Document(),buf=d.createBuffer(),sc=d.createScene(J.name),mats={};
 for(const [n,pv] of Object.entries(J.nodes)){const nd=d.createNode(n).setTranslation(pv);sc.addChild(nd);const by={};
  for(const p of J.parts.filter(p=>p.node==n)){mats[p.mat]??=d.createMaterial(p.mat);
   (by[p.mat]??=[]).push(p)}
  for(const [k,L] of Object.entries(by)){const acc=(t,A)=>d.createAccessor().setType(t).setArray(A).setBuffer(buf);const nv=L.reduce((a,p)=>a+p.nv,0),nt=L.reduce((a,p)=>a+p.nt,0);const P=new Float32Array(nv*3),Nn=new Float32Array(nv*3),pl=k=='pele'&&J.name!='coisas'&&J.name!='byte',cn=pl?4:3,C=new Float32Array(nv*cn),I=new Uint32Array(nt*3);let v=0,i=0;for(const p of L){P.set(new Float32Array(ab,p.p,p.nv*3),v*3);Nn.set(new Float32Array(ab,p.n,p.nv*3),v*3);if(pl){const c=new Float32Array(ab,p.c,p.nv*3),a=pelo(J,ab,p);for(let q=0;q<p.nv;q++){C.set(c.subarray(q*3,q*3+3),(v+q)*4);C[(v+q)*4+3]=a[q]}}else C.set(new Float32Array(ab,p.c,p.nv*3),v*3);for(const x of new Uint32Array(ab,p.i,p.nt*3))I[i++]=x+v;v+=p.nv}
   const pr=d.createPrimitive().setMaterial(mats[k]).setAttribute('POSITION',acc('VEC3',P)).setAttribute('NORMAL',acc('VEC3',Nn)).setAttribute('COLOR_0',acc(pl?'VEC4':'VEC3',C)).setIndices(acc('SCALAR',I));nd.addChild(d.createNode(n+'_'+k).setMesh(d.createMesh(n+'_'+k).addPrimitive(pr)))}}
 await d.transform(meshopt({encoder:MeshoptEncoder,level:'medium',quantizePosition:13,quantizeNormal:8,quantizeColor:12}));
 const io=new NodeIO().registerExtensions([EXTMeshoptCompression,KHRMeshQuantization]).registerDependencies({'meshopt.encoder':MeshoptEncoder,'meshopt.decoder':MeshoptDecoder});
 const g=await io.writeBinary(d);fs.writeFileSync((process.argv[3]||'site/')+J.name+'.glb',g);console.log(J.name,(g.length/1024).toFixed(0)+'KB',d.getRoot().listMeshes().length,'malhas')}
