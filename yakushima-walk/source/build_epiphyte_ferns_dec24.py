"""Original tiny filmy fern study for damp mossy bark / stone.
Model two low irregular fan forms in Blender; no external geometry/images.
Export quantized local templates for exact on-mesh attachment in the browser.
"""
import argparse, math, random, struct, sys, base64
from pathlib import Path
import bpy
from mathutils import Vector
ap=argparse.ArgumentParser();ap.add_argument('--out',type=Path,required=True);args=ap.parse_args(sys.argv[sys.argv.index('--')+1:])
out=args.out;out.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
R=random.Random(556894);TAU=math.tau;OUT=Vector((0,0,1))
mat={}
for k,name,col,rough in [(51,"Very fine rhizome",(.105,.145,.064),.80),(58,"Filmy fern leaf",(.126,.336,.112),.50)]:
 m=bpy.data.materials.new(name);m.use_nodes=True;m.diffuse_color=(*col,1)
 bs=m.node_tree.nodes.get("Principled BSDF");bs.inputs["Base Color"].default_value=(*col,1);bs.inputs["Roughness"].default_value=rough;bs.inputs["Subsurface Weight"].default_value=.19 if k==58 else 0
 mat[k]=m
sets=[]
def mesh(name,p,f,k,uv,shade,variant):
 m=bpy.data.meshes.new(name);m.from_pydata(p,[],f);m.update()
 ob=bpy.data.objects.new(name,m);bpy.context.scene.collection.objects.link(ob)
 ob["materialKind"]=k;ob["tone"]=shade;ob["variant"]=variant;m.materials.append(mat[k])
 layer=m.uv_layers.new(name="LeafCoordinates")
 for loop in m.loops:layer.data[loop.index].uv=uv[loop.vertex_index]
 for poly in m.polygons:poly.use_smooth=True
 sets.append(ob)
def tube(name,points,radii,k,shade,var,sides=4):
 p=[];f=[];uv=[]
 for i,v in enumerate(points):
  d=(points[min(i+1,len(points)-1)]-points[max(0,i-1)]).normalized()
  A=d.cross(OUT if abs(d.dot(OUT))<.9 else Vector((1,0,0))).normalized();B=d.cross(A).normalized()
  for j in range(sides):
   a=TAU*j/sides;p.append(v+radii[i]*(math.cos(a)*A+math.sin(a)*B));uv.append((j/sides,i/(len(points)-1)))
   if i:
    b=(i-1)*sides+j;c=(i-1)*sides+(j+1)%sides;f.append((b,c,c+sides,b+sides))
 mesh(name,p,f,k,uv,shade,var)
for variant in (0,1):
 # Four asymmetric small fronds, irregular and fanlike. In local Blender
 # coordinates z is outward from the host, y is the upward tangent.
 for j,(angle,L) in enumerate(((-1.0,.165),(-.48,.215),(.16,.195),(.67,.172)) if variant==0 else ((-1.18,.145),(-.40,.205),(.31,.225),(.94,.163),(.09,.129))):
  angle+=R.uniform(-.10,.10);D=Vector((math.sin(angle),math.cos(angle),0));B=Vector((math.cos(angle),-math.sin(angle),0))
  collar=Vector((R.uniform(-.011,.011),R.uniform(-.010,.012),-.006))
  def axis(t):
   # Leaves creep upward and lift away from the wet supporting surface.
   return collar+D*L*(.17*t+.83*t**1.23)+B*.013*math.sin(t*2.1+j)*t+OUT*(.011+.051*math.sin(min(t,1)*2.43)+.034*t)
  seq=[collar-OUT*.014,collar]+[axis(t/9) for t in range(1,10)]
  tube(f'fine rachis {variant}-{j}',seq,[.0029,.0028]+[.0026*(1-i/9)**.85+.00055 for i in range(1,10)],51,.69+R.uniform(-.04,.06),variant,4)
  count=6 if variant==0 else 5
  for i in range(count):
   t=.22+.70*(i+.4)/count
   for sign in (-1,1):
    stem=axis(t+(.008 if sign>0 else 0));tangent=(axis(t+.015)-axis(t-.015)).normalized()
    cross=tangent.cross(OUT).normalized()*sign
    direct=(cross*.91+tangent*(.20+.37*t)).normalized()
    Lf=(.014+.038*math.sin(math.pi*(t*.97)))*(1-.32*t)*R.uniform(.86,1.12)
    half=Lf*(.22+R.random()*.10)
    side=OUT.cross(direct).normalized()
    rows=(0,.22,.49,.77,1);p=[];uv=[];f=[]
    curl=R.uniform(-.25,.24)
    for ri,u in enumerate(rows):
     width=max(.001,math.sin(math.pi*u))**.68*half
     mid=stem+direct*Lf*u+OUT*(.004*math.sin(u*math.pi)-.002*u*u)
     for jj,v in enumerate((-1,0,1)):
      edge=(1.0 if ri%2 else .77) if abs(v)>0 else 1.
      p.append(mid+side*(v*width*edge)+OUT*(width*(.28*(1-v*v)+curl*v)))
      uv.append(((v+1)*.5,u))
      if ri and jj:
       a=(ri-1)*3+jj-1;f.append((a,a+3,a+4,a+1))
    mesh(f'pinna {variant}-{j}-{i}-{sign}',p,f,58,uv,.67+R.uniform(-.04,.15),variant)
 # Tiny roots emerge within the supporting moss. Their tips extend a
 # few millimetres into the host, not out into the air.
 for k in range(4):
  a=TAU*k/4+.34*R.random();D=Vector((math.cos(a),math.sin(a),0))
  tube(f'rhizome {variant}-{k}',[Vector((0,0,-.012)),D*.012-OUT*.012,D*.036-OUT*.015],[.0028,.0019,.0005],51,.62,variant,4)
packed=[]
for variant in (0,1):
 V=[];F=[]
 for ob in sets:
  if ob["variant"]!=variant:continue
  m=ob.data;m.calc_loop_triangles();uv={}
  for loop in m.loops:uv.setdefault(loop.vertex_index,m.uv_layers.active.data[loop.index].uv)
  base=len(V);kind=ob["materialKind"];shade=ob["tone"]
  for v in m.vertices:
   p=v.co;n=v.normal.normalized();u,w=uv[v.index]
   xyz=[round(x*100000) for x in (p.x,p.z,p.y)]
   normal=[round(x*127) for x in (n.x,n.z,n.y)]
   if sum(x*x for x in normal)<3000:normal=[0,127,0]
   V.append(struct.pack("<hhhbbbBBBB",*xyz,*normal,kind,round(shade*255),round(max(0,min(1,u))*255),round(max(0,min(1,w))*255)))
  for tri in m.loop_triangles:
   a,b,c=tri.vertices;F.extend((base+a,base+c,base+b))
 assert len(V)<1500 and len(F)<4500,(len(V),len(F))
 blob=struct.pack("<HH",len(V),len(F))+b"".join(V)+struct.pack("<"+"H"*len(F),*F)
 packed.append(base64.b64encode(blob).decode())
 print("variant",variant,len(V),len(F)//3,len(blob))
bpy.ops.wm.save_as_mainfile(filepath=str(out/"白谷雲水峡-小着生シダ2種.blend"))
import json
(out/"epiphyte-fern-data.js").write_text("// Original Blender templates, generated by build_epiphyte_ferns_dec24.py.\nexport const epiphyteFernData="+json.dumps(packed,separators=(",",":"))+"\n")
