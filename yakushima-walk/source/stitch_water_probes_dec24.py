"""Convert the six actual opaque game cube faces into an original local
water-reflection panorama. Raw WebGL data has lower-left origin.
Direction convention matches the shader: atan(x,z), acos(y).
"""
from pathlib import Path
import json,sys,math
import numpy as np
from PIL import Image
root=Path(sys.argv[1]);out=Path(sys.argv[2]);out.mkdir(parents=True,exist_ok=True)
m=json.loads((root/'cube-meta.json').read_text())
W,H=512,256
theta=((np.arange(W)+.5)/W-.5)*2*np.pi
phi=(np.arange(H)+.5)/H*np.pi
dirs=np.stack(np.broadcast_arrays(np.sin(theta)[None,:]*np.sin(phi)[:,None],
                                  np.cos(phi)[:,None],
                                  np.cos(theta)[None,:]*np.sin(phi)[:,None]),axis=-1)
faces=[('pz',0,0),('px',math.pi/2,0),('nz',math.pi,0),('nx',-math.pi/2,0),('py',0,math.pi/2),('ny',0,-math.pi/2)]
basis=[]
for name,a,t in faces:
 sa,ca,st,ct=math.sin(a),math.cos(a),math.sin(t),math.cos(t)
 F=np.array([sa*ct,st,ca*ct]);R=np.array([ca,0,-sa]);U=np.array([-sa*st,ct,-ca*st]);basis.append((name,F,R,U))
dot=np.stack([np.sum(dirs*q[1],axis=-1) for q in basis])
which=np.argmax(dot,axis=0)
for site in sorted(set(q['site'] for q in m)):
 image=np.zeros((H,W,3),np.float64);count=np.zeros((H,W))
 for k,(name,F,R,U) in enumerate(basis):
  meta=next(q for q in m if q['site']==site and q['face']==name)
  w,h=meta['width'],meta['height']
  raw=np.fromfile(root/f'{site}-{name}.rgba',np.uint8).reshape(h,w,4)[...,:3].astype(np.float64)/255
  z=dot[k];mask=which==k
  u=np.clip((np.sum(dirs*R,axis=-1)/np.maximum(.00001,z)*.5+.5)*w-.5,0,w-1.000001)
  v=np.clip((np.sum(dirs*U,axis=-1)/np.maximum(.00001,z)*.5+.5)*h-.5,0,h-1.000001)
  X=np.floor(u).astype(int);Y=np.floor(v).astype(int);du=u-X;dv=v-Y
  outcolor=(raw[Y,X]*(1-du)[...,None]+raw[Y,X+1]*du[...,None])*(1-dv)[...,None]+(raw[Y+1,X]*(1-du)[...,None]+raw[Y+1,X+1]*du[...,None])*dv[...,None]
  image[mask]=outcolor[mask];count[mask]+=1
 assert (count==1).all()
 img=Image.fromarray(np.round(np.clip(image,0,1)*255).astype(np.uint8),'RGB')
 img.save(root/f'{site}-probe.png')
 img.save(out/f'water-probe-{site}.webp',quality=86,method=6)
 print(site,(out/f'water-probe-{site}.webp').stat().st_size, np.round(image[:H//2].mean((0,1)),4))
