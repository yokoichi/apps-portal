"""Original miniature polypore-like fans for humid forest deadwood.
Artist-reference geometry, not a claim about a measured species.
Editable Blender mesh and quantized game profiles; no copied photo or asset."""
import bpy, math, struct, base64, json, sys, argparse
from pathlib import Path
from math import sin,cos,pi
p=argparse.ArgumentParser();p.add_argument('--out',type=Path,required=True);a=p.parse_args(sys.argv[sys.argv.index('--')+1:])
out=a.out.resolve();out.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
def mat(name,color,rough):
 m=bpy.data.materials.new(name);m.diffuse_color=(*color,1);m.use_nodes=True
 n=m.node_tree.nodes.get('Principled BSDF');n.inputs['Base Color'].default_value=(*color,1);n.inputs['Roughness'].default_value=rough
 return m
top=mat('Fine ochre and chestnut slow growth',(.26,.15,.078),.67)
under=mat('Pale porous resupinate underside',(.34,.23,.14),.81)
profiles=[]
for variant in range(2):
 v=[];uv=[];f=[];fm=[]
 bands=[.032,.14,.29,.48,.69,.85,.955,1.0];cols=17;phase=variant*2.913+.32
 for layer in range(2):
  for i,t in enumerate(bands):
   for j in range(cols):
    u=j/(cols-1);az=(u-.5)*(2.79+.12*variant)
    edge=1+.092*sin(az*3.4+phase)+.058*cos(az*6.7-phase*.52)+.025*sin(az*11.4+phase)
    x=sin(az)*t*(.84+.16*cos(az))*edge
    y=t*(.50+.50*cos(az))*edge
    h=.16*sin(t*pi*.93)-.095*t*t+.027*sin(az*3.1+phase)*t*t+.009*sin(t*37.4+az*2.7)
    thickness=(.035+.080*sin(t*pi))*(.66+.34*cos(az))
    if layer:h-=thickness
    v.append((x,y,h));uv.append((u,t))
 layer_size=len(bands)*cols
 def face(ids,material):
  f.append(tuple(ids));fm.append(material)
 for i in range(1,len(bands)):
  for j in range(1,cols):
   b=i*cols+j;a=b-cols;c=b-1;d=a-1
   face((d,c,b,a),0);face((d+layer_size,a+layer_size,b+layer_size,c+layer_size),1)
 # Seal all four edges, including the thin (embedded) root.
 for j in range(cols-1):
  for row in [0,len(bands)-1]:
   u=row*cols+j;w=u+1
   face((u,w,w+layer_size,u+layer_size) if row==0 else (w,u,u+layer_size,w+layer_size),1)
 for i in range(len(bands)-1):
  for j in [0,cols-1]:
   u=i*cols+j;w=u+cols
   face((w,u,u+layer_size,w+layer_size) if j==0 else (u,w,w+layer_size,u+layer_size),1)
 mesh=bpy.data.meshes.new('Original curved shelf fungus '+str(variant));mesh.from_pydata(v,[],f);mesh.update()
 # Blender recalculates outward normals on a watertight thin fan.
 ob=bpy.data.objects.new('Moss forest miniature shelf '+str(variant),mesh);bpy.context.collection.objects.link(ob)
 bpy.context.view_layer.objects.active=ob;ob.select_set(True)
 bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent(inside=False);bpy.ops.object.mode_set(mode='OBJECT')
 ob.select_set(False)
 for m in [top,under]:mesh.materials.append(m)
 for poly,k in zip(mesh.polygons,fm):poly.material_index=k;poly.use_smooth=True
 layer=mesh.uv_layers.new(name='Radial growth')
 for poly in mesh.polygons:
  for li in poly.loop_indices:layer.data[li].uv=uv[mesh.loops[li].vertex_index]
 mesh.calc_loop_triangles()
 packed=bytearray(struct.pack('<HH',len(v),len(mesh.loop_triangles)*3))
 for vertex,(u,t) in zip(mesh.vertices,uv):
  x,y,z=vertex.co;nx,ny,nz=vertex.normal
  packed+=struct.pack('<hhhbbbBB',round(x*8192),round(z*8192),round(y*8192),round(nx*127),round(nz*127),round(ny*127),round(u*255),round(t*255))
 for tri in mesh.loop_triangles:
  i,j,k=tri.vertices;packed+=struct.pack('<HHH',i,k,j)
 profiles.append(base64.b64encode(packed).decode('ascii'));ob.location.x=variant*2.45
 print(variant,len(v),len(mesh.loop_triangles),len(packed),flush=True)
(out/'micro-shelf-data.js').write_text('// Original Blender-authored curved shelf fans.\nexport const microShelfData='+json.dumps(profiles,separators=(',',':'))+'\n')
bpy.ops.wm.save_as_mainfile(filepath=str(out/'yakushima-miniature-shelf-fungi.blend'))
