"""Pack three same-license river perspectives for the simulated trail.

Input: PCM WAV of pepasystem's CC0 "Small Brook Flowing Around Rocks"
(https://freesound.org/people/pepasystem/sounds/819768/), legitimately sourced
for this project. Use 32 kHz stereo PCM; output is 32 kHz mono master.
Optional second recording: CC0 Nox_Sound small waterfall, close.
No imported game assets.
"""
import argparse
import wave
from pathlib import Path
import numpy as np

p=argparse.ArgumentParser()
p.add_argument('source',type=Path)
p.add_argument('output',type=Path)
p.add_argument('--waterfall',type=Path)
a=p.parse_args()
R=32000
with wave.open(str(a.source)) as q:
    assert (q.getframerate(),q.getsampwidth())==(R,2)
    x=np.frombuffer(q.readframes(q.getnframes()),'<i2').reshape(-1,q.getnchannels()).mean(axis=1)/32768

def band(data,hz,high,tilt=0):
    n=len(data)
    u=np.pad(data,int(.092*R),mode='reflect')
    t=np.fft.rfftfreq(len(u),1/R)
    eq=(1/(1+(hz/np.maximum(1,t))**4))/(1+(t/high)**4)
    eq*=1+tilt/(1+(t/680)**2)
    v=np.fft.irfft(np.fft.rfft(u)*eq,n=len(u))
    return v[int(.092*R):int(.092*R)+n]

def excerpt(start,dur):
    q=int(round(start*R))
    n=int(round(dur*R))
    return x[q:q+n].copy()

def envelope(v,frequency):
    n=len(v)
    pad=R//8
    y=np.pad(v*v,pad,mode='reflect')
    f=np.fft.rfftfreq(len(y),1/R)
    q=np.fft.irfft(np.fft.rfft(y)/(1+(f/frequency)**4),n=len(y))[pad:pad+n]
    return np.sqrt(np.maximum(1e-10,q))

def level(v,target):
    return (v/np.sqrt(np.mean(v*v)))*target

# The falls have a broader, lower body. Mix two different pieces of real
# stream, not a white-noise hiss and not duplicated phase-shifted copies.
long=18.46
fall=level(band(excerpt(34.85,long),110,2490,1.75),.030)
fall+=level(band(excerpt(62.8,long),135,1510,2.7),.013)
if a.waterfall:
    with wave.open(str(a.waterfall)) as wav:
        rate=wav.getframerate()
        assert wav.getsampwidth()==2
        count=wav.getnchannels()
        n=wav.getnframes()
        if n:
            arr=np.frombuffer(wav.readframes(n),'<i2')
        else:
            buf=a.waterfall.read_bytes()
            i=buf.index(b'data')+8
            arr=np.frombuffer(buf[i:len(buf)-((len(buf)-i)%(2*count))],'<i2')
        original=arr.reshape(-1,count).mean(1)/32768
    # Use the steady middle of the CC0 close waterfall. Drop rumble and
    # top-end hiss, then add a trace of the unpitched brook splash.
    cut=original[round(4.3*rate):round((4.3+long)*rate)+4]
    t=np.arange(round(long*R))*rate/R
    clean=np.interp(t,np.arange(len(cut)),cut)
    fall=level(band(clean,102,3150,.19),.031)+level(band(excerpt(45.11,long),310,4900),.010)
fall=level(fall,.035)
# The crossing is less distant: preserve faster high-mid ripples.
ford=band(excerpt(6.24,18.55),225,6320,.16)
ford=level(ford,.033)
# Rain running around little moss-covered stones: lift natural small
# drops a little without injecting ticks or breaking the recording.
seep=band(excerpt(54.89,16),500,5200,-.32)
e=envelope(seep,9.3);mid=np.median(e)
seep*=.80+.20*np.clip((e/(mid+1e-8))**1.2,.53,1.67)
seep=level(seep,.027)
dst=a.output
frames=np.zeros(round(54.48*R),dtype='float64')
for k,v in [(.24,fall),(19.19,ford),(38.23,seep)]:
    begin=round(k*R)
    # Tiny silenced guards prevent encoder smearing into unrelated stems.
    fade=round(.020*R)
    gain=np.sin(np.linspace(0,np.pi/2,fade))**2
    v[:fade]*=gain;v[-fade:]*=gain[::-1]
    frames[begin:begin+len(v)]=v
assert np.max(np.abs(frames))<.41
with wave.open(str(dst),'wb') as w:
    w.setparams((1,2,R,0,'NONE','not compressed'))
    w.writeframes(np.round(frames*32767).astype('<i2').tobytes())
print(dst,len(frames),'samples',np.max(np.abs(frames)))
