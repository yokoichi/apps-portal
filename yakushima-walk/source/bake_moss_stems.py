"""Blender 4.5, periodic moss patch to portable RGBA normal/pigment/dew.
No external photos. Export the native patch alongside the little web texture.
"""
import argparse, binascii, math, random, struct, sys, zlib
from pathlib import Path
import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree

p=argparse.ArgumentParser()
p.add_argument('--out',type=Path,required=True)
a=p.parse_args(sys.argv[sys.argv.index('--')+1:])
a.out.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
r=random.Random(2274233)
TAU=math.tau
P=[]; T=[]; types=[]
native_p=[]; native_t=[]; native_m=[]
spots=[]
for j in range(20):
 for i in range(20):
    spots.append(((i+.08+r.random()*.84)/20,(j+.10+r.random()*.80)/20,
      .014+r.random()*.022,r.random()*(TAU),r.random(),r.random()))
def terrain(x,y):
 return .0044*math.sin(x*TAU*3+math.sin(y*TAU*4)*1.2)+.0032*math.cos(y*TAU*6+x*TAU*2)+.0018*math.sin(x*TAU*13-y*TAU*11)
def leaf(x,y,z,angle,length,width,height,curl,tone,dew):
    ax=Vector((math.cos(angle),math.sin(angle),0)); right=Vector((-ax.y,ax.x,0))
    start=Vector((x,y,z)); vertices=[]; faces=[]
    for j in range(4):
        u=j/3.
        f=(.055+.945*math.sin(math.pi*u)**.63)*width
        centre=start+ax*(length*u)+Vector((0,0,height*(math.sin(2.8*u)+curl*u)))
        for k in range(3):
            q=centre+right*((k-1)*f)
            q.z-=f*.44*abs(k-1)
            vertices.append(q)
        if j:
            i=(j-1)*3
            faces.extend([(i,i+3,i+4),(i,i+4,i+1),(i+1,i+4,i+5),(i+1,i+5,i+2)])
    min_x,max_x=min(v.x for v in vertices),max(v.x for v in vertices)
    min_y,max_y=min(v.y for v in vertices),max(v.y for v in vertices)
    for dx in (-1,0,1):
      for dy in (-1,0,1):
        if min_x+dx>1.002 or max_x+dx<-.002 or min_y+dy>1.002 or max_y+dy<-.002:
          continue
        dest=len(P); P.extend([Vector((q.x+dx,q.y+dy,q.z)) for q in vertices])
        T.extend(tuple(dest+k for k in f) for f in faces)
        types.extend([(tone,dew)]*len(faces))
        if not dx and not dy:
          start=len(native_p)
          native_p.extend(vertices);native_t.extend(tuple(start+k for k in f) for f in faces)
          native_m.extend([min(4,int(tone*5))]*len(faces))

for j,(x,y,size,angle,tint,wet) in enumerate(spots):
    grain=.58+.26*math.sin(x*TAU*3+y*TAU*4)+.16*math.cos(y*TAU*5-x*TAU)
    style=1 if grain>.60 else 0
    # Star-form moss makes tufts, while fork moss combs into low islands
    # that partly overlap them. Adjust scale as islands, not white noise.
    count=(5 if style else 7)+int(r.random()*3)
    for k in range(count):
        u=k/count
        um=angle+TAU*u+r.uniform(-.24,.24) if style else angle+r.uniform(-1.16,1.16)
        ox=x+r.uniform(-.005,.005);oy=y+r.uniform(-.0045,.0045)
        z=terrain(ox,oy)+r.uniform(0,.004)
        L=size*r.uniform(.68,1.27)
        W=L*r.uniform(.12,.244) if style else L*r.uniform(.055,.131)
        H=size*r.uniform(.20,.61)*(1.1 if style else .8)
        colour=min(.98,max(.07,.21+.44*tint+.31*grain+r.uniform(-.095,.12)))
        dew=(.22+.65*wet) if wet>.62 and r.random()>.68 else 0.
        leaf(ox,oy,z,um,L,W,H,r.uniform(-.34,.43),colour,dew)

mesh=bpy.data.meshes.new('Periodic moss leaves')
mesh.from_pydata(native_p,[],native_t);mesh.update()
obj=bpy.data.objects.new('Two interwoven moss shapes',mesh);bpy.context.scene.collection.objects.link(obj)
for j in range(5):
    m=bpy.data.materials.new('Moss tint %s'%j)
    l=j/4.
    m.diffuse_color=(.063+l*.25,.189+l*.32,.032+l*.10,1)
    mesh.materials.append(m)
for j,f in enumerate(mesh.polygons):
    f.material_index=native_m[j];f.use_smooth=True
bake=BVHTree.FromPolygons(P,T,all_triangles=True)
N=384
def pix(a):return max(0,min(255,round(a*255)))
stream=bytearray()
for j in range(N):
  y=(j+.5)/N
  stream.append(0)
  for i in range(N):
    x=(i+.5)/N
    hit,normal,face,distance=bake.ray_cast(Vector((x,y,.14)),Vector((0,0,-1)),.22)
    if hit is None:
        base=terrain(x,y)
        dx=terrain(x+.0015,y)-terrain(x-.0015,y)
        dy=terrain(x,y+.0015)-terrain(x,y-.0015)
        nx=-dx*80;ny=-dy*80;leaf=.19+.082*math.sin(x*TAU*9+y*TAU*7);dew=0.
    else:
        normal=normal if normal.z>=0 else -normal
        nx=normal.x;ny=normal.y
        shade,wet=types[face]
        leaf=shade*(.76+.24*max(0.,normal.z))+.075*min(1.,abs(normal.x))
        dew=wet*max(0.,(hit.z-terrain(x,y)-.002)*115)*normal.z**5
    stream.extend([pix(.50+.31*nx),pix(.50+.31*ny),pix(leaf),pix(.17+min(.77,dew))])
def chunk(name,data):
 return struct.pack('>I',len(data))+name+data+struct.pack('>I',binascii.crc32(name+data)&0xffffffff)
png=bytes([137,80,78,71,13,10,26,10])+chunk(b'IHDR',struct.pack('>IIBBBBB',N,N,8,6,0,0,0))
png+=chunk(b'IDAT',zlib.compress(stream,9))+chunk(b'IEND',b'')
(a.out/'moss-stems.png').write_bytes(png)
bpy.ops.wm.save_as_mainfile(filepath=str(a.out/'白谷雲水峡-苔の葉と雫.blend'))
print('Authored triangles:',len(native_t),'PNG bytes:',len(png))
