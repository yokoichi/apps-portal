"""Compact first audible scene from the existing CC0 brook master.
The authored stereo master is nearly coincident; keep its body as mono
because the browser handles camera-relative placement afterwards.
"""
import argparse
import wave
from pathlib import Path
import numpy as np

a=argparse.ArgumentParser()
a.add_argument('master',type=Path)
a.add_argument('output',type=Path)
a=a.parse_args()
R=24000
with wave.open(str(a.master)) as s:
    assert s.getsampwidth()==2
    r=s.getframerate()
    q=np.frombuffer(s.readframes(s.getnframes()),'<i2').reshape(-1,s.getnchannels()).mean(axis=1)/32768
    middle=q[round(4.12*r):round(28.96*r)]
    assert len(middle)>22*r
d=np.pad(middle,round(.08*r),mode='reflect')
freq=np.fft.rfftfreq(len(d),1/r)
filt=(1+(freq/5500)**6)
d=np.fft.irfft(np.fft.rfft(d)/filt,n=len(d))[round(.08*r):round(.08*r)+len(middle)]
x=np.interp(np.arange(round(len(d)*R/r))*r/R,np.arange(len(d)),d)
assert abs(np.sqrt(np.mean(x*x))-.031)<.006
with wave.open(str(a.output),'wb') as out:
    out.setparams((1,2,R,0,'NONE','not compressed'))
    out.writeframes(np.round(x*32767).astype('<i2').tobytes())
