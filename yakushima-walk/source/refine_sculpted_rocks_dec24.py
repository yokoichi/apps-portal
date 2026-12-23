"""Reseat existing artist-authored Blender rock cushion lobes on the
actual evaluated granite, retaining original granite geometry. Input is
the project's editable rock assembly from build_sculpted_rocks.py."""
import argparse,sys,math,random,struct,json
from pathlib import Path
import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree
p=argparse.ArgumentParser();p.add_argument('--out',type=Path,required=True)
a=p.parse_args(sys.argv[sys.argv.index('--')+1:]);out=a.out;out.mkdir(parents=True,exist_ok=True)
TAU=math.tau;MOSS,GRANITE,RHIZOID=43,41,74
groups=[bpy.data.collections[name] for name in ('Asymmetric split boulder','Lichen cracked slab','Low crown and drowned side')]
mats={k:next(o.data.materials[0] for g in groups for o in g.objects if int(o['kind'])==k) for k in [MOSS,GRANITE,RHIZOID]}
for g in groups:
    for o in g.objects:o.location.x=0.
bpy.context.view_layer.update()
def mesh(group,label,points,faces,kind,uv):
    me=bpy.data.meshes.new(label);me.from_pydata(points,[],faces);me.update()
    obj=bpy.data.objects.new(label,me);group.objects.link(obj)
    me.materials.append(mats[kind]);obj['kind']=kind
    for f in me.polygons:f.use_smooth=True
    layer=me.uv_layers.new(name='Runtime detail UV')
    for loop in me.loops:layer.data[loop.index].uv=uv[loop.vertex_index]
    return obj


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


report=[]
for i,g in enumerate(groups):
    stones=[o for o in g.objects if int(o['kind'])==GRANITE]
    graph=bpy.context.evaluated_depsgraph_get()
    bvs=[BVHTree.FromObject(o,graph) for o in stones]
    def nearest(q):
        candidates=[b.find_nearest(q) for b in bvs]
        return min((v for v in candidates if v[0] is not None),key=lambda v:v[3])
    def cast(q,n):
        hits=[b.ray_cast(q+n*.36,-n,.90) for b in bvs]
        use=[h for h in hits if h[0] is not None and h[1].dot(n)>.33]
        return min(use,key=lambda h:abs(h[3]-.36)) if use else None
    # The original mantle uses a thin lift on every vertex. Edges get
    # a physically seated lip; interiors retain the existing felt.
    for o in list(g.objects):
        if not o.name.startswith('Continuous draped moss skin'):continue
        edgecount={}
        for face in o.data.polygons:
            for key in face.edge_keys:
                key=tuple(sorted(key));edgecount[key]=edgecount.get(key,0)+1
        seam={j for edge,c in edgecount.items() if c==1 for j in edge}
        for j in seam:
            q,n,_,distance=nearest(o.data.vertices[j].co)
            if distance<.096:o.data.vertices[j].co=q+n*.005
        o.data.update()
    original=[];adjusted=[];cushions=[]
    for o in list(g.objects):
        if not o.name.startswith('Moss lobe'):continue
        if len(o.data.vertices)!=66:continue
        pos=[v.co.copy() for v in o.data.vertices]
        center=sum(pos[:11],Vector())/11
        tip=sum(pos[-11:],Vector())/11
        axis=(tip-center).normalized()
        if axis.length<.9:continue
        for v in pos[:11]:
            q,n,_,distance=nearest(v);original.append(max(0.,(v-q).dot(n)))
        for j,v in enumerate(o.data.vertices):
            k=j//11;phi=math.pi*.5*k/5
            local=pos[j]-center
            h=max(0.,local.dot(axis))
            plane=center+local-axis*local.dot(axis)
            hit=None
            for shrink in (1.,.83,.57,.25,0.):
                hit=cast(center+(plane-center)*shrink,axis)
                if hit is not None:break
            if hit is None:hit=nearest(center)
            q,N,_,_=hit
            # Surface support is real. Thickness is a continuous cushion,
            # with a buried edge and a felted, asymmetrically mounded tip.
            lift=-.013 if k==0 else min(.089,h*.64+.011)*(1+.10*math.sin(j*.91+i))
            v.co=q+N*lift
        o.data.update();cushions.append(o)
        for v in o.data.vertices[:11]:
            q,n,_,distance=nearest(v.co);adjusted.append(max(0.,(v.co-q).dot(n)))
    for o in list(g.objects):
        if int(o['kind'])==RHIZOID:bpy.data.objects.remove(o,do_unlink=True)
    bpy.context.view_layer.update()
    if cushions:shoots(g,stones+cushions,bpy.context.evaluated_depsgraph_get(),57241+i*47)
    report.append({'group':g.name,'cushions':len(cushions),'old_max_mm':round(max(original,default=0)*1000,2),'new_max_mm':round(max(adjusted,default=0)*1000,2),'old_above_18mm':sum(v>.018 for v in original),'new_above_18mm':sum(v>.018 for v in adjusted)})
print(json.dumps(report,ensure_ascii=False))
(out/'rock-moss-contact-report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))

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
bpy.ops.wm.save_as_mainfile(filepath=str(out/'白谷雲水峡-岩と苔の接触.blend'))
