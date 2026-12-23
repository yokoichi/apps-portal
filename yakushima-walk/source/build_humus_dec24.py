"""Original wet Yakushima humus material study (no external textures).
Periodic soil height, silt, rounded granite grit, decomposed leaf chips
and fallen thin needles are separate raised layers. Orthographic height/
albedo/normal bake follows the same generated surfaces. Optionally save
an editable Blender height-field mesh from those exact authoring data.
"""
from pathlib import Path
import argparse, math, json, sys
import numpy as np
from PIL import Image
P=argparse.ArgumentParser()
P.add_argument('--out',type=Path,required=True)
P.add_argument('--proof',type=Path,required=True)
# If launched by Blender, use only arguments following '--'.
raw=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else sys.argv[1:]
a=P.parse_args(raw)
n=384; size=1.; rng=np.random.default_rng(870143)
a.out.mkdir(parents=True,exist_ok=True);a.proof.mkdir(parents=True,exist_ok=True)

def noise(frequency):
    r=rng.normal(size=(n,n));ky=np.fft.fftfreq(n)*n;kx=ky
    rad=np.sqrt(ky[:,None]**2+kx[None,:]**2)
    f=np.exp(-.5*((rad-frequency)/max(1.,frequency*.62))**2)
    q=np.fft.ifft2(np.fft.fft2(r)*f).real
    return np.clip(.5+q/(q.std()*5.3),0,1)
slow=noise(4.7); medium=noise(19.); crumb=noise(62.); fine=noise(125.)
height=.0028*(slow-.5)+.0019*(medium-.5)+.00097*(crumb-.5)+.00032*(fine-.5)
damp=np.clip(.56*slow+.28*medium+.16*crumb,0,1)
shade=.72+.44*medium+.17*crumb-.22*damp
color=np.array([.354,.278,.202])[None,None,:]*shade[:,:,None]
color*=np.array([1+.05*(fine-.5),1+.03*(fine-.5),1+.05*(fine-.5)]).transpose(1,2,0)
rough=.79+.09*crumb-.18*damp
kind=np.zeros((n,n),np.uint8)
# Local array coordinates wrap, so the generated tile has seamless edges.
def place(cx,cy,rx,ry,heading,h,ink,k,seed):
    rr=max(rx,ry)*1.35
    left=int(math.floor((cx-rr)*n));right=int(math.ceil((cx+rr)*n))
    low=int(math.floor((cy-rr)*n));high=int(math.ceil((cy+rr)*n))
    xs=np.arange(left,right+1);ys=np.arange(low,high+1)
    xx=(xs[None,:]+.5)/n-cx;yy=(ys[:,None]+.5)/n-cy
    c=math.cos(heading);s=math.sin(heading)
    u=(xx*c+yy*s)/rx;v=(yy*c-xx*s)/ry
    angle=np.arctan2(v,u);r=np.hypot(u,v)
    # Broad irregular margins, not identical punched discs.
    rim=1+.11*np.sin(angle*3.0+seed)+.07*np.cos(angle*5.0+seed*.73)
    q=np.clip(1-r/rim,0,1)
    if k==1: # mineral grain, soft crown and chipped facets
        loft=h*q**.63*(.81+.17*np.cos(angle*4+seed+r*4.7))
        fac=.84+.16*np.cos(angle*3+seed+q*3)
    else: # curled organic chips, compressed by the walking surface
        loft=h*q**.46*(.59+.41*(u*.53+.47)**2)
        fac=.83+.17*np.cos(u*9.4+v*3.6+seed)
    y,x=np.ix_(ys%n,xs%n)
    base=height[y,x]; mask=(q>0.01)&(loft>0.00012)
    top=base+loft
    # Preserve occluded lower soil, optically separate with a damp rim.
    shade=(.66+.34*np.clip(q*3.,0,1))*fac
    rgb=np.clip(np.array(ink)[None,None,:]*shade[:,:,None],0,1)
    color[y,x]=np.where(mask[:,:,None],rgb,color[y,x])
    rough[y,x]=np.where(mask,.61+.25*q if k==1 else .74+.16*q,rough[y,x])
    height[y,x]=np.where(mask,top,base)
    kind[y,x]=np.where(mask,k,kind[y,x])

for j in range(1850):
    x,y=rng.random(2);r=.0022+.0102*rng.random()**2.4
    if j%7==0:r*=1.32
    h=r*(.16+.27*rng.random())
    if j%8==0:ink=np.array([.48,.465,.418])*(.65+.37*rng.random())
    elif j%3==0:ink=np.array([.37,.32,.263])*(.69+.44*rng.random())
    else:ink=np.array([.292,.231,.16])*(.72+.51*rng.random())
    place(x,y,r,r*(.63+.43*rng.random()),rng.random()*math.tau,h,ink,1,rng.random()*7)
# Sparse tiny fibers and curved fragments. Larger actual shed needles
# are authored in the walking mesh separately.
for j in range(155):
    x,y=rng.random(2);r=.007+.017*rng.random()**1.32
    ink=np.array([.365,.223,.106])*(.65+.48*rng.random())
    place(x,y,r,r*(.17+.38*rng.random()),rng.random()*math.tau,.0014+.0016*rng.random(),ink,2,rng.random()*7)
for j in range(80):
    x,y=rng.random(2);r=.009+.017*rng.random()
    place(x,y,r,.0017+.0012*rng.random(),rng.random()*math.tau,.0013,np.array([.39,.26,.135])*(.75+.40*rng.random()),2,rng.random()*7)
# Physical normals from the actual periodic relief. Filter at 1–3 texel
# width to avoid sparkling individual grains under moving light.
dx=(np.roll(height,-1,axis=1)-np.roll(height,1,axis=1))*(n*.5/size)
dy=(np.roll(height,-1,axis=0)-np.roll(height,1,axis=0))*(n*.5/size)
normal=np.dstack([-dx,-dy,np.ones_like(height)])
normal/=np.linalg.norm(normal,axis=2,keepdims=True)
# Existing shader's relief convention: +R tilts to -x; +G to +z.
relief=np.dstack([.5-normal[:,:,0]*.37,.5+normal[:,:,1]*.37,rough,
                 .56+.36*np.clip((height+0.0035)/.011,0,1)])
def quant(x,bits=6):
    levels=2**bits-1
    return np.rint(np.rint(np.clip(x,0,1)*levels)*255/levels).astype(np.uint8)
albedo=quant(color,7); packed=quant(relief,6)
out=Image.new('RGBA',(n*2,n),(0,0,0,255))
out.paste(Image.fromarray(albedo,'RGB').convert('RGBA'),(0,0))
out.paste(Image.fromarray(packed,'RGBA'),(n,0))
dst=a.out/'humus-original.webp';out.save(dst,quality=86,alpha_quality=90,method=6)
Image.fromarray(albedo).save(a.proof/'humus-albedo.png')
Image.fromarray(packed[:,:,:3]).save(a.proof/'humus-normal-rough.png')
Image.fromarray(np.uint8(np.clip((height+.004)/.012,0,1)*255)).save(a.proof/'humus-height.png')
record={'size':n,'granite coverage':float((kind==1).mean()),'leaf fragments':float((kind==2).mean()),'minmax mm':[float(height.min()*1000),float(height.max()*1000)],'bytes':dst.stat().st_size}
(a.proof/'humus-report.json').write_text(json.dumps(record,indent=2));print(json.dumps(record))
np.savez_compressed(a.proof/'humus-editable.npz',height=height.astype('float32'),color=albedo,rough=packed[:,:,2],kind=kind)
