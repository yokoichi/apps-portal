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
for k,name,c in [(66,'Pale pink feldspar granite',(.49,.422,.398)),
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
  mod.ratio=.61;mod.use_collapse_triangulate=True
 return ob
def stone(name,c,xr,zr,h,pitch,seed,n=41,m=27):
 pts=[];uv=[];faces=[]
 a0=.52+seed*.176
 for j in range(m+1):
  t=j/m;v=(2*t-1)*math.pi*.5
  y=math.sin(v)
  r=max(.003,math.cos(v))**.66
  for i in range(n):
   a=i/n*math.tau;X=math.sin(a);Z=math.cos(a)
   distress=1.+.093*math.sin(3*a+a0)+.066*math.cos(5*a-seed)+.039*math.cos(11*a+j*.31)
   x=r*X*xr*distress;z=r*Z*zr*distress+.29*x
   n0=noise.fractal(Vector((x*.83,z*.81,t*.64+seed)),.88,2.2,3)
   cov=grain(x*.18+z*.086+seed*.231,z*.22-y*.31)
   fissure=abs(x+z*.47+.21*math.sin(z*2.9)-.54)
   cleft=.143*math.exp(-(fissure/.13)**2)*max(0,y)**.7
   top=.29*max(0,y-.52)-.14*math.cos((x-z*.6)*1.6)*max(0,y)
   Y=h*(y-top)+x*pitch+.081*n0+.096*(cov-.48)-cleft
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
 ('Broad stone bench',(.07,.12,-.18),1.90,3.42,1.14,.02,35),
 ('High left stone dome',(-.96,.84,.39),.92,1.19,1.30,-.07,71),
 ('Break across the front',(.37,-1.45,-.25),1.42,1.54,.61,.11,407),
 ('Lower shoulder dip',(.88,-.02,-.31),1.20,2.08,.71,-.065,834)
]:
 rock.append(stone(*args))
bpy.context.view_layer.update()
deps=bpy.context.evaluated_depsgraph_get()
trees=[BVHTree.FromObject(ob,deps) for ob in rock]
def moss(t,seed):
 p,n=t
 X=n.cross(Vector((0,1,0) if abs(n.y)<.84 else (1,0,0))).normalized();Z=n.cross(X)
 r=R.uniform(.058,.174);a=.418*seed
 v=[];f=[];uv=[]
 for j in range(4):
  s=j/3
  for i in range(8):
   a1=i/8*math.tau
   rim=r*max(.009,math.cos(s*math.pi*.5))*(1+.21*math.sin(a1*3+a))
   q=p+rim*(math.cos(a1)*X+math.sin(a1)*Z)+n*(-.014+s*r*.47)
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
for k in range(67):
 z=R.uniform(-3.,3.)
 # Moss follows the two discontinuities instead of carpeting the pale rock.
 x=(.53-.47*z if k%3 else -.35+.40*z)+R.uniform(-.42,.48)
 t=lookup(x,z)
 if t:moss(t,k)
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
