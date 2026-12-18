"""Sculpt two living Shiratani old-growth motifs in Blender 4.5 LTS.
blender --background --factory-startup --python build_living_wood.py -- --out DIR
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

def dressed_axis(group,name,points,radii,kind,sides,seed):
    # Blend Bézier-like intervals instead of the fanned triangles at
    # sharp elbow joints. Endpoints and radii remain on their joints.
    centres=[];widths=[]
    P=[Vector(k) for k in points]
    for i in range(len(P)-1):
        a,b,c,d=P[max(0,i-1)],P[i],P[i+1],P[min(len(P)-1,i+2)]
        for k in range(3):
            u=k/3.
            v=.5*((2*b)+(-a+c)*u+(2*a-5*b+4*c-d)*u*u+(-a+3*b-3*c+d)*u*u*u)
            centres.append(v);widths.append(radii[i]*(1-u)+radii[i+1]*u)
    centres.append(P[-1]);widths.append(radii[-1])
    return axial(group,name,centres,widths,kind,sides,seed)

def organic_cedar(group,seed,version):
    rng=random.Random(seed)
    height=11.1+2.25*version
    tilt=1 if version==0 else -1
    joints=[(0,0,-.44),(.12,0,.06),(.12,.05,.91),(.18,0,1.9),(.51,.12,3.0),
      (.85,.22,4.0),(1.48,.76,5.40),(1.01,1.27,7.71),(.54,1.17,9.34),(.27,1.36,height)]
    joints=[Vector((x*tilt,y*(1+.37*version),z)) for x,y,z in joints]
    widths=[.99,.94,.76,.65,.53,.49,.405,.269,.17,.069]
    dressed_axis(group,'Rain-dark broken-back leader',joints,widths,BARK,21,seed)
    root_flare(group,(0,0,-.04),seed+27,7,1.23)
    limbs=[(4,.19,2.70,2.5),(5,2.86,3.25,1.54),(6,4.59,3.41,1.67),
      (7,1.42,2.7,2.18),(8,3.86,2.23,2.25),(4,2.12,1.83,2.02)]
    for i,(row,a,rise,run) in enumerate(limbs):
        turn=a+.74*version+rng.uniform(-.19,.19)
        P=joints[row]
        tangent=Vector((math.cos(turn),math.sin(turn),0))
        cross=Vector((-tangent.y,tangent.x,0))
        elbow=P+tangent*(run*.37)+cross*.29+Vector((0,0,rise*.19))
        fork=P+tangent*(run*.83)-cross*.15+Vector((0,0,rise*.73))
        end=P+tangent*(run*1.19)+cross*.24+Vector((0,0,rise))
        r=widths[row]*(.68 if i==0 else .57)
        dressed_axis(group,'Long droop to living fork',[P,elbow,fork,end],[r,r*.73,r*.37,r*.045],
             BARK,9,seed+i*11)
        for j in range(3):
            root=elbow.lerp(end,.24+.184*j)
            side=1 if j%2 else -1
            center=root+tangent*.29+cross*(side*rng.uniform(.53,.97))+Vector((0,0,rng.uniform(-.31,.43)))
            axial(group,'Forked fine branch',[root,root.lerp(center,.57),center],[r*.26,r*.14,.008],
                  BARK,6,seed+j)
            spray(group,center,turn+.49*side,rng.uniform(.61,.95),seed+i*317+j*41)
    # Attach each moss cushion to the actual irregular trunk against its
    # facing normal: a cast from outside never leaves detached clods.
    bpy.context.view_layer.update()
    trunk=next(o for o in group.objects if o.name.startswith('Rain-dark'))
    skin=BVHTree.FromObject(trunk,bpy.context.evaluated_depsgraph_get())
    for j in range(11):
        angle=j*2.39+rng.uniform(-.3,.3)
        r=Vector((math.cos(angle),math.sin(angle),0))
        src=r*2.6+Vector((0,0,.12+2.75*rng.random()**1.65))
        hit,norm,f,_=skin.ray_cast(src,-r,4.2)
        if hit is None:continue
        v=.125+rng.random()*.16
        patch=cushion(group,hit-norm*.048,(v*1.4,v*.79,v*.37),seed+j)
        # Cushion vertices are authored directly in position; turn them
        # around the embedded centre so their crowns face the bark skin.
        if patch:
            turn=Vector((0,0,1)).rotation_difference(norm)
            for point in patch.data.vertices:point.co=hit+(turn@(point.co-hit))
for i in range(2):
    cl=collection(('Leaning rooted cryptomeria','Forked moss and rock cedar')[i])
    organic_cedar(cl,737+i*783,i)

graph=bpy.context.evaluated_depsgraph_get()
packs=[]
def bake_indirect(group):
    verts=[];tris=[]
    for obj in group.objects:
        evaluated=obj.evaluated_get(graph)
        me=evaluated.to_mesh()
        me.calc_loop_triangles()
        n=len(verts)
        verts.extend(v.co.copy() for v in me.vertices)
        tris.extend(tuple(n+v for v in f.vertices) for f in me.loop_triangles)
        evaluated.to_mesh_clear()
    return BVHTree.FromPolygons(verts,tris,all_triangles=True)
def local_lighting(bvh,position,normal,kind,seed):
    # Cosine-weighted ambient visibility, baked from the actual volume
    # of this authored tree. This models its self-occlusion only, not a
    # global illumination solver for arbitrary movement or all the forest.
    n=normal.normalized()
    tangent=n.cross(Vector((0,0,1)) if abs(n.z)<.88 else Vector((0,1,0))).normalized()
    bitangent=n.cross(tangent)
    length=1.48 if kind==BARK else .44 if kind==MOSS else .56
    origin=position+n*.011
    total=0.
    for i in range(14):
        r=math.sqrt((i+.54)/14.)
        angle=i*2.399963+seed*.573
        ray=n*math.sqrt(1-r*r)+tangent*(r*math.cos(angle))+bitangent*(r*math.sin(angle))
        hit,N,I,dist=bvh.ray_cast(origin,ray,length)
        total+=(max(.15,min(1.,dist/length))**.77) if hit is not None else 1.
    return total/14.
for g in groups:
    verts=[];inds=[];ao_total=0.;ao_min=1.
    shell=bake_indirect(g)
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
            visibility=local_lighting(shell,p,n,kind,v.index%17)
            ao_min=min(ao_min,visibility);ao_total+=visibility
            shade*=.69+.31*visibility
            us,vs=(uv[0],uv[1])
            verts.append(struct.pack('<hhhhhhBBHH',*(round(a*1000) for a in (p.x,p.z,p.y)),
              *(round(k*32767) for k in (n.x,n.z,n.y)),kind,round(255*min(.98,max(.38,shade))),
              round(max(0,min(1,us))*65535),round(max(0,min(1,vs))*65535)))
        for f in me.loop_triangles:
            a,b,c=f.vertices
            inds.extend((base+a,base+c,base+b))
        data.to_mesh_clear()
    assert len(verts)<12000 and len(inds)<22500, (g.name,len(verts),len(inds))
    packs.append(struct.pack('<II',len(verts),len(inds))+b''.join(verts)+struct.pack('<'+'H'*len(inds),*inds))
    print(g.name,len(verts),len(inds)//3,"visibility min/mean",round(ao_min,4),round(ao_total/len(verts),4))
(out/'living-wood.ykg').write_bytes(struct.pack('<4sHH',b'YKG4',len(packs),18)+b''.join(packs))
# Offset editable motifs for a clean overview; export above uses local space.
for i,g in enumerate(groups):
    for ob in g.objects:ob.location.x=8.65*i
bpy.ops.wm.save_as_mainfile(filepath=str(out/'白谷雲水峡-生きた老杉.blend'))
