"""Make the optional one-shot footfall bank from three CC0 recordings.
OBXJohn 253090 (wooden bridge), biffa 657868 (wet leaves), conleec
149245 (wet gravel). The app falls back to its short synthesized steps.
Choose the observed contact in each sample, fade by material, preserve
pressure/plurality within that one step, and leave AAC safety margins.
"""
import argparse
import struct
import wave
from pathlib import Path
import numpy as np

p=argparse.ArgumentParser()
for k in ('wood','leaves','gravel','output'):p.add_argument(k,type=Path)
p=p.parse_args()
R=32000
TRACK=(
    (p.wood,(1.296,1.962,3.385,5.464,6.743,9.164),(.063,51,2300,.020)),
    (p.leaves,(2.466,4.392,5.787,9.963,11.259,13.716),(.069,100,3690,.023)),
    (p.gravel,(5.877,7.488,10.278,12.438,17.046,21.06),(.059,123,4390,.021)),
)
CLIP=.275
CELL=.365
START=.160
def wav(path):
    with wave.open(str(path)) as x:
        channels=x.getnchannels();r=x.getframerate();n=x.getnframes()
        if n: buf=x.readframes(n)
        else:
            # Some AVAudioFile exports leave a placeholder length when
            # their producer exits without flushing the RIFF header.
            data=path.read_bytes();start=data.index(b'data')+8
            buf=data[start:len(data)-((len(data)-start)%(2*channels))]
        assert x.getsampwidth()==2
        return np.frombuffer(buf,'<i2').reshape(-1,channels).mean(axis=1)/32768.,r

def clip(x,rate,contact,config):
    pre,low,high,power=config
    a=round(rate*(contact-pre));n=round(rate*CLIP)
    y=x[a:a+n].copy(); assert len(y)==n
    v=np.pad(y,round(.075*rate),mode='reflect')
    hz=np.fft.rfftfreq(len(v),1/rate)
    response=1./(1+(low/np.maximum(1,hz))**4)/(1+(hz/high)**5)
    v=np.fft.irfft(np.fft.rfft(v)*response,n=len(v))
    v=v[round(.075*rate):round(.075*rate)+n]
    t=np.arange(round(R*CLIP))/R
    y=np.interp(t,np.arange(len(v))/rate,v)
    fade=(np.sin(np.clip(t/.031,0,1)*np.pi/2)*np.sin(np.clip((CLIP-t)/.082,0,1)*np.pi/2))**2
    y*=fade
    rms=np.sqrt(np.mean(y*y))
    target=np.minimum(power/max(.00008,rms), 0.12/max(.00008,np.max(abs(y))))
    y*=target
    return y

frames=np.zeros(round(R*(START+CELL*18+.18)))
i=0
for source,contacts,cfg in TRACK:
    x,r=wav(source)
    for time in contacts:
        y=clip(x,r,time,cfg)
        at=round(R*(START+i*CELL))
        frames[at:at+len(y)]=y
        i+=1
assert i==18
with wave.open(str(p.output),'wb') as out:
    out.setparams((1,2,R,0,'NONE','not compressed'))
    out.writeframes(np.round(frames*32767).astype('<i2').tobytes())
print(f'{i} contacts; {len(frames)/R:.3f}s; {np.max(np.abs(frames)):.3f} peak')
