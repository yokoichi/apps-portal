"""Original procedural mineral atlas. Not a photograph/photogrammetry capture.

Reference mineralogy: GSJ main Yakushima biotite granite / MLIT Yakushima granite
(large white orthoclase phenocrysts). A 0.75m repeat contains coarse matrix grains
and sparse elongated euhedral crystals. Color, angle-dependent roughness and relief
derive from the same mineral boundaries. Periodic in both axes.
"""
import argparse
from pathlib import Path
import numpy as np
from PIL import Image

N=384
def build(out):
    rng=np.random.default_rng(241225)
    y,x=np.mgrid[:N,:N].astype(np.float32)/N
    g=78
    cx=rng.uniform(.12,.88,(g,g));cy=rng.uniform(.12,.88,(g,g))
    typ=rng.random((g,g)); shades=rng.uniform(.91,1.09,(g,g))
    # Large crystals form an irregular aggregate, not evenly spaced paving.
    # Periodic nonlinear distortion blends locally coarser and finer grains.
    X=x+(.0035*np.sin(2*np.pi*(x*3+y*4))+.0035*np.sin(2*np.pi*(x*7-y*5)))
    Y=y+(.0038*np.sin(2*np.pi*(y*4-x*3))+.0032*np.cos(2*np.pi*(y*8+x*4)))
    ix=np.floor(X*g).astype(int);iy=np.floor(Y*g).astype(int)
    best=np.full(x.shape,1e6);other=best.copy()
    mt=np.zeros_like(x);shade=np.zeros_like(x)
    for dy in (-1,0,1):
      for dx in (-1,0,1):
        j=iy+dy;i=ix+dx
        d=((X*g-(i+cx[j%g,i%g]))**2+(Y*g-(j+cy[j%g,i%g]))**2)
        winner=d<best
        other=np.where(winner,best,np.minimum(other,d))
        best=np.minimum(best,d)
        mt=np.where(winner,typ[j%g,i%g],mt)
        shade=np.where(winner,shades[j%g,i%g],shade)
    boundary=np.clip((other-best)*5,0,1)
    # Distinct quartz (grey), feldspar (cream) and scattered biotite flakes.
    color=np.where((mt<.137)[...,None],np.array([.397,.381,.351]),
      np.where((mt<.50)[...,None],np.array([.568,.573,.559]),np.array([.651,.637,.610])))
    micro=.94+.055*np.sin(2*np.pi*(x*47+y*31))+.028*np.cos(2*np.pi*(y*81-x*27))
    color*=shade[...,None]*(.925+.075*boundary[...,None])*micro[...,None]
    height=.46+.11*boundary+.10*(mt>.5)-.10*(mt<.137)
    rough=np.where(mt<.137,.60,np.where(mt<.50,.67,.79))+.07*(1-boundary)
    # Sparse tabular K-feldspar crystals, 6–15cm long at 0.75 metres / tile.
    center=[]
    while len(center)<12:
        u,v=rng.random(2)
        if all(np.hypot((u-a+.5)%1-.5,(v-b+.5)%1-.5)>.095 for a,b in center):
            center.append((u,v))
    for j,(u,v) in enumerate(center):
        t=rng.uniform(-1.4,1.4);c,s=np.cos(t),np.sin(t)
        dx=(x-u+.5)%1-.5;dy=(y-v+.5)%1-.5
        a=dx*c+dy*s;b=-dx*s+dy*c
        L=rng.uniform(.037,.085);W=L*rng.uniform(.29,.56)
        # Unevenly chamfered edges, oblique gemlike termination and mineral cleavage.
        d=np.maximum(np.abs(a)/L,np.abs(b)/W)
        d=np.maximum(d,(np.abs(a)/L+np.abs(b)/W)/1.64)
        edge=np.clip((1-d)*14,0,1)
        line=np.sin((a/L*.24+b/W)*95+1.2*np.sin(a*50))
        fleck=np.clip((line-.68)*2.4,0,1)*.063
        tone=np.array([.744,.729,.692])*rng.uniform(.94,1.05)
        crystal=(tone[None,None,:]+.039*np.clip(a/L,-1,1)[...,None])*(1-fleck[...,None])
        crystal*=.91+.09*np.minimum(edge*2,1)[...,None]
        zoned=.97+.03*np.cos((a/L+b/W*.37)*10.4)+.023*np.sin(2*np.pi*(x*33+y*29))
        crystal*=zoned[...,None]
        color=color*(1-edge[...,None])+crystal*edge[...,None]
        height=height*(1-edge)+(.60+.07*edge+.025*line)*edge
        rough=rough*(1-edge)+(.70+.09*fleck)*edge
    weather=(.96+.045*np.sin(2*np.pi*(x*2+y))+.037*np.cos(2*np.pi*(x-y*3)))
    color=np.clip(color*weather[...,None],0,1)
    # A few millimetres of individual mineral relief, not invented deep pits.
    gx=(np.roll(height,-1,axis=1)-np.roll(height,1,axis=1))*.62
    gy=(np.roll(height,-1,axis=0)-np.roll(height,1,axis=0))*.62
    relief=np.stack([.5+gx,.5+gy,np.clip(rough,0,1),np.clip(height,0,1)],axis=-1)
    a=Image.fromarray(np.uint8(np.clip(color*255+.5,0,255)),'RGB').convert('RGBA')
    b=Image.fromarray(np.uint8(np.clip(relief*255+.5,0,255)),'RGBA')
    atlas=Image.new('RGBA',(N*2,N));atlas.paste(a,(0,0));atlas.paste(b,(N,0))
    out.parent.mkdir(parents=True,exist_ok=True)
    atlas.save(out,format='WEBP',quality=91,method=6,exact=True)
    print(out,out.stat().st_size)
    return atlas,height
if __name__=='__main__':
    ap=argparse.ArgumentParser();ap.add_argument('--out',type=Path,required=True);args=ap.parse_args();build(args.out)
