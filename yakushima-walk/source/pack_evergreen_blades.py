"""Pack the two optional cuticle maps without rewriting the legacy relief."""
from pathlib import Path
import argparse
from PIL import Image

p=argparse.ArgumentParser()
p.add_argument('--blades',type=Path,required=True)
p.add_argument('--out',type=Path,required=True)
a=p.parse_args()
atlas=Image.new('RGBA',(512,256),(89,139,121,140))
raw=bytearray(a.blades.read_bytes())
# Band-limit slowly varying channels; preserve fine veins separately in R.
# Do not quantize the independent existing leaf atlas.
for i,v in enumerate(raw):
    step=(4,6,5,7)[i%4]
    raw[i]=min(255,((v+step//2)//step)*step)
cell=4*256*256
assert len(raw)==2*cell
for j in range(2):
    data=Image.frombytes('RGBA',(256,256),bytes(raw[cell*j:cell*(j+1)]))
    atlas.paste(data.transpose(Image.Transpose.FLIP_TOP_BOTTOM),(256*j,0))
atlas.save(a.out,format='WEBP',lossless=True,exact=True,method=6)
print(a.out.stat().st_size,'bytes, 512x256')
