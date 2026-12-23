"""Dec 24: replace the broadleaf specimen, preserving both fern meshes byte for byte.

Run with --background --factory-startup --disable-autoexec --python-exit-code 1
--python build_understory.py -- --out DIR. Source is Z-up; runtime is Y-up.
"""
import argparse
import math
import random
import struct
import sys
from pathlib import Path

import bpy
from mathutils import Vector

parser = argparse.ArgumentParser()
parser.add_argument('--out', type=Path, required=True)
out = parser.parse_args(sys.argv[sys.argv.index('--')+1:]).out
out.mkdir(parents=True, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
material={}
for key,name,color in [(54,'Oval understory leaf',(.11,.26,.066)),
                       (49,'Fern pinna',(.14,.35,.086)),
                       (51,'Fine green-brown rachis',(.135,.15,.052))]:
    mat=bpy.data.materials.new(name)
    mat.diffuse_color=(*color,1)
    material[key]=mat

def mesh(group,name,points,faces,uv,kind,light):
    data=bpy.data.meshes.new(name)
    data.from_pydata(points,[],faces)
    data.update()
    data.materials.append(material[kind])
    layer=data.uv_layers.new(name='Blade')
    for loop in data.loops:layer.data[loop.index].uv=uv[loop.vertex_index]
    for p in data.polygons:p.use_smooth=True
    obj=bpy.data.objects.new(name,data)
    obj['kind']=kind;obj['light']=light
    group.objects.link(obj)

def blade(group,base,angle,length,width,rise,twist,kind,light):
    along=Vector((math.cos(angle),math.sin(angle),0))
    cross=Vector((-along.y,along.x,0))
    points=[];faces=[];uv=[]
    for i in range(7):
        t=i/6
        # Taper both ends and keep a real raised midrib and a twisted tip.
        w=max(.009,math.sin(math.pi*t)**(.62 if kind==54 else 1.05))*width
        spine=base+along*(t*length)+Vector((0,0,rise*t+length*.22*math.sin(math.pi*t)))
        for j in [-1,0,1]:
            v=spine+cross*(j*w)
            v.z+=(-.22*abs(j)+twist*j*t)*w
            points.append(v);uv.append(((j+1)/2,t))
        if i:
            u=(i-1)*3
            for j in range(2):faces.append((u+j,u+j+3,u+j+4,u+j+1))
    mesh(group,'Curved leaf blade',points,faces,uv,kind,light)

def stalk(group,points,r):
    vs=[];uv=[];faces=[]
    for i,p in enumerate(points):
        t=(points[min(i+1,len(points)-1)]-points[max(0,i-1)]).normalized()
        a=t.cross(Vector((1,0,0)) if abs(t.x)<.78 else Vector((0,0,1))).normalized()
        b=t.cross(a).normalized()
        for j in range(5):
            f=j*math.tau/5
            q=r*(1-.88*i/(len(points)-1))
            vs.append(p+q*(math.cos(f)*a+math.sin(f)*b))
            uv.append((j/5,i/(len(points)-1)))
            if i:
                now=i*5+j;nxt=i*5+((j+1)%5)
                faces.append((now-5,nxt-5,nxt,now))
    mesh(group,'Rooted petiole',vs,faces,uv,51,.78)

def fern(group,seed,reach,height,count):
    rng=random.Random(seed)
    for i in range(count):
        a=i*2.399963+rng.uniform(-.24,.24)
        ext=reach*rng.uniform(.64,1.10)
        lift=height*rng.uniform(.64,1.12)
        vec=Vector((math.cos(a),math.sin(a),0))
        root=Vector((.033*math.cos(a),.038*math.sin(a),-.12))
        def axis(t):
            return root+vec*(ext*t**1.55)+Vector((0,0,lift*math.sin(2.18*t)+.25*t))
        stalk(group,[axis(k/9) for k in range(10)],.014)
        for j in range(1,9):
            for side in (-1,1):
                t=(j+.16*side)/10
                p=axis(t)
                w=ext*(.103+.30*math.sin(math.pi*t)**1.3)*(1-.53*t)
                blade(group,p,a+side*(1.24-.78*t),w,w*.19,.018*side,
                      rng.uniform(-.34,.44),49,rng.uniform(.57,.91))
        blade(group,axis(.88),a,ext*.23,ext*.042,-.034,.12,49,.83)

def glossy_blade(group,base,angle,length,width,rise,roll,seed,light,young=False):
    # A real twisted lamina with irregular serration, recurved tip,
    # a raised central rib and two depressed edges. The UVs preserve
    # the browser's authored cuticle and vein textures.
    along=Vector((math.cos(angle),math.sin(angle),0))
    cross=Vector((-along.y,along.x,0))
    pts=[];faces=[];uv=[]
    for i in range(7):
        t=i/6
        profile=max(.018,math.sin(math.pi*t)**(.67 if not young else .87))*(1.06-.32*t)
        lateral=width*.11*math.sin(4.1*t+seed)*math.sin(math.pi*t)
        bow=length*(.17*math.sin(math.pi*t)-(.15 if young else .24)*t**3)
        spine=base+along*(length*t)+cross*lateral+Vector((0,0,rise*t+bow))
        for k in (-1.,-.5,0.,.5,1.):
            edge=abs(k)
            serration=1.+(.085*math.sin(i*2.94+seed+k*.56)+.046*math.sin(i*5.61-seed))*edge
            w=width*profile*serration*(1+.19*k*math.sin(3.4*t+seed))
            camber=w*(.32*(1-k*k)-.21*edge+roll*k*t*.42)
            # Slightly different folds on opposing veins, but no flat
            # parallelogram or paper-sharp regular blade.
            camber+=w*.11*math.sin(5.4*t+k*.97+seed)*edge
            pts.append(spine+cross*(k*w)+Vector((0,0,camber)))
            uv.append(((k+1)*.5,t))
        if i:
            off=(i-1)*5
            for j in range(4):faces.append((off+j,off+j+5,off+j+6,off+j+1))
    mesh(group,'Waxy serrated lamina with uneven folded veins',pts,faces,uv,54,light)

def petiole(group,branch,tip):
    # Slender actual petiole, only three faces wide at this scale.
    points=[];uv=[];faces=[]
    tangent=(tip-branch).normalized()
    a=tangent.cross(Vector((0,0,1)) if abs(tangent.z)<.9 else Vector((1,0,0))).normalized()
    b=tangent.cross(a).normalized()
    for i,center in enumerate((branch,branch.lerp(tip,.52)+Vector((0,0,.003)),tip)):
        for j in range(3):
            t=j*math.tau/3;r=.0056*(1-.62*i/2)
            points.append(center+r*(math.cos(t)*a+math.sin(t)*b));uv.append((j/3,i/2))
            if i:
                start=(i-1)*3+j;end=(i-1)*3+(j+1)%3
                faces.append((start,end,end+3,start+3))
    mesh(group,'Slim attached petiole',points,faces,uv,51,.76)

def broad(group,seed,height,spread,count):
    rng=random.Random(seed)
    for i in range(7):
        a=i*2.399963+rng.uniform(-.30,.30)
        h=height*rng.uniform(.60,1.08)
        w=spread*rng.uniform(.58,1.04)
        d=Vector((math.cos(a),math.sin(a),0))
        across=Vector((-math.sin(a),math.cos(a),0))
        young=i>=5
        root=Vector((.023*math.cos(a),.026*math.sin(a),-.13))
        def axis(t):
            return root+d*(w*(.31*t+.69*t*t))+across*(w*.14*math.sin(3.4*t+a)*t)+Vector((0,0,h*(1.20*t-.20*t*t)))
        pts=[axis(t/7) for t in range(8)]
        stalk(group,pts,.020 if i<4 else .013)
        for j in range(2,7):
            t=(j-.1)/6
            branch=axis(t)
            side=(-1 if j%2 else 1)
            ang=a+side*rng.uniform(.64,1.37)+rng.uniform(-.15,.12)
            L=rng.uniform(.22,.40)*(1.11-.21*t)*(1.13 if not young else .86)
            W=L*rng.uniform(.23,.32)*(1.05 if not young else .85)
            pet=Vector((math.cos(ang),math.sin(ang),.26+rng.random()*.24))
            start=branch+pet*(L*.12)
            petiole(group,branch,start)
            tone=rng.uniform(.56,.79)+(young*.13)+(.065*t)
            glossy_blade(group,start,ang,L,W,rng.uniform(-.080,.074),rng.uniform(-.55,.61),
                         rng.uniform(0,7),min(.98,tone),young)
        if i<4:
            branch=axis(.59)
            ang=a+rng.choice((-1,1))*rng.uniform(.82,1.44)
            tip=branch+Vector((math.cos(ang)*.19,math.sin(ang)*.19,.18))
            elbow=branch.lerp(tip,.52)+Vector((0,0,.03))
            stalk(group,[branch,elbow,tip],.007)
            for j,root2 in enumerate([elbow,tip]):
                q=ang+(-1 if j%2 else 1)*rng.uniform(.55,.92)
                L=rng.uniform(.20,.30)
                glossy_blade(group,root2,q,L,L*rng.uniform(.24,.30),.044,rng.uniform(-.3,.3),
                             rng.uniform(0,7),rng.uniform(.67,.86),True)

groups=[]
for label in ('Low arching mature fern','Cluster of glossy oval leaves','Upright young fern'):
    group=bpy.data.collections.new(label)
    scene.collection.children.link(group)
    groups.append(group)
fern(groups[0],71,.94,.44,6)
broad(groups[1],985,.92,.68,9)
fern(groups[2],487,.57,.79,5)

parts=[]
for group in groups:
    verts=[];indices=[]
    for obj in group.objects:
        data=obj.data;data.calc_loop_triangles()
        uv={}
        for loop in data.loops:uv.setdefault(loop.vertex_index,data.uv_layers.active.data[loop.index].uv)
        base=len(verts)
        for v in data.vertices:
            p=v.co;n=v.normal.normalized();u,w=uv[v.index]
            verts.append(struct.pack('<hhhhhhBBHH',*(round(x*1000) for x in (p.x,p.z,p.y)),
                *(round(x*32767) for x in (n.x,n.z,n.y)),obj['kind'],round(obj['light']*255),
                round(u*65535),round(w*65535)))
        for f in data.loop_triangles:
            a,b,c=f.vertices
            indices.extend((base+a,base+c,base+b))
    parts.append(struct.pack('<II',len(verts),len(indices))+b''.join(verts)+struct.pack('<'+'H'*len(indices),*indices))
    print(group.name,len(verts),len(indices)//3)
(out/'understory.yku').write_bytes(struct.pack('<4sHH',b'YKU1',len(parts),18)+b''.join(parts))
for i,group in enumerate(groups):
    for obj in group.objects:obj.location.x=2.65*i
bpy.ops.wm.save_as_mainfile(filepath=str(out/'白谷雲水峡-下草の3種-広葉樹改良.blend'))
