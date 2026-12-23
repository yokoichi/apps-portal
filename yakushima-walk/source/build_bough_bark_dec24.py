"""Append original, surface-fitted cedar bark ridges to the exact
existing Blender bough meshes. The prior wood, moss, leaves and indices
remain byte for byte. Requires the .blend produced by build_moss_canopy.py
and the matching compressed distribution asset.
"""
import argparse,math,random,struct,sys,zlib,json
from pathlib import Path
import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree

p=argparse.ArgumentParser()
p.add_argument('--base-blend',required=True,type=Path)
p.add_argument('--old-pack',required=True,type=Path)
p.add_argument('--out',required=True,type=Path)
args=p.parse_args(sys.argv[sys.argv.index('--')+1:])
args.out.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.open_mainfile(filepath=str(args.base_blend.resolve()))
original=zlib.decompress(args.old_pack.read_bytes()[8:])
assert original[:8]==struct.pack('<4sHH',b'YKA1',2,18)
old=[];cursor=8
for i in range(2):
    n,m=struct.unpack_from('<II',original,cursor);v=cursor+8;f=v+n*18;end=f+m*2
    old.append((n,m,original[v:f],original[f:end]));cursor=end
assert cursor==len(original)
stats=[];packs=[]
rng=random.Random(20261224)
for group_index,label in enumerate(('Low moss bough arch','Counter-lean and open fork')):
    group=bpy.data.collections[label]
    wood=[o for o in group.objects if o.name.startswith('Sculptural canted cedar') or
          o.name.startswith('Curved branch with loaded elbows')]
    trunk=next(o for o in wood if o.name.startswith('Sculptural canted cedar'))
    branches=[o for o in wood if o is not trunk]
    # Keep broad branches with longest span; reserve geometry around
    # the visible lower trunk and its loaded elbow, never the tiny tips.
    branches.sort(key=lambda o:len(o.data.vertices),reverse=True)
    selected=[(trunk,22,12)]+[(o,16,5) for o in branches[:3]]
    verts=[];normals=[];uv=[];faces=[];tones=[];gaps=[]
    for obj,sides,number in selected:
        data=obj.data;size=sides+1
        assert len(data.vertices)%size==0
        rows=len(data.vertices)//size
        V=[v.co.copy() for v in data.vertices];N=[v.normal.normalized() for v in data.vertices]
        UV={}
        for loop in data.loops:
            UV.setdefault(loop.vertex_index,tuple(data.uv_layers.active.data[loop.index].uv))
        surface=BVHTree.FromPolygons(V,[tuple(f.vertices) for f in data.polygons],all_triangles=False,epsilon=.00003)
        def point(row,around,offset):
            k=min(rows-2,max(0,int(row)));t=max(0,min(1,row-k))
            j=int(around)%sides;a=around-math.floor(around)
            x=k*size+j;y=x+1;z=x+size;w=y+size
            pp=V[x].lerp(V[y],a).lerp(V[z].lerp(V[w],a),t)
            loc,normal,_,distance=surface.find_nearest(pp)
            if loc is None or distance>.070:return None
            sample=N[x].lerp(N[y],a).lerp(N[z].lerp(N[w],a),t).normalized()
            if normal.dot(sample)<0:normal=-normal
            # Smooth grain normal; the offset follows real wood facets.
            normal=(normal*.62+sample*.38).normalized()
            qq=loc+normal*offset
            gap=surface.find_nearest(qq)[3]
            if gap>.037:return None
            u=(j+a)/sides;l=(UV[x][1]*(1-t)+UV[z][1]*t)
            return qq,normal,(u,l),gap
        for j in range(number):
            axis=(sides*(j+.47)/number+rng.uniform(-.25,.25))%sides
            # Avoid roots and tapered ends; allow distinct long ribbons
            # over the lower bole and shorter strands on loaded elbows.
            start=rng.uniform(3.0,max(3.1,rows*.39))
            length=min(rows-2.1-start,rng.uniform(5.0,9.6) if obj is trunk else rng.uniform(4.2,7.1))
            if length<3:continue
            phase=rng.random()*math.tau
            width=rng.uniform(.13,.28)
            height=rng.uniform(.016,.028) if obj is trunk else rng.uniform(.011,.023)
            points=[]
            for k in range(7):
                t=k/6;arc=axis+.23*math.sin(t*2.4+phase)+.09*math.sin(t*7.5+phase)
                contour=max(.040,math.sin(math.pi*t)**.69)*(1.+.19*math.sin(t*12+phase))
                for side in (-1,0,1):
                    lift=(height*contour if side==0 else -.004)
                    if k in (0,6):lift=-.004
                    q=point(start+length*t,arc+side*width*contour,lift)
                    if q is None:break
                    points.append((*q, .89+.076*math.cos(phase+t*3.1+side*.9) if side==0 else .70+.09*math.sin(phase+t*4)))
                if len(points)!=3*(k+1):break
            if len(points)!=21:continue
            base=len(verts)
            for pp,n,t,g,tone in points:
                verts.append(pp);normals.append(n);uv.append(t);gaps.append(g);tones.append(tone)
            for k in range(1,7):
                for j in range(2):
                    i=base+(k-1)*3+j
                    faces.append((i,i+3,i+4,i+1))
    assert 240<len(verts)<900,len(verts)
    obj_data=bpy.data.meshes.new(label+' - long bark grain')
    obj_data.from_pydata(verts,[],faces);obj_data.update()
    mat=bpy.data.materials.new(label+' – Rain-darkened fibrous cedar')
    mat.diffuse_color=(.14,.082,.046,1)
    obj_data.materials.append(mat)
    layer=obj_data.uv_layers.new(name='Continuous bark fibre')
    for loop in obj_data.loops:layer.data[loop.index].uv=uv[loop.vertex_index]
    for f in obj_data.polygons:f.use_smooth=True
    obj=bpy.data.objects.new(label+' – Attached longitudinal bark ridges',obj_data)
    obj['kind']=44;obj['tone']=.88
    group.objects.link(obj);obj.location.x=group_index*17.0
    n0,m0,v0,f0=old[group_index]
    packed=[]
    for pp,n,t,tone in zip(verts,normals,uv,tones):
        uu,vv=t
        packed.append(struct.pack('<hhhhhhBBHH',*(round(x*1000) for x in (pp.x,pp.z,pp.y)),
                    *(round(x*32767) for x in (n.x,n.z,n.y)),44,round(tone*255),
                    round(uu*65535),round(vv*65535)))
    obj_data.calc_loop_triangles();indices=[]
    for face in obj_data.loop_triangles:
        a,b,c=face.vertices
        # Keep normal winding consistent with source handedness.
        pa,pb,pc=verts[a],verts[b],verts[c]
        if (pb-pa).cross(pc-pa).dot(normals[a]+normals[b]+normals[c])<0:b,c=c,b
        indices.extend((n0+a,n0+c,n0+b))
    packs.append(struct.pack('<II',n0+len(verts),m0+len(indices))+v0+b''.join(packed)+f0+struct.pack('<'+'H'*len(indices),*indices))
    stats.append(dict(group=label,verts=len(verts),triangles=len(indices)//3,max_surface_distance=max(gaps)))
raw=original[:8]+b''.join(packs)
packed=struct.pack('<4sI',b'YKZ1',len(raw))+zlib.compress(raw,9)
assert len(packed)<790000,len(packed)
(args.out/'moss-boughs.ykz').write_bytes(packed)
(args.out/'bark-report.json').write_text(json.dumps({'size':len(packed),'groups':stats},ensure_ascii=False,indent=2))
bpy.ops.wm.save_as_mainfile(filepath=str((args.out/'白谷雲水峡-張り出し枝-樹皮隆起.blend').resolve()))
print(stats,len(packed))
