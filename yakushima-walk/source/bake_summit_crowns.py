"""Original procedural Blender model and orthographic canopy relief bake.

  blender -b --factory-startup -t 2 --python source/bake_summit_crowns.py -- /tmp/crowns.rgba [/tmp/summit-crowns.blend]
  python3 -c "from PIL import Image; Image.frombytes('RGBA',(384,384),open('/tmp/crowns.rgba','rb').read()).save('terrain/summit-crowns.webp',lossless=True,method=6,exact=True)"

The binary relief has height / dX / dY / foliage tone, not photographic color.
Map strips repeat across 256 m-sized swatches, blending multiple projections in
the browser. Only the generated texture is loaded by the summit.
"""
import math
import random
import sys
from pathlib import Path
import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree

n, step, size = 384, 1.0, 32
rng=random.Random(162083)
vertices, polygons, tones = [], [], []

def lobe(cx,cy,rz,rx,ry,h,spin,tone):
    off=len(vertices)
    ns,nr=11,4
    ca,sa=math.cos(spin),math.sin(spin)
    phase=rng.random()*math.tau
    for j in range(nr):
        lat=(j/nr)*math.pi/2
        row=.97+.09*math.sin(phase+j*1.79)
        for i in range(ns):
            a=i*math.tau/ns
            frill=(1+.079*math.sin(5*a+phase)+.081*math.cos(a*3-phase))*row
            x=math.cos(a)*rx*math.cos(lat)*frill
            y=math.sin(a)*ry*math.cos(lat)*frill
            top=math.sin(lat)**1.43*(.92+.075*math.cos(a*4+phase))
            vertices.append((cx+ca*x-sa*y,cy+sa*x+ca*y,rz+h*top))
    vertices.append((cx,cy,rz+h))
    for j in range(nr):
        for i in range(ns):
            a=off+j*ns+i
            b=off+j*ns+(i+1)%ns
            c=a+ns
            d=b+ns
            if j==nr-1:
                polygons.append((a,b,off+ns*nr)); tones.append(tone)
            else:
                polygons.extend(((a,b,c),(b,d,c))); tones.extend((tone,tone))

for i in range(size):
    for j in range(size):
        x=i+(.13+.73*rng.random())
        y=j+(.13+.73*rng.random())
        group=.5+.5*math.sin(i*.47+j*.31+math.cos(j*.43)*1.4)
        age=rng.random()
        r=.33+.38*rng.random()**.7
        height=.39+.53*age+.19*group
        hue=.27+.38*group+.35*rng.random()
        lean=rng.random()*math.tau
        # Broadleaves have wide, overlapping lobes that trail off into
        # shaded gaps; sugi are taller with some feathered side branches.
        broad=age<.78
        lobes=[(0,0,.14,r,r*(.78+.34*rng.random()),height*.63,lean,hue)]
        for k in range(5 if broad else 4):
            az=lean+k*2.39996
            d=r*(.30+.67*rng.random())
            frac=.36+.35*rng.random()
            rx=r*(.40+.58*rng.random())
            lobes.append((math.cos(az)*d,math.sin(az)*d,height*frac*.65,rx,rx*(.67+.4*rng.random()),
                          height*(.24+.18*rng.random()),az,hue*.83+.17*rng.random()))
        if not broad: lobes.append((r*.17,r*.05,.35,r*.5,r*.46,height*.60,lean,hue*.88))
        for ex in (-size,0,size) if x<2 or x>size-2 else (0,):
            for ey in (-size,0,size) if y<2 or y>size-2 else (0,):
                if not (-2<x+ex<size+2 and -2<y+ey<size+2): continue
                for dx,dy,z,rx,ry,h,a,t in lobes: lobe(x+ex+dx,y+ey+dy,z,rx,ry,h,a,t)

bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
mesh=bpy.data.meshes.new('Mixed Yakushima broadleaf and sugi crowns')
mesh.from_pydata(vertices,[],polygons)
mesh.update()
obj=bpy.data.objects.new(mesh.name,mesh)
bpy.context.collection.objects.link(obj)
tree=BVHTree.FromPolygons([v.co for v in mesh.vertices],polygons,all_triangles=True)
height, shade=[],[]
for j in range(n):
    for i in range(n):
        # Five subpixel orthographic queries produce smooth leaf-lobe seams.
        one, two=0.,0.
        for u,v in ((.5,.5),(.2,.2),(.8,.2),(.2,.8),(.8,.8)):
            loc,_,face,_=tree.ray_cast(Vector(((i+u)*size/n,(j+v)*size/n,2.6)),Vector((0,0,-1)),3.)
            if loc is not None:
                one+=loc.z
                two+=tones[face]
            else: two+=.29
        height.append(one*.2)
        shade.append(two*.2)
b=lambda v: round(255*min(1,max(0,v)))
sample=lambda x,y: height[(y%n)*n+x%n]
rgba=bytearray()
for j in range(n):
    for i in range(n):
        k=j*n+i
        h=height[k]
        # Preserve peak and crown overlap as separate channels, instead
        # of deriving both height and color from one random sample.
        dx=(sample(i+2,j)-sample(i-2,j))*.56
        dy=(sample(i,j+2)-sample(i,j-2))*.56
        shadow=max(0,sample(i-4,j-3)-h-.17)*.28
        raw=(b(h*.90),b(.5+dx),b(.5+dy),b(.37+.36*shade[k]+.22*h-shadow))
        # Bandlimits baked channels for a small, losslessly packed WebP.
        rgba.extend(min(255,((v+q//2)//q)*q) for v,q in zip(raw,(4,4,4,8)))
args=sys.argv[sys.argv.index('--')+1:]
Path(args[0]).write_bytes(rgba)
if len(args)>1:
    bpy.ops.wm.save_as_mainfile(filepath=args[1])
print(f'{n}x{n}; {len(mesh.vertices)} vertices, {len(mesh.polygons)} triangles, {len(rgba)} data bytes')
