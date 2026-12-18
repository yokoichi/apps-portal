"""Sculpt Shiratani foreground boulders using CC0 measured relief in Blender 4.5 LTS.
blender --background --factory-startup --python build_sculpted_rocks.py -- --out DIR --relief displacement.png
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
MOSS, GRANITE, RHIZOID = 43, 41, 74
groups = []
mats = {}
for k,label,rgb,rough in [
    (MOSS,'Saturated moss • raised colonies',(.109,.235,.055),.89),
    (GRANITE,'Weathered Yakushima granite',(.29,.28,.243),.74),
    (RHIZOID,'Wet moss • stems and folded micro leaves',(.13,.27,.069),.73),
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
    scale.inputs[1].default_value=(1.,1.,1.3)
    tex.inputs['Scale'].default_value=22
    tex.inputs['Detail'].default_value=4
    lk.new(coord.outputs['Object'],scale.inputs[0])
    lk.new(scale.outputs[0],tex.inputs['Vector'])
    bump=nd.new('ShaderNodeBump')
    bump.inputs['Strength'].default_value=.33
    bump.inputs['Distance'].default_value=.041
    lk.new(tex.outputs['Fac'],bump.inputs['Height'])
    lk.new(bump.outputs['Normal'],bs.inputs['Normal'])
    mats[k]=mat


def collection(label):
    group=bpy.data.collections.new(label)
    scene.collection.children.link(group)
    groups.append(group)
    return group


def mesh(group,label,points,faces,kind,uv):
    me=bpy.data.meshes.new(label);me.from_pydata(points,[],faces);me.update()
    obj=bpy.data.objects.new(label,me);group.objects.link(obj)
    me.materials.append(mats[kind]);obj['kind']=kind
    for f in me.polygons:f.use_smooth=True
    layer=me.uv_layers.new(name='Runtime detail UV')
    for loop in me.loops:layer.data[loop.index].uv=uv[loop.vertex_index]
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
    return mesh(group,'Moss lobe',pts,faces,kind,uv)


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

def mantle(group,stone,graph,seed,coverage):
    # Mold a thin continuous bed of moss on the *evaluated* granite.
    # It drapes over the same slopes as the cushions instead of drawing
    # coloured islands suspended above the tight faces.
    ob=stone.evaluated_get(graph)
    src=ob.to_mesh()
    src.calc_loop_triangles()
    verts=[];uv=[];faces=[];keys={}
    for f in src.loop_triangles:
        p=f.center
        h=f.normal.z
        if p.z<.067 or h<-.137:continue
        field=.55+.54*noise.fractal(p*2.34+Vector((seed*.92,1.41,-2.41)),.74,2.09,3)
        wetness=coverage+.19*h-.081*math.cos(p.x*8.-p.y*3.8)+.043*math.cos(p.y*11.1)
        if field<1.-wetness:continue
        ix=[]
        for id in f.vertices:
            if id not in keys:
                v=src.vertices[id]
                lift=.016+.026*max(0,v.normal.z)+.013*max(0,math.sin(v.co.x*11.1+v.co.y*7.37))
                v0=v.co+v.normal.normalized()*lift
                keys[id]=len(verts)
                verts.append(v0)
                uv.append((.40+.52*field,.33+.44*max(0,h)))
            ix.append(keys[id])
        faces.append(tuple(ix))
    ob.to_mesh_clear()
    if faces:mesh(group,'Continuous draped moss skin',verts,faces,MOSS,uv)

def shoots(group, stones, graph, seed):
    # Build individual leaves rather than lighting a green stone. The ray
    # meets the *evaluated* mound, not an approximate projected height.
    beds=[BVHTree.FromObject(stone,graph) for stone in stones]
    rng=random.Random(seed)
    pts=[];faces=[];uv=[]
    def edge(center,direction,n,width,length,kind):
        side=direction.cross(n).normalized()
        mid=center+direction*(.48*length)+n*(length*.17)
        tip=center+direction*length+n*(length*(.11-.21*kind))
        start=len(pts)
        pts.extend((center,mid-side*width,mid+n*width*.50,mid+side*width,tip))
        uv.extend(((.5,.14),(.06,.58),(.5,.61),(.95,.56),(.56,.97)))
        faces.extend((tuple(v+start for v in f) for f in ((0,3,2),(0,2,1),(2,3,4),(1,2,4))))
    for j in range(15):
        x=rng.uniform(-1.06,1.06); y=rng.uniform(-.84,.89)
        matches=[]
        for bed in beds:
            q=bed.ray_cast(Vector((x,y,2.2)),Vector((0,0,-1)),3.29)
            if q[0] is not None and q[1].z>.09:matches.append(q)
        if not matches:continue
        p,n,_,_=min(matches,key=lambda q:q[3])
        if not .18<p.z<1.26:continue
        a=n.cross(Vector((0,1,.003))).normalized()
        b=n.cross(a).normalized()
        pin=p-n*.013
        for k in range(7):
            az=k*2.4+rng.uniform(-.32,.42)+x*9.3
            turn=(a*math.cos(az)+b*math.sin(az))
            up=(n+turn*.59).normalized()
            s=.033+rng.random()*.061
            stem=pin+turn*(.012+rng.random()*.043)
            flare=(n*.39+turn*.91).normalized()
            edge(stem,up,turn,.0021+s*.038,s,.05)
            for sign in (-1,1):
                branch=stem+up*s*(.29 if sign==1 else .54)
                leaf=(flare+sign*(n.cross(turn))*.65).normalized()
                edge(branch,leaf,up,.006+s*.061,.014+s*.28,.83)
            if (k+j)%5==1:
                edge(stem+up*s*.75,up,turn,.0044,s*.30,.28)
    if faces:mesh(group,'Velvety moss shoots • individually folded leaves',pts,faces,RHIZOID,uv)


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
    for j,stone in enumerate(stones):
        mantle(g,stone,graph,641+i*711+j,(.49,.67,.41)[i]-(.10 if j else 0.))

    cushion_meshes=[]
    for j in range(21):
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
        cushion_meshes.append(ob)
        rotation=Vector((0,0,1)).rotation_difference(normal)
        for v in ob.data.vertices:v.co=stand+rotation@(v.co-stand)
    bpy.context.view_layer.update()
    shoots(g, stones+cushion_meshes, bpy.context.evaluated_depsgraph_get(),57241+i*47)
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
            shade=.77+wob
            us,vs=(uv[0],uv[1])
            verts.append(struct.pack('<hhhhhhBBHH',*(round(a*1000) for a in (p.x,p.z,p.y)),
              *(round(k*32767) for k in (n.x,n.z,n.y)),kind,round(255*min(.98,max(.38,shade))),
              round(max(0,min(1,us))*65535),round(max(0,min(1,vs))*65535)))
        for f in me.loop_triangles:
            a,b,c=f.vertices
            inds.extend((base+a,base+c,base+b))
        data.to_mesh_clear()
    assert len(verts)<65536 and len(inds)<20600,(g.name,len(verts),len(inds))
    packs.append(struct.pack('<II',len(verts),len(inds))+b''.join(verts)+struct.pack('<'+'H'*len(inds),*inds))
    print(g.name,len(verts),len(inds)//3)
(out/'grounded-rocks.ykr').write_bytes(struct.pack('<4sHH',b'YKR1',len(packs),18)+b''.join(packs))
# Offset editable motifs for a clean overview; export above uses local space.
for i,g in enumerate(groups):
    for ob in g.objects:ob.location.x=3.6*i
bpy.ops.wm.save_as_mainfile(filepath=str(out/'白谷雲水峡-岩肌と苔の若芽.blend'))
