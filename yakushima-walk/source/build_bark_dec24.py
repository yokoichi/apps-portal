"""Original sculpted cedar bark material: longitudinal fissures, tapered
overlapping flakes and compact raised grain. Periodic field, no source photo.
The same physical relief is preserved in the Blender authoring study.
"""
from pathlib import Path
import argparse, math, json
import numpy as np
from PIL import Image
p=argparse.ArgumentParser();p.add_argument('--out',type=Path,required=True);p.add_argument('--proof',type=Path,required=True);a=p.parse_args()
a.out.mkdir(parents=True,exist_ok=True);a.proof.mkdir(parents=True,exist_ok=True)
N=384; rng=np.random.default_rng(6124941)
X,Y=np.meshgrid((np.arange(N)+.5)/N,(np.arange(N)+.5)/N)
def noise(fx,fy):
    r=rng.normal(size=(N,N));k=np.fft.fftfreq(N)*N
    rr=(k[None,:]/fx)**2+(k[:,None]/fy)**2
    filt=np.exp(-.5*((np.sqrt(rr)-1)/.61)**2)
    v=np.fft.ifft2(np.fft.fft2(r)*filt).real
    return np.clip(.5+v/(v.std()*5.2),0,1)
macro=noise(7,3); folds=noise(17,4); grain=noise(51,10); fibres=noise(119,25); fine=noise(155,103)
# Wood splits are vertical, but their local lines bend and branch.
ridge=np.zeros((N,N)); base=np.zeros((N,N)); crack=np.ones((N,N))
for j in range(15):
    c=(j+.16+.62*rng.random())/15; ph=rng.random()*math.tau
    width=.020+.018*rng.random()
    curve=c+.021*np.sin(math.tau*Y+ph)+.008*np.sin(math.tau*Y*3+ph*.7)+.004*np.cos(math.tau*Y*6-ph)
    d=np.abs((X-curve+.5)%1-.5)
    shape=np.exp(-(d/(width*(.9+.22*folds)))**2.4)
    relief=(.005+.009*rng.random())*(.79+.25*macro+.09*np.sin(math.tau*Y*2+ph))
    ridge=np.maximum(ridge,shape*relief)
    base=np.maximum(base,shape)
    crack=np.minimum(crack,np.clip(d/(width+.014),0,1))
# Sparse narrow crevices split the long bark strips. The height derivative
# retains actual relief, not a flat stripe baked into base color.
u=(X+.011*np.sin(math.tau*Y*2)+.006*np.sin(math.tau*Y*5)+.003*(folds-.5))*32
hair=1-np.clip(np.abs((u+.5)%1-.5)/.13,0,1)
thin=hair**2.1*(.56+.44*grain)
height=ridge-.0018*thin+.0008*(grain-.5)+.00042*(fibres-.5)+.00022*(fine-.5)
# Individual dry scale edges appear as narrow tapered raised curls.
chip=np.zeros((N,N))
for j in range(220):
    cx,cy=rng.random(2);rw=.0036+.013*rng.random()**1.4;rh=.018+.072*rng.random()**1.65
    phi=rng.uniform(-.13,.13);h=.0014+.0024*rng.random()
    dx=(X-cx+.5)%1-.5;dy=(Y-cy+.5)%1-.5
    c,s=math.cos(phi),math.sin(phi); u=(dx*c+dy*s)/rw;v=(dy*c-dx*s)/rh
    q=np.clip(1-(u*u+v*v)**.5,0,1)*(0.67+.33*np.cos(v*2.2))
    lift=h*q**.57*(.74+.26*np.sin(v*4.4+j)**2)
    height=np.maximum(height,height+lift);chip=np.maximum(chip,q)
wet=np.clip(.62*macro+.19*folds+.19*(1-base),0,1)
ridgeHue=np.clip(.37*folds+.30*grain+.21*base+.12*fibres,0,1)
dark=np.array([.111,.076,.047]);old=np.array([.391,.291,.204])
albedo=dark[None,None,:]+ridgeHue[:,:,None]*(old-dark)[None,None,:]
albedo*=((.64+.36*base)*(1-.24*thin)*(1-.19*wet))[:,:,None]
albedo+=chip[:,:,None]*np.array([.042,.028,.016])[None,None,:]
rough=np.clip(.89-.25*wet+.06*chip,.45,.96)
dx=(np.roll(height,-1,axis=1)-np.roll(height,1,axis=1))*N*.5/.58
dy=(np.roll(height,-1,axis=0)-np.roll(height,1,axis=0))*N*.5/1.48
normal=np.dstack([-dx,-dy,np.ones_like(height)]);normal/=np.linalg.norm(normal,axis=2,keepdims=True)
relief=np.dstack([.5-normal[:,:,0]*.37,.5+normal[:,:,1]*.37,rough,.47+.51*np.clip((height+.0035)/.021,0,1)])
def q(v,bits=7):
    levels=2**bits-1;return np.rint(np.rint(np.clip(v,0,1)*levels)*255/levels).astype('uint8')
A=q(albedo,7);R=q(relief,6);out=Image.new('RGBA',(N*2,N))
out.paste(Image.fromarray(A,'RGB').convert('RGBA'),(0,0));out.paste(Image.fromarray(R,'RGBA'),(N,0))
target=a.out/'cedar-bark-original.webp';out.save(target,quality=87,alpha_quality=91,method=6)
Image.fromarray(A).save(a.proof/'bark-albedo.png');Image.fromarray(R[:,:,:3]).save(a.proof/'bark-normal-rough.png')
Image.fromarray(np.uint8(np.clip((height+.003)/.02,0,1)*255)).save(a.proof/'bark-height.png')
np.savez_compressed(a.proof/'bark-editable.npz',height=height.astype('float32'),color=A,rough=R[:,:,2])
print(json.dumps({'size':N,'bytes':target.stat().st_size,'height range mm':[float(height.min()*1000),float(height.max()*1000)],'wetness range':[float(wet.min()),float(wet.max())]}))
