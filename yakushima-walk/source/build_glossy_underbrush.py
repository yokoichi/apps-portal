"""Blender low shrubs inspired by Shiratani's evergreen forest understory.

Site references: Forestry Agency Yakusugi field inventory, geographic
features, and Yuichi Yokota's photos are shape references only.
--background --factory-startup --disable-autoexec --python-exit-code 1
--python build_glossy_underbrush.py -- --out DIR
"""
import argparse
from pathlib import Path
import random
import struct
import math
import sys
import bpy
from mathutils import Vector

parser=argparse.ArgumentParser()
parser.add_argument('--out',type=Path,required=True)
out=parser.parse_args(sys.argv[sys.argv.index('--')+1:]).out
out.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
mat={}
for kind,name,rgb in [(42,'Evergreen branch',(0.22,.114,.067)),(51,'Petiole',(0.27,.20,.075)),
                      (54,'Deep ovate evergreen blade',(.067,.235,.081)),(58,'Serrated lit evergreen blade',(.13,.31,.082))]:
    m=bpy.data.materials.new(name)
    m.diffuse_color=(*rgb,1.)
    mat[kind]=m

class Sculpt:
    def __init__(self):
        self.geometry={}
    def add(self,kind,verts,faces,uvs,light):
        old=self.geometry.setdefault(kind,([],[],[],[]))
        v,f,u,l=old
        f.extend(tuple(i+len(v) for i in face) for face in faces)
        v.extend(verts);u.extend(uvs);l.extend([light]*len(verts))
    def stem(self,points,r0,r1,kind,seed,sides):
        verts=[];faces=[];uv=[]
        for j,p in enumerate(points):
            t=j/(len(points)-1)
            T=(points[min(j+1,len(points)-1)]-points[max(0,j-1)]).normalized()
            A=T.cross(Vector((1,0,0)) if abs(T.x)<.77 else Vector((0,0,1))).normalized()
            B=T.cross(A).normalized()
            for k in range(sides):
                a=k*math.tau/sides
                r=(r0*(1-t)**1.11+r1*t)*(1.+.084*math.sin(a*3+seed+t))
                verts.append(p+r*(A*math.cos(a)+B*math.sin(a)))
                uv.append((k/sides,t))
                if j:
                    i=j*sides+k;n=j*sides+(k+1)%sides
                    faces.append((i-sides,n-sides,n,i))
        self.add(kind,verts,faces,uv,.71 if kind==42 else .90)

    def leaf(self,p,d,l,w,slope,twist,serrate,seed):
        rng=random.Random(seed)
        variation=random.Random(seed*823+47)
        edgeSide=-1 if variation.random()<.5 else 1
        wearing=variation.random()<.25
        biteAt=variation.uniform(.32,.79)
        edgeDepth=variation.uniform(.16,.40)
        skew=variation.uniform(-.18,.19)
        weather=variation.uniform(.78,1.04)
        b=Vector((-d.y,d.x,0)).normalized()
        if b.length<.1:return
        stem=p+d*(.14*l)
        self.stem([p,stem],.0037,.002,51,seed,4)
        verts=[];faces=[];uv=[]
        n=10 if serrate else 6
        for i in range(n+1):
            t=i/n
            # Dark leathery leaves taper to an oblique drip tip, the
            # lighter cultivar has a toothed silhouette, not alpha ink.
            w0=max(.0007,math.sin(math.pi*t)**(.72 if serrate else .63)*w)
            if serrate and 1<=i<n:w0*=1-.17*(i%2)
            spot=stem+d*l*t+Vector((0,0,(slope*t+.16*math.sin(math.pi*t)-.24*t**3)*l))
            spot+=b*(.15*w0*t*t*math.sin(seed))
            for j in [-1,0,1]:
                # Distinct leaf sides develop unevenly. A small insect or
                # weather-worn notch interrupts the edge on a minority
                # of blades, never the petiole or terminal tip.
                envelope=math.sin(math.pi*t)
                bite=edgeDepth*math.exp(-((t-biteAt)/.126)**2) if wearing and j==edgeSide else 0.
                sideWidth=w0*(1+skew*j*envelope-bite)
                at=spot+b*(sideWidth*j)
                curl=.11*math.sin(t*9.1+seed*.071)*abs(j)*envelope
                at.z+=w0*(-.30*abs(j)+twist*j*(t-.14)+.14*j*math.sin(t*8.3)+curl)
                verts.append(at);uv.append(((j+1)*.5,t))
            if i:
                a=(i-1)*3
                for k in [0,1]:
                    faces.append((a+k,a+k+3,a+k+4,a+k+1))
        kind=58 if serrate else 54
        tone=rng.uniform(.61,.94)
        self.add(kind,verts,faces,uv,tone)
        tones=self.geometry[kind][3]
        for i,(u,t) in enumerate(uv):
            # Persistent maturity and tissue is authored per blade, not
            # uniform glossy lime. The vein remains a dimmer ridge.
            edge=abs(u-.5)*2
            freckles=.5+.5*math.sin(seed*.117+t*15.2+u*8.7)
            patina=(.97+.055*freckles)*(.94+.07*t)*(.97+.045*edge)
            tones[len(tones)-len(uv)+i]=max(.41,min(.98,tone*patina*weather))

def design(model,seed,wide):
    rng=random.Random(seed)
    for j in range(4 if wide else 5):
        a=j*2.399963+rng.uniform(-.29,.26)
        A=Vector((math.cos(a),math.sin(a),0))
        B=Vector((-A.y,A.x,0))
        height=(1.38 if wide else 1.91)*rng.uniform(.73,1.26)
        reach=(.63 if wide else .45)*rng.uniform(.71,1.35)
        def limb(t):
            return A*reach*(.2*t+.8*t*t)+B*(.095*math.sin(t*4.4))+Vector((0,0,-.17+t*height))
        model.stem([limb(i/8) for i in range(9)],.047 if wide else .039,.005,42,j,8)
        for k in range(2 if wide else 3):
            t=(.48,.69,.83)[k]+rng.uniform(-.032,.048)
            p=limb(t)
            radial=(A*.72+B*((-1)**(j+k)*rng.uniform(.60,.94))).normalized()
            length=(.57 if wide else .42)*rng.uniform(.64,1.34)*(1-k*.08)
            def twig(s):
                return p+radial*(length*s)+Vector((0,0,(.12+(.13 if wide else .25)*s)*math.sin(s*1.3)))
            model.stem([twig(i/5) for i in range(6)],.0165,.0026,42,k,7)
            for m in range(8 if wide else 7):
                s=.17+m*(.76/(7 if wide else 6))
                turn=(1 if m%2==0 else -1)*rng.uniform(.64,1.37)
                ray=Vector((radial.x*math.cos(turn)-radial.y*math.sin(turn),
                            radial.x*math.sin(turn)+radial.y*math.cos(turn),0))
                size=(.183 if wide else .132)*rng.uniform(.77,1.19)*(1-.26*s)
                model.leaf(twig(s),ray,size,size*rng.uniform(.21,.32),
                           rng.uniform(-.26,.78),rng.uniform(-.57,.48),not wide,rng.randrange(1,98352))
        for k in range(5):
            apart=a+k*2.38
            d=Vector((math.cos(apart),math.sin(apart),0))
            model.leaf(limb(.82+.043*k),d,.19 if wide else .126,.047 if wide else .033,
                       .12+k*.036,(k-2)*.14,not wide,22+k*j)
    # Two surface roots welded to the clustered stems.
    for i in range(4):
        a=i*1.617+seed
        root=Vector((math.cos(a),math.sin(a),0))
        model.stem([Vector((0,0,-.035)),root*.16+Vector((0,0,-.025)),root*.31+Vector((0,0,-.16))],
                   .073,.011,42,i,8)

parts=[]
for i,label in enumerate(('Glossy clustered evergreen','Serrated low forest foliage')):
    group=bpy.data.collections.new(label)
    scene.collection.children.link(group)
    sc=Sculpt()
    design(sc,773+i*3147,i==0)
    vertices=[];indices=[]
    for kind,(v,f,u,l) in sc.geometry.items():
        data=bpy.data.meshes.new(mat[kind].name)
        data.from_pydata(v,[],f);data.update()
        data.materials.append(mat[kind])
        texture=data.uv_layers.new(name='Leaf shape')
        for loop in data.loops:texture.data[loop.index].uv=u[loop.vertex_index]
        for poly in data.polygons:poly.use_smooth=True
        obj=bpy.data.objects.new(mat[kind].name,data)
        obj.location.x=i*3.7
        group.objects.link(obj)
        base=len(vertices)
        for idx,a in enumerate(data.vertices):
            p=a.co;n=a.normal.normalized()
            U,V=u[idx]
            vertices.append(struct.pack('<hhhhhhBBHH',*(round(x*1000) for x in (p.x,p.z,p.y)),
                             *(round(x*32767) for x in (n.x,n.z,n.y)),kind,round(l[idx]*255),round(U*65535),round(V*65535)))
        data.calc_loop_triangles()
        for tri in data.loop_triangles:
            a,b,c=tri.vertices
            indices.extend((base+a,base+c,base+b))
    print(label, len(vertices),len(indices)//3)
    parts.append(struct.pack('<II',len(vertices),len(indices))+b''.join(vertices)+struct.pack('<'+'H'*len(indices),*indices))
(out/'evergreen-shrubs.ykb').write_bytes(struct.pack('<4sHH',b'YKB1',len(parts),18)+b''.join(parts))
bpy.ops.wm.save_as_mainfile(filepath=str(out/'白谷雲水峡-照葉樹の低木と若葉.blend'))
