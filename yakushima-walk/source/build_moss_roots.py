"""Original Yakushima granite & cedar roots; author/rebuild in Blender.

Blender 4.5 LTS:
  blender --background --factory-startup --disable-autoexec \
    --python build_moss_roots.py -- --out /path/to/output [--preview]
Builds the editable native scene and a compact, indexed Web mesh. No imports
or image scans from elsewhere; the rock forms are inspired by the terrain.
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
from mathutils import noise

args = argparse.ArgumentParser()
args.add_argument("--out", type=Path, required=True)
args.add_argument("--preview", action="store_true")
opt = args.parse_args(sys.argv[sys.argv.index("--") + 1:])
out = opt.out.expanduser().resolve()
out.mkdir(parents=True, exist_ok=True)
R = random.Random(655382)
tau = math.tau

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
rendered = bpy.data.collections.new("Runtime / decimated meshes")
sculpted = bpy.data.collections.new("Source / Blender sculpt solids")
splines = bpy.data.collections.new("Source / editable swept roots")
studio = bpy.data.collections.new("Preview studio")
for collection in (rendered, sculpted, splines, studio):
    scene.collection.children.link(collection)
library = []

GRANITE, BARK, MOSS = 41, 42, 43


def clamp(x, lo=0.0, hi=1.0):
    return max(lo, min(hi, x))


def sm(lo, hi, v):
    b = clamp((v - lo) / (hi - lo))
    return b * b * (3.0 - 2.0 * b)


def move(obj, collection):
    for current in tuple(obj.users_collection):
        current.objects.unlink(obj)
    collection.objects.link(obj)


def material(name, roughness, rgba):
    m = bpy.data.materials.new(name)
    m.diffuse_color = rgba
    m.use_nodes = True
    bsdf = m.node_tree.nodes.get("Principled BSDF")
    attribute = m.node_tree.nodes.new("ShaderNodeAttribute")
    attribute.attribute_name = "Pigment"
    m.node_tree.links.new(attribute.outputs["Color"], bsdf.inputs["Base Color"])
    bsdf.inputs["Roughness"].default_value = roughness
    # Original micro relief for the editable Blender material. The Web
    # version uses the simulator's in-world scanned/procedural palette.
    tree=m.node_tree
    coord=tree.nodes.new("ShaderNodeTexCoord")
    scale=tree.nodes.new("ShaderNodeVectorMath")
    scale.operation='MULTIPLY'
    scale.inputs[1].default_value=(1.7,1.,.27) if "bark" in name else (1.0,1.0,1.15)
    tree.links.new(coord.outputs['Object'],scale.inputs[0])
    grains=tree.nodes.new("ShaderNodeTexNoise")
    grains.inputs['Scale'].default_value=53. if "fibre" in name else 30.0 if "bark" in name else 19.6
    grains.inputs['Detail'].default_value=4.5
    grains.inputs['Roughness'].default_value=.68
    tree.links.new(scale.outputs['Vector'],grains.inputs['Vector'])
    bump=tree.nodes.new("ShaderNodeBump")
    bump.inputs['Strength'].default_value=.36 if "bark" in name else .32
    bump.inputs['Distance'].default_value=.041 if "bark" in name else .026
    tree.links.new(grains.outputs['Fac'],bump.inputs['Height'])
    tree.links.new(bump.outputs['Normal'],bsdf.inputs['Normal'])
    mix=tree.nodes.new("ShaderNodeMixRGB")
    mix.blend_type='MULTIPLY'
    mix.inputs[0].default_value=.29
    tree.links.new(attribute.outputs['Color'],mix.inputs[1])
    tree.links.new(grains.outputs['Fac'],mix.inputs[2])
    tree.links.new(mix.outputs['Color'],bsdf.inputs['Base Color'])
    return m


stone_mat = material("Wet, slightly micaceous granite", 0.49, (.26, .27, .24, 1))
root_mat = material("Weathered cryptomeria bark", .67, (.16, .095, .051, 1))
moss_mat = material("Forking moss fibres and liverwort cushions", .82, (.078, .218, .081, 1))
materials = {GRANITE: stone_mat, BARK: root_mat, MOSS: moss_mat}


def register(obj, kind, number=0):
    move(obj, rendered)
    obj["surface"] = kind
    obj["phase"] = number
    obj.data.materials.clear()
    obj.data.materials.append(materials[kind])
    for poly in obj.data.polygons:
        poly.use_smooth = True
    library.append(obj)
    return obj


def fnoise(p, seed=.0, freq=1.0):
    q = Vector((13.119 + seed, 9.17 + seed*.31, 17.721-seed*.49)) + p * freq
    return noise.fractal(q, .91, 2.12, 3, noise_basis='PERLIN_ORIGINAL')


def ico_stone(name, center, axes, seed, budget):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=6, radius=1.0)
    hi = bpy.context.object
    hi.name = name + " — irregular high-resolution sculpt"
    hi.location = center
    planes = [
        (Vector((.19, -.48, .855)).normalized(), .816 + seed*.010, .81),
        (Vector((.91, .31, .20)).normalized(), .888, .81),
        (Vector((-.63, .58, .48)).normalized(), .904, .63),
        (Vector((.20, -1.0, .14)).normalized(), .904, .78),
    ]
    a, b, c = axes
    for v in hi.data.vertices:
        p = v.co.normalized()
        # Rounded, intersecting natural fracture planes, not a uniform sphere.
        q = Vector(tuple(math.copysign(abs(t)**power,t) for t,power in zip(p,(.77,.85,.81))))
        q.x += .12*q.z*q.y + .08 * p.z
        q.y += .21*q.z - .067*q.x*q.x
        q.z += .105*math.sin(2.42*p.x+seed)*p.y
        for n, threshold, flatten in planes:
            q -= n * max(0.0, q.dot(n)-threshold+fnoise(p,seed,2.8)*.025)*flatten
        irregular = .098*fnoise(p,seed,2.4)+.036*fnoise(p,seed+3,8.1)
        rib = math.sin(p.y*15.8+p.z*6.47+2.4*fnoise(p,seed,2.25))
        q += p * (irregular + .018*rib)
        v.co = (q.x*a, q.y*b, q.z*c)
    hi.data.update()
    move(hi, sculpted)

    low = bpy.data.objects.new(name + " — Blender-decimated", hi.data.copy())
    rendered.objects.link(low)
    low.location = hi.location
    d = low.modifiers.new(name="Decimate sculpt to Web budget", type='DECIMATE')
    d.decimate_type = 'COLLAPSE'
    d.ratio = budget / len(hi.data.polygons)
    d.use_collapse_triangulate = True
    bpy.context.view_layer.objects.active = low
    bpy.ops.object.modifier_apply(modifier=d.name)
    register(low, GRANITE, seed)
    return hi,low


HI_ROCKS = []
for spec in [
    ("Mountain-side split granite", (-.29,.20,.58), (1.13,.91,.88), 3.1, 1050),
    ("Dark outcrop at front", (-.44,-.67,.14), (.71,.51,.40), 7.8, 635),
    ("Pale detached lip", (.63,.50,.30), (.58,.66,.44), 11.6, 630),
    ("Granite wedge at trail edge", (.62,-.48,.17), (.42,.49,.39), 15.3, 460),
]:
    h,l = ico_stone(*spec)
    HI_ROCKS.append(h)


def blender_bvh(objects):
    pts,faces=[],[]
    for obj in objects:
        mat=obj.matrix_world
        data=obj.data
        index=len(pts)
        pts.extend(mat@v.co for v in data.vertices)
        faces.extend(tuple(index+j for j in p.vertices) for p in data.polygons)
    return BVHTree.FromPolygons(pts,faces,all_triangles=False)

bpy.context.view_layer.update()
rock_tree=blender_bvh(HI_ROCKS)


def trace_stone(knots,depth):
    # Use the actual high-poly Blender sculpture to guide radiused roots.
    # Rounded control points can't dip through a flat-normal approximation.
    fitted=[]
    n=len(knots)-1
    for i,(a,b) in enumerate(zip(knots,knots[1:])):
        for k in range(3):
            u=k/3.0
            x,y,z,r=[a[j]*(1-u)+b[j]*u for j in range(4)]
            hit,norm,_,_=rock_tree.ray_cast(Vector((x,y,3.7)),Vector((0,0,-1)),4.9)
            if hit is not None and z>-.02:
                p=i+u
                lock=sm(.05,1.55,p)*(1.0-sm(n-.48,n,p))
                skin=hit.z+depth*r*.71-.015
                z += (max(z, skin)-z)*lock
            fitted.append((x,y,z,r))
    fitted.append(knots[-1])
    return fitted


def curve_root(name, knots, depth, budget, seed, follow=True):
    if follow:
        knots=trace_stone(knots,depth)
    c = bpy.data.curves.new(name + " / bezier source", "CURVE")
    c.dimensions = "3D"
    c.resolution_u = 10
    c.bevel_resolution = 3
    c.bevel_depth = depth
    c.use_fill_caps = True
    spline = c.splines.new('BEZIER')
    spline.bezier_points.add(len(knots)-1)
    for i,(x,y,z,w) in enumerate(knots):
        p = spline.bezier_points[i]
        p.co=(x,y,z)
        p.handle_left_type=p.handle_right_type='AUTO'
        p.radius=w
        p.tilt=.28*math.sin(seed+i*.77)
    original=bpy.data.objects.new(name,c)
    splines.objects.link(original)
    graph=bpy.context.evaluated_depsgraph_get()
    evaluated=original.evaluated_get(graph)
    data=bpy.data.meshes.new_from_object(evaluated, preserve_all_data_layers=True, depsgraph=graph)
    obj=bpy.data.objects.new(name + " — fluted bark",data)
    rendered.objects.link(obj)
    data.update()
    for v in data.vertices:
        p=v.co.copy()
        n=v.normal.copy()
        if n.length>0.01:
            # Fine grooves align with the direction of the longer root.
            t=math.sin(p.y*13.47+p.x*7.12+p.z*20.62+seed)*.23
            delta=fnoise(Vector((p.x,p.y*.63,p.z*1.12)),seed,3.21)*.085
            v.co += n*(depth*(t*.13+delta))
    obj.data.calc_loop_triangles()
    before=len(obj.data.loop_triangles)
    if before>budget:
        d=obj.modifiers.new("Decimate swept bark to Web budget",'DECIMATE')
        d.ratio=min(.985,budget/before)
        d.use_collapse_triangulate=True
        bpy.context.view_layer.objects.active=obj
        bpy.ops.object.modifier_apply(modifier=d.name)
    register(obj,BARK,seed)
    return obj


curve_root("Root A / crown straddling granite",[
    (-1.36,.88,1.24,1.75),(-1.12,.68,1.44,1.51),(-.76,.44,1.56,1.23),
    (-.34,.10,1.47,.96),(.04,-.21,1.27,.77),(.41,-.52,.85,.62),
    (.65,-.68,.60,.46),(.75,-.89,.43,.36),(.83,-1.05,.249,.24),
    (.87,-1.20,.086,.123),(.87,-1.37,-.129,.036)],
    .142, 810, 4.10)
curve_root("Root B / tight split following the fracture",[
    (-1.40,1.05,1.19,1.68),(-1.08,.93,1.43,1.20),(-.69,.89,1.35,.96),
    (-.27,.76,1.12,.74),(.15,.58,.83,.56),(.55,.57,.78,.40),
    (.94,.68,.51,.24),(1.24,.85,.13,.077)],
    .122, 630, 5.47)
curve_root("Root C / exposed near shoulder",[
    (-.76,.40,1.51,1.24),(-.84,.13,1.33,1.05),(-.91,-.21,1.10,.75),
    (-.96,-.57,.77,.56),(-.95,-.98,.52,.41),(-1.01,-1.21,.14,.23),
    (-1.20,-1.25,-.08,.072)], .091, 420, 2.62)
curve_root("Root D / narrow fork",[
    (-.30,.09,1.50,1.03),(-.27,-.22,1.42,.85),(-.30,-.53,1.19,.63),
    (-.17,-.85,.54,.42),(-.05,-1.16,.09,.071)], .065, 330, .9)
curve_root("Root E / disappearing under the shale",[
    (.59,.61,.75,1.30),(.75,.42,.67,.97),(.94,.29,.61,.56),
    (1.09,.13,.30,.28),(1.20,-.02,.015,.08)], .057, 270, 11.)
curve_root("Root F / rear seam",[
    (-1.31,.97,1.20,1.11),(-1.18,1.26,1.16,1.02),(-1.02,1.37,.96,.71),
    (-.81,1.43,.67,.50),(-.62,1.39,.38,.26),(-.45,1.48,.04,.09)],
    .108, 390, 6.8)
curve_root("Collar / old cedar stump joins the main roots",[
    (-1.33,1.03,-.19,1.38),(-1.44,1.06,.27,1.28),(-1.43,1.01,.79,1.02),
    (-1.41,.94,1.24,.88),(-1.56,.95,1.69,.65),(-1.65,.99,1.89,.36),
    (-1.73,1.07,1.96,.074)], .265, 498, 8.2, False)
curve_root("Raised bark scar above the fracture",[
    (-1.55,1.02,1.47,.91),(-1.62,1.11,1.64,.62),(-1.74,1.17,1.815,.42),
    (-1.89,1.22,1.95,.030)],.087,185,2.3,False)

bpy.context.view_layer.update()
solid_tree=blender_bvh(HI_ROCKS+[obj for obj in library if obj["surface"]==BARK])


def mossness(p,n):
    spots=[
        (-.79,.32,.47,.56),(-.61,-.27,.42,.56),(.12,.43,.52,.66),
        (.39,-.09,.30,.54),(-.65,-.77,.38,.44),(.67,.56,.35,.58),
        (.14,-.53,.22,.38),(-.30,-.14,.36,.47),
    ]
    d=min(((p.x-x)/a)**2+((p.y-y)/b)**2 for x,y,a,b in spots)
    wet=math.exp(-d*.77)
    growth=(.61*wet+.17+.25*fnoise(p,12.31,7.2)+.18*fnoise(p,2.88,17.6))
    return clamp(growth * (.60+.41*sm(-.35,.77,n.z)))


# Attached moss covers the hollow and north-facing moisture pockets, rather
# than forming detached foam disks. Cast into the real Blender stone & root mesh.
bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=1.0)
temp=bpy.context.object
ico=[v.co.copy() for v in temp.data.vertices]
ico_faces=[tuple(p.vertices) for p in temp.data.polygons]
bpy.data.objects.remove(temp,do_unlink=True)
moss_pts,moss_faces=[],[]
moss_centres=[(-.77,.29,.48,.49),(-.49,-.28,.34,.40),(.18,.40,.43,.40),
              (.35,-.10,.29,.36),(-.72,-.76,.33,.25),(.72,.53,.35,.42),
              (.67,-.66,.22,.23)]
for zone,(cx,cy,rx,ry) in enumerate(moss_centres):
    for j in range(14 if zone==6 else 16):
        a=R.random()*tau
        t=(.08+.92*R.random())**.69
        x=cx+math.cos(a)*rx*t
        y=cy+math.sin(a)*ry*t
        p,n,_,_=solid_tree.ray_cast(Vector((x,y,3.8)), Vector((0,0,-1)), 5)
        if p is None or n.z<.31 or mossness(p,n)<.36:
            continue
        u=n.cross(Vector((0.,1. if abs(n.y)<.8 else .0,1. if abs(n.y)>=.8 else .0))).normalized()
        v=n.cross(u).normalized()
        size=.035+.141*R.random()**1.67
        height=size*(.095+.29*R.random())
        reach=size*(.69+.47*R.random())
        di=R.random()*tau
        ax=u*math.cos(di)+v*math.sin(di)
        ay=n.cross(ax).normalized()
        centre = p+n*height*.11
        start=len(moss_pts)
        for o in ico:
            k=.87+.23*R.random()
            moss_pts.append(centre+ax*(o.x*size*k)+ay*(o.y*reach*k)+n*(o.z*height))
        moss_faces.extend(tuple(start+x for x in f) for f in ico_faces)
        if j%3==0 and p.x<.92:
            # Tiny leaf blades with folded tips raise the silhouette a little.
            for side in (-1.,1.):
                start=len(moss_pts)
                base=p+u*.037*side+n*.011
                w=.006+.01*R.random()
                l=size*(.63+.48*R.random())
                mid=base+ax*l*.46+n*height*.62
                tip=base+ax*l*.84+ay*(l*.21*side)+n*(.010+height*2.3)
                moss_pts.extend([base,mid+ay*w,tip,mid-ay*w])
                moss_faces.extend([(start,start+1,start+2),(start,start+2,start+3)])
data=bpy.data.meshes.new("Attached original moss mesh")
data.from_pydata(moss_pts, [], moss_faces)
data.update()
moss=bpy.data.objects.new("Moss clumps / root pockets and stone edges",data)
rendered.objects.link(moss)
register(moss,MOSS,4.0)

all_solid=blender_bvh(HI_ROCKS+[obj for obj in library if obj["surface"]!=GRANITE])


def baked_occlusion(p,n):
    # Low-frequency, real contact from high-res sculpt and roots. The Web
    # renderer still computes its own view-dependent contact shading.
    tangent=n.cross(Vector((0,0,1) if abs(n.z)<.86 else (1,0,0))).normalized()
    bitangent=n.cross(tangent)
    start=p+n*.023
    amount=0.0
    for j in range(12):
        a=2.399963*j
        r=math.sqrt((j+.61)/12)
        direction=(tangent*(math.cos(a)*r)+bitangent*(math.sin(a)*r)+n*math.sqrt(1-r*r)).normalized()
        _,_,_,d=all_solid.ray_cast(start,direction,.63)
        if d is not None and d>.008:
            amount+=(1-d/.63)**1.6
    return .98-0.61*amount/12


mesh_vertices=[]
mesh_indices=[]
summary={}
bpy.context.view_layer.update()
for obj in library:
    kind=obj["surface"]
    phase=obj["phase"]
    mat=obj.matrix_world
    nw=mat.to_3x3().inverted().transposed()
    data=obj.data
    data.calc_loop_triangles()
    pigment=data.color_attributes.new(name="Pigment",type='FLOAT_COLOR',domain='POINT')
    start=len(mesh_vertices)
    for i,v in enumerate(data.vertices):
        p=mat@v.co
        n=(nw@v.normal).normalized()
        if n.length<.05:
            n=Vector((0,0,1))
        green=mossness(p,n)
        contact=baked_occlusion(p,n)
        scale=clamp(.48+fnoise(p,phase,3.0)*.34)
        if kind==GRANITE:
            a=(.19+.10*scale,.215+.09*scale,.197+.08*scale)
            m=(.053+.071*scale,.123+.10*scale,.042+.014*scale)
            rgb=tuple((a[k]*(1-green*.88)+m[k]*green*.88)*contact for k in range(3))
            u=clamp(.10+phase*.031)
            v=green
        elif kind==BARK:
            a=(.081+.104*scale,.044+.062*scale,.025+.039*scale)
            m=(.057,.136,.055)
            rgb=tuple((a[k]*(1-green*.42)+m[k]*green*.42)*contact for k in range(3))
            # Continuous along each root, subdued across the circular bark.
            u=(math.atan2(n.z,n.x)/tau+.5)%1.0
            v=clamp((p.x*.67+p.y*.34+.81)*.45)
        else:
            rgb=((.048+.071*scale)*contact,(.131+.16*scale)*contact,(.052+.047*scale)*contact)
            u=clamp(.23+scale*.59)
            v=1.0
        pigment.data[i].color=(*rgb,1)
        mesh_vertices.append((
            round(p.x*1000),round(p.z*1000),round(p.y*1000),
            round(n.x*32767),round(n.z*32767),round(n.y*32767),
            kind,round(clamp(contact)*255),round(clamp(u)*65535),round(clamp(v)*65535)
        ))
    for tri in data.loop_triangles:
        a,b,c=tri.vertices
        # Z-up Blender axes become Y-up (axis swap changes handedness).
        mesh_indices.extend((start+a,start+c,start+b))
    summary[obj.name]=len(data.loop_triangles)

print("Budget:",len(mesh_vertices),"vertices",len(mesh_indices)//3,"triangles",summary,flush=True)
assert len(mesh_vertices)<12000 and len(mesh_indices)//3<9000
payload=bytearray(struct.pack("<4sHHII",b"YKH1",18,1,len(mesh_vertices),len(mesh_indices)))
for v in mesh_vertices:
    payload.extend(struct.pack("<hhhhhhBBHH",*v))
payload.extend(struct.pack("<"+"H"*len(mesh_indices),*mesh_indices))
assert len(payload)<200000
(out/"moss-roots.ykm").write_bytes(payload)

for obj in tuple(sculpted.objects)+tuple(splines.objects):
    obj.hide_render=True
    obj.hide_set(True)
scene["Yakushima"] = "Original Blender modeled granite, Bezier roots, ray-attached moss, BVH baked occlusion"
scene["Web triangles"] = len(mesh_indices)//3
scene.unit_settings.system='METRIC'

# Optional self-contained studio: used to inspect the authored model, never
# posted as a game frame or shipped as a texture.
def area(name,location,power,color,size):
    data=bpy.data.lights.new(name,'AREA')
    data.energy=power
    data.color=color
    data.shape='DISK'
    data.size=size
    obj=bpy.data.objects.new(name,data)
    studio.objects.link(obj)
    obj.location=location
    obj.rotation_euler=(Vector((0,0,.45))-obj.location).to_track_quat('-Z','Y').to_euler()
area("Canopy opening",(-3.2,-1.8,4.9),450,(1.,.915,.778),3.2)
area("Cool sky fill",(2.8,-1.1,2.7),145,(.63,.77,1.),3.4)
area("Overcast cloth",(.10,3.11,4.1),186,(.765,1.,.83),3.1)
cam=bpy.data.cameras.new("Reference close view")
camera=bpy.data.objects.new("Reference close view",cam)
studio.objects.link(camera)
camera.location=(3.31,-4.22,2.43)
camera.rotation_euler=(Vector((-.10,.12,.57))-camera.location).to_track_quat('-Z','Y').to_euler()
cam.type='ORTHO'
cam.ortho_scale=4.55
camera.rotation_euler=(Vector((-.08,.12,.75))-camera.location).to_track_quat('-Z','Y').to_euler()
scene.camera=camera
bpy.ops.mesh.primitive_plane_add(size=36.,location=(0.,0.,-.28))
stage=bpy.context.object
stage.name="Studio floor (not exported)"
move(stage,studio)
back=bpy.data.materials.new("Muted studio ground")
back.diffuse_color=(.064,.076,.069,1.)
stage.data.materials.append(back)
scene.render.engine='CYCLES'
scene.cycles.samples=28
scene.cycles.use_denoising=True
scene.render.film_transparent=False
if scene.world is None:
    scene.world=bpy.data.worlds.new("Forest ambient sky")
scene.world.use_nodes=True
scene.world.node_tree.nodes.get("Background").inputs["Color"].default_value=(.17,.204,.196,1)
scene.world.node_tree.nodes.get("Background").inputs["Strength"].default_value=.38
scene.view_settings.view_transform="AgX"
scene.render.resolution_x=1280
scene.render.resolution_y=920
scene.render.resolution_percentage=100
scene.render.image_settings.file_format="PNG"
scene.render.filepath="//moss-roots-blender-preview.png"
bpy.ops.object.select_all(action='DESELECT')
for obj in library:
    obj.select_set(True)
bpy.context.view_layer.objects.active=library[0]
bpy.ops.wm.save_as_mainfile(filepath=str(out/"moss-roots.blend"),compress=True)
try:
    bpy.ops.export_scene.gltf(filepath=str(out/"moss-roots.glb"), export_format='GLB',
                              use_selection=True,export_materials='EXPORT',export_yup=True,
                              export_all_vertex_colors=True)
except (RuntimeError,TypeError) as exc:
    print("Optional GLB export unavailable:",exc)

print("YAKUSHIMA HERO BUILD",bpy.app.version_string, len(mesh_vertices),"vertices",len(mesh_indices)//3,"triangles",len(payload),"bytes")
for key,val in summary.items():
    print("  ",val,key)
if opt.preview:
    bpy.ops.render.render(write_still=True)
