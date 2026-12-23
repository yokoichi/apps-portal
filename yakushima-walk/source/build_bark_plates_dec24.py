"""Original layered cryptomeria bark relief. A periodic field with deeply
split longitudinal plates, curled fibers and wet darker seams. No photo
pixels. Blender can inspect the matching true height field."""
from pathlib import Path
import argparse,math,json
import numpy as np
from PIL import Image
p=argparse.ArgumentParser();p.add_argument('--out',type=Path,required=True);p.add_argument('--proof',type=Path,required=True);a=p.parse_args()
a.out.mkdir(parents=True,exist_ok=True);a.proof.mkdir(parents=True,exist_ok=True)
N=384;rng=np.random.default_rng(771593);X,Y=np.meshgrid((np.arange(N)+.5)/N,(np.arange(N)+.5)/N)
def noise(fx,fy):
 r=rng.normal(size=(N,N));k=np.fft.fftfreq(N)*N
 rr=(k[None,:]/fx)**2+(k[:,None]/fy)**2
 flt=np.exp(-.5*((np.sqrt(rr)-1)/.63)**2)
 v=np.fft.ifft2(np.fft.fft2(r)*flt).real
 return np.clip(.5+v/(v.std()*4.4),0,1)
def smooth(lo,hi,v):
 t=np.clip((v-lo)/(hi-lo),0,1);return t*t*(3-2*t)
macro=noise(6,3);grain=noise(35,11);fiber=noise(116,22);hair=noise(158,46);fine=noise(158,103);breakup=noise(17,6)
ridge=np.zeros_like(X);edge=np.zeros_like(X);deep=np.ones_like(X)
# Nonuniform widths, slowly bifurcating fissures, some broken ridge lengths.
for j in range(13):
 c=(j+.12+.77*rng.random())/13;ph=rng.random()*math.tau
 width=.018+.028*rng.random()
 curve=c+.017*np.sin(math.tau*Y+ph)+.011*np.sin(math.tau*Y*2+ph*.7)+.005*np.cos(math.tau*Y*5-ph)+.004*(breakup-.5)
 d=np.abs((X-curve+.5)%1-.5)
 taper=(.72+.28*macro+.13*np.sin(math.tau*Y*3+ph))
 shape=np.exp(-(d/(width*taper))**3.2)
 rib=(.007+.011*rng.random())*(.77+.28*macro+.13*np.sin(math.tau*Y*2+ph))
 ridge=np.maximum(ridge,shape*rib);deep=np.minimum(deep,np.clip(d/(width+.014),0,1))
 edge=np.maximum(edge,shape)
u=(X+.009*np.sin(math.tau*Y*3)+.004*np.sin(math.tau*Y*7)+.004*(breakup-.5))*35
narrow=(1-np.clip(np.abs((u+.5)%1-.5)/(.12+.09*fiber),0,1))**2
# Independent longitudinal broken scales, chipped edges and curling tips.
plates=np.zeros_like(X);plateMask=np.zeros_like(X);lip=np.zeros_like(X)
for j in range(290):
 cx,cy=rng.random(2);rw=.0045+.016*rng.random()**1.25;rh=.019+.105*rng.random()**1.65
 ph=rng.uniform(-.11,.11);c,s=math.cos(ph),math.sin(ph)
 dx=(X-cx+.5)%1-.5;dy=(Y-cy+.5)%1-.5
 ux=(dx*c+dy*s)/rw;vy=(dy*c-dx*s)/rh
 jag=.11*np.sin(vy*5.3+j)+.09*np.cos(vy*9.1+ux*2.4+j*.7)
 radius=(ux*ux+abs(vy)**1.55)**.5+jag
 mask=1-smooth(.79,1.03,radius)
 crest=mask*(.62+.38*(1-smooth(.10,1,np.abs(vy))))*(.73+.27*np.sin(vy*4.1+j)**2)
 raised=(.0028+.0049*rng.random())*crest
 plates=np.maximum(plates,raised);plateMask=np.maximum(plateMask,mask)
 lip=np.maximum(lip,mask*smooth(.54,.90,radius)*smooth(-.43,.68,vy))
height=ridge+plates-.0024*narrow+.00115*(grain-.5)+.00067*(fiber-.5)+.00031*(fine-.5)
wet=np.clip(.53*macro+.24*breakup+.23*(1-edge),0,1)
valley=(1-smooth(.001,.009,height))*(.62+.38*breakup)
field=np.clip(.31*grain+.28*fiber+.25*edge+.16*macro,0,1)
dark=np.array([.081,.052,.032]);warm=np.array([.432,.304,.208]);cool=np.array([.276,.249,.202])
old=dark+field[:,:,None]*(warm-dark)
old=old*(1-.26*wet[:,:,None])
old=old*(1-.41*valley[:,:,None])*(1-.22*narrow[:,:,None])
old=old*(1-.16*breakup[:,:,None])+cool[None,None,:]*(.16*breakup[:,:,None])
old+=plateMask[:,:,None]*np.array([.051,.031,.020])[None,None,:]+lip[:,:,None]*np.array([.111,.072,.039])[None,None,:]
old*=.92+.14*hair[:,:,None]
rough=np.clip(.93-.31*wet+.05*plateMask,.44,.98)
dx=(np.roll(height,-1,axis=1)-np.roll(height,1,axis=1))*N*.5/.58
dy=(np.roll(height,-1,axis=0)-np.roll(height,1,axis=0))*N*.5/1.48
normal=np.dstack([-dx,-dy,np.ones_like(height)]);normal/=np.linalg.norm(normal,axis=2,keepdims=True)
relief=np.dstack([.5-normal[:,:,0]*.43,.5+normal[:,:,1]*.43,rough,.40+.58*np.clip((height+.003)/.025,0,1)])
def q(v,bits=7):
 levels=2**bits-1;return np.rint(np.rint(np.clip(v,0,1)*levels)*255/levels).astype('uint8')
A=q(old,7);R=q(relief,6);out=Image.new('RGBA',(N*2,N))
out.paste(Image.fromarray(A,'RGB').convert('RGBA'),(0,0));out.paste(Image.fromarray(R,'RGBA'),(N,0))
target=a.out/'cedar-bark-original.webp';out.save(target,quality=88,alpha_quality=91,method=6)
Image.fromarray(A).save(a.proof/'bark-albedo.png');Image.fromarray(R[:,:,:3]).save(a.proof/'bark-normal-rough.png')
Image.fromarray(np.uint8(np.clip((height+.003)/.025,0,1)*255)).save(a.proof/'bark-height.png')
np.savez_compressed(a.proof/'bark-editable.npz',height=height.astype('float32'),color=A,rough=R[:,:,2])
print(json.dumps({'size':N,'bytes':target.stat().st_size,'heightRangeMM':[float(height.min()*1000),float(height.max()*1000)],'albedoRange':[int(A.min()),int(A.max())]}))
