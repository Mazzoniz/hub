const W=1920,H=804,TAU=Math.PI*2,PI=Math.PI,FIM=15;
const cv=document.getElementById('gl'),gl=cv.getContext('webgl2',{preserveDrawingBuffer:true,antialias:false,powerPreference:'high-performance'});gl.getExtension('EXT_color_buffer_float');gl.getExtension('OES_texture_float_linear');
const VS='#version 300 es\nout vec2 v;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);v=p;gl_Position=vec4(p*2.-1.,0,1);}';let ERR='';
function prog(id){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,document.getElementById(id).textContent]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))ERR+=id+': '+gl.getShaderInfoLog(h)+'\n';gl.attachShader(p,h);}gl.linkProgram(p);if(!ERR&&!gl.getProgramParameter(p,gl.LINK_STATUS))ERR+=id+' link: '+gl.getProgramInfoLog(p);const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS)||0;for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i).name;u[a.replace('[0]','')]=gl.getUniformLocation(p,a);}return{p,u};}
const S=prog('fsScene'),BL=prog('fsBlur'),PO=prog('fsPost'),DF=prog('fsDof');gl.bindVertexArray(gl.createVertexArray());
function fbo(w,h){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,w,h,0,gl.RGBA,gl.HALF_FLOAT,null);for(const k of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return{t,f,w,h};}
let ESC=1,F=fbo(W,H);const F2=fbo(W,H),LV=[2,4,8,20].map(k=>[fbo(W/k|0,H/k|0),fbo(W/k|0,H/k|0)]);
const oc=document.createElement('canvas');oc.width=W;oc.height=H;const x=oc.getContext('2d'),ot=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,ot);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);for(const k of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR);
const mix=(a,b,t)=>a+(b-a)*t,cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ss=(a,b,v)=>{v=cl((v-a)/(b-a));return v*v*(3-2*v);},rnd=n=>{const s=Math.sin(n*127.1)*43758.5453;return s-Math.floor(s);};
const E={s:u=>u*u*(3-2*u),o:u=>1-Math.pow(1-u,3),i:u=>u*u*u,l:u=>u};
const V={a:(p,q)=>p.map((c,i)=>c+q[i]),d:(p,q)=>p.map((c,i)=>c-q[i]),m:(p,s)=>p.map(c=>c*s),l:p=>Math.hypot(...p),n:p=>V.m(p,1/(V.l(p)||1)),x:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],k:(a,b,t)=>a.map((c,i)=>mix(c,b[i],t)),o:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]};
const rot=(yaw,pit,rol)=>{const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pit),sp=Math.sin(pit),f=[cp*cy,sp,cp*sy],s0=[-sy,0,cy],u0=V.x(s0,f),c=Math.cos(rol),s=Math.sin(rol);return[f,V.a(V.m(u0,c),V.m(s0,s)),V.a(V.m(s0,c),V.m(u0,-s))];};
function ik(s,w,l1,l2,pole){let d=V.d(w,s),L=cl(V.l(d),Math.abs(l1-l2)+.02,(l1+l2)*.995);const f=V.n(d);w=V.a(s,V.m(f,L));const a=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-a*a)),q=V.n(V.d(pole,V.m(f,V.o(pole,f))));return[V.a(V.a(s,V.m(f,a)),V.m(q,h)),w];}
// ---- poses: cada linha so diz o que muda. x,y,z quadril; ln inclina; tw torce; hr/hl maos (frente,cima,direita a partir do peito); b lamina; fr/fl tornozelos no mundo; hy,hp,ho cabeca; cr/cl dedos; sr/sl abertura; ol olho; bo boca; sb sobrancelha; gx,gy olhar
const canais=ks=>{const c={};for(const[t,p,e]of ks)for(const k in p)(c[k]=c[k]||[]).push([t,p[k],e||'s']);return c;};
const val=(k,t)=>{if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<k[i][0]){const u=E[k[i][2]]((t-k[i-1][0])/(k[i][0]-k[i-1][0])),a=k[i-1][1],b=k[i][1];return Array.isArray(a)?V.k(a,b,u):mix(a,b,u);}return k[k.length-1][1];};
const HK=canais([
 [0,{x:-2.2,y:.93,z:0,ln:.03,tw:0,yw:0,hr:[.05,-.54,.27],hl:[.05,-.55,-.26],b:[.90,-.42,.06],fr:[-2.10,.09,.15],fl:[-2.36,.09,-.15],hy:0,hp:.0,ho:0,cr:.80,cl:.45,sr:.1,sl:.15,ol:.85,sb:-.10,gx:0,gy:0}],
 [2.48,{cr:.80,b:[.90,-.42,.06],hr:[.05,-.54,.27],sb:-.1,ol:.85,hp:0,hl:[.05,-.55,-.26],y:.93,ln:.03}],[2.50,{hr:[.33,-.17,.05],b:[.02,1,-.06],cr:.62,sb:.1,ol:.30,hp:-.12,y:.88,ln:.08}],[2.75,{cr:.58,hr:[.33,-.17,.05]}],[3.10,{cr:.97,hr:[.33,-.14,.05]},'l'],[3.12,{ol:.12,hp:-.12,sb:.1}],[3.30,{ol:.78,hp:.0,sb:.42},'o'],[3.69,{hr:[.33,-.13,.05],b:[.02,1,-.06],ol:.74}],
 [3.72,{x:-2.2,y:.88,ln:.08,fr:[-2.10,.09,.15],fl:[-2.36,.09,-.15],hl:[.05,-.55,-.26],cl:.45}],[4.3,{x:-2.2,y:.85,ln:.12,tw:-.10,hr:[.32,-.20,.14],b:[.62,.76,-.12],hl:[.26,-.26,-.16],cl:.7,fr:[-1.88,.09,.15],fl:[-2.58,.09,-.18],sb:.35,ol:.72}],
 [5.08,{x:-2.2,y:.83,ln:.17,tw:-.1,hr:[.32,-.20,.14],b:[.62,.76,-.12],hl:[.26,-.26,-.16],hp:.0,fl:[-2.58,.09,-.18]}],
 [5.25,{x:-2.46,y:.78,ln:-.50,tw:.12,hr:[.26,-.10,.34],b:[.30,.85,.35],hl:[.02,-.18,-.48],hp:.08,fl:[-2.86,.09,-.20]},'o'],[5.42,{x:-2.48,y:.77,ln:-.46,hr:[.20,-.18,.38],b:[.1,.6,.7],hl:[-.02,-.22,-.46],hp:.02,fr:[-1.88,.09,.15],tw:.2}],
 [5.60,{x:-2.40,y:.55,ln:.62,tw:.65,hr:[-.02,-.30,.44],b:[-.62,.02,.78],hl:[.30,-.20,-.10],hp:.05,fr:[-1.92,.09,.20],fl:[-2.86,.09,-.20]},'o'],[5.82,{x:-2.40,y:.52,ln:.62,tw:.78,hr:[-.06,-.32,.44],b:[-.70,-.05,.72],hp:.18}],
 [5.94,{x:-2.12,y:.86,ln:.02,tw:-.1,hr:[.50,.12,.05],b:[.80,.55,.05],hl:[.0,-.30,-.38],hp:.12},'i'],[6.05,{x:-2.06,y:.93,ln:-.14,tw:-.55,hr:[.22,.48,-.18],b:[-.35,.90,-.30],hp:.10},'l'],[6.22,{hr:[.16,.50,-.24],b:[-.55,.75,-.35],y:.91,tw:-.58}],
 [6.46,{x:-2.10,y:.84,ln:.08,tw:0,hr:[.26,.02,.14],b:[.30,.94,-.15],hl:[.22,-.12,-.20],hp:.10,fl:[-2.60,.09,-.20],fr:[-1.86,.09,.17]}],
 [6.60,{hr:[.32,.02,.20],b:[.02,.86,-.50],hl:[.34,.30,-.28],y:.82,ln:.02,hp:.2,cl:.35,sl:.1},'o'],[6.67,{y:.80,x:-2.10}],[6.74,{y:.66,x:-2.18,ln:.10,hr:[.26,-.04,.20],hl:[.28,.24,-.28],hp:.22},'o'],
 [7.0,{y:.70,x:-2.15,ln:.16,hr:[.30,.0,.20],hl:[.31,.28,-.28],hp:.18,sb:.45,ol:.7}],[7.7,{y:.74,x:-2.10,ln:.22}],[8.1,{b:[.02,.86,-.50],y:.66,x:-2.18,ln:.10,hr:[.24,-.05,.20],hl:[.25,.22,-.28],hp:.15,ol:.7}],[8.25,{x:-2.18,ln:.10,y:.68}],
 [8.33,{x:-2.45,y:.80,ln:.78,tw:.1,hr:[.42,-.05,.36],hl:[.45,-.05,-.30],b:[.6,.3,-.5],hp:-.55,fr:[-1.95,.10,.17],fl:[-2.55,.12,-.2],ol:.15},'o'],
 [8.52,{x:-3.45,y:.92,ln:.55,hr:[.46,.05,.40],hl:[.44,.10,-.40],b:[.7,.5,.3],hp:-.4,fr:[-2.72,.42,.18],fl:[-2.85,.30,-.18]},'l'],
 [8.80,{x:-4.42,y:.30,ln:-.10,hr:[.10,-.18,.52],hl:[.05,-.15,-.52],b:[.75,.1,.6],hp:.1,fr:[-3.62,.22,.22],fl:[-3.72,.14,-.22]},'l'],[8.88,{x:-4.60,y:.20,ln:-.30,hp:.45,fr:[-3.74,.09,.24],fl:[-3.86,.09,-.22]},'o'],
 [9.02,{y:.17,hp:-.55,hr:[.16,-.40,.44],hl:[.02,-.42,-.36],b:[.86,-.18,.42],ol:.05,ln:-.26,tw:0}],[9.45,{hp:-.50,ol:.1,sb:.1}],[9.95,{hp:.05,ol:.7,sb:.35,gy:.2}],[10.5,{hp:.30}],
 [10.72,{hp:.24,hy:0,gx:0,gy:.35,ol:.84,sb:-.15}],[10.92,{gx:0}],[10.98,{gx:.95,gy:.1},'o'],[11.05,{hy:0,hp:.20}],[11.18,{hy:.38,hp:.10}],[11.20,{gx:.8,sb:-.1,ol:.84}],[11.27,{sb:.5,ol:.62,gx:.3},'o'],
 [11.24,{hr:[.16,-.40,.44],b:[.86,-.18,.42],tw:0}],[11.36,{hr:[.34,-.02,.30],b:[.50,.62,.60],tw:-.2,cl:.5}],[11.42,{hr:[.12,.20,.50],b:[.0,.45,.90],tw:.25},'i'],[11.48,{hr:[-.12,.18,.52],b:[-.80,.35,.48],tw:.55},'l'],[11.66,{hr:[-.16,.02,.52],b:[-.95,-.05,.30],tw:.60}],
 [11.95,{hl:[.02,-.42,-.36],hy:.1,hp:.25,gx:0,gy:.2,ol:.6}],[12.2,{hl:[.30,.20,-.02],hp:.12,ol:.25,cl:.25,sl:.25},'o'],[13.1,{hl:[.30,.20,-.02],tw:.4,hr:[-.10,-.1,.5],b:[-.5,-.2,.6]}],
 [13.32,{hr:[.18,-.44,.42],b:[.92,-.16,.36],hl:[.20,.05,-.12],tw:.05,hp:.02,hy:0,ln:-.26,sb:-.25,ol:.75,cr:.95,gy:.1}],[14.0,{hl:[.16,-.36,-.30],hp:.12,cr:.80,cl:.4}],[14.5,{ln:-.32,hp:.24,ol:.75,cr:.55}],[14.75,{ol:.0,cr:.5}],[15,{ln:-.34,hp:.28,ol:0}]
]);
const VK=canais([
 [0,{x:6,y:1.0,z:0,ln:.03,tw:0,yw:PI,hr:[.08,-.58,.25],hl:[.08,-.58,-.25],fr:[5.95,.09,-.13],fl:[6.1,.09,.13],hy:0,hp:-.45,ho:0,cr:.35,cl:.35,sr:.18,sl:.18,ol:0,bo:0,sb:.3,gx:0,gy:0,br:0,as:0}],[9.95,{as:0}],[10.35,{as:.9},'o'],[11.9,{as:1}],[12.2,{as:.7}],[13.2,{as:.35}],
 [1.2,{hp:-.45,ol:0,br:0}],[1.42,{ol:1,br:1},'o'],[1.9,{hp:-.02}],[3.69,{x:6,fr:[5.95,.09,-.13],fl:[6.1,.09,.13],hr:[.08,-.58,.25],hl:[.08,-.58,-.25],cr:.35,cl:.35}],
 [3.70,{x:4.2,fr:[4.10,.09,-.15],fl:[4.36,.09,.15],hp:-.05,ho:0,y:1.0,ln:.03,cr:.45,cl:.45,sr:.15,sl:.15,sb:.35,bo:.0}],[3.95,{ho:.0,hr:[.10,-.56,.27],hl:[.10,-.56,-.27]}],
 [4.25,{ho:.34,hr:[.24,-.26,.36],hl:[.26,-.22,-.38],cr:.16,cl:.12,sr:.42,sl:.42,bo:.35,ln:.08,sb:.6}],[4.48,{x:4.2,y:1.0,ho:.30,ln:.10,bo:.4}],
 [4.70,{x:4.32,y:.66,ln:.72,ho:.05,hp:.28,hr:[-.22,-.18,.46],hl:[-.22,-.18,-.46],bo:.75,cr:.35,cl:.35}],[4.78,{x:4.30,y:.65,fr:[4.0,.09,-.17],fl:[4.7,.09,.18]}],
 [4.92,{x:2.6,y:.84,ln:.95,hr:[-.30,.05,.44],hl:[-.34,.10,-.44],hp:.42,fr:[2.3,.35,-.14],fl:[3.45,.45,.14]},'i'],[5.06,{x:.6,y:.86,ln:.90,fr:[1.35,.40,-.14],fl:[.10,.25,.14]},'l'],
 [5.14,{hl:[-.18,.34,-.52],hr:[.12,-.25,.40],tw:-.65,cl:.30,sl:.45},'o'],[5.19,{x:-1.0,y:.86,ln:.55,fr:[-1.35,.09,-.17],fl:[-.45,.12,.16]},'l'],
 [5.25,{hl:[.60,.16,-.10],tw:.15,x:-1.22},'i'],[5.33,{hl:[.34,-.12,.34],tw:.62,x:-1.30,ln:.50},'l'],[5.44,{hl:[.24,-.22,.36],hr:[-.02,.05,.52]}],
 [5.52,{hr:[-.14,.36,.54],tw:.72,cr:.30,sr:.45,ln:.42,y:.86}],[5.62,{hr:[.60,-.02,-.02],tw:-.1,x:-1.40,ln:.58,y:.80,hl:[-.05,-.20,-.42]},'i'],[5.70,{hr:[.30,-.24,-.38],tw:-.66,ln:.62},'l'],[5.88,{hr:[.22,-.30,-.38],tw:-.60,x:-1.40,y:.80,ln:.52,hp:.2}],
 [5.98,{x:-1.20,ln:.0,hp:.65,tw:.2,hr:[.0,.20,.50],hl:[.05,.25,-.50],y:.94,bo:1,ol:.3},'o'],[6.20,{x:-.35,ln:-.35,hp:.45,hr:[.20,.10,.50],hl:[.22,.05,-.46],y:.86,fr:[-.95,.12,-.17],fl:[.02,.09,.18]},'o'],
 [6.40,{x:-.15,y:.66,ln:.45,hp:.25,hr:[-.10,-.15,.46],hl:[-.10,-.15,-.46],tw:0,bo:.6,ol:.85,fr:[-.45,.09,-.17],fl:[.25,.09,.18]}],
 [6.54,{x:-.62,y:1.22,ln:.05,hr:[.10,.52,.18],hl:[.10,.52,-.18],hp:.0,fr:[-.45,.62,-.15],fl:[-.15,.50,.15],bo:1},'o'],[6.67,{x:-1.16,y:.96,ln:.42,hr:[.34,.02,.10],hl:[.34,.02,-.12],hp:.12,fr:[-1.50,.12,-.19],fl:[-.62,.09,.18],cr:.55,cl:.55},'i'],
 [6.74,{x:-1.18,y:.88,ln:.46,fr:[-1.52,.09,-.19]}],[7.0,{ln:.50,hp:.10,bo:.35,x:-1.18}],[7.7,{ln:.44,x:-1.12,y:.90,bo:.45}],[8.05,{ln:.56,x:-1.20,y:.86,bo:1,hp:.14,sb:.8,fr:[-1.52,.09,-.19],hr:[.34,-.02,.10],hl:[.34,-.02,-.12]}],
 [8.17,{fr:[-1.15,.62,-.10],y:.90,ln:.30}],[8.27,{fr:[-1.86,.92,-.02],ln:-.02,x:-1.08,hr:[.20,.05,.42],hl:[.20,.0,-.42]},'i'],[8.36,{fr:[-1.98,1.02,-.02],ln:-.25,y:.93},'o'],[8.50,{fr:[-1.90,.98,-.02],ln:-.22}],[8.80,{fr:[-1.40,.09,-.15],ln:.06,x:-1.05,y:.99,hr:[.10,-.52,.30],hl:[.10,-.52,-.30],bo:.2,fl:[-.80,.09,.16],cr:.35,cl:.35}],
 [9.6,{x:-.6,y:1.0,ln:.05,hp:-.12,fr:[-.70,.09,-.15],fl:[-.42,.09,.16],ho:0}],[9.85,{y:1.0,ln:.08,hr:[.14,-.50,.32],hl:[.14,-.50,-.32],bo:.3}],[10.08,{x:-.52,y:.62,ln:.66,hp:.35,hr:[-.28,-.10,.44],hl:[-.28,-.10,-.44],bo:.7,fr:[-.85,.09,-.17],fl:[-.12,.09,.18]}],[10.16,{x:-.52,y:.60}],
 [10.32,{x:-1.05,y:1.75,ln:.20,hr:[-.05,.02,.62],hl:[-.05,.06,-.62],hp:-.1,fr:[-.70,.95,-.14],fl:[-.35,.85,.14],cr:.18,cl:.18,sr:.5,sl:.5},'o'],[10.7,{x:-1.75,y:2.65,ln:.10,hr:[.14,.06,.66],hl:[.14,.12,-.66],hp:-.35,fr:[-1.72,2.12,-.18],fl:[-1.0,1.98,.16],bo:1},'o'],
 [11.5,{x:-2.0,y:2.55,ln:.35,hr:[.18,.10,.64],hl:[.18,.16,-.64],hp:-.30,fr:[-1.95,2.02,-.18],fl:[-1.22,1.86,.18],ol:1,bo:1}],[11.80,{x:-2.25,y:2.52,ln:.40,hr:[.20,.08,.64],hl:[.20,.16,-.64],hp:-.30}],
 [12.05,{ln:-.12,hp:.35,hr:[.10,.20,.56],hl:[.10,.25,-.56],cr:.05,cl:.05,tw:.25,ol:.5},'o'],[12.7,{x:-2.45,y:2.46,ln:-.30,hp:.62,hr:[.02,.36,.54],hl:[.06,.10,-.58],tw:.45,fr:[-2.15,1.72,-.2],fl:[-1.70,1.70,.24]}],[13.4,{x:-2.6,y:2.35,ln:-.35}]
]);
const P=(C,k,t)=>val(C[k],t);
const presa=t=>ss(6.60,6.67,t)*(1-ss(8.10,8.22,t));function boneco(C,t,v){const q={};for(const k in C)q[k]=val(C[k],t);const s=v?1.08:1,F0=rot(q.yw,0,0),f=F0[0],u=F0[1],r=F0[2],pel=[q.x,q.y,q.z],lc=(o,a)=>V.a(o,V.a(V.a(V.m(f,a[0]),V.m(u,a[1])),V.m(r,a[2])));
  const Up=V.a(V.m(u,Math.cos(q.ln)),V.m(f,Math.sin(q.ln))),ch=V.a(pel,V.a(V.m(Up,.40*s),V.m(rot(q.yw,-q.ln*.75,0)[1],.11))),CM=rot(q.yw+q.tw,-q.ln,0);
  const sR=V.a(ch,V.a(V.m(CM[2],.185*s),V.m(CM[1],-.02))),sL=V.a(ch,V.a(V.m(CM[2],-.185*s),V.m(CM[1],-.02))),HM=rot(q.yw+q.tw*.25+q.hy,q.hp,q.ho),nk=V.a(ch,V.a(V.m(Up,.17*s),V.a(V.m(f,.035),V.m(HM[1],.055))));
  let wr=lc(ch,q.hr),wl=lc(ch,q.hl);const pr=presa(t);if(pr>0&&v){const s_=boneco(HK,t,0).sw;wr=V.k(wr,V.a(V.a(s_.o,V.m(s_.d,.66)),[.10,.02,.03]),pr);wl=V.k(wl,V.a(V.a(s_.o,V.m(s_.d,.36)),[.17,.03,.02]),pr);}const [eR,wR]=ik(sR,wr,.30*s,.275*s,V.a(V.m(u,-1),V.a(V.m(r,.75),V.m(f,-.35)))),[eL,wL]=ik(sL,wl,.30*s,.275*s,V.a(V.m(u,-1),V.a(V.m(r,-.75),V.m(f,-.35))));
  const hR=V.a(pel,V.a(V.m(r,.095),V.m(u,-.03))),hL=V.a(pel,V.a(V.m(r,-.095),V.m(u,-.03))),[kR,aR]=ik(hR,q.fr,.46*s,.45*s,V.a(f,V.a(V.m(r,.22),V.m(u,.25)))),[kL,aL]=ik(hL,q.fl,.46*s,.45*s,V.a(f,V.a(V.m(r,-.22),V.m(u,.25))));
  const pe=(a,k)=>{const ar=ss(.12,.30,a[1]);const d=V.n(V.d(a,k)),z=V.n(V.d(f,V.m(d,V.o(f,d)*.75)));return V.a(a,V.a(V.m(V.k(f,z,ar),.165),[0,-.05*(1-ar)-.02*ar,0]));};
  const dir=(e,w)=>V.n(V.d(w,e));let MR,ML,sw=null;
  if(!v){const b=V.n(V.a(V.a(V.m(f,q.b[0]),V.m(u,q.b[1])),V.m(r,q.b[2]))),z=V.m(b,-1);let a=dir(eR,wR);a=V.d(a,V.m(z,V.o(a,z)));if(V.l(a)<.15)a=V.d(f,V.m(z,V.o(f,z)));a=V.n(a);const y=V.x(z,a);MR=[a,y,z];sw={d:b,n:y,o:V.a(wR,V.a(V.m(a,.066),V.m(y,-.030)))};}
  else MR=garra(dir(eR,wR),f,u,r,1);
  ML=garra(dir(eL,wL),f,u,r,-1);
  function garra(d,f,u,r,sg){const x_=V.n(V.a(d,V.m(f,.45))),y0=V.a(V.m(u,.75),V.a(V.m(r,sg*.65),V.m(f,-.15))),z=V.n(V.x(x_,y0));return[x_,V.x(z,x_),z];}
  return{J:[pel,ch,nk,sR,eR,wR,sL,eL,wL,hR,kR,aR,hL,kL,aL,pe(aR,kR),pe(aL,kL)],HM,CM,MR,ML,sw,q,f,u,r,Up};}
// ---- tecido: pendulos com vento, simulados uma vez do inicio ao fim
const HZ=96,TB=[];(()=>{const mk=(n,seg)=>({n,seg,p:null,o:null});const ch=[];for(let i=0;i<4;i++)ch.push(mk(3,.42));for(let i=0;i<3;i++)ch.push(mk(2,.33));ch.push(mk(3,.21));let ant=null;
 for(let k=0;k<=FIM*HZ+2;k++){const t=k/HZ,h=boneco(HK,t,0),v=boneco(VK,t,1),lento=t>11.5&&t<13.35?.35:1,dt=lento/HZ,pul=ant&&(Math.abs(ant.v-v.q.x)>.4);ant={v:v.q.x};
  const an=[];for(let i=0;i<4;i++){const s=(i-1.5)/1.5;an.push([V.a(v.J[1],V.a(V.m(v.CM[2],s*.20),V.a(V.m(v.CM[0],-.105+.03*Math.abs(s)),V.m(v.CM[1],.0)))),V.m(v.f,-1),v.J[0],s*.42,v.r]);}for(let i=0;i<3;i++){const s=i-1;an.push([V.a(h.J[0],V.a(V.m(h.r,s*.10),V.a(V.m(h.f,-.05+.04*Math.abs(s)),V.m(h.u,.02)))),V.m(h.f,-1),h.J[0],s*.20,h.r]);}
  an.push([V.a(h.J[2],V.a(V.m(h.HM[0],-.10),V.a(V.m(h.HM[1],-.155),V.m(h.HM[2],.06)))),V.m(h.f,-1),h.J[1],.3,h.r]);
  const nb=V.n(V.d(V.m(v.f,-1),V.m(v.Up,V.o(V.m(v.f,-1),v.Up))));ch.forEach((c,i)=>{const[a,tr,ce,esp,rr]=an[i];if(!c.p||(pul&&i<4)){c.p=[];for(let n=1;n<=c.n;n++)c.p.push(V.a(a,V.a([0,-c.seg*n*.97,0],V.a(V.m(tr,.05*n),V.m(rr,esp*.4*n)))));c.o=c.p.map(p=>[...p]);}
   for(let n=0;n<c.n;n++){const p=c.p[n],o=c.o[n];let d0=V.d(p,o);const l0=V.l(d0);if(l0>.045)d0=V.m(d0,.045/l0);const vv=V.m(d0,i==7?.965:.968),w=[Math.sin(t*1.7+i+n)*.35-.5,.12*Math.sin(t*2.3+i*2),Math.sin(t*1.1+i*.7)*.35];c.o[n]=p;let ac=[w[0],-9.8*(i==7?.75:1)+w[1],w[2]];ac=V.a(ac,V.m(rr,esp*(i<4?5.:2.2)));c.p[n]=V.a(V.a(p,V.m(vv,1)),V.m(ac,dt*dt));}
   for(let it=0;it<4;it++){let q=a;for(let n=0;n<c.n;n++){let p=c.p[n];const d=V.d(p,q),L=V.l(d)||1e-6;p=n==0?V.a(q,V.m(d,c.seg/L)):V.a(q,V.m(d,c.seg/L));const bk=V.o(V.d(p,ce),i<4?nb:tr),mn=i<4?.12+.02*n:i<7?.03:.12;if(bk<mn&&!(i<4&&bk<-.6)){const k=V.m(i<4?nb:tr,mn-bk);p=V.a(p,k);c.o[n]=V.a(c.o[n],V.m(k,.92));};if(p[1]<.04)p=[p[0],.04,p[2]];c.p[n]=p;q=p;}}});
  for(let it=0;it<3;it++)for(let i=0;i<3;i++)for(let n=0;n<3;n++){const A=ch[i].p[n],B=ch[i+1].p[n],d=V.d(B,A),L=V.l(d)||1e-6,D=cl(L,.13+.03*n,.17+.075*n),k=V.m(d,(1-D/L)*.5);ch[i].p[n]=V.a(A,k);ch[i+1].p[n]=V.d(B,k);}
  const as=v.q.as;TB.push(ch.map((c,i)=>{const L=[an[i][0],...c.p];if(i<4&&as>0){const e=i<2,w=e?v.J[8]:v.J[5],out=V.m(v.CM[2],e?-1:1),fo=i==0||i==3;for(let n=1;n<4;n++){const u=n/3,al=fo?(n<3?V.a(V.k(L[0],V.a(w,V.m(out,.05)),n/2),[.05,.02,0]):V.a(w,V.a(V.m(out,.16),[.16+.05*Math.sin(t*8+i),-.62,0]))):V.a(L[0],V.a(V.m(out,.30*u),V.a([.22*u+.06*Math.sin(t*9+n),0,0],V.m(v.Up,-1.05*u))));L[n]=V.k(L[n],al,as);}}return L;}));}})();
const pano=t=>{const k=cl(t*HZ,0,FIM*HZ),i=Math.floor(k),u=k-i;return TB[i].map((c,a)=>c.map((p,b)=>V.k(p,TB[i+1][a][b],u)));};
const cr3=(a,b,c,d,u)=>a.map((_,i)=>.5*(2*b[i]+(c[i]-a[i])*u+(2*a[i]-5*b[i]+4*c[i]-d[i])*u*u+(3*b[i]-a[i]-3*c[i]+d[i])*u*u*u));
const suave=(P,n)=>Array.from({length:n},(_,k)=>{const f=k/(n-1)*(P.length-1),i=Math.min(P.length-2,Math.floor(f));return cr3(P[Math.max(0,i-1)],P[i],P[i+1],P[Math.min(P.length-1,i+2)],f-i);});
const malha=c=>{const li=c.map(q=>suave(q,5));return Array.from({length:5},(_,k)=>li[0].map((_,a)=>{const q=suave(li.map(l=>l[a]),5)[k];return V.a(q,[0,.035*a/4*Math.sin(TCAPA*15-a*1.5+k*.9),.03*a/4*Math.sin(TCAPA*11-a*1.2+k*1.7)]);}));};let TCAPA=0;
// ---- cameras
let CAM={};const proj=p=>{const f=V.n(V.d(CAM.G,CAM.P)),r=V.n(V.x(f,[0,1,0])),u=V.x(r,f),d=V.d(p,CAM.P),z=V.o(d,f);let a=V.o(d,r)/z*CAM.f,b=V.o(d,u)/z*CAM.f;const c=Math.cos(CAM.r),s=Math.sin(CAM.r);[a,b]=[c*a-s*b,s*a+c*b];return[960+a*402,402-b*402,z,402*CAM.f/z];};
const CT=[0,2.5,3.7,4.88,7.0,8.24,9.62,10.7,11.25,11.62,13.3];
function camera(t){let n=0;while(n<CT.length-1&&t>=CT[n+1]-1e-4)n++;const a=CT[n],b=CT[n+1]||FIM,u=(t-a)/(b-a),s=E.s(cl(u)),h=boneco(HK,t,0),v=boneco(VK,t,1);let P,G,f,r=0,foc,ap=9;
  if(n==0){P=[mix(-5.3,-4.55,s),mix(1.95,1.72,s),1.15];G=[3,mix(1.75,1.55,s),-.15];f=2.7;foc=mix(3.4,8.5,ss(.9,1.8,t));ap=16;}
  if(n==1){const w=h.J[5];P=[w[0]+mix(.56,.50,s),w[1]+mix(-.05,.0,s),w[2]+mix(-.36,-.31,s)];G=V.a(V.k(w,h.J[2],.38),[0,0,-.03]);f=2.7;foc=mix(V.l(V.d(P,w))-.02,V.l(V.d(P,h.J[2]))-.1,ss(3.08,3.36,t));ap=3.4;r=-.05;}
  if(n==2){P=[mix(2.75,2.95,s),mix(.80,.72,s),mix(.72,.55,s)];G=[v.J[2][0],mix(1.45,v.J[2][1]*.93,.6),0];f=2.35;foc=V.l(V.d(P,v.J[2]));ap=9;r=.05;}
  if(n==3){const c=(h.J[0][0]+cl(v.J[0][0],-1.4,1.6))/2;const k=ss(5.7,6.1,t);P=[mix(mix(-.2,-1.35,ss(4.9,5.25,t)),-1.9,k),mix(1.25,.80,k),mix(4.0,3.05,ss(4.9,5.6,t))];G=[mix(mix(-.6,-1.75,ss(4.9,5.2,t)),-1.35,k),mix(1.05,1.12,k),0];f=2.35;foc=P[2];ap=7;r=mix(0,-.05,k);}
  if(n==4){const m=V.k(h.J[2],v.J[2],.5);P=[m[0]+mix(-.10,.06,s),m[1]-.16,mix(1.50,1.12,s)];G=V.a(m,[0,-.10,0]);f=2.5;foc=P[2];ap=6;r=mix(.05,.11,s);}
  if(n==5){const g=ss(8.3,8.9,t);P=[mix(-1.75,-3.1,g),mix(.75,.62,g),mix(2.7,2.9,g)];G=[mix(-1.75,-4.25,ss(8.28,8.80,t)),mix(1.0,.55,g),0];f=2.35;foc=V.l(V.d(P,h.J[1]));ap=7;}
  if(n==6){P=[mix(-5.72,-5.55,s),1.12,mix(.30,.22,s)];G=[-1.2,mix(1.25,2.30,ss(10.02,10.45,t)),-.05];f=2.6;foc=mix(4.6,4.0,s);ap=9;r=-.04;}
  if(n==7){P=V.a(h.J[2],[mix(.92,.80,s),-.02,mix(.34,.30,s)]);G=V.a(h.J[2],[0,.0,.02]);f=2.7;foc=V.l(V.d(P,h.J[2]))-.1;ap=5;}
  if(n==8){P=[-4.05,1.0,2.05];G=[-4.98,1.0,.45];f=2.4;foc=1.75;ap=6;r=.07;}
  if(n==9){P=[mix(-4.75,-4.62,s),mix(1.0,.92,s),mix(.95,.85,s)];G=[-2.0,mix(2.62,2.45,s),-.05];f=1.95;foc=3.1;ap=8;r=-.05;}
  if(n==10){P=[mix(-2.95,-2.65,s),mix(.80,.98,s),mix(1.45,1.95,s)];G=[mix(-4.25,-3.95,s),mix(.66,.86,s),-.1];f=2.3;foc=V.l(V.d(P,h.J[1]));ap=8;}
  let q=0;for(const[t0,a,d]of[[5.96,.03,9],[6.67,.075,8],[8.27,.10,7],[8.84,.075,7],[11.44,.03,9],[11.95,.05,5]])if(t>=t0)q+=a*Math.exp(-(t-t0)*d);const w=[4,7,8,8.24,9.62].length?.0035:0,am=n==1||n==7?.0012:.005;
  const nz=(s,o)=>Math.sin(t*s+o)+.6*Math.sin(t*s*1.9+o*2);P=V.a(P,[am*nz(1.3,1)+q*Math.sin(t*97)*.6,am*nz(1.7,2)+q*Math.sin(t*83+1),am*nz(1.1,3)]);G=V.a(G,[q*Math.sin(t*71+2)*.8,q*Math.sin(t*89)*.8,0]);r+=q*.25*Math.sin(t*61);return{P,G,f,r,foc,ap:ap*12,n};}
// ---- riscos, faiscas, poeira, cinza
const brilho=(X,Y,R,c,a)=>{if(R<.3||a<=0)return;const g=x.createRadialGradient(X,Y,0,X,Y,R);g.addColorStop(0,`rgba(${c},${a})`);g.addColorStop(.35,`rgba(${c},${a*.35})`);g.addColorStop(1,`rgba(${c},0)`);x.fillStyle=g;x.fillRect(X-R,Y-R,R*2,R*2);};
function rastro(fn,t,dur,c,al){const N=14,A=[],B=[];for(let i=0;i<=N;i++){const[p,q]=fn(t-dur*i/N);A.push(proj(p));B.push(proj(q));}if(A.some(p=>p[2]<.1)||B.some(p=>p[2]<.1))return;const F_=5;for(let i=0;i<N;i++)for(let k=0;k<F_;k++){const u=k/F_,w=(k+1)/F_,a=al*Math.pow(1-i/N,1.5)*Math.pow((k+.6)/F_,1.7),m=(q,z)=>[mix(A[q][0],B[q][0],z),mix(A[q][1],B[q][1],z)];x.fillStyle=`rgba(${c},${a})`;x.beginPath();x.moveTo(...m(i,u));x.lineTo(...m(i+1,u));x.lineTo(...m(i+1,w));x.lineTo(...m(i,w));x.fill();}}
const laminaEm=t=>{const s=boneco(HK,t,0).sw;return[V.a(s.o,V.m(s.d,.35)),V.a(s.o,V.m(s.d,.90))];};
const garraEm=(m,k)=>t=>{const b=boneco(VK,t,1),w=b.J[m],M=m==5?b.MR:b.ML,p=V.a(w,V.a(V.m(M[0],.20),V.m(M[2],(k-1)*.055)));return[p,V.a(p,V.m(M[2],.012))];};
const CONTATO=t=>{const s=boneco(HK,t,0).sw;return V.a(s.o,V.m(s.d,.48));};function efeitos(t){x.globalCompositeOperation='source-over';
  for(const[a,b]of[[5.90,6.16],[11.38,11.60]])if(t>a&&t<b)rastro(laminaEm,t,.085,'205,226,255',.34*(1-ss(b-.08,b,t)));
  for(const[a,b,m]of[[5.19,5.40,8],[5.56,5.76,5],[6.58,6.72,5],[6.58,6.72,8]])if(t>a&&t<b)for(let k=0;k<3;k++)rastro(garraEm(m,k),t,.08,'255,70,60',.55*(1-ss(b-.06,b,t)));
  const fa=(t0,n,o,v0,sd,c,vida,dir=[0,0,0],gr=6)=>{const d=t-t0;if(d<0||d>vida)return;for(let i=0;i<n;i++){const r=k=>rnd(sd+i*7.3+k*1.7),L=vida*(.35+.65*r(1));if(d>L)continue;const dv=[(r(2)*2-1)*v0+dir[0],(r(3)*1.6-.5)*v0+dir[1],(r(4)*2-1)*v0*.7+dir[2]],pos=q=>{const e=(1-Math.exp(-q*3.2))/3.2;return[o[0]+dv[0]*e,Math.max(.01,o[1]+dv[1]*e-gr*q*q*.5),o[2]+dv[2]*e];},p=proj(pos(d)),q=proj(pos(Math.max(0,d-.022)));if(p[2]<.1)continue;x.strokeStyle=`rgba(${c},${(1-d/L)*.95})`;x.lineWidth=Math.max(1,p[3]*.0045*(.5+r(5)));x.lineCap='round';x.beginPath();x.moveTo(q[0],q[1]);x.lineTo(p[0],p[1]);x.stroke();}};
  const cx=CONTATO(6.67);fa(6.67,70,cx,5.5,11,'255,214,150',.7);for(let k=0;k<9;k++)fa(7.05+k*.115+rnd(k)*.04,7,CONTATO(7.05+k*.115),2.2,40+k*20,'255,205,140',.35);
  fa(5.96,24,[-1.45,1.35,.05],3.6,300,'190,210,255',.4,[1.5,1.2,0]);
  const pq=(t0,o,n,v0,sd,vida,c='150,165,195')=>{const d=t-t0;if(d<0||d>vida)return;for(let i=0;i<n;i++){const r=k=>rnd(sd+i*5.1+k*2.3),e=(1-Math.exp(-d*3.5))/3.5,p=proj([o[0]+(r(1)*2-1)*v0*e,Math.max(.03,o[1]+r(2)*v0*.55*e),o[2]+(r(3)*2-1)*v0*.6*e]);if(p[2]>.2)brilho(p[0],p[1],p[3]*(.10+.34*e)*(.6+r(4)),c,.16*(1-d/vida)*Math.min(1,d*20));}};
  pq(4.80,[4.2,.05,0],16,3,500,.8);pq(5.21,[-1.1,.05,0],14,3,520,.8);pq(6.69,[-1.9,.05,0],16,3.4,540,.9);pq(8.29,[-2.3,.8,0],10,2.4,560,.6);pq(8.76,[-4.0,.05,0],20,4,580,1.1);pq(8.86,[-4.85,.6,0],22,3.6,600,1.3);pq(10.17,[-.55,.05,0],14,3,620,.8);
  fa(8.86,26,[-4.85,.85,0],3,640,'150,155,170',.9,[1,1.2,0],9);
  // poeira no ar
  const n=CAM.n,ou=uOuro(t);for(let i=0;i<70;i++){const r=k=>rnd(900+i*3.7+k*1.3),d=.8+r(1)*7,p=proj(V.a(CAM.P,V.a(V.m(V.n(V.d(CAM.G,CAM.P)),d),[(r(2)*2-1)*d*.9+Math.sin(t*.5+i)*.08,(r(3)*2-1)*d*.42+Math.sin(t*.35+i*2)*.06-t*.02,(r(4)*2-1)*d*.9])));if(p[2]>.3)brilho(p[0],p[1],Math.min(9,p[3]*.010+1),ou>.3?'255,196,120':'165,195,255',(.10+.25*r(5))*(.5+.5*Math.sin(t*1.3+i*4)));}
  // cinza e brasa
  if(t>12.0){const b=boneco(VK,Math.min(t,13.0),1);for(let i=0;i<420;i++){const r=k=>rnd(2000+i*4.9+k*1.9),t0=12.05+r(1)*1.15,d=(t-t0)*(t<13.3?.75:.9);if(d<0||d>3.2)continue;const j=[0,1,2,4,7,10,13,3,6][Math.floor(r(2)*9)],o=b.J[j],p=proj([o[0]+(r(3)-.5)*.3-d*(.75+r(4)*.9)*(d<1?1:1/Math.sqrt(d)),Math.max(.02,o[1]+(r(5)-.5)*.35+d*.35*(r(6)-.2)-d*d*.17+Math.sin(d*3+i)*.05),o[2]+(r(7)-.5)*.35+d*(r(8)-.5)*.9]);if(p[2]<.25)continue;const s=cl(p[3]*.007*(.5+r(9)),.8,9),br=Math.max(0,1-d*1.1),k=1-ss(2.2,3.2,d);x.save();x.translate(p[0],p[1]);x.rotate(d*4+i);if(br>.05){brilho(0,0,s*5,'255,140,40',br*.5);x.fillStyle=`rgba(255,${190*br+60|0},${90*br|0},${k})`;}else x.fillStyle=`rgba(${i%3?'28,22,22':'190,150,110'},${.8*k})`;x.fillRect(-s,-s*.35,s*2,s*.7);x.restore();}}
}
const uOuro=t=>ss(11.55,12.0,t);
function tex(u,t,i){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(u,i);}
function pass(p,f,set){gl.useProgram(p.p);gl.bindFramebuffer(gl.FRAMEBUFFER,f?f.f:null);gl.viewport(0,0,f?f.w:W,f?f.h:H);set(p.u);gl.drawArrays(gl.TRIANGLES,0,3);}
let AA=2;
function frame(t){
  const n=Math.floor(t*24+.01),rap=(t>4.68&&t<7.05)||(t>8.05&&t<9.0)||(t>10.05&&t<10.6)||(t>11.2&&t<13.3),a=rap?n/24:Math.floor(n/2)/12+1e-4;CAM=camera(t);
  const h=boneco(HK,a,0),v=boneco(VK,a,1),pn=(TCAPA=a,pano(a)),tr=t>7&&t<8.2?.006*Math.sin(t*83):0;for(const j of[4,5,7,8])h.J[j]=V.a(h.J[j],[tr,tr*.7,0]);
  const cor=9.2*Math.pow(cl((t-11.47)/.62),2.0),ou=uOuro(t),q=ss(12.0,13.25,t)*1.05,so=t>11.44?cl((t-11.44)*3):0;
  x.clearRect(0,0,W,H);efeitos(t);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,ot);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,oc);
  if(t>13.3)v.J=v.J.map(p=>V.a(p,[0,-50,0]));const fora=t>13.3?[0,-50,0]:[0,0,0];
  const JS=AA==1?[[0,0]]:[[.25,.25],[-.25,-.25]];
  JS.forEach((J,w)=>{gl.enable(gl.SCISSOR_TEST);if(w){gl.enable(gl.BLEND);gl.blendColor(0,0,0,1/(w+1));gl.blendFunc(gl.CONSTANT_ALPHA,gl.ONE_MINUS_CONSTANT_ALPHA);}for(let i=0;i<6;i++){gl.scissor(0,i*134*ESC|0,W,Math.ceil(134*ESC)+1);pass(S,F,u=>{const v3=(k,p)=>gl.uniform3f(u[k],...p),f1=(k,q)=>gl.uniform1f(u[k],q),m3=(k,m)=>gl.uniformMatrix3fv(u[k],false,m.flat(2));
    v3('uCP',CAM.P);v3('uCT',CAM.G);f1('uF',CAM.f);f1('uRl',CAM.r);f1('uOuro',ou);f1('uCor',cor);f1('uQ',q);f1('uT',t);f1('uSolto',so);gl.uniform1i(u.uZ,0);gl.uniform2f(u.uJt,...J);
    gl.uniform3fv(u.uJ,[...h.J,...v.J].flat());gl.uniform3fv(u.uCa,malha(pn.slice(0,4)).flat().map(p=>V.a(p,fora)).flat());gl.uniform3fv(u.uTa,pn.slice(4).flat(2));v3('uSw0',h.sw.o);v3('uSwD',h.sw.d);v3('uSwN',h.sw.n);
    m3('uHM',[h.HM,v.HM]);m3('uCM',[h.CM,v.CM]);m3('uMM',[h.MR,h.ML,v.MR,v.ML]);gl.uniform4fv(u.uFc,[h.q.ol,0,h.q.sb,0,v.q.ol,v.q.bo,v.q.sb,v.q.br]);gl.uniform4fv(u.uMa,[h.q.cr,h.q.cl,h.q.sr,h.q.sl,v.q.cr,v.q.cl,v.q.sr,v.q.sl]);gl.uniform2fv(u.uGz,[h.q.gx,h.q.gy,v.q.gx,v.q.gy]);});gl.flush();}gl.disable(gl.SCISSOR_TEST);gl.disable(gl.BLEND);});
  // borrao so quando a camera corre
  const c0=CAM,c1=camera(Math.max(CT[c0.n],t-1/24)),alvo=V.a(c0.P,V.m(V.n(V.d(c0.G,c0.P)),c0.foc)),A=proj(alvo);CAM=c1;const Bp=proj(alvo);CAM=c0;let mv=[(A[0]-Bp[0])/W*.55,-(A[1]-Bp[1])/H*.55];if(Math.hypot(...mv)<.006)mv=[0,0];const lim=.07/Math.max(.07,Math.hypot(...mv));
  pass(DF,F2,u=>{tex(u.uA,F.t,0);gl.uniform1f(u.uFoc,CAM.foc);gl.uniform1f(u.uAp,CAM.ap);gl.uniform2f(u.uMv,mv[0]*lim,mv[1]*lim);});
  let src=F2;LV.forEach(([a_,b],i)=>{pass(BL,b,u=>{tex(u.uA,src.t,0);gl.uniform2f(u.uD,1/a_.w,0);gl.uniform1f(u.uTh,i?0:.6);});pass(BL,a_,u=>{tex(u.uA,b.t,0);gl.uniform2f(u.uD,0,1/a_.h);gl.uniform1f(u.uTh,0);});src=a_;});
  const nq=t0=>n-Math.round(t0*24),imp=(nq(6.67)>=0&&nq(6.67)<2)||(nq(8.29)>=0&&nq(8.29)<2)?1:0;
  pass(PO,null,u=>{tex(u.uA,F2.t,0);LV.forEach((l,i)=>tex(u['uB'+(i+1)],l[0].t,i+1));tex(u.uOv,ot,5);gl.uniform1f(u.uT,t);gl.uniform1f(u.uOuro,ou);gl.uniform1f(u.uImp,imp);gl.uniform1f(u.uBlk,ss(-.05,.7,t)*(1-ss(14.7,14.98,t)));});
}
(async()=>{let c;try{c=await(await fetch('/cfg')).json();}catch(e){let s=performance.now();AA=1;(function l(){frame(((performance.now()-s)/1000)%FIM);requestAnimationFrame(l);})();return;}
  if(ERR){await fetch('/err',{method:'POST',body:ERR});return;}if(c.png){AA=c.aa||1;ESC=c.esc||.5;F=fbo(W*ESC|0,H*ESC|0);}const T0_=performance.now();
  try{const px=new Uint8Array(W*H*4);for(let i=0;i<c.times.length;i++){frame(c.times[i]);if(c.png){const b=await new Promise(r=>cv.toBlob(r,'image/png'));await fetch('/frame?i='+i,{method:'POST',body:b});}else{gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,px);await fetch('/frame?i='+i,{method:'POST',body:px});}}
  await fetch('/done',{method:'POST'});}catch(e){await fetch('/err',{method:'POST',body:String(e.stack||e)});}})();
