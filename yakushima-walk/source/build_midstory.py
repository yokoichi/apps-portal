"""Author three small forked forest trees in Blender 4.5 LTS.

Run with --background --factory-startup --disable-autoexec --python-exit-code 1
--python build_midstory.py -- --out DIR. Source is Z-up; runtime is Y-up.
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
parser.add_argument('--bank', action='store_true')
args = parser.parse_args(sys.argv[sys.argv.index('--')+1:])
out = args.out
out.mkdir(parents=True, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
material={}
for key,name,color in [(54,'Oval understory leaf',(.11,.26,.066)),
                       (49,'Fern pinna',(.14,.35,.086)),
                       (51,'Fine green-brown rachis',(.135,.15,.052)),(42,'Rain-dark bark',(.21,.12,.069))]:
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

def stalk(group,points,r,kind=51,shape=0):
    width=9 if kind==42 else 5
    vs=[];uv=[];faces=[]
    for i,p in enumerate(points):
        t=(points[min(i+1,len(points)-1)]-points[max(0,i-1)]).normalized()
        a=t.cross(Vector((1,0,0)) if abs(t.x)<.78 else Vector((0,0,1))).normalized()
        b=t.cross(a).normalized()
        for j in range(width):
            f=j*math.tau/width
            taper=(1-.92*(i/(len(points)-1))**.7)
            q=r*taper*(1+.105*math.sin(f*4+shape)+.09*math.cos(f*3+i*.8))
            vs.append(p+q*(math.cos(f)*a+math.sin(f)*b))
            uv.append((j/width,points[i].z-points[0].z))
            if i:
                now=i*width+j;nxt=i*width+((j+1)%width)
                faces.append((now-width,nxt-width,nxt,now))
    mesh(group,'Bark or petiole',vs,faces,uv,kind,.91 if kind==42 else .81)


def make_tree(group,seed,tall,lean,reach,style):
    rng=random.Random(seed)
    root=Vector((0,0,-.27))
    def stem(t):
        f=t*t
        return root+Vector((lean*(f-.15*t), .4*math.sin(t*3.8)*t, tall*t))
    stalk(group,[stem(i/10) for i in range(11)],.14+style*.019,42,style)
    # Splayed feet close the silhouette to the ground; they are not props.
    for j in range(5):
        a=j*2.39+.38*style;r=rng.uniform(.28,.50)
        d=Vector((math.cos(a),math.sin(a),0))
        stalk(group,[stem(.15),d*r*.45+Vector((0,0,.05)),d*r+Vector((0,0,-.19))],.078,42,j)
    for i in range(8):
        t=.30+.083*i
        p=stem(t)
        a=i*2.399963+style*1.39+rng.uniform(-.37,.37)
        d=Vector((math.cos(a),math.sin(a),0))
        b=Vector((-d.y,d.x,0))
        span=reach*rng.uniform(.64,1.08)*(1-.048*i)
        h=rng.uniform(.25,.69)+.14*style
        def axis(t):
            return p+d*(span*t)+b*(.19*math.sin(t*math.pi))+Vector((0,0,h*t+.17*math.sin(t*3)))
        stalk(group,[axis(j/5) for j in range(6)],.067*(1-.068*i),42,i)
        for n in range(3):
            side=-1 if (n+i)%2 else 1
            start=axis(.44+.19*n)
            direction=(d*.41+b*side*.91).normalized()
            turn=rng.uniform(.32,.68)*span
            q=start+direction*(turn*.48)+Vector((0,0,.14))
            tip=q+direction*(turn*.52)+Vector((0,0,rng.uniform(-.13,.19)))
            stalk(group,[start,q,tip],.022,51,n)
            for j in range(3):
                f=(j+.6)/3
                o=q.lerp(tip,f)
                angle=math.atan2(direction.y,direction.x)+(1 if j%2==0 else -1)*rng.uniform(.47,1.22)
                l=rng.uniform(.21,.35)*(1.07-.10*j)
                blade(group,o,angle,l,l*rng.uniform(.21,.32),rng.uniform(-.088,.11),
                    rng.uniform(-.55,.49),54,rng.uniform(.60,.97))
        blade(group,axis(.96),a,.25,.059,-.028,.31,54,.84)
def canopy_bank(group,style):
    rng=random.Random(916053+style*86581)
    origin=Vector((0,0,-.32))
    lean=(-1.,.73,.48)[style]
    h=(3.42,4.74,4.14)[style]
    angles=((.59,3.26,4.72),(.72,3.74,5.61),(.28,2.59,4.88))[style]
    branch_len=(2.47,2.73,2.13)[style]
    fork=Vector((lean*.29,0,h*.28))
    hock=Vector((lean*.73,-.32,h*.54))
    stalk(group,[origin,origin.lerp(fork,.31),fork,hock,Vector((lean,0.,h))],.22+style*.035,42,style)
    for j in range(5):
        a0=j*2.3999+style*.43; r=.47+.40*rng.random()
        U=Vector((math.cos(a0),math.sin(a0),0))
        stalk(group,[fork.lerp(origin,.60),U*r*.41+Vector((0,0,.078)),U*r+Vector((0,0,-.29))],.075,42,j)
    for leg,a in enumerate(angles):
        side=Vector((math.cos(a),math.sin(a),0))
        across=Vector((-side.y,side.x,0))
        P=(fork,hock,fork.lerp(hock,.48))[leg]+side*.082
        L=branch_len*(.90+.17*rng.random())*(1.-.075*leg)
        def arm(t):
            return P+side*(L*t)+across*(.32*math.sin(t*3.2+leg)*t)+Vector((0,0,h*(.21*t+.16*math.sin(t*2.15)*t)))
        stalk(group,[arm(k/6) for k in range(7)],.12-leg*.022,42,leg)
        for k in range(5):
            f=.31+k*.14
            point=arm(f)
            left=(-1 if (k+leg)%2 else 1)
            A=(across*left*.77+side*.63).normalized()
            span=L*(.39-.064*k)*(.80+.33*rng.random())
            crown=point+A*span+Vector((0,0,.15+.033*k))
            swing=point.lerp(crown,.46)+side*.114
            stalk(group,[point,swing,crown],.028-k*.0023,51,k)
            for m in range(5):
                t=(.31+m*.14);base=point.lerp(swing,t*2) if t<.5 else swing.lerp(crown,(t-.5)*2)
                a0=math.atan2(A.y,A.x)+(1 if m%2 else -1)*rng.uniform(.29,1.12)
                ll=rng.uniform(.24,.41)*(.95+.12*style)*(.82+.40*(1-f))
                W=ll*rng.uniform(.212,.31)
                blade(group,base,a0,ll,W,rng.uniform(-.14,.11),rng.uniform(-.83,.70),54,rng.uniform(.63,.96))
                if m in (1,3):
                    blade(group,base,a0-1.14,ll*.86,W*.91,.044,.3,54,rng.uniform(.62,.88))
groups=[]
names=('Low wet crown','Fork with hooked leader','Crosswise evergreen tier') if args.bank else ('Low wide forked sapling','Bent layered lower canopy','Tall split-leader foliage')
for i,label in enumerate(names):
    g=bpy.data.collections.new(label);scene.collection.children.link(g);groups.append(g)
    if args.bank:canopy_bank(g,i)
    else:make_tree(g,191+i*781,3.7+i*.65,(-.42,1.08,.56)[i],(1.55,1.30,1.40)[i],i)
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
                round(max(0,min(1,u))*65535),round(max(0,min(1,w*.30))*65535) if obj['kind']==42 else round(max(0,min(1,w))*65535)))
        for f in data.loop_triangles:
            a,b,c=f.vertices
            indices.extend((base+a,base+c,base+b))
    parts.append(struct.pack('<II',len(verts),len(indices))+b''.join(verts)+struct.pack('<'+'H'*len(indices),*indices))
    print(group.name,len(verts),len(indices)//3)
(out/('bank-canopy.ykm' if args.bank else 'midstory.ykm')).write_bytes(struct.pack('<4sHH',b'YKM2',len(parts),18)+b''.join(parts))
for i,group in enumerate(groups):
    for obj in group.objects:obj.location.x=4.7*i
bpy.ops.wm.save_as_mainfile(filepath=str(out/('白谷雲水峡-谷の照葉樹.blend' if args.bank else '白谷雲水峡-枝葉の異なる低木.blend')))
