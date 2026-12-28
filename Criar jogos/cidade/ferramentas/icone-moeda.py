import os
from PIL import Image; import numpy as np
B,P=[np.asarray(Image.open(f'/tmp/zc-{n}.png').convert('RGB')).astype(int) for n in 'bp']
print(B[4,4],P[4,4]); base=P[4,4]; bg=(B[4,4]-base).mean()
a=np.clip(1-(B-P).mean(2)/bg,0,1)
rgb=np.clip((P-base*(1-a[...,None]))/np.maximum(a,.02)[...,None],0,255)
im=Image.fromarray(np.dstack([rgb,a*255]).astype('uint8'),'RGBA'); bb=im.getchannel('A').point(lambda v:255*(v>20)).getbbox(); print(bb)
im=im.crop(bb); n=max(im.size)+8; q=Image.new('RGBA',(n,n)); q.paste(im,((n-im.width)//2,(n-im.height)//2)); q=q.resize((192,192),Image.LANCZOS); q.save(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','img','zitcent.webp'),quality=92)
