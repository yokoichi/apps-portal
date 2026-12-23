"""Offline Blender BVH bake of geometric near contact on actual forest soil.
No third-party RGB images or survey geometry. Contact is static, tiny and
separate from sun shadows and the existing broad atmosphere bake."""
import argparse,bisect,json,math,struct,sys,zlib
from pathlib import Path
import bpy
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
p=argparse.ArgumentParser();p.add_argument('--out',required=True,type=Path)
a=p.parse_args(sys.argv[sys.argv.index('--')+1:]);dst=a.out
info=json.loads((dst/'size.json').read_text()); W,H=info['W'],info['H']
ground=np.fromfile(dst/'ground.f32',dtype='<f4').reshape(H,W,6)
field=np.zeros((H,W,4),dtype=np.uint8)
D=1.48
moss={18,43,45,69};wood={2,3,12,14,29,31,37,38,42,44,47,53,64,70,71,79}
lo,hi=info['tileStart'],info['tileEnd']
for tile in range(lo,hi+1):
    start=bisect.bisect_left(info['coords'],tile*info['SPAN'])
    end=bisect.bisect_left(info['coords'],(tile+1)*info['SPAN'])
    soup=np.concatenate([np.fromfile(dst/f'tile-{j}.f32',dtype='<f4').reshape(-1,10)
                         for j in range(max(lo,tile-1),min(hi,tile+1)+1)])
    xyz=soup[:,:9].reshape(-1,3);kinds=soup[:,9].astype(np.int32)
    indices=np.arange(len(xyz),dtype=np.int32).reshape(-1,3)
    bvh=BVHTree.FromPolygons(xyz,indices,all_triangles=True,epsilon=.0006)
    for j in range(start,end):
      for k in range(W):
        x,y,z,nx,ny,nz=ground[j,k]
        n=Vector((nx,ny,nz)).normalized()
        a=n.cross(Vector((1.,0.,0.)) if abs(n.x)<.9 else Vector((0.,0.,1.))).normalized()
        b=n.cross(a)
        o=Vector((x,y,z))+n*.031+Vector((0,.014,0))
        ao=0.;organic=0.;near=0.;total=0.
        for r in range(20):
            mu=math.sqrt((r+.5)/20);rad=math.sqrt(1.-mu*mu);phi=r*2.399963+(.13*math.sin(j*.37+k*.19))
            d=n*mu+rad*(math.cos(phi)*a+math.sin(phi)*b)
            hit,hn,idx,length=bvh.ray_cast(o,d,D)
            if hit is None:continue
            # Rays touching exactly the originating ground are not
            # considered occluded; the surrounding uphill soil still is.
            if kinds[idx]==0 and length<.07:continue
            block=(1.-length/D)**1.33
            ao+=block;total+=block
            organic+=block*(1. if kinds[idx] in moss else .65 if kinds[idx] in wood else .12)
            near+=max(0.,1.-length/.48)**1.5
        factor=1.-min(.68,ao/20*1.28)
        field[j,k]=(round(factor*255),round(255*organic/max(3.,total)),round(255*min(1.,near/8.)),255)
    print('tile',tile,'rows',start,end,flush=True)
raw=field.tobytes();out=struct.pack('>4sHHI',b'YGC1',W,H,len(raw))+zlib.compress(raw,9)
(dst/'forest-ground-contact.ygc').write_bytes(out)
np.save(dst/'ground-contact.npy',field)
print('AO min/median',field[:,:,0].min(),np.median(field[:,:,0]),'bytes',len(out))
