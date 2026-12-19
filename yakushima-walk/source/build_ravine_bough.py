"""Original dry-bank evergreen for Satsuki ravine (Blender 4.5 LTS).
Its editable surface mesh includes attached roots, bark flutes, and folded leaves.
No scene survey, third-party artwork, billboard image or geometry dependencies.
"""
import argparse,math,random,struct,sys
from pathlib import Path

import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree

a=argparse.ArgumentParser()
a.add_argument('--out',type=Path,required=True)
out=a.parse_args(sys.argv[sys.argv.index('--')+1:]).out
out.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
C=bpy.data.collections.new('Satsuki dry-bank evergreen');bpy.context.scene.collection.children.link(C)
R=random.Random(140953)
BARK,MOSS,LEAF=42,43,40
materials={}
for k,name,rgb,rough in [
 (BARK,'Silver-brown evergreen bark / long wet fractures',(.137,.103,.078),.68),
 (MOSS,'Pale moss cushions attached to bark',(.128,.236,.071),.84),
 (LEAF,'Folded evergreen blades (wet olive and bottle green)',(.094,.245,.059),.44),
]:
 m=bpy.data.materials.new(name);m.diffuse_color=(*rgb,1.);m.use_nodes=True
 s=m.node_tree.nodes['Principled BSDF'];s.inputs['Base Color'].default_value=(*rgb,1)
 s.inputs['Roughness'].default_value=rough
 materials[k]=m

def make(name,positions,polys,uv,kind,shade):
 m=bpy.data.meshes.new(name);m.from_pydata(positions,[],polys);m.update()
 o=bpy.data.objects.new(name,m);C.objects.link(o);m.materials.append(materials[kind]);o['kind']=kind
 o['shade']=shade
 l=m.uv_layers.new(name='Runtime surface')
 for loop in m.loops:l.data[loop.index].uv=uv[loop.vertex_index]
 for poly in m.polygons:poly.use_smooth=True
 return o

def tube(name,axis,radii,seed,n):
 ps=[Vector(p) for p in axis];vv=[];ff=[];uv=[]
 run=0;L=len(ps)
 for i,(p,r) in enumerate(zip(ps,radii)):
  if i:run+=(ps[i]-ps[i-1]).length
  T=(ps[min(i+1,L-1)]-ps[max(i-1,0)]).normalized()
  helper=Vector((0,1,0)) if abs(T.y)<.88 else Vector((1,0,0))
  U=T.cross(helper).normalized();V=T.cross(U).normalized()
  for j in range(n):
   k=math.tau*j/n
   ridge=1.+.142*math.sin(k*3+seed+.2*run)+.130*math.sin(k*7+seed-run*.81)+.06*math.cos(k*11-seed)
   if i==0:ridge*=1.07
   q=p+r*ridge*(math.cos(k)*U+math.sin(k)*V)
   vv.append(q);uv.append((j/(n-1),min(.993,.063+run*.134)))
   if i:
    x=(i-1)*n+j;y=(i-1)*n+(j+1)%n
    ff.append((x,y,y+n,x+n))
 ff.append(tuple(range(n-1,-1,-1)));ff.append(tuple(range(n*(L-1),n*L)))
 return make(name,vv,ff,uv,BARK,.71+.10*math.sin(seed))

def pad(i,p,n,r,tall):
 # Base ring dips into host and the lobes never separate from it.
 p=Vector(p)-Vector(n)*.045;T=Vector(n).normalized()
 U=T.cross(Vector((0.,1.,.022))).normalized()
 V=T.cross(U);vs=[];uv=[];fs=[];N=9
 for j in range(4):
  f=(1.,.81,.53,.035)[j];h=(-.019,.018,.053,.078)[j]*(.58+.42*tall)
  for k in range(N):
   a=math.tau*k/N
   l=f*r*(1.+.21*math.sin(3*a+i)+.12*math.cos(4*a-.83*i))
   vs.append(p+l*(math.cos(a)*1.2*U+math.sin(a)*.77*V)+T*h)
   uv.append((k/(N-1),j/3))
   if j:
    b=(j-1)*N+k;c=(j-1)*N+(k+1)%N
    fs.append((b,c,c+N,b+N))
 return make('Attached bark moss',vs,fs,uv,MOSS,.66+.24*R.random())

def curve(points,i,t):
 a,b,c,d=points[max(0,i-1)],points[i],points[i+1],points[min(len(points)-1,i+2)]
 return (2*b+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t)*.5

def leaf(p,end,w,s,bag):
 xy,polys,uv=bag
 T=(end-p).normalized();ac=T.cross(Vector((0.,0.,1.))).normalized()
 if ac.length<.49:ac=Vector((1,0,0))
 offset=len(xy)
 for j in range(4):
  f=j/3;outline=(.065,.94,.70,.032)[j]
  bow=math.sin(f*math.pi)*(.035+s*.079)
  center=p.lerp(end,f)+Vector((0.,0.,bow))
  for k in [-1,0,1]:
   v=center+ac*(k*w*outline)+Vector((0.,0.,-.37*abs(k)*w*outline+.19*k*s*w*outline))
   xy.append(v);uv.append(((k+1)/2,f))
   if j and k>-1:
    a=offset+j*3+k+1;polys.append((a-4,a-1,a,a-3))

# A slight lean towards light above the open stream; less symmetry and
# fewer foliage layers than the dense upright cedars at the main path.
main=[(0.,0.,-.61),(.02,-.025,.12),(.057,-.025,.48),(.187,.026,1.12),
 (.23,.039,1.67),(.35,.192,2.39),(.57,.405,3.01),(.85,.531,3.62),
 (.95,.61,4.25),(1.21,.71,4.91),(1.31,.68,5.39),(1.28,.67,5.86),(1.46,.73,6.19)]
radii=[.37,.405,.298,.259,.248,.220,.186,.152,.118,.081,.056,.032,.012]
stem=tube('Ravine evergreen / leaning hooked stem',main,radii,1.16,25)
for i,(x,y,z) in enumerate([(1.03,-.28,-.37),(-.93,.43,-.38),(.40,1.0,-.43),
 (-.62,-.86,-.43),(.50,-1.22,-.21),(-1.16,.06,-.30),(.84,.62,-.40)]):
 wide=.11+.07*R.random()
 tube(f'Root {i+1} / seated below bank',[(x*.11,y*.1,.42),(x*.42,y*.38,.13),
  (x*.76,y*.64,.016),(x,y,z)],[wide,wide*.79,wide*.52,.022],i*1.51,11)

boughs=[
 (4,[(.60,-.25,1.99),(1.19,-.53,2.38),(1.68,-.63,2.37),(2.07,-.83,2.51)],.10,False),
 (5,[(.75,.11,2.59),(1.28,-.39,2.65),(2.06,-.72,2.86),(2.56,-.89,2.98)],.113,True),
 (6,[(.05,.62,3.38),(-.51,.89,3.65),(-1.21,.93,3.65),(-1.62,1.24,3.82)],.11,True),
 (6,[(.87,.25,3.36),(1.40,.27,3.61),(2.13,.11,3.74),(2.68,.02,3.86)],.106,True),
 (7,[(1.03,.84,3.90),(1.56,1.15,4.12),(1.86,1.78,4.38),(2.08,2.04,4.47)],.093,True),
 (8,[(.50,.70,4.51),(.18,1.15,4.63),(-.19,1.66,4.87),(-.55,1.81,5.13)],.104,True),
 (9,[(1.48,.53,5.19),(1.83,.29,5.42),(2.20,.05,5.50),(2.58,.14,5.87)],.082,True),
 (10,[(1.38,.86,5.55),(1.64,1.23,5.78),(1.46,1.66,6.12),(1.34,1.80,6.25)],.072,True),
 (11,[(1.05,.40,6.02),(.95,.27,6.18),(.59,.10,6.33),(.35,.15,6.38)],.049,True),
]
for i,(j,limb,r,live) in enumerate(boughs):
 axis=[Vector(main[j])]+[Vector(t) for t in limb]
 R0=[r,r*.855,r*.67,r*.40,.010]
 points=[curve(axis,j,k*.5) for j in range(4) for k in range(2)]+[axis[-1]]
 widths=[R0[j]*(1-k*.5)+R0[j+1]*k*.5 for j in range(4) for k in range(2)]+[R0[-1]]
 tube('Connected bough '+str(i+1),points,widths,i*3.41,12)
 if not live:continue
 bag=([],[],[])
 for k in range(5):
  seg=1+min(2,k//2);position=curve(axis,seg,.22+.54*(k%2))
  T=(axis[seg+1]-axis[seg]).normalized()
  H=T.cross(Vector((0,0,1))).normalized()*(1 if k%2 else -1)
  S=(T*.56+H*(.55+.38*R.random())).normalized()
  l=(.29+.47*R.random())*(1.-.11*(k>3))
  end=position+S*l+Vector((0.,0.,.105+.12*R.random()))
  bend=position.lerp(end,.49)+Vector((0,0,.084))
  tube('Fine branch / blade attachments',[position,bend,end],
   [.025,.015,.0035],i+k*3.71,6)
  for m in range(4):
   t=.14+m*.231;p=position.lerp(bend,2*t) if t<.5 else bend.lerp(end,2*t-1.)
   for dir in [-1,1]:
    v=(S*.48+H*dir*(.51+.12*R.random())+Vector((0,0,.16*(.2+R.random())))).normalized()
    size=.170+.178*R.random()
    leaf(p,p+v*size,size*(.256+.054*R.random()),R.random(),bag)
 make('Folded leaves / cluster '+str(i+1),*bag,LEAF,.62+.30*R.random())

bpy.context.view_layer.update()
G=bpy.context.evaluated_depsgraph_get();host=BVHTree.FromObject(stem,G)
for i in range(43):
 angle=R.random()*math.tau;y=.30+3.68*R.random()
 o=Vector((.19+.89*math.cos(angle),.03+.91*math.sin(angle),y))
 d=Vector((-.9*math.cos(angle),-.91*math.sin(angle),0.)).normalized()
 p,n,_,_=host.ray_cast(o,d,1.4)
 if p is not None and y<3.8:pad(i,p,n,.05+.103*R.random(),R.random())

vertices=[];indices=[]
for o in C.objects:
 m=o.data;m.calc_loop_triangles();base=len(vertices);kind=int(o['kind']);uv=m.uv_layers.active
 coords={}
 for loop in m.loops:coords.setdefault(loop.vertex_index,uv.data[loop.index].uv)
 for v in m.vertices:
  x,y,z=v.co;nx,ny,nz=v.normal.normalized();u,w=coords[v.index]
  shade=o['shade']+.091*math.sin(x*7.4+y*6.8+z*6.9)+.047*math.cos(11.6*y-z*4.3)
  vertices.append(struct.pack('<hhhhhhBBHH',*(round(i*1000) for i in (x,z,y)),
   *(round(i*32767) for i in (nx,nz,ny)),kind,round(255*min(.97,max(.37,shade))),
   round(u*65535),round(w*65535)))
 for tr in m.loop_triangles:
  x,y,z=tr.vertices;indices.extend([base+x,base+z,base+y])
assert len(vertices)<10000 and len(indices)<40000
(out/'ravine-bough.ykd').write_bytes(struct.pack('>I',0x59524231)+struct.pack('<II',len(vertices),len(indices))+b''.join(vertices)+struct.pack('<'+'H'*len(indices),*indices))
bpy.ops.wm.save_as_mainfile(filepath=str(out/'さつき吊り橋-岸辺の常緑樹.blend'),compress=True)
print('Project mesh:',len(vertices),'vertices',len(indices)//3,'triangles')
