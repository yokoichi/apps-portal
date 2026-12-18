"""Author a single rainy forest-floor study. Blender 4.5 LTS, original geometry.
Blender Z-up, evaluated mesh encoded as little-endian YKF1 for browser use.
blender --background --factory-startup --python build_wet_fern.py -- --out DIR
"""
import argparse,math,random,struct,sys
from pathlib import Path
import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree
parser=argparse.ArgumentParser()
parser.add_argument('--out',type=Path,required=True)
target=parser.parse_args(sys.argv[sys.argv.index('--')+1:]).out
target.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
R=random.Random(22680217)
TAU=math.tau
UP=Vector((0,0,1))
GRANITE,MOSS,RACHIS,PINNA=41,43,51,58
M={}
for kind,name,rgb,rough in [
  (GRANITE,'花崗岩・しっとりと鈍い結晶',(.255,.269,.233),.72),
  (MOSS,'岩の割れ目のコケ・薄い起伏',(.077,.189,.055),.88),
  (RACHIS,'シダの軸・影の中のオリーブ褐色',(.175,.186,.072),.59),
  (PINNA,'雨あがりの羽片・表面の細い葉脈',(.122,.339,.081),.29)]:
    mat=bpy.data.materials.new(name)
    mat.diffuse_color=(*rgb,1)
    mat.use_nodes=True
    tree=mat.node_tree
    bs=tree.nodes.get('Principled BSDF')
    bs.inputs['Base Color'].default_value=(*rgb,1)
    bs.inputs['Roughness'].default_value=rough
    n=tree.nodes.new('ShaderNodeTexNoise')
    n.inputs['Scale'].default_value=105 if kind==PINNA else 36
    n.inputs['Detail'].default_value=3.2
    wave=tree.nodes.new('ShaderNodeBump')
    wave.inputs['Strength'].default_value=.18 if kind==PINNA else .39
    wave.inputs['Distance'].default_value=.008 if kind==PINNA else .083
    tree.links.new(n.outputs['Fac'],wave.inputs['Height'])
    tree.links.new(wave.outputs['Normal'],bs.inputs['Normal'])
    M[kind]=mat

def append(name,points,faces,kind,uv,shade):
    model=bpy.data.meshes.new(name)
    model.from_pydata(points,[],faces)
    model.update()
    ob=bpy.data.objects.new(name,model)
    scene.collection.objects.link(ob)
    ob['material kind']=kind
    ob['lightness']=shade
    model.materials.append(M[kind])
    for f in model.polygons:f.use_smooth=True
    lay=model.uv_layers.new(name='Blade coordinate • across, from base')
    for loop in model.loops:lay.data[loop.index].uv=uv[loop.vertex_index]
    return ob

def tube(name,seq,radii,n,shade):
    pts=[];faces=[];uv=[]
    for j,p in enumerate(seq):
        tangent=(seq[min(j+1,len(seq)-1)]-seq[max(j-1,0)]).normalized()
        reference=UP if abs(tangent.dot(UP))<.91 else Vector((0,1,0))
        w=tangent.cross(reference).normalized()
        v=tangent.cross(w).normalized()
        for i in range(n):
            a=TAU*i/n
            pts.append(p+radii[j]*(math.cos(a)*w+math.sin(a)*v))
            uv.append((i/n,j/(len(seq)-1)))
            if j:
                a=(j-1)*n+i;b=(j-1)*n+(i+1)%n
                faces.append((a,b,b+n,a+n))
    faces.append(tuple(range(n-1,-1,-1)))
    faces.append(tuple(range(len(pts)-n,len(pts))))
    append(name,pts,faces,RACHIS,uv,shade)

# A thin granite base under the crown. Moss is concentrated on the side
# turned away from the path and in the fissures; not a green smooth sphere.
rough_phase=.68
stone_center=Vector((-.17,-.11,-.023))
rings=(0.04,.18,.36,.60,.83,1.07,1.34,1.62,1.88,2.12,2.39,2.68,3.12)
N=18
def stone(a,b):
    v=1+.09*math.cos(a*3+rough_phase)+.069*math.sin(a*5-b*1.74)+.048*math.sin(b*6.8+.42)
    X=.47*math.cos(a)*math.sin(b)*v
    Y=.33*math.sin(a)*math.sin(b)*v
    Z=.32*math.cos(b)+.028*math.sin(a*5+b*3)+.022*math.cos(a*11+b)
    return stone_center+Vector((X,Y,Z))
p=[];faces=[];uv=[]
for k,b in enumerate(rings):
    for i in range(N):
        a=i*TAU/N
        p.append(stone(a,b));uv.append((i/N,k/(len(rings)-1)))
        if k:
            v=(k-1)*N+i;w=(k-1)*N+(i+1)%N
            faces.append((v,w,w+N,v+N))
faces.append(tuple(range(N-1,-1,-1)))
faces.append(tuple(range(len(p)-N,len(p))))
append('濡れた花崗岩／植生の下地',p,faces,GRANITE,uv,.81)
stone_surface=BVHTree.FromPolygons(p,faces)
for i in range(14):
    a=TAU*R.random();b=R.uniform(.57,1.62)
    mid=stone(a,b)
    normal=Vector(((mid.x-stone_center.x)*2.,(mid.y-stone_center.y)*3.,(mid.z-stone_center.z)*3.)).normalized()
    right=normal.cross(UP).normalized()
    across=normal.cross(right).normalized()
    radius=R.uniform(.032,.102)
    edge=[]
    for j in range(7):
        x=j*TAU/7
        swell=.86+.22*R.random()
        edge.append(mid+radius*swell*(math.cos(x)*right+math.sin(x)*across)-normal*.013)
    for e in edge:
        hit=stone_surface.ray_cast(Vector((e.x,e.y,2.)), -UP)[0]
        if hit is not None:e.z=hit.z-.020
    pts=[mid+normal*(.025+radius*.53)]+edge
    polys=[(0,j+1,((j+1)%7)+1) for j in range(7)]
    append('岩肌の割れ目のコケ房',pts,polys,MOSS,[(.5,1)]+[(j/7,.16) for j in range(7)],R.uniform(.64,.96))

# The arch of each frond emerges from the same wet root collar. Attached
# pairs of asymmetric, serrated lamina have curved cross sections and
# their own UV. Main shafts remain Botanical solids, not alpha cards.
collar=Vector((.103,.111,.022))
jitter=(.10,-.12,.06,.18,-.11,.095,-.13,.14,.24)
lengths=(1.21,.92,1.34,1.18,.91,1.30,1.08,.86,.64)
heights=(.83,.94,.72,.89,.61,.77,1.02,.84,.90)
for f in range(len(lengths)):
    angle=f*TAU/8+jitter[f]
    L=lengths[f];H=heights[f]
    radial=Vector((math.cos(angle),math.sin(angle),0))
    side=Vector((-math.sin(angle),math.cos(angle),0))
    arch=.14*math.sin(f*7.+.21)
    def axis(t):
        rise=H*(1.24*math.sin(1.85*t)-.29*t**2.5)
        reach=L*(.07*t+.90*t**1.63)
        turn=arch*t*t+.046*math.sin(3.9*t+f*.83)*t
        return collar+reach*radial+turn*side+rise*UP
    points=[axis(j/16) for j in range(17)]
    root=collar+Vector((-.024,.018,-.255))
    approach=[root,root.lerp(points[0],.46),*points]
    tube(f'羽状葉の軸 {f+1}',approach,[.012,.014]+[.014*(1-j/16)**1.21+.0018 for j in range(17)],5,.76+R.random()*.12)
    num=7 if f>=6 else 10
    for j in range(num):
        for sign in (-1,1):
            u=.302+.67*(j+.22*(sign>0)+.07*R.random())/num
            stem=axis(u)
            tangent=(axis(u+.009)-axis(u-.009)).normalized()
            cross=tangent.cross(UP).normalized()*sign
            d=(cross*(.79+.05*R.random())+tangent*(.59+.13*u)).normalized()
            across=UP.cross(d).normalized()
            whole=(.088+.24*math.sin(math.pi*(.115+.87*j/num)))*(.73+.32*L)*R.uniform(.94,1.08)
            breadth=whole*(.11+.074*R.random())
            droop=R.uniform(.13,.34)
            lift=R.uniform(.09,.26)
            keep=(0.,.085,.19,.31,.44,.56,.70,.85,.956,1.)
            cloud=[];uvers=[];quads=[]
            for k,t in enumerate(keep):
                profile=(max(.0007,math.sin(math.pi*t))**.77)*(.96-.37*t)
                mid=stem+d*whole*t+UP*whole*(lift*math.sin(math.pi*t)-droop*t*t)
                twist=.088*math.sin(t*4.1+f*.27)*sign
                for i,q in enumerate((-1.,0.,1.)):
                    serration=1.+(.135 if k%2 else -.18)*abs(q)*(1-.57*t)
                    curve=profile*breadth*q*serration*(1+.13*q)
                    depth=profile*breadth*(.24*(1.-q*q)+twist*q-.20*abs(q)**1.2)
                    cloud.append(mid+across*curve+UP*depth)
                    uvers.append(((q+1)*.5,t))
                    if k and i:
                        l=(k-1)*3+i-1
                        quads.append((l,l+3,l+4,l+1))
            append(f'軸から連続する羽片 {f+1}-{j+1}/{sign}',cloud,quads,PINNA,uvers,
                   R.uniform(.57,.89)+(f>=6)*.059)
    # Terminal leaflet broadens near the very end instead of leaving a
    # naked thin line against the rain-lit gap.
    tail=[axis(.938),axis(.97),axis(.992),axis(1.021)]
    pts=[tail[0], tail[1]+.027*side, tail[1]+.009*UP, tail[1]-.026*side,
         tail[2]+.019*side, tail[2]+.007*UP, tail[2]-.018*side,tail[3]]
    append(f'先端の羽片 {f+1}',pts,[(0,1,2),(0,2,3),(1,4,5,2),(2,5,6,3),(4,7,5),(5,7,6)],
           PINNA,[(.5,0),(0,.35),(.5,.35),(1,.35),(0,.67),(.5,.67),(1,.67),(.5,1)],.81)
for i in range(11):
    a=i*TAU/11
    u=Vector((math.cos(a),math.sin(a),0))
    p=collar+u*.046+UP*.031
    end=p+u*R.uniform(.12,.33)+UP*R.uniform(-.29,-.17)
    tube('地面に続く根元',[p,p.lerp(end,.47)+UP*.054,end],[.019,.013,.0034],6,.71)

def export(scene):
    vertices=[];indices=[]
    for ob in scene.objects:
        me=ob.data
        me.calc_loop_triangles()
        uv={}
        for loop in me.loops:
            uv.setdefault(loop.vertex_index,me.uv_layers.active.data[loop.index].uv)
        base=len(vertices)
        kind=int(ob['material kind']);shade=ob['lightness']
        for v in me.vertices:
            p,n=v.co,v.normal.normalized()
            u,w=uv[v.index]
            pos=tuple(round(k*1000) for k in (p.x,p.z,p.y))
            norm=tuple(round(k*32767) for k in (n.x,n.z,n.y))
            if sum(k*k for k in norm)<1000000:norm=(0,32767,0)
            light=int(min(.97,max(.29,shade+.037*math.cos(8.51*p.x+2.61*p.y+9.63*p.z)))*255)
            vertices.append(struct.pack('<hhhhhhBBHH',*pos,*norm,kind,light,
                round(65535*max(0,min(1,u))),round(65535*max(0,min(1,w)))))
        for tri in me.loop_triangles:
            a,b,c=tri.vertices
            indices.extend((base+a,base+c,base+b))
    assert len(vertices)<12000 and len(indices)<36900, (len(vertices),len(indices))
    return struct.pack('<4sHHII',b'YKF1',1,18,len(vertices),len(indices))+b''.join(vertices)+struct.pack('<'+'H'*len(indices),*indices),len(vertices),len(indices)//3
blob,v,f=export(scene)
(target/'wet-fern.ykd').write_bytes(blob)
bpy.ops.wm.save_as_mainfile(filepath=str(target/'白谷雲水峡-雨あがりのシダ.blend'))
print('Wet fern:',v,'vertices',f,'triangles',len(blob),'bytes')
