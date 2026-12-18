"""Soft field air: Borgory canopy (CC0 751473), Partiels mountain wind
(CC0 688899). Export a mono bank; placement is done in the browser."""
import argparse
import wave
from pathlib import Path
import numpy as np

p=argparse.ArgumentParser()
for k in ('canopy','ridge','output'):p.add_argument(k,type=Path)
p.add_argument('--split-dir',type=Path)
a=p.parse_args()
R=32000
def wav(path):
    with wave.open(str(path)) as q:
        n,r,c=q.getnframes(),q.getframerate(),q.getnchannels()
        assert q.getsampwidth()==2
        if n:
            b=q.readframes(n)
        else:
            raw=path.read_bytes();i=raw.index(b'data')+8
            b=raw[i:len(raw)-((len(raw)-i)%(2*c))]
    return np.frombuffer(b,'<i2').reshape(-1,c).mean(axis=1)/32768,r

def bed(path,t,d,lo,hi,rms):
    x,r=wav(path)
    block=x[int(t*r):round((t+d)*r)]
    v=np.pad(block,r//8,mode='reflect')
    f=np.fft.rfftfreq(len(v),1/r)
    v=np.fft.irfft(np.fft.rfft(v)/(1+(lo/np.maximum(1,f))**4)/(1+(f/hi)**4),n=len(v))
    v=v[r//8:r//8+len(block)]
    v=np.interp(np.arange(round(d*R))*r/R,np.arange(len(v)),v)
    v*=rms/np.sqrt(np.mean(v*v))
    # Smooth only high outliers rather than squeezing the natural gusts flat.
    v=.063*np.tanh(v/.063)
    fade=round(R*.030)
    gain=np.sin(np.linspace(0,np.pi/2,fade))**2
    v[:fade]*=gain;v[-fade:]*=gain[::-1]
    return v

frames=np.zeros(round(54.97*R))
for start,data in (
    (.24,bed(a.canopy,58.4,26.0,135,1870,.017)),
    (26.73,bed(a.ridge,39.8,28.0,91,1690,.024))
):
    offset=round(R*start)
    frames[offset:offset+len(data)]=data
with wave.open(str(a.output),'wb') as w:
    w.setparams((1,2,R,0,'NONE','not compressed'))
    w.writeframes(np.round(frames*32767).astype('<i2').tobytes())


if a.split_dir:
    a.split_dir.mkdir(parents=True,exist_ok=True)
    for key,lo,hi in [('canopy',.24,26.24),('ridge',26.73,54.73)]:
        clip=frames[round(lo*R):round(hi*R)]
        n=round(len(clip)*24000/R)
        cut=np.interp(np.arange(n)*R/24000,np.arange(len(clip)),clip)
        with wave.open(str(a.split_dir/('wind-'+key+'.wav')),'wb') as o:
            o.setparams((1,2,24000,0,'NONE','not compressed'))
            o.writeframes(np.round(cut*32767).astype('<i2').tobytes())
