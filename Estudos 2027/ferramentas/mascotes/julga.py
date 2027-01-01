import json,sys,numpy as np
n=sys.argv[1];d=json.load(open(f'outh/{n}.json'));b=open(f'outh/{n}.bin','rb').read();O=[]
for k,p in enumerate(d['parts']):
    if p['node'] in('olhoA','olhoD','olhoP','boca','faiscas') : continue
    V=np.frombuffer(b,np.float32,p['nv']*3,p['p']).reshape(-1,3)+np.array(d['nodes'][p['node']]);
    it=np.uint32 ;I=np.frombuffer(b,it,p['nt']*3,p['i'])
    O.append(dict(osso=p['node'],tipo='luz' if p['nt']<700 else 'pele',P=V[I].round(4).ravel().tolist(),cores=['#b0a898'],C=[0]*p['nt']))
json.dump(O,open(f'/tmp/{n}.json','w'));print(n,[(o['osso'],len(o['C'])) for o in O])
