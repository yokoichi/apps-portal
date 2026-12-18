"""Author one river-worn cedar and its epiphytes in Blender 4.5 LTS.
Run with -- --out DIR; each asset uses metre-like compressed scene units.
The cutout-free runtime kit has one mesh; Blender keeps editable parts.
"""
import argparse
import math
import random
import struct
import sys
from pathlib import Path

import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree

parser = argparse.ArgumentParser()
parser.add_argument('--out', type=Path, required=True)
args = parser.parse_args(sys.argv[sys.argv.index('--')+1:])
out = args.out.resolve()
out.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

TAU = math.tau
BARK, WOOD, MOSS, GRANITE, INNER, SHOOT, ROOTBALL = 42, 53, 43, 41, 55, 54, 77
groups = []
mats = {}
for k,label,rgb,rough in [
    (BARK,'Cryptomeria bark • damp longitudinal fibres',(.125,.066,.031),.70),
    (WOOD,'Exposed cedar • darkened splinters',(.36,.205,.094),.77),
    (MOSS,'Saturated moss • raised colonies',(.109,.235,.055),.89),
    (GRANITE,'Weathered Yakushima granite',(.29,.28,.243),.74),
    (INNER,'Damp cryptomeria cavity wood',(.17,.102,.051),.81),
    (SHOOT,'Evergreen shoots in sheltered wood',(.105,.31,.076),.41),
    (ROOTBALL,'Wet soil held within the root plate',(.145,.103,.063),.90),
]:
    mat=bpy.data.materials.new(label)
    mat.diffuse_color=(*rgb,1)
    mat.use_nodes=True
    nd=mat.node_tree.nodes
    lk=mat.node_tree.links
    bs=nd.get('Principled BSDF')
    bs.inputs['Base Color'].default_value=(*rgb,1)
    bs.inputs['Roughness'].default_value=rough
    tex=nd.new('ShaderNodeTexNoise')
    coord=nd.new('ShaderNodeTexCoord')
    scale=nd.new('ShaderNodeVectorMath')
    scale.operation='MULTIPLY'
    scale.inputs[1].default_value=(4.2,4.2,.44) if k in (BARK,WOOD) else (1.,1.,1.3)
    tex.inputs['Scale'].default_value=22
    tex.inputs['Detail'].default_value=4
    lk.new(coord.outputs['Object'],scale.inputs[0])
    lk.new(scale.outputs[0],tex.inputs['Vector'])
    bump=nd.new('ShaderNodeBump')
    bump.inputs['Strength'].default_value=.33
    bump.inputs['Distance'].default_value=.065 if k==BARK else .041
    lk.new(tex.outputs['Fac'],bump.inputs['Height'])
    lk.new(bump.outputs['Normal'],bs.inputs['Normal'])
    mats[k]=mat


def collection(label):
    group=bpy.data.collections.new(label)
    scene.collection.children.link(group)
    groups.append(group)
    return group


def mesh(group,label,points,faces,kind,uv=None,levels=0,ratio=1):
    def create(dst,name):
        me=bpy.data.meshes.new(name);me.from_pydata(points,[],faces);me.update()
        obj=bpy.data.objects.new(name,me);dst.objects.link(obj)
        me.materials.append(mats[kind]);obj['kind']=kind
        for f in me.polygons:f.use_smooth=(kind!=WOOD)
        if uv:
            layer=me.uv_layers.new(name='Runtime detail UV')
            for loop in me.loops:layer.data[loop.index].uv=uv[loop.vertex_index]
        return obj
    obj=create(group,label)
    if levels:
        d=obj.modifiers.new('Control cage to sculpt','SUBSURF');d.levels=levels;d.render_levels=levels
    if ratio<1:
        dec=obj.modifiers.new('Browser geometry budget','DECIMATE');dec.ratio=ratio;dec.use_collapse_triangulate=True
    return obj


def smoothstep(v):
    v=max(0,min(1,v))
    return v*v*(3-2*v)


def axial(group,label,knots,radii,kind= BARK,sides=16,seed=1,splinter=False,tipRag=1.):
    pts,uv,faces=[],[],[]
    P=[Vector(k) for k in knots]
    run=0.
    for i,(p,r) in enumerate(zip(P,radii)):
        t=(P[min(i+1,len(P)-1)]-P[max(0,i-1)]).normalized()
        a=t.cross(Vector((0,0,1)) if abs(t.z)<.89 else Vector((0,1,0))).normalized()
        b=t.cross(a).normalized()
        if i:run+=(p-P[i-1]).length
        for j in range(sides):
            ang=TAU*j/sides
            pattern=.064*math.sin(7*ang+seed)+.068*math.sin(11*ang+i*.54)+.108*math.sin(4*ang+seed*.76)
            delta=(a*math.cos(ang)+b*math.sin(ang))*r*(1+pattern)
            ragged=splinter and i==len(P)-1
            end=(.24*math.sin(9*ang+seed)+.11*math.sin(3*ang)) if ragged else 0
            pts.append(tuple(p+delta+t*(end*tipRag)))
            uv.append((j/(sides-1),min(.99,run*.22)))
            if i:
                v=(i-1)*sides+j;u=(i-1)*sides+(j+1)%sides
                faces.append((v,u,u+sides,v+sides))
    faces.append(tuple(range(sides-1,-1,-1)))
    if not splinter: faces.append(tuple(range((len(P)-1)*sides,len(P)*sides)))
    obj=mesh(group,label,pts,faces,kind,uv)
    if splinter:
        # Natural fractures draw the eye with irregular recessed, coloured growth bands,
        # never a flat sawn face. Separate topology keeps material colours continuous per face.
        ring=[Vector(v) for v in pts[-sides:]]
        center=P[-1]-t*(.28*tipRag)
        vs=[];ust=[];fs=[]
        for j,r in enumerate((.10,.27,.43,.65,.80,1.0)):
            for k,edge in enumerate(ring):
                at=center.lerp(edge,r)
                relief=(.051*math.sin(k*6.2+seed)+.028*math.cos(j*3+k*.84))*math.sin(math.pi*r)
                at+=t*(relief*(.36+.64*tipRag))
                vs.append(tuple(at));ust.append((k/(sides-1),r))
                if j:
                    u=(j-1)*sides+k;w=(j-1)*sides+(k+1)%sides
                    # Outer grain faces point along the snapped axis. Inward
                    # normals turn the back-facing highlight chalk-white.
                    fs.append((w,u,u+sides,w+sides))
        fs.append(tuple(range(sides)))
        mesh(group,label+' / concentric ruptured heartwood',vs,fs,WOOD,ust)
    return obj


def cushion(group,center,scale,seed,kind=MOSS):
    rr=random.Random(seed)
    c=Vector(center)
    pts=[];uv=[];faces=[]
    for k in range(6):
        phi=math.pi*.5*k/5
        for j in range(11):
            a=TAU*j/11
            r=(1+.17*math.sin(a*4+seed)+.13*rr.random())*math.cos(phi)
            v=Vector((scale[0]*r*math.cos(a),scale[1]*r*math.sin(a),scale[2]*math.sin(phi)))
            pts.append(tuple(c+v));uv.append((rr.random(),.3+.65*k/5))
            if k:
                l=(k-1)*11+j;m=(k-1)*11+(j+1)%11
                faces.append((l,m,m+11,l+11))
    return mesh(group,'Moss lobe' if kind==MOSS else 'Micaceous rock edge',pts,faces,kind,uv)



bankwood=collection('沢に横たわる杉 / River-worn cryptomeria')
R=random.Random(218733)
# The broken face points upstream towards the entrance. The far root
# fan lies against the higher soil; the split side catches filtered light.
axis=[(.08,2.29,.23),(.18,1.64,.39),(.07,1.07,.53),(-.13,.37,.58),
      (-.34,-.39,.58),(-.48,-1.16,.48),(-.39,-1.87,.42),(-.22,-2.59,.36)]
r=[.36,.43,.44,.42,.39,.36,.33,.30]
timber=axial(bankwood,'Twisted cedar trunk / water-darkened furrows',axis,r,BARK,29,83,True,.75)
P=[Vector(q) for q in axis]
for k,(a,b,wide) in enumerate([
 ((.26,1.71,.51),(.92,2.78,.17),.17),
 ((-.11,1.84,.42),(-.94,3.03,-.12),.18),
 ((.19,1.38,.48),(1.29,1.85,-.12),.24),
 ((-.16,1.67,.27),(-1.12,2.25,.05),.16),
 ((-.02,1.24,.72),(-.54,2.89,.30),.17),
 ((.42,1.53,.35),(.91,.95,-.12),.17),
 ((-.36,.32,.70),(-.93,-.18,.76),.13),
 ((.10,.61,.73),(.53,.16,.96),.11),
 ((-.17,-.77,.74),(.16,-1.03,1.03),.105),
 ((-.57,-1.24,.60),(-1.12,-1.48,.35),.12),
 ((-.22,-1.70,.56),(.24,-2.01,.60),.091)
]):
    start=Vector(a);end=Vector(b);d=end-start
    mid=start+d*.44+Vector((.07*(-1)**k,.11*math.sin(k*.53),.17-.051*(k%4)))
    elbow=mid*.40+end*.60+Vector((.055*math.cos(k),.06*math.sin(k*2.4),.018))
    tip=end
    axial(bankwood,'Root rib' if k<6 else 'Broken cedar bough',[start,mid,elbow,tip],
      [wide,wide*.77,wide*.45,.021+wide*.115],BARK,11,208+k,k>=6,.18)
    if k<=6:
        drift=Vector(((-1)**k*.26,-.06*math.sin(k*2.9),-.13))
        axial(bankwood,'Divided root fibres',[mid,mid.lerp(elbow,.31)+drift*.34,elbow+drift*.65,tip+drift],
          [wide*.46,wide*.32,wide*.16,.012],BARK,8,517+k)
# A slim overlapping strip of weathered heartwood at the upper break,
# not a cylinder with a sawn-off circular cap.
for j in range(8):
    a=2*math.pi*j/8+.13; taper=.12+.19*R.random();p=P[-1]
    start=p+Vector((math.cos(a)*.229,.24,math.sin(a)*.22))
    tip=p+Vector((math.cos(a+.08)*(.24+.09*R.random()),-.16-taper,math.sin(a+.08)*(.24+.045*R.random())))
    axial(bankwood,'Wet split wood fibres',[start,start.lerp(tip,.44),start.lerp(tip,.76),tip],
      [.027+R.random()*.023,.024,.012,.005],WOOD,6,4172+j,True,.11)

bark=bpy.context.evaluated_depsgraph_get()
host=BVHTree.FromObject(timber,bark)
# Every moss cushion is planted from a cast on the actual upper skin.
for j in range(32):
    y=-2.21+j/31*4.33;x=.22*math.sin(y*1.3)-.13+.48*(R.random()-.5)
    p,n,_,_=host.ray_cast(Vector((x,y,1.76)),Vector((0,0,-1)))
    if p is None or n.z<.40:continue
    w=.052+.16*R.random();c=p-n*(.023+.012*R.random())
    cushion(bankwood,tuple(c),(w*(.8+.4*R.random()),w*(.8+.63*R.random()),w*.30),6810+j)
# Small live fern rosette borne in the upper crack as a scale cue.
def leaf(start,end,w,seed):
    p,q=Vector(start),Vector(end);d=q-p
    n=Vector((d.y,-d.x,0)).normalized()
    pts=[];f=[];uv=[]
    for j in range(5):
        t=j/4;s=math.sin(math.pi*t)**.71 if 0<t<1 else .071
        c=p.lerp(q,t)+Vector((0,0,.019*math.sin(math.pi*t)))
        for i in range(3):
            k=i-1;r=c+n*k*w*s+Vector((0,0,(1-k*k)*w*.29*s))
            pts.append(tuple(r));uv.append((i/2,t))
            if i and j:
                a=j*3+i;f.append((a-4,a-1,a,a-3))
    mesh(bankwood,'Fresh epiphyte pinna',pts,f,SHOOT,uv)
p,n,_,_=host.ray_cast(Vector((-.21,-.35,1.7)),Vector((0,0,-1)))
assert p is not None
base=p-Vector((0,0,.055))
for k in range(6):
    a=k*2.392;length=.36+.27*R.random();h=.15+.11*R.random()
    def at(t):return base+Vector((math.cos(a)*length*t,math.sin(a)*length*t,h*math.sin(t*2.44)+.061*t))
    axial(bankwood,'Live epiphyte rachis',[at(t/8) for t in range(9)],
      [.013*(1-t/10)+.002 for t in range(9)],SHOOT,6,755+k)
    for j in range(1,8):
        t=(j+.4)/8;root=at(t)
        for side in (-1,1):
            alpha=a+side*(1.15-.39*t);pinna=.102*math.sin(math.pi*t**.62)+.033
            q=root+Vector((math.cos(alpha)*pinna,math.sin(alpha)*pinna,.02*t-.031*(side>0)))
            leaf(root,q,pinna*.204,j+14*k)

for obj in bankwood.objects:
    if len(obj.data.vertices)>65 and obj is not timber:
        d=obj.modifiers.new('Runtime detail budget','DECIMATE')
        d.ratio=(.42 if obj.name.startswith('Moss') else .74)
        d.use_collapse_triangulate=True

# Quantization uses the established material ids. Negating triangle
# winding when moving from Blender z-up to WebGL y-up keeps front faces.
graph=bpy.context.evaluated_depsgraph_get()
verts=[];inds=[]
for obj in bankwood.objects:
    data=obj.evaluated_get(graph);me=data.to_mesh();me.calc_loop_triangles()
    i=len(verts);kind=int(obj['kind']);layer=me.uv_layers.active
    uvs={}
    if layer:
        for lp in me.loops:uvs.setdefault(lp.vertex_index,layer.data[lp.index].uv)
    for v in me.vertices:
        p=v.co;n=v.normal.normalized()
        uv=uvs.get(v.index,(.42,.12+.75*min(1.,max(0.,p.z))))
        wave=.095*math.sin(p.x*5.7+p.y*7.3+p.z*10.8)+.078*math.sin(6.5*p.y+8.7*p.z)
        l=round(255*min(.95,max(.38,.80+wave if kind!=WOOD else .70+wave)))
        verts.append(struct.pack('<hhhhhhBBHH',*(round(v*1000) for v in (p.x,p.z,p.y)),
           *(round(v*32767) for v in (n.x,n.z,n.y)),kind,l,*(round(max(0.,min(1.,u))*65535) for u in uv)))
    for f in me.loop_triangles:
        a,b,c=f.vertices;inds.extend((i+a,i+c,i+b))
    data.to_mesh_clear()
assert len(verts)<65535 and len(inds)<73500
(out/'creek-wood.ykd').write_bytes(struct.pack('<4sII',b'YKW1',len(verts),len(inds))+b''.join(verts)+struct.pack('<'+'H'*len(inds),*inds))
print('Creekwood',len(verts),len(inds)//3,'triangles')
bpy.ops.wm.save_as_mainfile(filepath=str(out/'白谷雲水峡-雨に濡れた倒木.blend'))
