"""Original Blender sculpted wet evergreen leaf profiles for near branch tips.
Build four different curved leaf shapes with 5–7 rows, fine margins,
camber and an actual midrib. Game meshes reuse exactly these vertices.
No photo textures; individual leaf scale and rotation come from the site.
"""
import argparse, json, math, sys
from pathlib import Path
import bpy
from mathutils import Vector
P=argparse.ArgumentParser();P.add_argument('--out',type=Path,required=True);P.add_argument('--module',type=Path,required=True)
a=P.parse_args(sys.argv[sys.argv.index('--')+1:]);a.out.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
pack=[]
for typ,(rows,power,twist,bow,asym) in enumerate([
 (6,.84,.17,.115,.09),(7,.66,-.22,.15,.13),(6,1.12,.28,.085,-.08),(5,.92,-.31,.19,-.16)
]):
    vs=[];fs=[];uv=[]
    for j in range(rows+1):
        t=j/rows
        width=max(.012,math.sin(math.pi*t)**power*(.97+.09*math.sin(t*6.74+typ*1.97)))
        if j in (0,rows):width=.012 if j==0 else .006
        offset=(.047+asym*.32)*math.sin(t*math.pi)*math.sin(t*4.2+typ)
        for k,s in enumerate([-1.,0.,1.]):
            # Coordinates: blade-length, signed half-width, rise in
            # units of the lamina's normalized length.
            edge=abs(s);serration=1.+(.063*math.sin(j*2.31+typ*1.7) if edge else 0.)
            x=t+(s*.016*math.sin(j*1.12+typ) if j not in (0,rows) else 0.)
            y=offset+s*width*(1.+asym*.45*s)*serration
            z=bow*math.sin(math.pi*t)-.069*t*t+(1.-edge)*.034*width+s*twist*.16*math.sin(t*math.pi)
            vs.append((x,y,z));uv.append((k*.5,t))
        if j:
            for k in range(2):
                i=(j-1)*3+k;fs.append((i,i+1,i+4,i+3))
    me=bpy.data.meshes.new(f'Blender lamina {typ+1} – curved profile')
    me.from_pydata(vs,[],fs);me.update()
    ob=bpy.data.objects.new(me.name,me);bpy.context.collection.objects.link(ob)
    ob.location.y=3.1*typ
    layer=me.uv_layers.new(name='Midrib to margin')
    for f in me.polygons:
        f.use_smooth=True
        for ident in f.loop_indices:
            layer.data[ident].uv=uv[me.loops[ident].vertex_index]
    me.calc_loop_triangles()
    # Export actual Blender mesh coordinates, not a separately invented
    # runtime silhouette. All final normals are derived after placement.
    pts=[[round(v.co.x,5),round(v.co.y,5),round(v.co.z,5)] for v in me.vertices]
    tris=[list(t.vertices) for t in me.loop_triangles]
    pack.append({'p':pts,'t':tris,'uv':[[round(x,5),round(y,5)] for x,y in uv]})
a.module.write_text('// Original profile coordinates exported from Blender build_branch_lamina_dec24.py.\nexport const LAMINAE='+json.dumps(pack,separators=(',',':'))+';\n')
bpy.ops.wm.save_as_mainfile(filepath=str(a.out/'屋久島-樹枝の葉身4種.blend'))
print(json.dumps([{'vertices':len(q['p']),'triangles':len(q['t'])} for q in pack]))
