"""Blender 4.5, botanical moss carpet bake (normal, pigment, dew).
For distribution, losslessly optimize the RGBA output with Pillow:
Image.open(out/'moss-stems.png').save(distribution_png, optimize=True)
Verify that the decoded RGBA bytes match before replacing the web texture.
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
r=random.Random(9611723)
TAU=math.tau
P=[]; T=[]; types=[]
native_p=[]; native_t=[]; native_m=[]
spots=[]
for j in range(27):
 for i in range(27):
    x=(i+.10+r.random()*.80)/27;y=(j+.10+r.random()*.80)/27
    colony=.57+.24*math.sin(x*TAU*3+y*TAU*2)+.19*math.cos(y*TAU*5-x*TAU*2)
    # Colonies form soft mounds and leave occasional tiny dark seams.
    if colony<.23 and r.random()<.44:continue
    spots.append((x,y,.011+r.random()*.015+.004*colony,r.random()*TAU,r.random(),r.random()))
def terrain(x,y):
 return .0052*math.sin(x*TAU*3+math.sin(y*TAU*4)*1.2)+.0038*math.cos(y*TAU*6+x*TAU*2)+.002*math.sin(x*TAU*13-y*TAU*11)
def leaf(x,y,z,angle,length,width,height,curl,tone,dew):
    ax=Vector((math.cos(angle),math.sin(angle),0)); right=Vector((-ax.y,ax.x,0))
    start=Vector((x,y,z)); vertices=[]; faces=[]
    for j in range(5):
        u=j/4.
        p=math.sin(math.pi*u)
        f=(.035+.965*p**.70)*width
        rib=.08*width*math.sin(3.1*u+angle)
        centre=start+ax*(length*u)+right*width*.17*math.sin(4.2*u)*p+Vector((0,0,height*(math.sin(2.8*u)+curl*u)+rib))
        for k in range(3):
            q=centre+right*((k-1)*f*(1.+.16*(k-1)*math.sin(angle+3*u)))
            q.z-=f*(.38+.19*math.cos(angle+u*4))*abs(k-1)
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
    grain=.56+.25*math.sin(x*TAU*3+y*TAU*4)+.19*math.cos(y*TAU*5-x*TAU)
    style=1 if grain>.60 else 0
    # Star-form moss makes tufts, while fork moss combs into low islands
    # that partly overlap them. Adjust scale as islands, not white noise.
    count=(8 if style else 9)+int(r.random()*3)
    for k in range(count):
        u=k/count
        # Spiral rosettes have looser outer leaves and tight upright tips;
        # feather colonies have alternate lobes along a gently curved stem.
        um=angle+TAU*u+r.uniform(-.23,.23) if style else angle+(1 if k%2 else -1)*(.46+.82*u)+r.uniform(-.14,.14)
        stride=.008*u if not style else .003
        ox=x+r.uniform(-.0035,.0035)+stride*math.cos(angle);oy=y+r.uniform(-.0035,.0035)+stride*math.sin(angle)
        z=terrain(ox,oy)+r.uniform(.0,.003)+(.006*u if style else .003*u)
        L=size*r.uniform(.76,1.30)*(1-.27*u if style else 1.)
        W=L*r.uniform(.105,.207) if style else L*r.uniform(.053,.126)
        H=size*r.uniform(.26,.62)*(1.18 if style else .94)*(1+.29*u)
        colour=min(.96,max(.07,.16+.37*tint+.34*grain+.09*u+r.uniform(-.07,.11)))
        dew=(.18+.54*wet) if wet>.65 and r.random()>.77 else 0.
        leaf(ox,oy,z,um,L,W,H,r.uniform(-.34,.43),colour,dew)
    # Low feathery undergrowth beneath crowns, keeping tiny cavities
    # instead of copying a uniform diagonal pattern into empty ground.
    for k in range(4+int(r.random()*3)):
        um=angle+TAU*k/6+r.uniform(-.38,.38)
        ox=x+r.uniform(-.010,.010);oy=y+r.uniform(-.010,.010)
        L=size*r.uniform(.43,.81)
        H=size*r.uniform(.065,.23)
        leaf(ox,oy,terrain(ox,oy)+.0008,um,L,L*r.uniform(.10,.17),H,
             r.uniform(-.14,.24),.22+.29*grain+.08*r.random(),0.)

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
N=512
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
        nx=-dx*80;ny=-dy*80;leaf=.21+.043*math.cos(x*TAU*7+2.2*math.sin(y*TAU*3))+.037*math.sin(y*TAU*11-x*TAU*4)+.021*math.cos(y*TAU*21+x*TAU*13);dew=0.
    else:
        normal=normal if normal.z>=0 else -normal
        nx=normal.x;ny=normal.y
        shade,wet=types[face]
        crest=max(0.,min(1.,(hit.z-terrain(x,y))/.014))
        # Pigment response contains small darker valleys, but the local
        # normal and dew are independent so runtime light remains honest.
        leaf=shade*(.72+.20*max(0.,normal.z)+.10*crest)+.04*min(1.,abs(normal.x))
        dew=wet*max(0.,(hit.z-terrain(x,y)-.002)*115)*normal.z**5
    stream.extend([pix(.50+.31*nx),pix(.50+.31*ny),pix(leaf),pix(.17+min(.77,dew))])
def chunk(name,data):
 return struct.pack('>I',len(data))+name+data+struct.pack('>I',binascii.crc32(name+data)&0xffffffff)
png=bytes([137,80,78,71,13,10,26,10])+chunk(b'IHDR',struct.pack('>IIBBBBB',N,N,8,6,0,0,0))
png+=chunk(b'IDAT',zlib.compress(stream,9))+chunk(b'IEND',b'')
(a.out/'moss-stems.png').write_bytes(png)
bpy.ops.wm.save_as_mainfile(filepath=str(a.out/'白谷雲水峡-苔の群落-512.blend'))
print('Authored triangles:',len(native_t),'PNG bytes:',len(png))
