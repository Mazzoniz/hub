# Escultura por formas matematicas: cada peca e uma funcao de distancia, vira malha lisa, leve e colorida.
import numpy as np, json, sys
from skimage.measure import marching_cubes
import fast_simplification as fs
A=lambda *v: np.array(v,np.float32)
ln=lambda v: np.sqrt((v*v).sum(-1))
def smin(a,b,k):
    if k<=0: return np.minimum(a,b)
    h=np.clip(k-np.abs(a-b),0,None)/k; return np.minimum(a,b)-h*h*k*.25
def smax(a,b,k): return -smin(-a,-b,k)
def U(k,*fs_):
    def f(p):
        d=fs_[0](p)
        for g in fs_[1:]: d=smin(d,g(p),k)
        return d
    return f
def I(k,*fs_):
    def f(p):
        d=fs_[0](p)
        for g in fs_[1:]: d=smax(d,g(p),k)
        return d
    return f
neg=lambda f: (lambda p:-f(p))
off=lambda f,o: (lambda p:f(p)-o)
def rotm(rx=0,ry=0,rz=0):
    rx,ry,rz=np.radians([rx,ry,rz]); c,s=np.cos,np.sin
    X=np.array([[1,0,0],[0,c(rx),-s(rx)],[0,s(rx),c(rx)]]);Y=np.array([[c(ry),0,s(ry)],[0,1,0],[-s(ry),0,c(ry)]]);Z=np.array([[c(rz),-s(rz),0],[s(rz),c(rz),0],[0,0,1]])
    return (Z@Y@X).astype(np.float32)
def at(f,c,rx=0,ry=0,rz=0):
    R=rotm(rx,ry,rz); c=A(*c); return lambda p:f((p-c)@R)
def mir(f): return lambda p:f(np.stack([np.abs(p[...,0]),p[...,1],p[...,2]],-1))
def flip(f): return lambda p:f(p*A(-1,1,1))
def flatz(f,z0,s): # achata em z em torno de z0
    def g(p):
        q=p.copy(); q[...,2]=(q[...,2]-z0)*s; return f(q)/ (1+(s-1)*.35)
    return g
def ell(c,r):
    c=A(*c);r=A(*r)
    def f(p):
        q=(p-c)/r; a=ln(q); b=ln(q/r); return a*(a-1)/np.maximum(b,1e-6)
    return f
def cone(a,b,r1,r2):
    a=A(*a);b=A(*b);ba=b-a;L=(ba*ba).sum()
    def f(p):
        h=np.clip(((p-a)@ba)/L,0,1); return ln(p-a-h[...,None]*ba)-(r1+(r2-r1)*h)
    return f
def curve(P,n):
    P=np.array(P,float); Q=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]); out=[]
    for i in range(1,len(Q)-2):
        for t in np.linspace(0,1,n,endpoint=False):
            a,b,c,d=Q[i-1:i+3]; out.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    out.append(P[-1]); return np.array(out)
def tube(P,R,n=7):
    C=curve([list(a)+[r] for a,r in zip(P,R)],n); S=[cone(C[i][:3],C[i+1][:3],max(C[i][3],.004),max(C[i+1][3],.004)) for i in range(len(C)-1)]
    return U(0,*S)
def box(c,h,r):
    c=A(*c);h=A(*h)
    def f(p):
        q=np.abs(p-c)-h+r; return ln(np.maximum(q,0))+np.minimum(q.max(-1),0)-r
    return f
def torus(R,r,sy=1):
    def f(p):
        q=np.sqrt(p[...,0]**2+p[...,2]**2)-R; return np.sqrt(q*q+(p[...,1]/sy)**2)-r
    return f
# formas 2D (x,y)
def poly(V):
    V=np.array(V,np.float32)
    def f(x,y):
        d=np.full(x.shape,1e9,np.float32); s=np.ones(x.shape,np.float32)
        for i in range(len(V)):
            a=V[i];b=V[i-1];ex,ey=b-a;wx=x-a[0];wy=y-a[1];t=np.clip((wx*ex+wy*ey)/(ex*ex+ey*ey),0,1)
            d=np.minimum(d,(wx-ex*t)**2+(wy-ey*t)**2)
            c1=y>=a[1];c2=y<b[1];c3=ex*wy>ey*wx
            s=np.where((c1&c2&c3)|(~c1&~c2&~c3),-s,s)
        return s*np.sqrt(d)
    return f
def rnd(f2,r): return lambda x,y:f2(x,y)-r
def arc2(cx,cy,rx,ry,t,a0=10,a1=170,n=14,taper=0):
    a=np.radians(np.linspace(a0,a1,n)); P=np.stack([cx+rx*np.cos(a),cy+ry*np.sin(a)],1)
    w=t*(1-taper*np.abs(np.linspace(-1,1,n))**2)
    def f(x,y):
        d=np.full(x.shape,1e9,np.float32)
        for i in range(n-1):
            e=P[i+1]-P[i]; wx=x-P[i,0];wy=y-P[i,1];h=np.clip((wx*e[0]+wy*e[1])/(e@e),0,1)
            d=np.minimum(d,np.hypot(wx-e[0]*h,wy-e[1]*h)-(w[i]+(w[i+1]-w[i])*h))
        return d
    return f
def oval2(cx,cy,rx,ry,rot=0):
    c,s=np.cos(np.radians(rot)),np.sin(np.radians(rot))
    def f(x,y):
        u=(x-cx)*c+(y-cy)*s;v=-(x-cx)*s+(y-cy)*c
        a=np.hypot(u/rx,v/ry);b=np.hypot(u/rx**2,v/ry**2);return a*(a-1)/np.maximum(b,1e-6)
    return f
def rect2(cx,cy,hx,hy,r):
    def f(x,y):
        a=np.abs(x-cx)-hx+r;b=np.abs(y-cy)-hy+r;return np.hypot(np.maximum(a,0),np.maximum(b,0))+np.minimum(np.maximum(a,b),0)-r
    return f
def un2(*F): return lambda x,y:np.minimum.reduce([f(x,y) for f in F])
def mir2(f): return lambda x,y:f(np.abs(x),y)
def slab(f2,z0,t,k=.03): # chapa recortada, curvada por z0(x,y)
    zf=z0 if callable(z0) else (lambda x,y:z0)
    def f(p):
        x,y,z=p[...,0],p[...,1],p[...,2]; return smax(f2(x,y),np.abs(z-zf(x,y))*.9-t,k)
    return f
def decal(base,f2,t=.014,zmin=0,k=.016,sink=.02): # desenho colado na superficie, pela frente
    def f(p):
        b=base(p); d=smax(smax(f2(p[...,0],p[...,1]),b-t,k),-(b+sink),.002); return np.maximum(d,zmin-p[...,2])
    return f
def hexc(h): h=h.lstrip('#'); return np.array([int(h[i:i+2],16)/255 for i in (0,2,4)])
lin=lambda c: np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
def solid(h): c=hexc(h); return lambda p:np.tile(c,(len(p),1))
def grad(f,stops): # f(p)->t , stops [(t,hex)]
    T=[s[0] for s in stops];C=np.array([hexc(s[1]) for s in stops])
    return lambda p:np.stack([np.interp(f(p),T,C[:,i]) for i in range(3)],1)
ygrad=lambda *s: grad(lambda p:p[:,1],s)
def gnorm(f,p,e=.004):
    g=np.stack([f(p+A(*(e*(np.arange(3)==i))))-f(p-A(*(e*(np.arange(3)==i)))) for i in range(3)],-1)
    return g/np.maximum(ln(g)[:,None],1e-9), g
def mesh(f,N=84,tris=3000,lo=(-1.5,-.85,-1.1),hi=(1.5,2.5,1.1)):
    lo=np.array(lo);hi=np.array(hi);c=.04
    def G(lo,hi,h):
        ax=[np.arange(lo[i],hi[i]+h,h,dtype=np.float32) for i in range(3)]
        return ax,np.stack(np.meshgrid(*ax,indexing='ij'),-1)
    ax,g=G(lo,hi,c); m=f(g)<.05; w=np.argwhere(m)
    if not len(w): raise Exception('vazio')
    a=lo+w.min(0)*c-.03;b=lo+w.max(0)*c+.03
    h=max((b-a).max()/N,.003)
    ax,g=G(a,b,h); d=np.concatenate([f(s) for s in np.array_split(g,max(1,g.size//3000000),0)],0)
    v,t,_,_=marching_cubes(d,0,spacing=(h,)*3); v=(v+a).astype(np.float32); t=t[:,::-1]
    def proj(v,n):
        for _ in range(n):
            d=f(v); _,g=gnorm(f,v); g=g/.008; v=v-np.clip(d/np.maximum((g*g).sum(-1),.2),-h,h)[:,None]*g
        return v.astype(np.float32)
    v=proj(v,2)
    if len(t)>tris: v,t=fs.simplify(v,t.astype(np.int32),target_reduction=1-tris/len(t),agg=3); v=proj(v.astype(np.float32),1)
    n,_=gnorm(f,v); fn=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]])
    if (fn*n[t[:,0]]).sum()<0: t=t[:,::-1]; fn=-fn
    # onde a normal da forma e a da malha discordam (quinas), usa a da malha
    vn=np.zeros_like(v); [np.add.at(vn,t[:,i],fn) for i in range(3)]; vn/=np.maximum(ln(vn)[:,None],1e-12)
    bad=(vn*n).sum(1)<.6; n[bad]=vn[bad]
    return v,t,n
class Char:
    def __init__(s,name): s.name=name;s.parts=[];s.nodes={}
    def node(s,n,pivot): s.nodes[n]=list(map(float,pivot))
    def add(s,node,f,color,mat='pele',N=84,tris=3000,ao=True,solid_=True):
        s.parts.append(dict(node=node,f=f,color=solid(color) if isinstance(color,str) else color,mat=mat,N=N,tris=tris,ao=ao,occ=solid_))
    def build(s,out):
        J=dict(name=s.name,nodes=s.nodes,parts=[]);B=b'';tot=0
        occ=[q['f'] for q in s.parts if q['occ']]
        for q in s.parts:
            v,t,n=mesh(q['f'],q['N'],q['tris']); c=lin(q['color'](v))
            if q['ao']:
                o=np.zeros(len(v))
                for h,w in ((.05,.8),(.12,.6),(.25,.35)):
                    pp=(v+n*h).astype(np.float32); d=np.minimum.reduce([g(pp) for g in occ]); d=np.minimum(d,pp[:,1]+.0)
                    o+=w*np.clip((h-d)/h,0,1)
                a=np.clip(1-.5*o*float(q['ao']),.38,1)[:,None]; c=c*a**np.array([1,1.08,.92])
            piv=np.array(s.nodes[q['node']]); e=dict(node=q['node'],mat=q['mat'],nv=len(v),nt=len(t))
            for k,a in (('p',(v-piv).astype('<f4')),('n',n.astype('<f4')),('c',np.clip(c,0,1).astype('<f4')),('i',t.astype('<u4'))): e[k]=len(B); B+=a.tobytes()
            J['parts'].append(e); tot+=len(t)
        open(f'{out}/{s.name}.json','w').write(json.dumps(J)); open(f'{out}/{s.name}.bin','wb').write(B); print(s.name,tot,'faces',flush=True)
