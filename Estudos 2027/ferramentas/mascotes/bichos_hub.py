# Versoes articuladas para o HUB: patas, olhos e boca separados, mais os aderecos.
import inspect, bichos
from bichos import *
from kit import *
def troca(f,pares):
    s=inspect.getsource(f)
    for a,b in pares:
        assert a in s,a; s=s.replace(a,b)
    return s
ns=dict(vars(bichos))
VAZIO="lambda p:np.full(p.shape[:-1],9.,np.float32)"
def dedos(c,cor,mat='pele',e=1.): # tres dedos que fecham por cima do objeto; a palma fica atras
    def um(y): return tube([(.095*e,y,.02),(.112*e,y*1.04,.11),(.045*e,y,.182),(-.045*e,y*.9,.168)],[.046*e,.047*e,.045*e,.034*e])
    f=lambda p:np.minimum.reduce([um(y)(p) for y in (-.082*e,0,.082*e)])
    for n,m in (('dedosD',f),('dedosE',flip(f))): c.node(n,(0,0,0)); c.add(n,m,cor,mat,64,1200,.5,False)
def patas(c,ombro,pata,r1,r2,paw,pr,cor,cordedo,ux,uz):
    P=lambda dx:ell((paw[0]+dx,paw[1]-.012,paw[2]+pr[2]*.62),(pr[0]*.37,pr[1]*.72,pr[2]*.52)); k=pr[0]*.62
    A_=U(.008,U(.04,cone(ombro,pata,r1,r2),ell((paw[0],paw[1],paw[2]-.02),(pr[0]*.97,pr[1],pr[2]*.85))),P(-k),P(0),P(k)); g=lambda p:np.maximum(A_(p),-p[...,1])
    for n,m,s in (('bracoD',lambda f:f,1),('bracoE',flip,-1)):
        c.node(n,(s*ombro[0],ombro[1],ombro[2])); c.add(n,m(g),cor,'pele',96,2300,.3)
    dedos(c,cordedo)
def rosto(c,H,y,x,z,abre,fecha,lado_boca):
    for n in ('olhoA','olhoD'): c.node(n,(0,y,z))
    c.node('boca',(0,lado_boca,z))
# ---------- Nexo
s=troca(bichos.nexo,[("def nexo():","def nexoH():"),
 ("\n      mir(U(.04,cone((.165,.56,.18),(.18,.1,.29),.128,.12),ell((.18,.08,.33),(.13,.088,.155)))))",")"),
 ("    c.add('corpo',decal(body,mir2(un2(rect2(.145","    if 0: c.add('corpo',decal(body,mir2(un2(rect2(.145"),
 ("c.add('cabeca',decal(H,mir2(arc2(.262","c.node('olhoF',(0,1.235,.45)); c.add('olhoF',decal(H,mir2(arc2(.262"),
 ("return c","""
    patas(c,(.165,.56,.18),(.18,.1,.29),.128,.12,(.18,.08,.33),(.13,.088,.155),ygrad((0,'#4b4553'),(.9,K)),'#5a5363',(.145,.215),.3)
    c.node('olhoA',(0,1.235,.45)); c.add('olhoA',decal(H,mir2(oval2(.262,1.24,.078,.112)),.016,.1),'#ffdf9e','luz',110,900,False,False)
    c.add('olhoA',decal(off(H,.014),mir2(oval2(.25,1.235,.036,.078)),.008,.1,.008),'#1a161f','pele',110,600,False,False)
    c.add('olhoA',decal(off(H,.022),un2(oval2(-.272,1.275,.014,.02),oval2(.24,1.275,.014,.02)),.006,.1,.006),'#fffdf5','brilho',110,300,False,False)
    c.node('olhoD',(0,1.22,.45)); c.add('olhoD',decal(H,mir2(arc2(.262,1.265,.11,.06,.02,195,345)),.014,.1),'#e9c27f','luz',110,700,False,False)
    c.node('boca',(0,1.1,.5)); bo=lambda x,y:np.maximum(oval2(0,1.125,.085,.1)(x,y),y-1.125)
    c.add('boca',decal(H,rnd(bo,.008),.01,.2,.008),'#1b0f16','pele',60,400,False,False); c.add('boca',decal(off(H,.008),lambda x,y:np.maximum(bo(x,y)+.014,oval2(0,1.04,.05,.04)(x,y)),.008,.2,.006),'#e88a86','pele',60,260,False,False)
    return c""")])
s=s.replace("mir(ell((.37,.075,.2),(.12,.08,.16))),)","mir(ell((.37,.075,.2),(.12,.08,.16))))")
ns.update(patas=patas,dedos=dedos); exec(s,ns)
# ---------- Lume
s=troca(bichos.lume,[("def lume():","def lumeH():"),("Char('lume')","Char('lume')"),
 ("\n      mir(U(.04,cone((.125,.52,.16),(.14,.1,.26),.105,.1),ell((.14,.075,.3),(.11,.08,.14)))))",")"),
 ("    c.add('corpo',decal(body,mir2(un2(rect2(.11,","    if 0: c.add('corpo',decal(body,mir2(un2(rect2(.11,"),
 ("c.add('cabeca',decal(H,mir2(arc2(.245","c.node('olhoF',(0,1.19,.42)); c.add('olhoF',decal(H,mir2(arc2(.245"),
 ("return c","""
    patas(c,(.125,.52,.16),(.14,.1,.26),.105,.1,(.14,.075,.3),(.11,.08,.14),ygrad((0,'#fbdccf'),(.35,W),(1,W)),'#ffe6d6',(.11,.172),.28)
    c.node('olhoA',(0,1.19,.42)); c.add('olhoA',decal(H,mir2(oval2(.245,1.195,.06,.098)),.014,.1),'#1d1519','lustro',110,800,False,False)
    c.add('olhoA',decal(off(H,.012),un2(oval2(-.262,1.235,.02,.03),oval2(.228,1.235,.02,.03)),.008,.1,.008),'#fffaf3','brilho',110,300,False,False)
    c.node('olhoD',(0,1.18,.42)); c.add('olhoD',decal(H,mir2(arc2(.245,1.225,.1,.055,.016,195,345)),.012,.1),'#1d1519','lustro',110,700,False,False)
    c.node('boca',(0,1.07,.48)); bo=lambda x,y:np.maximum(oval2(0,1.095,.062,.075)(x,y),y-1.095)
    c.add('boca',decal(H,rnd(bo,.006),.01,.2,.008),'#5a2428','pele',60,400,False,False); c.add('boca',decal(off(H,.008),lambda x,y:np.maximum(bo(x,y)+.01,oval2(0,1.03,.04,.03)(x,y)),.008,.2,.006),'#f09a92','pele',60,260,False,False)
    return c""")])
s=s.replace("mir(ell((.33,.07,.2),(.11,.075,.15))),)","mir(ell((.33,.07,.2),(.11,.075,.15))))")
exec(s,ns)
# ---------- Byte de financas
s=troca(bichos.byte,[("def byte(fin=False):","def byteH(fin=True):"),("Char('byteF' if fin else 'byte')","Char('byte')"),
 ("c.add('cabeca',decal(scr,mir2(arc2(.24,1.29","c.node('olhoF',(0,1.31,.4)); c.add('olhoF',decal(scr,mir2(arc2(.24,1.29"),
 ("moeda(c,'bracoD',(.72,.5,.3),.2,(-6,8,-8))","c.node('moeda',(.735,.455,.225)); moeda(c,'moeda',(.735,.455,.225),.2,(-4,6,-8)); dedos(c,w,'plastico',.92); [q.update(occ=False) for q in c.parts if q['node']=='moeda']"),
 ("return c","""
    V='#5dffb4'
    c.node('olhoA',(0,1.31,.4)); c.add('olhoA',decal(scr,mir2(rect2(.24,1.32,.05,.09,.05)),.012,.1),V,'luz',110,800,False,False)
    c.node('olhoD',(0,1.31,.4)); c.add('olhoD',decal(scr,mir2(rect2(.24,1.3,.085,.02,.02)),.012,.1),V,'luz',110,600,False,False)
    ob=lambda x,y:rect2(0,0,.085,.018,.017)((np.abs(x)-.24)*.95-(y-1.405)*-.3,(np.abs(x)-.24)*.3+(y-1.405)*.95)
    c.node('olhoP',(0,1.31,.4)); c.add('olhoP',decal(scr,un2(ob,mir2(oval2(.235,1.27,.05,.075))),.012,.1),'#ffd15e','luz',110,900,False,False)
    return c""")])
exec(s,ns)
# ---------- aderecos, cada um na propria origem
def coisas():
    c=Char('coisas')
    def n(k,*L):
        c.node(k,(0,0,0))
        for f,cor,mat,N,t in L: c.add(k,f,cor,mat,N,t,False,False)
    lo=dict()
    capa=mir(at(box((.2,0,0),(.2,.27,.022),.02),(0,0,0),ry=-14)); fol=mir(at(box((.185,.01,-.035),(.178,.245,.028),.015),(0,0,0),ry=-14))
    fita=slab(rect2(.03,-.2,.014,.15,.004),.03,.006,.004)
    cruz=slab(un2(rect2(.2,.03,.016,.095,.008),rect2(.2,.055,.055,.016,.008)),lambda x,y:.022+.25*x,.014,.006)
    n('livro',(capa,'#a8323c','pele',90,1000),(fol,'#fff0d8','pele',90,700),(cruz,'#ffd27a','brilho',60,300),(fita,'#ffc94a','ouro',50,160))
    n('pagina',(slab(rect2(.18,.02,.175,.24,.01),lambda x,y:.25*x*(x-.35),.006,.004),'#fff6e6','pele',110,400))
    cxa=lambda k:U(.07,ell((0,-.27,0),(.25-k,.215-k,.3)),ell((0,.05,0),(.185-k,.165-k,.3)))
    cx=I(.022,cxa(0),lambda p:np.abs(p[...,2])-.075); tampo=lambda p:smax(cxa(.018)(p),np.abs(p[...,2]-.075)-.008,.006)
    br=box((0,.47,.055),(.04,.36,.024),.014); cab=box((0,.9,.045),(.066,.1,.024),.02); pe=box((0,.19,.088),(.04,.1,.014),.008)
    boca=slab(oval2(0,-.03,.07,.07),.082,.008,.004); aro=slab(lambda x,y:np.abs(np.hypot(x,y+.03)-.088)-.008,.083,.008,.003); cav=box((0,-.31,.09),(.1,.02,.014),.008)
    cor=slab(un2(*[rect2(x,.27,.0032,.58,.002) for x in (-.021,-.007,.007,.021)]),.108,.004,.002)
    trs=slab(un2(*[rect2(0,y,.04,.004,.002) for y in (.24,.31,.38,.45,.52,.59,.66,.73)]),.083,.005,.002)
    tar=mir(U(0,*[ell((.084,y,.045),(.024,.015,.015)) for y in (.84,.9,.96)]))
    n('violao',(cx,'#8f4a25','lustro',90,1500),(tampo,'#eda955','pele2',100,1400),(br,'#5b3222','lustro',80,300),(pe,'#5b3222','pele2',50,200),(cab,'#5b3222','lustro',50,300),(boca,'#35190f','brilho',50,260),(aro,'#8f4a25','brilho',60,500),(cav,'#4a2a1c','pele2',40,160),(trs,'#d9b98a','brilho',110,500),(cor,'#fff3d6','brilho',200,400),(tar,'#ffdf9e','pele2',60,400))
    vc=I(.03,U(.07,ell((0,-.17,0),(.155,.13,.3)),ell((0,.06,0),(.13,.12,.3))),lambda p:np.abs(p[...,2])-.05)
    vf=slab(mir2(arc2(.07,-.05,.022,.05,.006,90,270)),.05,.01,.004)
    n('violino',(vc,'#b5532e','lustro',90,1300),(box((0,.3,.03),(.022,.2,.018),.012),'#2b1a16','pele',60,260),(U(.02,ell((0,.52,.01),(.04,.045,.045)),cone((0,.46,.01),(0,.5,.01),.022,.03)),'#8a3d22','lustro',40,260),(vf,'#2b1410','brilho',60,260),(slab(un2(*[rect2(x,.1,.003,.36,.002) for x in (-.012,0,.012)]),.07,.004,.002),'#fff3d6','brilho',200,300))
    n('arco',(cone((-.42,0,0),(.42,0,0),.012,.01),'#6b3423','lustro',80,200),(slab(rect2(0,-.045,.4,.005,.003),0,.006,.003),'#fff3d6','brilho',160,200),(box((-.38,-.025,0),(.03,.03,.014),.008),'#241612','pele',40,160),(box((.41,-.02,0),(.012,.03,.012),.006),'#241612','pele',40,100))
    cx2=box((0,0,0),(.62,.05,.19),.035); bra=lambda p:smax(np.maximum(np.abs(((p[...,0]+.56)%.112)-.056)-.049,np.abs(p[...,0])-.559),np.maximum(np.abs(p[...,2]-.03)-.14,np.abs(p[...,1]-.055)-.02),.006)
    pre=U(0,*[box((x,.09,-.03),(.027,.022,.08),.01) for x in (-.448,-.336,-.112,0,.112,.336,.448)])
    n('teclado',(mir(U(0,cone((.46,-.03,-.1),(.5,-.3,.0),.022,.022),cone((.46,-.03,.1),(.5,-.3,.06),.022,.022))),'#57506e','plastico',100,400),(cx2,'#3b3650','plastico',90,500),(bra,'#fff8ee','plastico',150,1600),(pre,'#1b1724','plastico',110,900))
    ba=I(.01,at(torus(.6,.035),(0,1.27,.06),rx=90),lambda p:1.3-p[...,1]); cp=mir(lambda p:smax(np.hypot((p[...,1]-1.24),p[...,2]-.1)-.15,np.abs(p[...,0]-.62)-.07,.06))
    ac=mir(lambda p:smax(np.hypot((p[...,1]-1.24),p[...,2]-.1)-.085,np.abs(p[...,0]-.69)-.014,.01))
    n('fones',(ba,'#e7e0f5','plastico',110,900),(cp,'#ff8a4c','plastico',110,1000),(ac,'#fff3dc','plastico',110,400))
    si=I(.02,U(.04,cone((0,.1,0),(0,-.02,0),.12,.13),cone((0,-.04,0),(0,-.16,0),.13,.2)),lambda p:-.19-p[...,1]); aro=at(torus(.2,.022),(0,-.18,0))
    n('sino',(si,'#ffc94a','ouro',80,900),(aro,'#f0a930','ouro',80,700),(at(torus(.045,.018),(0,.27,0),rx=90),'#f0a930','ouro',50,400)); n('badalo',(U(.02,ell((0,-.24,0),(.05,.05,.05)),cone((0,0,0),(0,-.24,0),.01,.014)),'#9a5f1f','ouro',50,300))
    n('bandeira',(cone((0,0,0),(0,1.15,0),.022,.018),'#e8dcc8','pele',90,300),(ell((0,1.18,0),(.04,.04,.04)),'#ffc94a','ouro',40,200),(slab(rnd(poly([(.03,1.12),(.03,.68),(.62,.9)]),.012),lambda x,y:.045*np.sin(x*9),.014,.012),'#ffb03b','pele',90,500))
    bo=rnd(un2(rect2(0,.05,.25,.17,.13),poly([(-.13,-.08),(.03,-.1),(-.17,-.25)])),.01)
    hi=un2(rect2(-.085,.055,.02,.085,.012),rect2(.02,.055,.02,.085,.012),rect2(-.033,.055,.06,.017,.01),rect2(.105,.03,.02,.06,.012),oval2(.105,.125,.022,.022))
    n('balao',(slab(bo,0,.045,.04),'#fff6e6','plastico',80,900),(slab(hi,.05,.014,.008),'#3a3144','brilho',80,900))
    n('pincel',(cone((0,.1,0),(0,.62,0),.028,.022),'#b5532e','lustro',70,260),(cone((0,.06,0),(0,.13,0),.036,.034),'#ffc94a','ouro',40,160),(cone((0,-.11,0),(0,.05,0),.004,.045),'#1d1822','pele',50,300))
    T=[((-.26,.1),(.26,.12)),((0,.32),(.0,-.32)),((-.01,.09),(-.27,-.17)),((.01,.09),(.28,-.16))]
    for i,(a,b) in enumerate(T): n('traco%d'%(i+1),(cone((a[0],a[1],0),(b[0],b[1],0),.036,.028 if i<2 else .014),'#2b2333','brilho',70,260))
    for i,(cr,sy) in enumerate((('#f47a52',rect2(0,0,.05,.05,.05)),('#ffc94a',poly([(-.065,-.05),(.065,-.05),(0,.065)])),('#7fb0e8',rect2(0,0,.05,.05,.008)))):
        n('bloco%d'%(i+1),(box((0,0,0),(.13,.13,.13),.035),cr,'plastico',50,400),(slab(sy,.13,.012,.006),'#fff6e6','brilho',50,260))
    cabo=cone((0,-.13,0),(0,.3,0),.02,.02)
    oi=un2(lambda x,y:np.abs(np.hypot((x+.05)/.9,y-.03)-.066)-.021,rect2(.085,.005,.02,.06,.012),oval2(.085,.1,.022,.022))
    n('placa',(cabo,'#e0b98a','pele',80,260),(slab(rnd(rect2(0,.5,.2,.14,.09),.03),0,.032,.02),'#fff6e6','plastico',80,900),(slab(lambda x,y:hi(x/1.05,(y-.48)/1.05),.032,.014,.006),'#3a3144','brilho',90,900),(at(slab(lambda x,y:oi(x/1.05,(y-.48)/1.05),.032,.014,.006),(0,0,0),ry=180),'#c4502b','brilho',90,900))
    perna=U(0,cone((-.16,.9,-.03),(-.24,0,.05),.02,.02),cone((.16,.9,-.03),(.24,0,.05),.02,.02),cone((0,.9,-.04),(0,0,-.34),.02,.02))
    n('cavalete',(perna,'#b9835a','pele',90,500),(box((0,.62,0),(.29,.29,.022),.012),'#fff3dc','pele',90,500),(box((0,.31,.03),(.3,.022,.05),.012),'#b9835a','pele',70,200))
    fr=U(0,mir(box((.46,.34,0),(.03,.34,.05),.018)),box((0,.66,0),(.49,.03,.05),.018),box((0,.03,0),(.49,.035,.09),.018)); va=U(0,*[cone((-.45,y,0),(.45,y,0),.009,.009) for y in (.19,.35,.51)])
    n('abaco',(fr,'#b0703f','lustro',110,1100),(va,'#e9dcc4','brilho',110,300))
    for i,(cr,y) in enumerate((('#f47a52',.51),('#ffc94a',.35),('#58b8a6',.19))):
        n('conta%d'%(i+1),(U(0,*[ell((-.36+k*.1,y,0),(.05,.066,.066)) for k in range(3)]),cr,'plastico',90,800)); n('fixa%d'%(i+1),(U(0,*[ell((.36-k*.1,y,0),(.05,.066,.066)) for k in range(2)]),cr,'plastico',90,600))
    R=.036
    n('mais',(slab(un2(rect2(0,0,.13,R,.02),rect2(0,0,R,.13,.02)),0,.035,.025),'#ffc94a','plastico',60,500)); n('menos',(slab(rect2(0,0,.13,R,.02),0,.035,.025),'#7fd6c2','plastico',60,300))
    n('vezes',(at(slab(un2(rect2(0,0,.13,R,.02),rect2(0,0,R,.13,.02)),0,.035,.025),(0,0,0),rz=45),'#ff8a66','plastico',60,500)); n('dividir',(slab(un2(rect2(0,0,.13,.03,.02),oval2(0,.1,.036,.036),oval2(0,-.1,.036,.036)),0,.035,.02),'#c7a6ff','plastico',60,500))
    a=np.pi/2; P=[(np.cos(a+i*np.pi/5)*(.2 if i%2==0 else .1),np.sin(a+i*np.pi/5)*(.2 if i%2==0 else .1)) for i in range(10)]
    n('estrela',(slab(rnd(poly(P),.022),0,.05,.05),'#ffc94a','ouro',70,700))
    zg=poly([(-.17,.42),(.17,.42),(.17,-.4),(.113,-.44),(.057,-.4),(0,-.44),(-.057,-.4),(-.113,-.44),(-.17,-.4)]); zc=lambda x,y:.05*np.sin(y*4)
    li=un2(*[rect2(-.03-.02*(i%3),.3-i*.085,.09-.02*(i%3),.011,.008) for i in range(6)],*[rect2(.115,.3-i*.085,.025,.011,.008) for i in range(6)])
    n('nota',(slab(zg,zc,.01,.006),'#fffaf0','pele',110,700),(slab(li,lambda x,y:zc(x,y)+.014,.005,.003),'#8d86a0','brilho',140,900),(slab(rect2(0,-.28,.13,.018,.01),lambda x,y:zc(x,y)+.014,.005,.003),'#2fa878','brilho',80,200))
    return c
JOBS=dict(nexo=lambda:ns['nexoH'](),lume=lambda:ns['lumeH'](),byte=lambda:ns['byteH'](),coisas=coisas)
def go(n): JOBS[n]().build('outh')
if __name__=='__main__':
    with Pool(4) as p: p.map(go,sys.argv[1:] or list(JOBS),1)
