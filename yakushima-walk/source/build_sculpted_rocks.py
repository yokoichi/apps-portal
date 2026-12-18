"""Sculpt Shiratani foreground boulders using CC0 measured relief in Blender 4.5 LTS.
blender --background --factory-startup --python build_sculpted_rocks.py -- --out DIR
The authored axis is Blender Z-up. The compact runtime output uses Y-up.
"""
import argparse
import math
import random
import struct
import sys
from pathlib import Path

import bpy
from mathutils import Vector, noise
from mathutils.bvhtree import BVHTree

parser = argparse.ArgumentParser()
parser.add_argument('--out', type=Path, required=True)
parser.add_argument('--relief', type=Path, required=True)
args = parser.parse_args(sys.argv[sys.argv.index('--')+1:])
out = args.out.resolve()
out.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

TAU = math.tau
BARK, WOOD, MOSS, GRANITE, LEAF = 42, 53, 43, 41, 54
groups = []
mats = {}
for k,label,rgb,rough in [
    (BARK,'Cryptomeria bark • damp longitudinal fibres',(.125,.066,.031),.70),
    (WOOD,'Exposed cedar • darkened splinters',(.36,.205,.094),.77),
    (MOSS,'Saturated moss • raised colonies',(.109,.235,.055),.89),
    (GRANITE,'Weathered Yakushima granite',(.29,.28,.243),.74),
    (LEAF,'Individually curved evergreen foliage',(.108,.300,.073),.51),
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


def axial(group,label,knots,radii,kind= BARK,sides=16,seed=1,splinter=False):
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
            if ragged and seed==73:
                cleft=max(0.,math.cos(ang*1.8-.61))**4
                end=.104*math.sin(13*ang+seed)+.068*math.sin(6*ang)+.139*math.cos(3*ang)-.26*cleft
            pts.append(tuple(p+delta+t*end))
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
        center=P[-1]-t*.28
        vs=[];ust=[];fs=[]
        for j,r in enumerate((.10,.27,.43,.65,.80,1.0)):
            for k,edge in enumerate(ring):
                at=center.lerp(edge,r)
                relief=(.051*math.sin(k*6.2+seed)+.028*math.cos(j*3+k*.84))*math.sin(math.pi*r)
                at+=t*relief
                vs.append(tuple(at));ust.append((k/(sides-1),r))
                if j:
                    u=(j-1)*sides+k;w=(j-1)*sides+(k+1)%sides
                    fs.append((u,w,w+sides,u+sides))
        fs.append(tuple(range(sides-1,-1,-1)))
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


def root_flare(group,base,seed,num=6,size=1.):
    rand=random.Random(seed)
    x,y,z=base
    for i in range(num):
        a=TAU*i/num+rand.uniform(-.2,.2)
        r=rand.uniform(.55,1.23)*size
        at=lambda t,f,h:(x+r*f*math.cos(a+t),y+r*f*math.sin(a+t),z+h*size)
        axial(group,'Sinuous anchoring root',[
            at(0,.12,.45),at(.12,.36,.255),at(-.17,.67,.11),
            at(.11,1,.03),at(.26,1.25,-.17)],
            [v*size for v in (.29,.24,.151,.081,.028)],BARK,10,seed+i)



def spray(group,center,bearing,width,seed):
    rng=random.Random(seed)
    points=[];faces=[];uv=[]
    for i in range(8):
        th=bearing+(i%5-2)*.49+rng.uniform(-.62,.62)
        D=Vector((math.cos(th),math.sin(th),0))
        B=Vector((-D.y,D.x,0))
        at=center+D*(width*rng.uniform(.04,.73))+Vector((0,0,width*rng.uniform(-.23,.30)))
        blade=width*rng.uniform(.19,.52)
        bend=rng.uniform(-.37,.33)*blade
        start=len(points)
        for j in range(5):
            t=j/4.
            w=blade*(.021+.161*math.sin(t*math.pi)**.72)
            hub=at+D*(blade*t)+Vector((0,0,math.sin(t*math.pi)*blade*.25+bend*t))
            for side in [-1,0,1]:
                q=hub+B*w*side
                q.z-=abs(side)*w*.22+t*w*.32*side
                points.append(q);uv.append(((side+1)*.5,t))
            if j:
                row=start+(j-1)*3
                for u in range(2):faces.append((row+u,row+u+3,row+u+4,row+u+1))
    mesh(group,'Fanned evergreen blades in shade',points,faces,LEAF,uv)


# The same Poly Haven rock relief already attributed in the project.
# Sample it as a physical local displacement on a small authored set.
raster=bpy.data.images.load(str(args.relief),check_existing=True)
raster.colorspace_settings.name='Non-Color'
rw,rh=raster.size
rvalues=list(raster.pixels[:])
def grain(a,b):
    X=(a%1.)*rw;Y=(b%1.)*rh
    x=int(X);y=int(Y);u=X-x;v=Y-y
    def p(x,y):return rvalues[((y%rh)*rw+x%rw)*4]
    return (p(x,y)*(1-u)+p(x+1,y)*u)*(1-v)+(p(x,y+1)*(1-u)+p(x+1,y+1)*u)*v

def boulder(group,centre,scale,seed,plate=False,sub=4):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub,radius=1)
    obj=bpy.context.object
    obj.name=('Low split slab' if plate else 'River-worn sloped boulder')
    for c in list(obj.users_collection):c.objects.unlink(obj)
    group.objects.link(obj)
    rng=random.Random(seed)
    fac=Vector((rng.uniform(-.24,.24),.045,rng.uniform(.13,.27)))
    for v in obj.data.vertices:
        n=v.co.normalized()
        tile=grain(n.x*.43+n.z*.26+.11*seed,n.y*.51-n.z*.38+.23)
        chip=noise.fractal(n*4.75+Vector((seed*.21,1.9,.88)),.86,2.14,3)
        sh=(1+.17*chip+.093*math.cos(n.x*3.2+n.y*3.4+seed)+(tile-.53)*.22)
        x,y,z=n*sh
        # Facets and faintly detached strata only on the carved face.
        # The back and submerged foot retain support volume.
        cleft=(.08 if plate else .064)*math.sin(y*5.7+x*7.2+seed)
        x=min(x,.88+.16*y+cleft)
        y=max(y,-.93+.26*x-cleft)
        z=min(z,(.63 if plate else .84)+.13*x+fac.x*y+.075*chip)
        v.co=(centre[0]+x*scale[0],centre[1]+y*scale[1],centre[2]+z*scale[2])
    obj.data.materials.append(mats[GRANITE]);obj['kind']=GRANITE
    for f in obj.data.polygons:f.use_smooth=True
    modifier=obj.modifiers.new('Keep real cracks in browser budget','DECIMATE')
    modifier.ratio=.76 if sub==4 else .85
    modifier.use_collapse_triangulate=True
    return obj

for i,label in enumerate(('Asymmetric split boulder','Lichen cracked slab','Low crown and drowned side')):
    g=collection(label)
    rb=random.Random(13575+i*821)
    specs=[
      (((0,.12,-.28),(.98,.88,1.11),False),((-.52,-.39,-.30),(.67,.45,.57),True)),
      (((.12,.01,-.36),(1.22,.71,1.16),True),((-.42,.24,-.06),(.67,.52,.63),False)),
      (((-.06,-.08,-.37),(1.11,1.14,1.00),False),((.51,.32,-.25),(.47,.56,.66),True))
    ]
    stones=[]
    for j,(c,d,k) in enumerate(specs[i]):
        stones.append(boulder(g,c,d,i*471+j*897+38,k,4 if j==0 else 3))
    bpy.context.view_layer.update()
    graph=bpy.context.evaluated_depsgraph_get()
    bvs=[BVHTree.FromObject(ob,graph) for ob in stones]
    for j in range(18):
        x=rb.uniform(-.99,.99)
        y=rb.uniform(-.84,.92)
        if (x*.91)**2+(y*.87)**2>1. or (j%4==0 and x>.20):continue
        hits=[tree.ray_cast(Vector((x,y,2.7)),Vector((0,0,-1)),4.) for tree in bvs]
        use=[r for r in hits if r[0] is not None and r[1].z>.22]
        if not use:continue
        at,normal,_,_=min(use,key=lambda q:q[-1])
        if at.z<.08:continue
        d=.137+rb.random()*.13
        stand=at-normal*.044
        ob=cushion(g,stand,(d*(.84+.47*rb.random()),d,.051+.096*rb.random()),555+i*711+j)
        rotation=Vector((0,0,1)).rotation_difference(normal)
        for v in ob.data.vertices:v.co=stand+rotation@(v.co-stand)
graph=bpy.context.evaluated_depsgraph_get()
packs=[]
for g in groups:
    verts=[];inds=[]
    for obj in g.objects:
        data=obj.evaluated_get(graph)
        me=data.to_mesh()
        me.calc_loop_triangles()
        kind=int(obj['kind'])
        uvs=me.uv_layers.active
        base=len(verts)
        uv_lookup={}
        if uvs:
            for loop in me.loops:uv_lookup.setdefault(loop.vertex_index,uvs.data[loop.index].uv)
        for v in me.vertices:
            n=v.normal.normalized();p=v.co
            uv=uv_lookup.get(v.index,(.5,.48+.34*min(.8,max(0.,p.z))))
            wob=.10*math.sin(p.x*5.72+p.z*9.32+p.y*3.44)+.09*math.sin(p.y*8.77-p.x*8.3)
            shade=(.82+wob if kind==WOOD else .83+wob if kind==BARK else .77+wob)
            if obj.name.startswith('Riven bark cylinder'):
                shade*=.88
            us,vs=(uv[0],uv[1])
            verts.append(struct.pack('<hhhhhhBBHH',*(round(a*1000) for a in (p.x,p.z,p.y)),
              *(round(k*32767) for k in (n.x,n.z,n.y)),kind,round(255*min(.98,max(.38,shade))),
              round(max(0,min(1,us))*65535),round(max(0,min(1,vs))*65535)))
        for f in me.loop_triangles:
            a,b,c=f.vertices
            inds.extend((base+a,base+c,base+b))
        data.to_mesh_clear()
    assert len(verts)<65536 and len(inds)<12900,(g.name,len(verts),len(inds))
    packs.append(struct.pack('<II',len(verts),len(inds))+b''.join(verts)+struct.pack('<'+'H'*len(inds),*inds))
    print(g.name,len(verts),len(inds)//3)
(out/'grounded-rocks.ykr').write_bytes(struct.pack('<4sHH',b'YKR1',len(packs),18)+b''.join(packs))
# Offset editable motifs for a clean overview; export above uses local space.
for i,g in enumerate(groups):
    for ob in g.objects:ob.location.x=3.6*i
bpy.ops.wm.save_as_mainfile(filepath=str(out/'白谷雲水峡-実測の凹凸を写した岩.blend'))
