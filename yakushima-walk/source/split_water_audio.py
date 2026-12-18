"""Split the authored three-perspective master for progressive loading.
Usage: python split_water_audio.py build-water-audio-master.wav output-dir
The caller packs the small mono files as AAC at 30–36 kbit/s.
"""
import argparse
from pathlib import Path
import wave
import numpy as np

a=argparse.ArgumentParser()
a.add_argument('master',type=Path)
a.add_argument('destination',type=Path)
a=a.parse_args()
a.destination.mkdir(parents=True,exist_ok=True)
with wave.open(str(a.master)) as p:
    r=p.getframerate()
    assert p.getnchannels()==1 and p.getsampwidth()==2
    pcm=np.frombuffer(p.readframes(p.getnframes()),'<i2').astype('float64')/32768
out_rate=24000
for name,lo,hi in [('water-fall',.24,18.7),('water-ford',19.19,37.74),('water-moss',38.23,54.23)]:
    y=pcm[round(lo*r):round(hi*r)]
    n=len(y);v=np.fft.rfft(y)
    freq=np.fft.rfftfreq(n,1/r)
    v=np.fft.irfft(v/(1+(freq/6400)**7),n=n)
    x=np.interp(np.arange(round(n*out_rate/r))*r/out_rate,np.arange(n),v)
    assert len(x)>13*out_rate
    path=a.destination/(name+'.wav')
    with wave.open(str(path),'wb') as w:
        w.setparams((1,2,out_rate,0,'NONE','not compressed'))
        w.writeframes(np.round(x*32767).astype('<i2').tobytes())
    print(path,len(x)/out_rate,np.sqrt(np.mean(x*x)))
