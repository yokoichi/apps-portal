"""Pack the rendered soil height relative to a broad route datum into the
previously unused third contact-field channel. No change to geometry or AO."""
from pathlib import Path
import argparse,struct,zlib
import numpy as np
def reference(z):
    return np.where(z<425,z*.084,np.where(z<479,36+(z-425)*.115,
      np.where(z<516,42.2+(z-479)*.54,62.18+(z-516)*.233)))
def patch(dst):
    p=dst/'forest-ground-contact.ygc';b=p.read_bytes()
    magic,W,H,size=struct.unpack('>4sHHI',b[:12])
    assert magic in (b'YGC1',b'YGC2') and size==W*H*4
    v=np.frombuffer(zlib.decompress(b[12:]),dtype=np.uint8).reshape(H,W,4).copy()
    ground=np.fromfile(dst/'ground.f32',dtype='<f4').reshape(H,W,6)
    y,z=ground[:,:,1],ground[:,:,2]
    depth=(y-reference(z)+9)/18
    encoded=np.uint8(np.clip(depth*255+.5,0,255))
    v[:,:,2]=encoded
    result=struct.pack('>4sHHI',b'YGC2',W,H,size)+zlib.compress(v.tobytes(),9)
    p.write_bytes(result)
    actual=reference(z)+(encoded.astype(float)/255*18-9)
    ok=(encoded>1)&(encoded<254)
    print('height samples',ok.sum(),'max quantization error',np.abs(actual-y)[ok].max(),'bytes',len(result))
if __name__=='__main__':
    a=argparse.ArgumentParser();a.add_argument('--out',required=True,type=Path);patch(a.parse_args().out)
