"""Rebuild original Shiratani deadwood study in Blender 4.5 LTS.
blender --background --factory-startup --python build_deadwood.py -- --out DIR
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
BARK, WOOD, MOSS, GRANITE, INNER, SHOOT = 42, 53, 43, 41, 55, 54
groups = []
mats = {}
for k,label,rgb,rough in [
    (BARK,'Cryptomeria bark • damp longitudinal fibres',(.125,.066,.031),.70),
    (WOOD,'Exposed cedar • darkened splinters',(.36,.205,.094),.77),
    (MOSS,'Saturated moss • raised colonies',(.109,.235,.055),.89),
    (GRANITE,'Weathered Yakushima granite',(.29,.28,.243),.74),
    (INNER,'Damp cryptomeria cavity wood',(.17,.102,.051),.81),
    (SHOOT,'Evergreen shoots in sheltered wood',(.105,.31,.076),.41),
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


stump=collection('00 • cleft cryptomeria stump')
axial(stump,'Split, sloping stump',[(0,0,-.25),(-.05,-.05,.06),(-.12,.02,.42),(-.15,.05,.77),(-.20,.11,1.12)],
      [.85,.78,.63,.57,.48],BARK,42,73,True)
root_flare(stump,(0,0,0),69,8,1.)
for i,(x,y,z,h) in enumerate([(.20,.36,.60,1.15),(-.56,.04,.55,1.33),(-.31,.52,.76,1.10),
    (.26,-.18,.59,1.04),(-.14,-.32,.68,1.17)]):
    axial(stump,'Broken spear of cedar heartwood',[(x,y,z),(x-.07,y+.07,(z+h)*.5),(x-.19,y+.11,h)],
          [.112,.066,.014],WOOD,8,22+i)
for i,(x,y,z) in enumerate([(.53,.12,.37),(.44,-.22,.48),(-.63,.18,.57),(.17,.62,.36),(-.29,.50,.64),(.22,-.53,.36),(.6,.28,.21),(-.52,-.22,.61),(-.53,-.38,.37),(-.08,.71,.22)]):
    cushion(stump,(x*.87,y*.91,z-.038),(.187+.038*(i%3),.12,.046+.01*(i%4)),192+i)

log=collection('01 • snapped nurse log and sapwood')
def cavity(group):
    sides=34
    nr=13
    rings=[]
    for internal in (False,True):
        verts=[];uv=[];quads=[]
        for i in range(nr):
            t=i/(nr-1)
            y=-1.42+t*2.91
            x=.14-.33*math.sin(t*math.pi*.92)
            h=.47+.066*math.sin(t*math.pi*1.66)
            base=.46+.066*math.sin(t*math.pi*1.49)
            for j in range(sides):
                s=j*math.tau/sides
                twist=.061*math.sin(s*5-1.52*t)+.078*math.cos(s*3+.31*t)+.024*math.sin(s*13+.21*i)
                radius=base*(1+twist)
                if internal:radius*=.69-.06*t+.028*math.cos(s*3-.55)
                # Two mouths with asymmetrical splinters and dark cores at
                # the open lip; no face exists across its centre.
                end=((1-t)**5)*(.071*math.sin(s*7+.95)+.041*math.cos(s*13))
                verts.append((x+math.cos(s)*radius,y-end,h+math.sin(s)*radius))
                uv.append((j/(sides-1),t))
                if i:
                    q=(i-1)*sides+j;n=(i-1)*sides+(j+1)%sides
                    face=(q,n,n+sides,q+sides)
                    quads.append(face if internal else face[::-1])
        if internal:
            quads.append(tuple((nr-1)*sides+j for j in range(sides)))
        else:
            quads.append(tuple((nr-1)*sides+j for j in range(sides-1,-1,-1)))
        obj=mesh(group,'Hollow rot chamber' if internal else 'Riven bark cylinder',
           verts,quads,INNER if internal else BARK,uv)
        if not internal:shell=obj
        rings.append(verts[:sides])
    pts=[];uv=[];faces=[]
    for k in range(4):
        for j in range(sides):
            t=k/3.
            at=Vector(rings[0][j]).lerp(Vector(rings[1][j]),t)
            at.y-=math.sin(math.pi*t)*(.028+.017*math.sin(j*5.4))
            pts.append(at);uv.append((j/(sides-1),t))
            if k:
                q=(k-1)*sides+j;n=(k-1)*sides+(j+1)%sides
                faces.append((q,q+sides,n+sides,n))
    mesh(group,'Broken growth rings around the opening',pts,[q[::-1] for q in faces],WOOD,uv)
    return shell

def cavity_leaf(group,base,angle,length,width,tint):
    A=Vector((math.cos(angle),math.sin(angle),0))
    B=Vector((-A.y,A.x,0))
    coords=[];faces=[];uv=[]
    for i in range(6):
        k=i/5
        w=(.025+.975*math.sin(k*math.pi)**.78)*width
        mid=base+A*(length*k)+Vector((0,0,length*(.46*math.sin(2.16*k)-.11*k)))
        for j in (-1,0,1):
            v=mid+B*(w*j)
            v.z-=.19*w*abs(j)*(1+.34*tint)
            coords.append(v);uv.append(((j+1)*.5,k))
        if i:
            p=(i-1)*3
            for j in range(2):faces.append((p+j,p+j+3,p+j+4,p+j+1))
    mesh(group,'Small shoots at the base of the opening',coords,faces,SHOOT,uv)

log_shell=cavity(log)
for i in range(10):
    rng=random.Random(77801+i)
    s=i*2.399963
    ox=.093+rng.uniform(-.23,.23);oy=-1.18+rng.uniform(-.19,.51)
    z=.21+rng.uniform(-.079,.16)
    root=Vector((ox,oy,z))
    stem=root+Vector((math.cos(s)*.072,math.sin(s)*.067,.075+rng.random()*.16))
    axial(log,'Living growth on the inner wall',[root,root.lerp(stem,.58),stem],
      [.013,.008,.003],INNER,5,778+i)
    cavity_leaf(log,stem,s,.065+rng.random()*.14,.026+rng.random()*.020,rng.random())
for i,(x,y,h) in enumerate([(.43,.03,.69),(-.60,-.26,.79),(.20,.67,.98)]):
    axial(log,'Old branch fracture',[(x*.46,y,.47),(x*.84,y-.15,.55),(x,y-.24,h)],[.156,.114,.058],BARK,12,10+i,True)
bpy.context.view_layer.update()
log_skin=BVHTree.FromObject(log_shell,bpy.context.evaluated_depsgraph_get())
for i in range(10):
    r=random.Random(i+22)
    y=-1.32+i*.149
    x=(-.07+.21*math.sin(i*2.72))*r.uniform(.61,1.8)
    hit,_,_,_=log_skin.ray_cast(Vector((x,y,2.90)),Vector((0,0,-1)),4)
    if hit is None:continue
    cushion(log,(x,y,hit.z-.032),(r.uniform(.12,.22),r.uniform(.16,.29),r.uniform(.075,.14)),125+i)
for i,(x,y) in enumerate([(-.21,1.06),(.32,.16),(-.33,-.94)]):
    cushion(log,(x,y,-.21),(.45,.36,.31),83+i,GRANITE)

shelf=collection('02 • root shelf over granite')
for i,(x,y,z,rx,ry,rz) in enumerate([
    (.05,-.32,-.24,.68,.61,.84),(-.44,.35,-.22,.64,.71,.71),(.47,.36,-.28,.56,.41,.57),
]):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4,radius=1)
    obj=bpy.context.object;obj.name='Water-worn, flaked granite'
    for c in list(obj.users_collection):c.objects.unlink(obj)
    shelf.objects.link(obj)
    for v in obj.data.vertices:
        p=v.co.normalized()
        warp=.11*noise.fractal(p*2.8+Vector((7.1,13.2+i,2.8)),.92,2.13,3)
        q=(p*(1+warp));q.z=min(q.z,.83+.055*p.y-.12*p.x)
        v.co=(x+q.x*rx,y+q.y*ry,z+q.z*rz)
    obj.data.materials.append(mats[GRANITE]);obj['kind']=GRANITE
    for p in obj.data.polygons:p.use_smooth=True
    d=obj.modifiers.new('Decimate eroded bedrock','DECIMATE');d.ratio=.27;d.use_collapse_triangulate=True
for j,(x,y) in enumerate([(-.12,-.6),(.42,-.33),(-.57,.42),(.51,.55),(-.70,.17),(-.34,.89),(.07,-.72),(.16,-.22)]):
    cushion(shelf,(x,y,.25+(j%3)*.052),(.25,.28,.10),320+j)
for i,(a,b,c,d) in enumerate([
    ((-.73,.88,-.12),(-.58,.65,.59),(-.34,.23,.76),(-.13,-.86,-.18)),
    ((-.38,.95,-.11),(-.28,.57,.49),(.19,.08,.65),(.85,-.59,-.17)),
    ((-.55,1.02,.05),(-.26,.61,.50),(.35,.19,.43),(1.,.24,-.22)),
    ((-.59,.82,-.12),(-.58,.50,.59),(-.82,.17,.47),(-1.09,-.34,-.18)),
]):
    axial(shelf,'Exposed root clutching split rock',[a,b,c,d],[.145,.155,.11,.034],BARK,12,121+i)

# Native editable geometry remains in the .blend. The compact file is an
# evaluated mesh, with quantized smooth normals and bounded checked indices.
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
    assert len(verts)<65536 and len(inds)<15000,(g.name,len(verts),len(inds))
    packs.append(struct.pack('<II',len(verts),len(inds))+b''.join(verts)+struct.pack('<'+'H'*len(inds),*inds))
    print(g.name,len(verts),len(inds)//3)
(out/'deadwood.ykd').write_bytes(struct.pack('<4sHH',b'YKD1',len(packs),18)+b''.join(packs))
# Offset editable motifs for a clean overview; export above uses local space.
for i,g in enumerate(groups):
    for ob in g.objects:ob.location.x=3.6*i
bpy.ops.wm.save_as_mainfile(filepath=str(out/'白谷雲水峡-森の倒木と古株.blend'))
