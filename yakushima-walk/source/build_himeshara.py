"""Original copper-barked Himeshara landmark beside the early stone trail.
The observed photo informs the large asymmetric burl and fine cork flakes.
It is not used as a texture.
"""
import bpy
from mathutils import Vector
import math,random,argparse,struct,sys
from pathlib import Path
pa=argparse.ArgumentParser();pa.add_argument('--out',type=Path,required=True)
out=pa.parse_args(sys.argv[sys.argv.index('--')+1:]).out
out.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
G=bpy.data.collections.new('Himeshara • copper burl and thin peeling bark')
bpy.context.scene.collection.children.link(G)
mats={}
for k,label,rgb in [(70,'Copper-red exposed bark',(.407,.17,.082)),(71,'Paper-thin old bark curls',(.34,.214,.161)),
 (54,'Curved thin leaf',(.133,.342,.081)),(42,'Slender attached twig',(.214,.103,.049)),(43,'Moss near buried roots',(.118,.228,.061))]:
 m=bpy.data.materials.new(label);m.diffuse_color=(*rgb,1);mats[k]=m
def mesh(name,v,f,uv,k,shade):
 d=bpy.data.meshes.new(name);d.from_pydata(v,[],f);d.update();d.materials.append(mats[k])
 l=d.uv_layers.new(name='Peeling bark')
 for p in d.loops:l.data[p.index].uv=uv[p.vertex_index]
 for s in d.polygons:s.use_smooth=True
 o=bpy.data.objects.new(name,d);G.objects.link(o)
 o['kind']=k;o['shade']=shade
 return o
R=random.Random(153678)
V=lambda x,y,z:Vector((x,z,y))
def geometry(height,ang):
 t=height/13.62
 r=.84*(1-t)**.84+.036
 r+=.272*math.exp(-max(0,height)*2.1)
 pz=.47*math.sin(t*4.7)+t*.30
 px=.36*math.sin(t*4.1)+t*.45
 bump=.54*math.exp(-((height-3.19)/.94)**2)*max(0.,math.cos(ang+.21))**3.8
 contour=(r+bump)*(1.+.049*math.sin(5*ang+t*9.2)+.043*math.cos(9*ang-height*1.65))
 return V(px+contour*math.cos(ang),height,pz+contour*math.sin(ang)*.96)

verts=[];uv=[];faces=[]
N=32;H=51
for j in range(H+1):
 t=j/H;y=-.36+t*13.92
 for i in range(N+1):
  a=i/N*math.tau
  verts.append(geometry(y,a));uv.append((i/N,t))
  if j and i<N:
   n=j*(N+1)+i
   faces.append((n-N-1,n-N,n+1,n))
mesh('Asymmetric live trunk and the large burl',verts,faces,uv,70,.89)
# Flakes start flush on the curved bark, turn outward a few millimetres,
# and cast a small contour highlight rather than reading as free leaves.
v=[];q=[];f=[]
for i in range(105):
 y=R.uniform(.18,7.2);a=R.uniform(0,math.tau)
 length=R.uniform(.10,.38);width=R.uniform(.052,.166);phi=R.uniform(-.3,.3)
 base=len(v)
 for j in range(5):
  t=j/4
  for k in range(4):
   u=k/3
   span=width*(.41+.59*math.sin(t*2.93+.39))
   theta=a+(u-.5)*span+phi*t*.12
   Y=y+length*t
   V0=geometry(Y,theta)
   bend=.002+.022*t**2*max(.15,.47+.48*math.sin(u*3.8+i))
   off=V(bend*math.cos(theta),bend*.31,bend*math.sin(theta))
   v.append(V0+off)
   q.append((u,t))
   if j and k:
    a0=base+j*4+k
    f.append((a0-5,a0-4,a0,a0-1))
mesh('Thin bark flakes with attached edges',v,f,q,71,.95)
def branch(points,sizes,seed,kind=70):
 A=Vector((.4,1.,0.)).normalized()
 pos=list(map(lambda u:V(*u),points));basis=[]
 vs=[];uv=[];faces=[]
 for j,p in enumerate(pos):
  D=(pos[min(j+1,len(pos)-1)]-pos[max(0,j-1)]).normalized()
  if abs(D.dot(A))>.94:A=Vector((1,0,0))
  B=D.cross(A).normalized();A=B.cross(D).normalized()
  for i in range(12):
   a=i/12*math.tau
   r=sizes[j]*(1.+.09*math.sin(5*a+seed))
   vs.append(p+(A*math.cos(a)+B*math.sin(a))*r);uv.append((i/12,j/(len(pos)-1)))
   if j:
    p0=j*12+i;p1=j*12+(i+1)%12
    faces.append((p0-12,p1-12,p1,p0))
 mesh('Buried and anchored shoot or buttress',vs,faces,uv,kind,.91)
for j in range(6):
 a=j*2.42;d=R.uniform(1.2,1.72);x,z=math.cos(a),math.sin(a)
 branch([(x*.43,.67,z*.39),(x*.8,.27,z*.83),(x*d*.79,.12,z*d*.75),(x*d,-.28,z*d)],
        [.271,.209,.095,.015],j)
for j in range(7):
 a=j*2.39996+.17;y=4.44+j*.93;k=1.49-.075*j+R.uniform(.12,.33)
 x,z=math.cos(a),math.sin(a)
 branch([(x*.22,y,z*.22),(x*k*.66,y+.48,z*k*.64),(x*k,y+1.39,z*k*.98),
         (x*k*1.36,y+1.86,z*k*1.32)], [.21,.111,.069,.014],j+20)
 for i in range(3):
  t=.66+(i*.18)
  A=V(x*k*t,y+1.22+(i*.47),z*k*t)
  D=V(x,.38,z).normalized()
  E=Vector((-D.y,D.x,0))
  pos=[];faces=[];uv=[]
  for n in range(18):
   st=A+D*(n*.047)+E*((-.19 if n%2 else .21)*math.sin(n*1.34))
   direction=(D*.54+E*(.83 if n%2 else -.73)).normalized()
   width=Vector((-direction.y,direction.x,0))*.041
   l=R.uniform(.105,.269);base=len(pos)
   for f in range(5):
    p=f/4
    c=st+direction*(l*p)+V(0,l*.26*math.sin(p*math.pi)+(p-.22)*l*.36,0)
    w=width*max(.015,math.sin(p*math.pi)**.76)
    pos.extend((c-w,c,c+w));uv.extend(((0,p),(.5,p),(1,p)))
    if f:
     at=base+f*3
     faces.extend(((at-3,at,at+1,at-2),(at-2,at+1,at+2,at-1)))
  mesh('Crown of individually curved leaves',pos,faces,uv,54,.93)
raw=[];ids=[]
for o in G.objects:
 d=o.data;d.calc_loop_triangles()
 start=len(raw);kind=int(o['kind']);shade=float(o['shade']);uv={}
 for v in d.loops:uv.setdefault(v.vertex_index,d.uv_layers.active.data[v.index].uv)
 for v in d.vertices:
  p=v.co;n=v.normal.normalized();u,w=uv[v.index]
  value=min(.98,shade*(.95+.07*math.sin(p.z*6.6+p.x*13.3)))
  raw.append(struct.pack('<hhhhhhBBHH',*(round(q*1000) for q in (p.x,p.z,p.y)),
    *(round(q*32767) for q in (n.x,n.z,n.y)),kind,round(value*255),round(u*65535),round(w*65535)))
 for t in d.loop_triangles:
  a,b,c=t.vertices;ids.extend((start+a,start+c,start+b))
data=struct.pack('<4sII',b'YKH2',len(raw),len(ids))+b''.join(raw)+struct.pack('<'+'H'*len(ids),*ids)
(out/'himeshara.ykh').write_bytes(data)
print('Himeshara',len(raw),len(ids)//3,len(data))
bpy.ops.wm.save_as_mainfile(filepath=str(out/'白谷雲水峡-ヒメシャラの赤い木肌.blend'))
