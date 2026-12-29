import {createRequire} from 'module';import http from 'http';import fs from 'fs';import path from 'path';
const {chromium}=createRequire('/root/w/x.js')('playwright'),D='/root/w/site',T={'.js':'text/javascript','.css':'text/css','.html':'text/html'};
const s=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);fs.readFile(path.join(D,u),(e,b)=>{r.writeHead(e?404:200,{'content-type':T[path.extname(u)]||'application/octet-stream'});r.end(b)})}).listen(0);
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const out={};await Promise.all([0,1,2,3].map(async n=>{const p=await b.newPage({viewport:{width:300,height:200}});p.on('pageerror',e=>console.log('ERRO',e.message));
await p.goto(`http://localhost:${s.address().port}/index.html?teste`);await p.waitForFunction('window.J',null,{timeout:90000});await p.evaluate(()=>J.para());
const r=await p.evaluate(async n=>{const THREE=await import([...document.querySelectorAll('script[type=importmap]')].map(e=>JSON.parse(e.textContent).imports.three)[0]);const cid=[];J.cena.traverse(q=>{let a=q;while(a&&!a.userData.cidade)a=a.parent;if(a&&q.isMesh)cid.push(q)});let tri=[];
const v=new THREE.Vector3(),nn=new THREE.Matrix4();const info=cid.length;for(const m of cid){m.updateWorldMatrix(true,false);const g=m.geometry,P=g.attributes.position,I=g.index,N=I?I.count:P.count,reps=m.isInstancedMesh?m.count:1;for(let r=0;r<reps;r++){const M=m.matrixWorld.clone();if(m.isInstancedMesh){m.getMatrixAt(r,nn);M.multiply(nn)}for(let i=0;i<N;i++){v.fromBufferAttribute(P,I?I.getX(i):i).applyMatrix4(M);tri.push(v.x,v.y,v.z)}}}
const A=new Float32Array(tri);tri=null;const out={info:[info,A.length/9]};
const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3(),h=new THREE.Vector3(),R=new THREE.Ray();
for(let q=n;q<J.rivais.length;q+=4){const o=J.rivais[q],L=[];for(let i=0;i<A.length;i+=9){const x=(A[i]+A[i+3]+A[i+6])/3-o.x,z=(A[i+2]+A[i+5]+A[i+8])/3-o.z;if(x*x+z*z<20*20&&Math.max(A[i+1],A[i+4],A[i+7])>o.y+.25)L.push(i)}
const bate=(p0,p1)=>{R.origin.copy(p0);R.direction.copy(p1).sub(p0);const d=R.direction.length();R.direction.divideScalar(d);for(const i of L){a.fromArray(A,i);b.fromArray(A,i+3);c.fromArray(A,i+6);if(R.intersectTriangle(a,b,c,false,h)&&h.distanceTo(p0)<d)return 1}return 0};
const nota=(g,dx,dz)=>{const S=Math.sin(g),C=Math.cos(g),G=[o.x+dx-1.75*C,o.y,o.z+dz+1.75*S],W=(x,y,z)=>new THREE.Vector3(G[0]+x*C+z*S,G[1]+y,G[2]-x*S+z*C);let n=0;
for(const [pe,rx,rz,ex,ez,d] of [[0,1.75,-.4,-1.95,.3,10.5],[1,.95,-1,-1.35,.2,15]]){const cam=W(0,1.75+Math.sin(.1)*d,Math.cos(.1)*d),perto=t=>cam.clone().lerp(t,3/d);
for(const [x,z,w,H,k] of [[rx,rz,1.4,3.3,3],[ex,ez,.8,1.4,2]])for(const u of [-1,-.5,0,.5,1])for(const y of [.4,.5*H,.95*H]){const t=W(x+u*w,y,z+.9);n+=k*bate(perto(t),t)}
if(!pe)for(const x of [-4.2,-3.2,0,3.6,4.4])for(const y of [.6,2.2,3.6]){const t=W(x,y,0);n+=.8*bate(perto(t),t)}}
for(const [x,z,r,H] of [[1.75,-.4,1.5,2.6],[-1.95,.3,.9,1.2]])for(let k=0;k<8;k++)for(const y of [.6,H]){const p=W(x,y,z);n+=1.5*bate(p,W(x+Math.cos(k*.785)*r,y,z+Math.sin(k*.785)*r))}
return n};
const T=[];for(const g of [.4,0,.8,-.4,1.2,-.8])for(const [dx,dz] of [[0,0],[1.5,0],[-1.5,0],[0,1.5],[0,-1.5],[1.5,1.5],[-1.5,1.5],[2.5,2.5],[0,3]]){const m=nota(g,dx,dz)+Math.hypot(dx,dz)*.6+Math.abs(g-.4)*.8;T.push([+m.toFixed(1),g,dx,dz])}T.sort((x,y)=>x[0]-y[0]);out[o.n]=T.slice(0,3)}return out},n);Object.assign(out,r)}));
for(const k in out)console.log(k,JSON.stringify(out[k]));await b.close();s.close();
