"""Original periodic wet-weather cedar board finish; no external pixels.
X follows the long grain, Y crosses the plank. Pigment and roughness use
the same ring/fissure structure as the small normal and height changes."""
import numpy as np
from PIL import Image
from pathlib import Path
import argparse
N=384
rng=np.random.default_rng(672912)
y,x=np.mgrid[:N,:N]/N
tau=2*np.pi
# Slightly differing long latewood bands, gently diverted around a knot.
phase=.020*np.sin(tau*(x*2+y))+.013*np.sin(tau*(x*5+y))+.009*np.cos(tau*(x*1-y*3))
dx=(x-.61+.5)%1-.5;dy=(y-.38+.5)%1-.5
radius=np.sqrt((dx/.10)**2+(dy/.19)**2)
knot=np.exp(-radius**2*1.1)
phase+=.028*knot*np.sin(np.arctan2(dy*.7,dx+.0001)*2)
t=y+phase
bands=28*t+.31*np.sin(tau*(x*3+t*3))+.26*np.sin(tau*(x*1+t*11))
layer=.5+.5*np.sin(tau*bands)
late=np.clip((layer-.68)*2.1,0,1)
early=.5+.5*np.cos(tau*(t*7+.18*np.sin(x*tau*2)))
# Long, broken fibres; narrow fissures never make ruler-straight black lines.
fil=.5+.5*np.sin(tau*(t*96+.43*np.sin(tau*x*3)+.23*np.cos(tau*x*13)))
run=.50+.26*np.sin(tau*(x*4+t*9))+.24*np.cos(tau*(x*9-t*7))
fibre=np.clip((fil-.78)*3.8,0,1)*np.clip((run-.23)*2,0,1)
short=np.clip((.5+.5*np.cos(tau*(x*32+t*65))-.83)*5,0,1)
season=.5+.25*np.sin(tau*(x*2-t*3))+.25*np.cos(tau*(x*3+t*4))
colour=np.zeros((N,N,3),float)
for i,(hi,lo) in enumerate(zip((.53,.485,.414),(.313,.277,.23))):
  colour[:,:,i]=hi+(lo-hi)*(.36+.43*late+.21*early)
colour*=1.-.12*fibre[:,:,None]-.07*short[:,:,None]
ring=.5+.5*np.cos(tau*(radius*4.5+x*.91))
colour*=1.-knot[:,:,None]*(.17+.25*ring[:,:,None])
color_tone=(.92+.13*season)
colour*=color_tone[:,:,None]
height=.54+.13*layer-.11*fibre-.17*knot*ring+.027*short
rough=np.clip(.63+.19*late-.13*season+.07*fibre,.42,.90)
gx=(np.roll(height,-1,axis=1)-np.roll(height,1,axis=1))*.52
gy=(np.roll(height,-1,axis=0)-np.roll(height,1,axis=0))*.79
relief=np.stack([.5+gx,.5+gy,rough,height],axis=-1)
C=Image.fromarray(np.uint8(np.clip(colour,0,1)*255+.5),'RGB').convert('RGBA')
D=Image.fromarray(np.uint8(np.clip(relief,0,1)*255+.5),'RGBA')
p=argparse.ArgumentParser();p.add_argument('--out',required=True,type=Path);a=p.parse_args()
atlas=Image.new('RGBA',(N*2,N));atlas.paste(C,(0,0));atlas.paste(D,(N,0));atlas.save(a.out,quality=90,method=6,exact=True)
print(a.out,a.out.stat().st_size)
