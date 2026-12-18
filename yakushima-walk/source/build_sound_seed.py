"""Two very short genuine water excerpts for late/no network conditions.
Both channels derive from the released CC0 recordings (past brook master
and this edition's waterfall/scene bank). Treat channels as two mono
sources in the browser, never as the headphones' left and right."""
import argparse
import base64
from pathlib import Path
import sys
import wave
import numpy as np

p=argparse.ArgumentParser()
p.add_argument('brook',type=Path)
p.add_argument('fall',type=Path)
p.add_argument('out',type=Path)
p.add_argument('--javascript',action='store_true')
p=p.parse_args()
if p.javascript:
    packed=p.brook.read_bytes()
    assert len(packed)<39000 and packed[4:8]==b'ftyp'
    p.out.write_text("""// Generated short two-channel AA C starter; decoded only after an explicit click.
""".replace('AA C','AAC')+"export const WATER_SEED='"+base64.b64encode(packed).decode()+"'\n")
    sys.exit()
R=24000
def read(path,at):
    with wave.open(str(path)) as d:
        r=d.getframerate();c=d.getnchannels()
        assert d.getsampwidth()==2
        b=np.frombuffer(d.readframes(d.getnframes()),'<i2').reshape(-1,c).mean(axis=1)/32768
    x=b[round(r*at):round(r*(at+5.76))]
    n=len(x)
    f=np.fft.rfftfreq(n,1/r)
    x=np.fft.irfft(np.fft.rfft(x)/(1+(f/4800)**8),n=n)
    y=np.interp(np.arange(round(5.76*R))*r/R,np.arange(n),x)
    target=.031/(np.sqrt(np.mean(y*y))+1e-7)
    return y*target
a=read(p.brook,3.15)
b=read(p.fall,1.22)
with wave.open(str(p.out),'wb') as w:
    w.setparams((2,2,R,0,'NONE','not compressed'))
    w.writeframes(np.round(np.stack([a,b],axis=1)*32767).astype('<i2').tobytes())
