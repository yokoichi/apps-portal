"""Estimate visible rain-wet soil using the simulator's own terrain samples.
Not a survey or weather model. The field describes conservative damp patches,
not a new water level or solid surface. Alpha 255 is always the dry fallback.
"""
import argparse,heapq,struct,zlib
from pathlib import Path
import numpy as np

def smooth(lo,hi,v):
    t=np.clip((v-lo)/(hi-lo),0,1)
    return t*t*(3-2*t)
def moisture(ground):
    H,W,_=ground.shape; elevation=ground[:,:,1]; x=ground[:,:,0]; z=ground[:,:,2]
    fill=elevation.copy(); visited=np.zeros((H,W),dtype=bool); queue=[]
    for j in range(H):
      for k in (0,W-1):
        visited[j,k]=True;heapq.heappush(queue,(float(fill[j,k]),j,k))
    for k in range(1,W-1):
      for j in (0,H-1):
        visited[j,k]=True;heapq.heappush(queue,(float(fill[j,k]),j,k))
    steps=[(a,b) for a in [-1,0,1] for b in [-1,0,1] if a or b]
    while queue:
      h,j,k=heapq.heappop(queue)
      for a,b in steps:
        i,l=j+a,k+b
        if i<0 or i>=H or l<0 or l>=W or visited[i,l]:continue
        visited[i,l]=True
        v=max(h,float(elevation[i,l]));fill[i,l]=v
        heapq.heappush(queue,(v,i,l))
    # D8 steepest descent through actual ground; avoid artificial
    # uniform longitudinal bands when neighboring ground changes slope.
    best=np.zeros((H,W),dtype=np.float32); dest=np.full((H,W,2),-1,dtype=np.int32)
    for a,b in steps:
      n=np.roll(np.roll(elevation,-a,axis=0),-b,axis=1)
      X=np.roll(np.roll(x,-a,axis=0),-b,axis=1); Z=np.roll(np.roll(z,-a,axis=0),-b,axis=1)
      slope=(elevation-n)/np.maximum(.05,np.hypot(x-X,z-Z))
      if a<0:slope[:1,:]=0
      if a>0:slope[-1:,:]=0
      if b<0:slope[:,:1]=0
      if b>0:slope[:,-1:]=0
      better=slope>best
      I,J=np.mgrid[:H,:W]
      dest[better]=np.stack([I+a,J+b],axis=-1)[better];best=np.maximum(best,slope)
    flow=np.ones((H,W),dtype=np.float32)
    for idx in np.argsort(elevation.ravel())[::-1]:
      j,k=divmod(int(idx),W);i,l=dest[j,k]
      if i>=0:flow[i,l]+=flow[j,k]
    depth=np.maximum(0,fill-elevation);d=(np.arange(W)-(W-1)/2)*.20
    span=np.maximum.reduce([smooth(146,151,z)*(1-smooth(203,211,z)),
        smooth(236,246,z)*(1-smooth(326,335,z)),
        smooth(342,352,z)*(1-smooth(402,410,z))])
    edge=1-smooth(.75,1.38,np.abs(d[None,:]))
    level=smooth(.68,.99,ground[:,:,4])
    run=smooth(3,33,flow)*(1-.65*smooth(.17,.52,best))
    pool=smooth(.004,.039,depth)*level
    score=np.clip((.34*run+.76*pool)*span*edge,0,1)
    # Spread only a little from wet cells across adjacent subsoil,
    # bounded by the same wet-route window and walking corridor.
    soft=(score*4+np.roll(score,1,axis=0)+np.roll(score,-1,axis=0)+
      np.roll(score,1,axis=1)+np.roll(score,-1,axis=1))/8
    mask=np.maximum(score*.84,soft)*span*edge
    return np.uint8(np.clip(mask*255+.5,0,255)),depth,flow

def patch(dst):
    p=dst/'forest-ground-contact.ygc';buf=p.read_bytes()
    magic,W,H,size=struct.unpack('>4sHHI',buf[:12]);assert magic==b'YGC1' and size==W*H*4
    field=np.frombuffer(zlib.decompress(buf[12:]),dtype=np.uint8).reshape(H,W,4).copy()
    ground=np.fromfile(dst/'ground.f32',dtype='<f4').reshape(H,W,6)
    mask,depth,flow=moisture(ground)
    field[:,:,3]=255-mask
    out=buf[:12]+zlib.compress(field.tobytes(),9);p.write_bytes(out)
    np.save(dst/'rain-moisture.npy',mask)
    print('water-worn ground wet samples',np.count_nonzero(mask), 'strong pockets',np.count_nonzero(mask>110),
          'peak',mask.max(),'asset bytes',len(out))
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--out',required=True,type=Path);patch(p.parse_args().out)
