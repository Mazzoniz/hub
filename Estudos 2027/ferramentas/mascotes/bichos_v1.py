from kit import *
from multiprocessing import Pool
ground=lambda p:-p[...,1]+.0
def ears(base,mid,tip,rs,fl,zc,scoop=.055,fwd=.10,inner=.72):
    E=flatz(tube([base,mid,tip],rs),zc,fl)
    sh=lambda q,k:(q[0]*1.0,q[1]+k,zc)
    S=flatz(tube([sh(base,.06),sh(mid,.0),sh(tip,-.13)],[rs[0]*inner,rs[1]*inner,.02]),zc+fwd,fl*.8)
    shell=I(.03,E,neg(S)); pad=I(.01,off(E,-.006),off(S,.012),neg(off(S,-.016)))
    return shell,pad,S
def sparks(c,node,L,color):
    c.node(node,(0,0,0))
    for a,b,r in L: c.add(node,cone(a,b,r,r*.72),color,'brilho',40,160,False,False)

def nexo():
    c=Char('nexo'); c.node('corpo',(0,0,0));c.node('cabeca',(0,.88,0));c.node('orelhaE',(-.5,1.5,0));c.node('orelhaD',(.5,1.5,0));c.node('rabo',(-.2,.15,-.3))
    K='#48434e'
    body=I(.03,U(.05,U(.14,ell((0,.42,-.08),(.43,.45,.42)),ell((0,.64,.02),(.33,.34,.31))),mir(ell((.33,.24,-.02),(.21,.26,.32))),
      mir(U(.05,cone((.17,.52,.22),(.19,.12,.32),.13,.125),ell((.19,.09,.38),(.14,.095,.17))) )),ground)
    c.add('corpo',body,ygrad((0,'#3a3640'),(.9,K)),'pele',110,5200)
    toe=mir2(un2(rect2(.15,.06,.007,.045,.007),rect2(.235,.06,.007,.045,.007)))
    c.add('corpo',decal(body,toe,.004,.45,.004),'#15121a','pele',110,500,False,False)
    H=U(.12,ell((0,1.27,.03),(.79,.47,.62)),ell((0,1.17,.06),(.74,.36,.58)))
    op=lambda p: np.maximum(oval2(0,1.2,.605,.355)(p[...,0],p[...,1]),.05-p[...,2])
    c.add('cabeca',I(.05,off(H,.035),neg(op)),ygrad((.8,'#3f3b46'),(1.7,'#514b58')),'pele',110,4200)
    c.add('cabeca',off(H,-.012),'#2d2a31','pele',90,2200)
    c.add('cabeca',decal(off(H,-.012),mir2(arc2(.335,1.165,.145,.115,.032,12,168)),.02,.1),'#ffdf9e','luz',120,1000,False,False)
    c.add('cabeca',decal(off(H,-.012),oval2(0,1.135,.04,.016),.01,.1),'#08070a','pele',60,200,False,False)
    sh,pad,_=ears((.45,1.5,0),(.55,1.74,-.01),(.68,2.08,-.02),[.34,.25,.04],2.1,0,inner=.8)
    for n,m in (('orelhaD',lambda f:f),('orelhaE',flip)):
        c.add(n,m(sh),K,'pele',80,1700); c.add(n,m(pad),ygrad((1.45,'#ffd3a4'),(1.95,'#ffeac4')),'pele',90,900,.35,False)
    z0=lambda x,y:.5-.75*x*x+.10*(.9-y)
    sc=U(.05,I(.03,ell((0,.84,.02),(.54,.2,.47)),lambda p:np.abs(p[...,1]-.84)-.11),slab(rnd(poly([(-.45,.9),(.45,.9),(.0,.47)]),.03),z0,.022))
    c.add('corpo',sc,ygrad((.45,'#5d5664'),(.95,'#4b4552')),'pele',110,2600)
    c.add('corpo',flatz(tube([(-.36,.86,.12),(-.62,.9,.1),(-.9,.99,.04)],[.1,.085,.012]),.08,2),'#5d5664','pele',70,700)
    tri=slab(rnd(poly([(-.1,.76),(.1,.76),(0,.625)]),.014),lambda x,y:z0(x,y)+.03,.016,.012)
    c.add('corpo',tri,'#ffd98a','luz',60,300,False,False)
    T=[(-.18,.17,-.33),(-.6,.12,-.36),(-.94,.2,-.24),(-1.02,.46,-.14),(-.9,.66,-.1)]
    c.add('rabo',tube(T,[.1,.1,.1,.095,.06]),'#433e49','pele',100,1600)
    c.add('rabo',U(.08,ell((-.9,.66,-.1),(.175,.17,.165)),tube([(-.95,.62,-.11),(-1.04,.5,-.14),(-1.045,.34,-.18)],[.14,.11,.03])),ygrad((.35,'#f6c27a'),(.75,'#ffe2a6')),'luz',70,1100,False,False)
    sparks(c,'faiscas',[((-1.16,1.3,.1),(-1.3,1.37,.1),.032),((-1.14,1.16,.1),(-1.27,1.1,.1),.03)],'#ffac55'); return c

def pingo():
    c=Char('pingo'); c.node('corpo',(0,0,0)); c.node('gota1',(.4,2.02,0)); c.node('gota2',(.57,1.78,0))
    B=I(.05,U(.22,ell((0,1.03,0),(.55,.56,.5)),ell((0,.64,0),(.68,.5,.58)),ell((-.58,.42,.0),(.38,.32,.42)),ell((.58,.42,.0),(.38,.32,.42)),ell((0,.3,.1),(.72,.28,.58))),lambda p:.07-p[...,1])
    feet=I(.03,U(.06,ell((-.62,.06,.22),(.28,.09,.24)),ell((.6,.06,.22),(.28,.09,.24)),ell((0,.04,.1),(.66,.07,.52))),ground)
    Q=U(.07,B,feet); col=ygrad((0,'#a9bcff'),(.35,'#8fa4ff'),(.9,'#86aeff'),(1.6,'#9fcbff'))
    c.add('corpo',Q,col,'gelatina',120,7000)
    eye=un2(mir2(oval2(.275,.9,.062,.155,0)),oval2(0,.9,.036,.07))
    c.add('corpo',decal(Q,eye,.014,.05),'#10131f','lustro',120,1000,False,False)
    c.add('corpo',decal(Q,un2(oval2(-.27,1.31,.062,.12,-34),oval2(.2,1.43,.018,.045,48),oval2(.62,.6,.05,.1,15)),.01,.05),'#cfe6ff','brilho',120,800,False,False)
    c.add('gota1',at(U(.06,ell((0,0,0),(.1,.13,.1)),ell((.01,.07,0),(.07,.1,.07))),(.4,2.02,0),rz=-22),ygrad((1.85,'#7ba3ff'),(2.15,'#a8d4ff')),'gelatina',50,500,False,False)
    c.add('gota2',at(ell((0,0,0),(.07,.05,.05)),(.57,1.78,0),rz=20),'#7fb0ff','gelatina',40,240,False,False)
    sparks(c,'faiscas',[((-.83,1.42,.1),(-.93,1.55,.1),.035),((-.9,1.27,.1),(-1.04,1.29,.1),.032)],'#8fc1ff'); return c

def lume():
    c=Char('lume'); c.node('corpo',(0,0,0));c.node('cabeca',(0,.84,0));c.node('orelhaE',(-.34,1.4,0));c.node('orelhaD',(.34,1.4,0));c.node('rabo',(.2,.16,-.25))
    W='#ffe9d3'
    body=I(.03,U(.045,U(.12,ell((0,.54,.0),(.28,.36,.26)),ell((0,.28,-.08),(.37,.29,.36))),mir(ell((.27,.2,-.0),(.17,.2,.26))),mir(ell((.33,.07,.2),(.11,.075,.15))),
      mir(U(.04,cone((.125,.52,.16),(.14,.1,.26),.105,.1),ell((.14,.075,.3),(.11,.08,.14))))),ground)
    c.add('corpo',body,ygrad((0,'#fbdccf'),(.35,W),(1,W)),'pele',110,5200)
    c.add('corpo',decal(body,mir2(un2(rect2(.11,.05,.006,.035,.006),rect2(.172,.05,.006,.035,.006))),.004,.33,.004),'#b9827a','pele',90,400,False,False)
    H=U(.1,ell((0,1.2,.02),(.55,.41,.47)),ell((0,1.1,.36),(.2,.145,.19)),
      mir(U(.05,cone((.36,1.14,.04),(.72,1.19,-.06),.19,.012),cone((.34,1.05,.05),(.67,1.02,-.03),.17,.012),cone((.28,.98,.06),(.54,.87,0),.14,.012))))
    H=U(.05,H,cone((0,1.55,.05),(-.03,1.76,.03),.07,.006),cone((.05,1.55,.05),(.1,1.69,.04),.055,.006))
    c.add('cabeca',H,ygrad((.85,'#fde0d4'),(1.1,W),(1.7,'#ffefdd')),'pele',130,5600)
    c.add('cabeca',decal(H,mir2(arc2(.245,1.19,.1,.085,.021,12,168,taper=.35)),.012,.1),'#1d1519','lustro',110,900,False,False)
    c.add('cabeca',U(.02,ell((0,1.165,.545),(.042,.026,.03))),'#c4736f','lustro',40,300,False,False)
    sh,pad,S=ears((.34,1.42,0),(.53,1.7,-.0),(.68,2.14,-.03),[.24,.285,.035],2.3,0,inner=.82)
    earc=lambda p:grad(lambda q:q[:,1]-.25*(np.abs(q[:,0])-.55),[(1.9,W),(1.93,'#ff8a62'),(2.1,'#fb7a50')])(p)
    dk=lambda p:np.maximum(off(pad,.01)(p),poly([(.2,1.3),(.62,1.38),(.56,1.52),(.6,1.66),(.5,1.58),(.44,1.74),(.38,1.58),(.28,1.6)])(p[...,0],p[...,1]))
    for n,m in (('orelhaD',lambda f:f),('orelhaE',flip)):
        c.add(n,m(sh),earc,'pele',80,1900); c.add(n,m(pad),ygrad((1.4,'#f4795a'),(1.95,'#ff9670')),'pele',90,900,.35,False); c.add(n,m(dk),'#cf5f58','pele',90,500,False,False)
    z0=lambda x,y:.335-.75*x*x+.17*(.82-y)
    fold=lambda p:.008*np.sin(p[...,0]*26+p[...,1]*9)
    ring=I(.03,ell((0,.82,.01),(.385,.18,.35)),lambda p:np.abs(p[...,1]-.82)-.095)
    c.add('corpo',U(.05,lambda p:ring(p)+fold(p),slab(rnd(poly([(-.33,.88),(.33,.88),(.0,.47)]),.025),z0,.022)),ygrad((.45,'#f5705a'),(.72,'#ec6350'),(.92,'#cb4a44')),'pele',110,2600)
    TP=[(.18,.17,-.27),(.6,.24,-.4),(.98,.46,-.4),(1.02,.82,-.36),(.76,1.06,-.32)]
    T=U(.06,tube(TP,[.09,.26,.37,.31,.1]),cone((.84,1.05,-.33),(1.2,1.25,-.3),.17,.008))
    c.add('rabo',T,ygrad((0,'#f2714f'),(.6,'#ff8a60'),(1.1,'#ff9c70')),'pele',110,3200)
    zig=poly([(.3,-.1),(1.3,-.1),(1.25,.38),(1.13,.5),(1.08,.4),(.99,.62),(.9,.42),(.81,.7),(.72,.47),(.62,.66),(.56,.4),(.3,.5)])
    c.add('rabo',lambda p:np.maximum(off(T,.006)(p),np.maximum(-off(T,-.02)(p),zig(p[...,0],p[...,1]))),'#bd5560','pele',140,2200,True,False)
    sparks(c,'faiscas',[((.95,1.48,.1),(1.05,1.62,.1),.032),((1.0,1.35,.1),(1.15,1.36,.1),.03)],'#ff7a52'); return c

def zuzu():
    c=Char('zuzu'); c.node('corpo',(0,.8,0)); c.node('aureola',(-.2,1.84,0)); c.node('estrela1',(.66,1.66,0)); c.node('estrela2',(.9,1.24,0)); c.node('pedaco1',(.76,.7,0)); c.node('pedaco2',(-1.0,1.42,0))
    G=U(.16,ell((0,1.18,0),(.62,.47,.5)),tube([(.02,1.0,0),(-.16,.74,-.03),(-.34,.46,-.06),(-.4,.24,-.06),(-.22,.03,-.02)],[.42,.38,.24,.13,.012]))
    G=U(.1,G,tube([(-.38,.86,0),(-.68,.72,0),(-.86,.62,.02),(-.93,.42,.04)],[.24,.17,.1,.01]),tube([(-.36,.36,-.05),(-.16,.26,.02),(.1,.36,.06)],[.14,.075,.008]))
    G=U(.06,G,tube([(-.48,.5,-.05),(-.64,.38,-.05),(-.62,.2,-.04)],[.13,.08,.008]))
    wob=lambda p:p[:,1]+.16*p[:,0]+.03*np.sin(p[:,0]*9)
    c.add('corpo',G,grad(wob,[(0,'#a58ae6'),(.55,'#c4b0f2'),(.78,'#d6c9f7'),(.86,'#efe8fd'),(1.6,'#fbf8ff')]),'fantasma',130,6500)
    c.add('corpo',decal(G,mir2(arc2(.25,1.09,.11,.085,.044,0,180,taper=.5)),.014,.1),'#1f1930','lustro',120,1000,False,False)
    sm=lambda x,y:np.maximum(oval2(0,1.105,.062,.052)(x,y),y-1.105)
    c.add('corpo',decal(G,rnd(sm,.006),.01,.1,.008),'#33264d','lustro',60,300,False,False)
    c.add('aureola',at(torus(.32,.062,.75),(-.2,1.84,0),rx=26,rz=17),'#c9a8f4','brilho',80,1600,False,False)
    def star(r): return lambda x,y:(np.sqrt(np.abs(x)+1e-4)+np.sqrt(np.abs(y)+1e-4)-np.sqrt(r))*.22
    for n,(x,y),r in (('estrela1',(.66,1.66),.15),('estrela2',(.9,1.24),.13)):
        c.add(n,slab(lambda a,b,x=x,y=y,r=r:star(r)(a-x,b-y),0,.02,.02),'#cdb3ff','brilho',80,300,False,False)
    c.add('pedaco1',at(ell((0,0,0),(.085,.045,.04)),(.76,.7,0),rz=35),'#bb9cf0','brilho',40,200,False,False)
    c.add('pedaco2',at(ell((0,0,0),(.19,.1,.07)),(-1.0,1.42,0),rz=-40),'#dccff8','brilho',40,200,False,False); return c

def baku():
    c=Char('baku'); c.node('corpo',(0,0,0));c.node('cabeca',(0,.98,0));c.node('asaE',(-.25,.72,-.25));c.node('asaD',(.25,.72,-.25));c.node('rabo',(0,.2,-.3))
    P='#65527a'
    tr=U(.14,ell((0,.68,0),(.285,.46,.27)),ell((0,.32,-.05),(.4,.33,.37)))
    body=I(.03,U(.045,tr,mir(ell((.31,.25,.02),(.19,.25,.28))),mir(ell((.33,.08,.27),(.135,.09,.19))),mir(U(.04,cone((.2,.52,.13),(.185,.1,.27),.095,.09),ell((.185,.07,.32),(.105,.075,.13))))),ground)
    c.add('corpo',body,ygrad((0,'#534268'),(1,P)),'pele',110,5600)
    bel=poly([(-.15,1.1),(.15,1.1),(.165,.8),(.15,.55),(.1,.3),(0,.1),(-.1,.3),(-.15,.55),(-.165,.8)])
    c.add('corpo',decal(tr,bel,.03,.05,.02),ygrad((.1,'#e3bcc8'),(.8,'#f2d2d6'),(.97,'#c79bb0')),'pele',110,1500)
    c.add('corpo',decal(off(tr,.03),lambda x,y:np.maximum(bel(x,y)+.03,np.minimum.reduce([np.abs(y-h-.25*x*x) for h in (.34,.48,.62,.76)])-.004),.003,.05,.003),'#c795a8','pele',120,700,False,False)
    H=U(.14,ell((0,1.4,-.02),(.53,.45,.48)),ell((0,1.24,.36),(.33,.245,.3)))
    H=U(.05,H,mir(U(.04,cone((.38,1.25,-.02),(.76,1.22,-.14),.15,.008),cone((.33,1.13,0),(.62,1.02,-.1),.13,.008))),
        cone((0,1.78,.02),(-.05,1.96,-.18),.11,.01),cone((0,1.76,-.16),(0,1.88,-.38),.11,.01),cone((0,1.62,-.3),(0,1.68,-.55),.11,.01))
    c.add('cabeca',H,ygrad((.95,'#54436a'),(1.3,P),(1.85,'#715d88')),'pele',130,5600)
    fin=mir(flatz(tube([(.42,1.43,-.1),(.66,1.53,-.16),(.94,1.6,-.24)],[.11,.125,.01]),-.16,2.4)); c.add('cabeca',fin,P,'pele',110,1500)
    finin=mir(flatz(tube([(.52,1.46,-.1),(.66,1.52,-.11),(.84,1.57,-.16)],[.05,.075,.008]),-.115,2.2)); c.add('cabeca',finin,'#9069ae','pele',110,800,True,False)
    hc=ygrad((1.7,'#c795b2'),(1.84,'#dbb0c6'),(2.15,'#f0cbd8'))
    c.add('cabeca',mir(tube([(.27,1.72,-.04),(.38,1.93,-.06),(.47,2.06,-.1),(.5,2.2,-.18)],[.155,.118,.075,.012])),hc,'pele',120,2400)
    def lado(f2,o,t): # desenha de lado, a 27 graus, para o olho nao escorrer para o focinho
        k,w=np.cos(np.radians(27)),np.sin(np.radians(27))
        def f(p):
            x=np.abs(p[...,0]);u=x*k-p[...,2]*w;v=x*w+p[...,2]*k;b=H(p)-o
            return np.maximum(np.maximum(smax(f2(u,p[...,1]),b-t,.014),-(b+.02)),.05-v)
        return f
    c.add('cabeca',lado(oval2(.135,1.385,.11,.165,-3),0,.016),'#0d0a13','lustro',120,1300,False,False)
    c.add('cabeca',lado(oval2(.175,1.435,.04,.074),.014,.008),'#fff8fb','brilho',120,500,False,False)
    c.add('cabeca',decal(H,mir2(oval2(.1,1.33,.022,.032,-25)),.004,.3,.004),'#1a1224','pele',70,260,False,False)
    c.add('cabeca',decal(H,un2(arc2(.03,1.62,.55,.49,.009,250,287,18)),.005,.2,.005),'#1f152c','pele',110,500,False,False)
    c.add('rabo',U(.05,tube([(0,.2,-.3),(-.38,.14,-.5),(-.72,.11,-.3),(-.72,.13,.02)],[.2,.15,.11,.03]),cone((-.66,.16,-.42),(-.76,.3,-.46),.06,.006),cone((-.73,.16,-.22),(-.84,.28,-.22),.05,.006)),P,'pele',100,2000)
    zw=lambda x,y:-.3-.22*(np.abs(x)-.25)
    a,b,d,e=(.2,.7),(.62,1.1),(1.1,.78),(.74,.62)
    M=slab(poly([a,(.36,.93),b,(.9,1.04),d,(.96,.8),(.84,.78),e,(.66,.7),(.55,.68),(.46,.56),(.32,.62)]),zw,.012,.012)
    z=lambda q:(q[0],q[1],zw(q[0],0))
    F=U(.03,tube([z(a),z((.37,.94)),z(b),z((.92,1.03)),z(d)],[.065,.055,.05,.038,.008]),tube([z(b),z((.72,.9)),z(e)],[.04,.03,.007]),tube([z(b),z((.54,.86)),z((.46,.55))],[.036,.027,.007]),cone(z(b),(.6,1.22,-.38),.04,.006))
    for n,m in (('asaD',lambda f:f),('asaE',flip)): c.add(n,m(F),P,'pele',110,2000); c.add(n,m(M),grad(lambda p:p[:,1],[(.6,'#f2cdd3'),(1.1,'#c595b5')]),'pele',150,1000,True,False)
    sparks(c,'faiscas',[((.78,1.72,.2),(.87,1.87,.2),.032),((.86,1.6,.2),(1.0,1.64,.2),.03)],'#b768d8'); return c

def byte():
    c=Char('byte'); c.node('corpo',(0,0,0));c.node('cabeca',(0,.9,0));c.node('bracoE',(-.34,.74,0));c.node('bracoD',(.34,.74,0));c.node('antena',(0,1.7,0))
    W='#e6e0f4'; w=ygrad((0,'#cfc5ea'),(.5,W),(1.8,'#f4f0fc'))
    def tap(p):
        q=p.copy(); k=1+.28*np.clip((p[...,1]-.1)/.8,0,1); q[...,0]*=k; q[...,2]*=k; return box((0,.47,0),(.42,.4,.35),.2)(q)*.8
    gro=slab(lambda x,y:np.abs(y-.235)-.006,0,2,.004)
    c.add('corpo',I(.02,tap,neg(gro)),w,'plastico',100,3200)
    c.add('corpo',cone((0,.8,0),(0,1.0,0),.17,.17),'#4b4462','plastico',50,500)
    sq=rect2(0,.57,.095,.095,.03); c.add('corpo',decal(tap,rect2(0,.57,.118,.118,.045),.014,.05),'#6fb6e6','plastico',60,500,False,False)
    c.add('corpo',decal(tap,sq,.026,.05),'#9af4ff','luz',60,400,False,False)
    HB=box((0,1.32,0),(.63,.42,.47),.345); s2=rect2(0,1.315,.53,.31,.2)
    cut=lambda p:np.maximum(s2(p[...,0],p[...,1]),.12-p[...,2])
    c.add('cabeca',I(.045,HB,neg(lambda p:np.maximum(cut(p),-(HB(p)+.05)))),w,'plastico',120,5200)
    scr=off(HB,-.03); c.add('cabeca',decal(scr,rnd(s2,.02),.0,.1,.01,.05),'#0a1020','vidro',120,2200,False,False)
    c.add('cabeca',decal(scr,mir2(arc2(.24,1.29,.1,.1,.0235,5,175)),.012,.1),'#62ecff','luz',120,1000,False,False)
    pod=mir(lambda p:smax(np.hypot((p[...,1]-1.3)/1.12,p[...,2])-.215,np.abs(p[...,0]-.665)-.075,.07)); c.add('cabeca',pod,w,'plastico',120,1900)
    pin=mir(lambda p:smax(np.hypot((p[...,1]-1.3)/1.12,p[...,2])-.13,np.abs(p[...,0]-.735)-.016,.02)); c.add('cabeca',pin,'#b3a6dd','plastico',120,700)
    c.add('antena',U(.02,cone((0,1.68,0),(0,1.9,0),.022,.02),cone((0,1.715,0),(0,1.74,0),.06,.045)),'#9c8fc9','plastico',50,500)
    c.add('antena',ell((0,1.97,0),(.088,.092,.088)),w,'plastico',40,600)
    for n,m in (('bracoD',lambda f:f),('bracoE',flip)):
        c.add(n,m(tube([(.35,.74,0),(.5,.6,.04),(.63,.42,.1)],[.1,.135,.15])),w,'plastico',60,1100)
    R=(-14,24,0)
    ft=mir(at(lambda p:smax(np.hypot(p[...,0],p[...,1])-.205,np.abs(p[...,2])-.17,.16),(.36,.205,.3),*R)); c.add('corpo',ft,w,'plastico',110,3000)
    c.add('corpo',mir(at(lambda p:smax(np.hypot(p[...,0]/.94,p[...,1]/1.06)-.135,np.abs(p[...,2]-.155)-.022,.02),(.36,.205,.3),*R)),'#2b2740','plastico',110,1200,True,False)
    sparks(c,'faiscas',[((-.86,1.66,.1),(-.97,1.79,.1),.034),((-.93,1.52,.1),(-1.07,1.53,.1),.032)],'#7fe3f5'); return c
ALL=dict(nexo=nexo,pingo=pingo,lume=lume,zuzu=zuzu,baku=baku,byte=byte)
def go(n): ALL[n]().build('out')
if __name__=='__main__':
    with Pool(4) as p: p.map(go,sys.argv[1:] or list(ALL),1)
