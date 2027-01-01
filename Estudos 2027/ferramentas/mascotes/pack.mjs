// junta as pecas de cada bicho num .glb pequeno
import fs from 'fs';import {Document,NodeIO} from '@gltf-transform/core';import {EXTMeshoptCompression,KHRMeshQuantization} from '@gltf-transform/extensions';
import {meshopt} from '@gltf-transform/functions';import {MeshoptEncoder,MeshoptDecoder} from 'meshoptimizer';
await MeshoptEncoder.ready;
for(const f of fs.readdirSync((process.argv[2]||'out')).filter(f=>f.endsWith('.json'))){
 const J=JSON.parse(fs.readFileSync(((process.argv[2]||'out')+'/')+f)),b=fs.readFileSync(((process.argv[2]||'out')+'/')+f.replace('json','bin')),ab=b.buffer.slice(b.byteOffset,b.byteOffset+b.length);
 const d=new Document(),buf=d.createBuffer(),sc=d.createScene(J.name),mats={};
 for(const [n,pv] of Object.entries(J.nodes)){const nd=d.createNode(n).setTranslation(pv);sc.addChild(nd);const by={};
  for(const p of J.parts.filter(p=>p.node==n)){mats[p.mat]??=d.createMaterial(p.mat);
   (by[p.mat]??=[]).push(p)}
  for(const [k,L] of Object.entries(by)){const acc=(t,A)=>d.createAccessor().setType(t).setArray(A).setBuffer(buf);const nv=L.reduce((a,p)=>a+p.nv,0),nt=L.reduce((a,p)=>a+p.nt,0);const P=new Float32Array(nv*3),Nn=new Float32Array(nv*3),C=new Float32Array(nv*3),I=new Uint32Array(nt*3);let v=0,i=0;for(const p of L){P.set(new Float32Array(ab,p.p,p.nv*3),v*3);Nn.set(new Float32Array(ab,p.n,p.nv*3),v*3);C.set(new Float32Array(ab,p.c,p.nv*3),v*3);for(const x of new Uint32Array(ab,p.i,p.nt*3))I[i++]=x+v;v+=p.nv}
   const pr=d.createPrimitive().setMaterial(mats[k]).setAttribute('POSITION',acc('VEC3',P)).setAttribute('NORMAL',acc('VEC3',Nn)).setAttribute('COLOR_0',acc('VEC3',C)).setIndices(acc('SCALAR',I));nd.addChild(d.createNode(n+'_'+k).setMesh(d.createMesh(n+'_'+k).addPrimitive(pr)))}}
 await d.transform(meshopt({encoder:MeshoptEncoder,level:'medium',quantizePosition:13,quantizeNormal:8,quantizeColor:12}));
 const io=new NodeIO().registerExtensions([EXTMeshoptCompression,KHRMeshQuantization]).registerDependencies({'meshopt.encoder':MeshoptEncoder,'meshopt.decoder':MeshoptDecoder});
 const g=await io.writeBinary(d);fs.writeFileSync((process.argv[3]||'site/')+J.name+'.glb',g);console.log(J.name,(g.length/1024).toFixed(0)+'KB',d.getRoot().listMeshes().length,'malhas')}
