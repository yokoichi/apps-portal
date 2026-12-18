"""Original entrance granite bench inspired by the official Ikoi rock photograph.
The project's already credited CC0 granite displacement is sampled at
vertices. No pixels from the Ministry's landmark photograph are used.
"""
import argparse,math,struct,sys,random
from pathlib import Path
import bpy
from mathutils import Vector,noise
from mathutils.bvhtree import BVHTree

pa=argparse.ArgumentParser()
pa.add_argument('--out',type=Path,required=True);pa.add_argument('--relief',type=Path,required=True)
a=pa.parse_args(sys.argv[sys.argv.index('--')+1:]);out=a.out
out.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
G=bpy.data.collections.new('Ikoi granite bench and rain-dark fissures');bpy.context.scene.collection.children.link(G)
R=random.Random(481553)
M={}
for k,name,c in [(66,'Pale pink feldspar granite',(.435,.43,.46)),
 (63,'Dry stone frame',(.31,.25,.21)),(43,'Dark green moss in cracks',(.10,.182,.071)),
 (58,'Satsuki-like low evergreen foliage',(.11,.253,.071)),(42,'Fine stems',(.201,.124,.077))]:
 mat=bpy.data.materials.new(name);mat.diffuse_color=(*c,1);M[k]=mat
img=bpy.data.images.load(str(a.relief.resolve()),check_existing=True)
img.colorspace_settings.name='Non-Color'
w,h=img.size
tex=list(img.pixels[:])
def grain(u,v):
 x=(u%1)*w;y=(v%1)*h;i=int(x);j=int(y)
 U=x-i;V=y-j
 at=lambda x,y:tex[4*((y%h)*w+(x%w))]
 return (at(i,j)*(1-U)+at(i+1,j)*U)*(1-V)+(at(i,j+1)*(1-U)+at(i+1,j+1)*U)*V
def zone(name,pts,faces,uv,k,detail=True):
 data=bpy.data.meshes.new(name);data.from_pydata(pts,[],faces);data.update();data.materials.append(M[k])
 layer=data.uv_layers.new(name='Weathering direction')
 for q in data.loops:layer.data[q.index].uv=uv[q.vertex_index]
 for f in data.polygons:f.use_smooth=True
 ob=bpy.data.objects.new(name,data);ob['kind']=k;G.objects.link(ob)
 if detail:
  mod=ob.modifiers.new('Retain rounded granite outlines','DECIMATE')
  mod.ratio=.55;mod.use_collapse_triangulate=True
 return ob
def stone(name,c,xr,zr,h,pitch,seed,n=36,m=21):
 pts=[];uv=[];faces=[]
 a0=.52+seed*.176
 for j in range(m+1):
  t=j/m;v=(2*t-1)*math.pi*.5
  y=math.sin(v)
  r=max(.003,math.cos(v))**(.37 if y>=0 else .58)
  for i in range(n):
   a=i/n*math.tau;X=math.sin(a);Z=math.cos(a)
   distress=1.+.093*math.sin(3*a+a0)+.066*math.cos(5*a-seed)+.039*math.cos(11*a+j*.31)
   x=r*math.copysign(abs(X)**.87,X)*xr*distress
   z=r*math.copysign(abs(Z)**.85,Z)*zr*distress+.24*x
   n0=noise.fractal(Vector((x*.83,z*.81,t*.64+seed)),.88,2.2,3)
   cov=grain(x*.18+z*.086+seed*.231,z*.22-y*.31)
   fissure=abs(x+z*.37+.17*math.sin(z*3.26)-.54)
   cleft=.147*math.exp(-(fissure/.136)**2)*max(0,y)**.73
   plateau=(y if y<=0 else .77*y**.37+.12*y)-.05*math.cos((x-z*.71)*1.41)*max(0,y)
   dip=.095*math.exp(-((z-.63*x+.36)/.34)**2)*max(0.,y)
   side=.055*math.sin(.91*x+z*.58+seed)+.026*math.sin(3.4*z+seed*.61)
   Y=h*plateau+x*pitch+.054*n0+.078*(cov-.49)-cleft-dip+side
   pts.append(Vector((c[0]+x,c[1]+z,c[2]+Y)))
   uv.append((i/n,t))
   if j:
    q=j*n+i;p=j*n+(i+1)%n
    faces.append((p-n,q-n,q,p))
 faces.append(tuple(range(n)))
 faces.append(tuple(range((m+1)*n-1,m*n-1,-1)))
 return zone(name,pts,faces,uv,66)
rock=[]
for args in [
 ('Underlying granite bench',(.10,.12,-.47),2.03,3.21,.85,.014,35),
 ('Broad pale slab low left',(.52,-1.41,-.11),1.33,1.60,.54,.035,71),
 ('Drip ledge with connected bevel',(-.79,.32,-.16),1.39,1.81,.76,-.055,407),
 ('Upper grey shield',(-.57,1.73,-.13),1.28,1.52,.82,-.057,834),
 ('Slumped quartz end',(.61,.91,-.27),1.32,1.14,.68,.036,321)
]:
 rock.append(stone(*args))
bpy.context.view_layer.update()
deps=bpy.context.evaluated_depsgraph_get()
trees=[BVHTree.FromObject(ob,deps) for ob in rock]
def moss(t,seed):
 p,n=t
 X=n.cross(Vector((0,1,0) if abs(n.y)<.84 else (1,0,0))).normalized();Z=n.cross(X)
 r=R.uniform(.052,.141);a=.418*seed
 v=[];f=[];uv=[]
 for j in range(4):
  s=j/3
  for i in range(8):
   a1=i/8*math.tau
   rim=r*max(.009,math.cos(s*math.pi*.5))*(1+.21*math.sin(a1*3+a))
   q=p+rim*(math.cos(a1)*X*.654+math.sin(a1)*Z*1.24)+n*(-.024+s*r*.29)
   v.append(q);uv.append((i/8,s))
   if j:
    k=j*8+i;h=j*8+(i+1)%8
    f.append((k-8,h-8,h,k))
 return zone('Irregular compact moss cushion',v,f,uv,43,False)
def lookup(x,y):
 p=Vector((x,y,3.3))
 hits=[b.ray_cast(p,Vector((0,0,-1)),5.9) for b in trees]
 hit=[h for h in hits if h[0] is not None and h[1].z>.28]
 if hit:
  q,n,_,_=min(hit,key=lambda v:v[-1]);return q,n
# The elongated pads sit in small groups along the fractures, not
# isolated bright disks across the middle of a clean rock.
for k in range(56):
 group=k%4
 z=[-.99,.02,.82,1.84][group]+R.uniform(-.61,.53)
 x=[.84,.14,-.58,-.21][group]+R.uniform(-.32,.37)+.19*math.sin(z*5.)
 t=lookup(x,z)
 if t:moss(t,k)
# Rock crevices have short evergreen sprays. Stem roots are cast against
# the Blender-evaluated stone; no flat plant cards or copied pictures.
def shoot(seat,idx):
    p,n=seat
    for j in range(3):
        an=idx*1.9+j*2.37;w=R.uniform(.11,.18)
        A=p-n*.035;Q=p+n*.12+Vector((math.cos(an)*w*.76,math.sin(an)*w*.76,.08+.03*R.random()))
        S=(Q-A);t=S.normalized();N=t.cross(Vector((0,0,1))).normalized()
        B=t.cross(N).normalized();ring=7
        ps=[];fs=[];uv=[]
        for v,k in enumerate((A,A.lerp(Q,.48),Q)):
            for i in range(ring):
                theta=i*math.tau/ring
                q=k+(N*math.cos(theta)+B*math.sin(theta))*(.017-v*.004)
                ps.append(q);uv.append((i/ring,v*.5))
                if v:
                    a=v*ring+i;b=v*ring+(i+1)%ring
                    fs.append((a-ring,b-ring,b,a))
        zone('Fresh stems in the rain-cleft',ps,fs,uv,42,False)
        for k in range(5):
            v=.22+.74*k/4
            an2=an+(-1)**k*(.72+.44*R.random())
            slope=Vector((math.cos(an2),math.sin(an2),.20-.23*R.random()))
            cross=Vector((-slope.y,slope.x,0.))
            width=R.uniform(.023,.043);length=R.uniform(.11,.21)
            P=A.lerp(Q,v);vs=[];faces=[];coords=[]
            for m,(t,sz) in enumerate(((0,.12),(.23,.8),(.48,1),(.76,.7),(1,.055))):
                for i in range(3):
                    a=i-1
                    q=P+slope*(t*length)+cross*(a*sz*width)+Vector((0,0,sz*(.026-.011*abs(a))))
                    vs.append(q);coords.append((i*.5,t))
                    if m and i:
                        b=m*3+i;faces.append((b-4,b-1,b,b-3))
            zone('Leathery evergreen in the rock joint',vs,faces,coords,58,False)

for k,(x,z) in enumerate(((-.83,-1.13),(.84,-1.00),(.77,.32),(-.74,1.26),(-.26,2.44),(.23,1.79))):
 t=lookup(x,z)
 if t:shoot(t,k)
raw=[];ids=[]
for ob in G.objects:
 node=ob.evaluated_get(deps);m=node.to_mesh();m.calc_loop_triangles()
 kind=int(ob['kind']);base=len(raw)
 uvs={}
 for q in m.loops:uvs.setdefault(q.vertex_index,m.uv_layers.active.data[q.index].uv)
 for v in m.vertices:
  x=v.co;n=v.normal.normalized();u,w=uvs[v.index]
  variation=.89+.109*math.sin(x.x*8.1+x.z*1.79)*math.cos(x.y*8.47+x.z*1.17)
  raw.append(struct.pack('<hhhhhhBBHH',*(round(q*1000) for q in (x.x,x.z,x.y)),
                        *(round(q*32767) for q in (n.x,n.z,n.y)),kind,round(255*variation),round(max(0,min(1,u))*65535),round(max(0,min(1,w))*65535)))
 for t in m.loop_triangles:
  x,y,z=t.vertices;ids.extend((base+x,base+z,base+y))
 node.to_mesh_clear()
data=struct.pack('<4sII',b'YKI1',len(raw),len(ids))+b''.join(raw)+struct.pack('<'+'H'*len(ids),*ids)
(out/'ikoiwa.yki').write_bytes(data)
print('Ikoiwa',len(raw),len(ids)//3,len(data))
bpy.ops.wm.save_as_mainfile(filepath=str(out/'白谷雲水峡-憩いの大岩.blend'))
