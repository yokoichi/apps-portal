"""Prepare natural Yakushima song phrases, not edited into new notes.

Input WAV archives (CC BY 4.0): 濱尾章二. 2025. 鳥類音声データベース.
https://www.kahaku.go.jp/research/db/zoology/birdsong/data_usage.html
Usage: python build_local_bird_calls.py VT_YAK_wav.zip Zj_YAK_wav.zip output.wav
Then encode the 44.1 kHz mono WAV to AAC-LC (about 45 kbit/s).
"""
import io,sys,wave,zipfile
from pathlib import Path
import numpy as np

RATE=44100
# (museum identifier, slot, slot duration, read start, attack padding, treble shelf dB)
SLOTS=(
    ("VT_YAK32",.20000,2.70,.13,0.,-3.4),
    ("Zj_YAK01",3.16499,3.19,.26,0.,-2.25),
    ("VT_YAK12",6.61998,3.55,.13,0.,-4.25),
    ("Zj_YAK33",10.43497,3.14,0.,.115,-2.50),
    ("VT_YAK18",13.83995,1.70,.22,0.,-3.10),
    ("Zj_YAK25",15.80494,1.70,.29,0.,-2.35),
)
def smooth(lo,hi,x):
    t=np.clip((x-lo)/(hi-lo),0,1)
    return t*t*(3-2*t)
def pcm(source,name):
    with zipfile.ZipFile(source) as z:
        file=next(a for a in z.namelist() if Path(a).stem==name and a.lower().endswith('.wav'))
        with wave.open(io.BytesIO(z.read(file))) as f:
            assert f.getframerate()==RATE and f.getnchannels()==1 and f.getsampwidth()==2,name
            return np.asarray(np.frombuffer(f.readframes(f.getnframes()),'<i2'),dtype=np.float64)/32768
def normalize(a,shelf):
    # De-emphasise a little mic rumble and sharp treble without changing
    # the bird's pitches, note shapes, spacing or playback speed.
    pad=RATE//4
    p=np.pad(a,(pad,pad))
    f=np.fft.rfftfreq(len(p),1/RATE)
    f_response=smooth(470,945,f)*(1.+(10**(shelf/20)-1)*smooth(4400,7400,f))*(1.-.74*smooth(9300,15100,f))
    a=np.fft.irfft(np.fft.rfft(p)*f_response,n=len(p))[pad:-pad]
    step=int(RATE*.046)
    chunks=a[:len(a)//step*step].reshape(-1,step)
    active=np.percentile(np.sqrt(np.mean(chunks*chunks,axis=1)),88)
    return a*min(.037/max(active,1e-9),.171/max(np.max(np.abs(a)),1e-9))
def put(out,y,path):
    for name,start,seconds,trim,pad,shelf in SLOTS:
        x=normalize(pcm(y if name.startswith('VT_') else path,name),shelf)
        offset,n,ntrim,lead=(round(v*RATE) for v in (start,seconds,trim,pad))
        data=x[ntrim:ntrim+n-lead].copy()
        # The isolated source takes already have silence around the full
        # song; these very short tapers only remove edit boundaries.
        edge=round(RATE*.028)
        fade=np.sin(np.linspace(0,np.pi/2,edge))**2
        data[:edge]*=fade;data[-edge:]*=fade[::-1]
        out[offset+lead:offset+lead+len(data)]=data
        peak=float(np.max(np.abs(data)))
        print(name, f'{start:.5f}+{seconds:.2f}s', f'kept {ntrim/RATE:.3f}–{(ntrim+len(data))/RATE:.3f}s',
              f'peak {peak:.4f}')
        assert 0.05<peak<=.18,name
if __name__=='__main__':
    raw=np.zeros(round(18.2*RATE))
    put(raw,sys.argv[1],sys.argv[2])
    with wave.open(sys.argv[3],'wb') as f:
        f.setnchannels(1);f.setsampwidth(2);f.setframerate(RATE)
        f.writeframes(np.round(raw*32767).astype('<i2').tobytes())
