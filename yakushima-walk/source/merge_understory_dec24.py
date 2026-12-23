"""Replace only the broadleaf group in the 3-group browser asset.
Run after Blender build_understory_dec24.py. No fern mesh is regenerated
in the actual distributed asset; the existing raw bytes are retained.
"""
import argparse, struct
from pathlib import Path
p=argparse.ArgumentParser()
p.add_argument('--old',type=Path,required=True);p.add_argument('--new',type=Path,required=True);p.add_argument('--out',type=Path,required=True)
a=p.parse_args()
def groups(p):
 b=p.read_bytes()
 assert b[:8]==struct.pack('<4sHH',b'YKU1',3,18)
 cursor=8;result=[]
 for _ in range(3):
  n,m=struct.unpack_from('<II',b,cursor)
  end=cursor+8+n*18+m*2
  assert n<=5400 and m<=10197 and m%3==0 and end<=len(b)
  result.append(b[cursor:end]);cursor=end
 assert cursor==len(b)
 return b[:8],result
h,old=groups(a.old);_,new=groups(a.new)
payload=h+old[0]+new[1]+old[2]
assert len(payload)<190000, len(payload)
a.out.write_bytes(payload);print('merged',len(payload),'bytes')
