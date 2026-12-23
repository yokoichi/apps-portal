"""Original Cryptomeria japonica shoot study for the runtime plant atlas.
Create a real three-dimensional branch and orthographically bake coverage
and needle tissue (no borrowed image/mesh). Use an embedded RLE downsampled
stamp so the browser needs no new network request or texture unit.
"""
import bpy, math, random, sys, os, json, base64, struct, zlib
from mathutils import Vector
import numpy as np
from pathlib import Path

out=Path(sys.argv[sys.argv.index('--')+1]); out.mkdir(parents=True,exist_ok=True)
src=Path(__file__).resolve().parent.parent
rng=random.Random(73819); verts=[]; faces=[]; ink=[]; kinds=[]
V=Vector
def mesh(points,polys,transmission,kind):
    offset=len(verts);verts.extend(tuple(p) for p in points)
    for f in polys:
        faces.append(tuple(offset+i for i in f));ink.append(transmission);kinds.append(kind)
def tube(points,rad):
    vs=[];fs=[];n=5
    for i,p in enumerate(points):
        a=points[max(0,i-1)];b=points[min(len(points)-1,i+1)]
        d=(b-a).normalized();u=d.cross(V((0,0,1))).normalized();v=d.cross(u)
        for j in range(n):
            t=math.tau*j/n;vs.append(p+rad[i]*(u*math.cos(t)+v*math.sin(t)))
            if i:
                k0=(i-1)*n+j;k1=(i-1)*n+(j+1)%n
                fs.extend(((k0,k1,k1+n),(k0,k1+n,k0+n)))
    mesh(vs,fs,58,0)
def needle(root,direction,length,width,turn,shade):
    d=direction.normalized();u=d.cross(V((0,0,1))).normalized();normal=d.cross(u).normalized()
    # Slender awl blade is strongly keeled, tapering to point, slightly
    # curled in or away from the actual branch direction.
    twist=math.cos(turn)*u+math.sin(turn)*normal
    ridge=twist.cross(d).normalized()
    q=root+d*(length*.40);tip=root+d*length+ridge*length*.13
    pts=[root,q-twist*width*.53,q+ridge*width*.48,q+twist*width*.55,
         root+d*(length*.77)-twist*width*.30,root+d*(length*.77)+ridge*width*.28,
         root+d*(length*.77)+twist*width*.28,tip]
    polys=[(0,1,2),(0,2,3),(1,4,5),(1,5,2),(2,5,6),(2,6,3),
           (4,7,5),(5,7,6),(1,3,6),(1,6,4),(4,6,7)]
    mesh(pts,polys,shade,1)
def curve(a,b,c,t):return (1-t)**2*a+2*(1-t)*t*b+t*t*c
def spine(t):return V((.5+.043*math.sin(t*4.5)+.013*math.sin(t*11),.024+.94*t,.026*math.sin(t*7.9)))
def spray(a,b,c,scale,depth):
    tube([curve(a,b,c,i/5) for i in range(6)],[.0035*scale*(1-.88*i/5) for i in range(6)])
    for j in range(10):
        t=(j+.36)/10;p=curve(a,b,c,t);axis=(curve(a,b,c,min(1,t+.05))-p).normalized()
        q=axis.cross(V((0,0,1))).normalized()
        up=axis.cross(q).normalized()
        for k in range(3 if j%3 else 4):
            theta=2.399963*(j*3+k)+depth+.29*rng.random()
            d=axis*(.38+.35*rng.random())+(q*math.cos(theta)+up*math.sin(theta))*(.73+.25*rng.random())
            length=scale*(.021+.022*rng.random())*(1-.26*t)
            width=scale*(.011+.010*rng.random())*(1-.29*t)
            needle(p,d,length,width,theta*.74,145+int(91*rng.random()))
# Main central twig and alternating whorls; side branches are slightly
# foreshortened and overlap on different depth planes.
tube([spine(i/28) for i in range(29)],[.0069*(1-.83*i/28) for i in range(29)])
for j in range(26):
    t=.045+j*.035+(rng.random()-.5)*.022
    side=-1 if j%4 in (1,2) else 1
    a=spine(t)
    breadth=(.17+.24*rng.random())*(.65+.35*math.sin(math.pi*t)**.48)*(1.-.48*t**4)
    b=a+V((side*breadth*.38,.045+.022*rng.random(),(.05+.04*rng.random())*math.sin(j*2.4)))
    c=a+V((side*breadth,.105+.10*rng.random()*(1-t),.08*math.sin(j*2.39+.85)))
    tube([curve(a,b,c,i/6) for i in range(7)],[.0041*(1-.87*i/6) for i in range(7)])
    for k in range(6):
        f=(k+.46)/6
        start=curve(a,b,c,f)
        alter=-1 if k%2 else 1
        extent=(.057+.043*rng.random())*(1-.40*f)
        bend=start+V((side*extent*.41,alter*extent*.34,.026*math.sin(k+j*3.8)))
        end=start+V((side*extent*.99,alter*extent*(.73+.38*rng.random()),.041*math.cos(k*1.4+j*2.1)))
        spray(start,bend,end,.85+.24*rng.random(),j*.71+k)
    # A short cluster at the terminal, so the primary twig doesn't end bare.
    spray(curve(a,b,c,.81),c,c+V((side*.036,.031,.009)),.79,j*.64)
# Needles on central stem close the sparse leading tip.
for j in range(28):
    a=spine(.048+j*.0328);q=2.399963*j
    needle(a,V((.61*math.cos(q),.78,.61*math.sin(q))),.031+.018*rng.random(),.013+.004*rng.random(),q,187+int(47*rng.random()))

# Save authored three-dimensional mesh for future editing in Blender.
bpy.ops.wm.read_factory_settings(use_empty=True)
for k,name,col in [(0,'Cedar stems',(0.16,.09,.044,1)),(1,'Cedar awl needle',(.08,.26,.063,1))]:
    selected=[f for i,f in enumerate(faces) if kinds[i]==k]
    used=sorted({i for f in selected for i in f});lookup={old:i for i,old in enumerate(used)}
    m=bpy.data.meshes.new(name);m.from_pydata([verts[i] for i in used],[],[tuple(lookup[i] for i in f) for f in selected]);m.update()
    ob=bpy.data.objects.new(name,m);bpy.context.collection.objects.link(ob)
    material=bpy.data.materials.new(name);material.diffuse_color=col;m.materials.append(material)
bpy.ops.wm.save_as_mainfile(filepath=str(out/'屋久島杉-立体枝葉アトラス.blend'))

# Orthographic software bake on the actual Blender vertices. Four
# supersamples for stable small edges and a frontmost tissue response.
SIZE=384; HI=SIZE*2
Z=np.full((HI,HI),-1e5,dtype=np.float32);T=np.zeros((HI,HI),np.uint8)
P=np.array(verts,dtype=np.float32);P[:,:2]=P[:,:2]*(HI-8)+4
for f,shade in zip(faces,ink):
    a,b,c=P[list(f)]
    lo=np.maximum(np.floor(np.min([a[:2],b[:2],c[:2]],axis=0)).astype(int),0)
    hi=np.minimum(np.ceil(np.max([a[:2],b[:2],c[:2]],axis=0)).astype(int),HI-1)
    if np.any(hi<lo):continue
    ab=b-a;ac=c-a;det=ab[0]*ac[1]-ab[1]*ac[0]
    if abs(det)<1e-5:continue
    Y,X=np.ogrid[lo[1]:hi[1]+1,lo[0]:hi[0]+1];X=X+.5-a[0];Y=Y+.5-a[1]
    u=(X*ac[1]-Y*ac[0])/det;v=(Y*ab[0]-X*ab[1])/det
    d=a[2]+u*ab[2]+v*ac[2]
    sl=(slice(lo[1],hi[1]+1),slice(lo[0],hi[0]+1))
    mask=(u>=0)&(v>=0)&(u+v<=1)&(d>Z[sl])
    Z[sl][mask]=d[mask];T[sl][mask]=shade
covered=T>0
area=covered.reshape(SIZE,2,SIZE,2).sum(axis=(1,3))
tissue=T.astype(np.float32).reshape(SIZE,2,SIZE,2).sum(axis=(1,3))/np.maximum(area,1)
rgba=np.zeros((SIZE,SIZE,4),np.uint8);rgba[:,:,:2]=255;rgba[:,:,2]=tissue.astype(np.uint8);rgba[:,:,3]=(area*255/4).astype(np.uint8)
packed=(((rgba[:,:,3].astype(np.uint16)+8)//17)<<4)|((rgba[:,:,2].astype(np.uint16)+8)//17)
packed[area==0]=0
flat=packed.astype(np.uint8).ravel().tolist()
rle=bytearray();i=0
while i<len(flat):
    n=1
    while i+n<len(flat) and flat[i+n]==flat[i] and n<255:n+=1
    rle.extend((n,flat[i]));i+=n
encoded=base64.b64encode(rle).decode()
meta={'verts':len(verts),'triangles':len(faces),'area':float(area.mean()/4),'covered':float((area>=2).mean()),'encoded':len(encoded)}
print(json.dumps(meta))
(out/'sugi-atlas-report.json').write_text(json.dumps(meta,indent=2))
def chunk(k,d):return struct.pack('>I',len(d))+k+d+struct.pack('>I',zlib.crc32(k+d)&0xffffffff)
png=b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>2I5B',SIZE,SIZE,8,6,0,0,0))+chunk(b'IDAT',zlib.compress(b''.join(b'\0'+r.tobytes() for r in rgba),9))+chunk(b'IEND',b'')
(out/'sugi-atlas.png').write_bytes(png)
(src/'sugi-baked-atlas.js').write_text('// Original Blender mesh projection, generated by source/build_sugi_atlas_dec24.py.\nexport const SUGI_SIZE=384\nexport const SUGI_RLE='+json.dumps(encoded)+'\n')
