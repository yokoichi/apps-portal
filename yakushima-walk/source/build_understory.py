"""Author three original understory specimens in Blender 4.5 LTS.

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

def broad(group,seed,height,spread,count):
    rng=random.Random(seed)
    for i in range(count):
        a=i*2.399963+rng.uniform(-.38,.38)
        d=Vector((math.cos(a),math.sin(a),0))
        h=height*rng.uniform(.58,1.08)
        w=spread*rng.uniform(.66,1.05)
        base=Vector((0,0,-.13))
        pts=[base+d*(w*t*t)+Vector((0,0,h*t)) for t in (0,.18,.39,.60,.81,1)]
        stalk(group,pts,.023 if i%3==0 else .014)
        for j in range(2,6):
            s=-1 if j%2 else 1
            blade(group,pts[j],a+s*rng.uniform(.53,1.23),rng.uniform(.23,.42)*(1.13-(j-2)*.13),
                  rng.uniform(.037,.078),rng.uniform(-.095,.041),rng.uniform(-.45,.55),
                  54,rng.uniform(.49,1))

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
bpy.ops.wm.save_as_mainfile(filepath=str(out/'白谷雲水峡-下草の3種.blend'))
