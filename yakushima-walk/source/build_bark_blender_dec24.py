"""Editable Blender study from the exact original physical bark relief."""
from pathlib import Path
import sys, bpy, numpy as np
out=Path(sys.argv[sys.argv.index('--')+1]);data=np.load(out/'bark-editable.npz');h=data['height'];N=h.shape[0]
bpy.ops.wm.read_factory_settings(use_empty=True)
vertices=[];faces=[]
for y in range(N):
 for x in range(N):
  k=y*N+x;vertices.append((.58*x/(N-1),1.48*y/(N-1),float(h[y,x])))
  if x and y:faces.append((k-N-1,k-N,k,k-1))
mesh=bpy.data.meshes.new('Longitudinal fracture ridges and overlapping wood flakes');mesh.from_pydata(vertices,[],faces);mesh.update()
obj=bpy.data.objects.new('屋久杉樹皮の立体ディティール',mesh);bpy.context.collection.objects.link(obj)
uv=mesh.uv_layers.new(name='bark')
for face in mesh.polygons:
 face.use_smooth=True
 for li in face.loop_indices:
  co=mesh.vertices[mesh.loops[li].vertex_index].co;uv.data[li].uv=(co.x/.58,co.y/1.48)
def texture(name,a,space):
 im=bpy.data.images.new(name,width=N,height=N,alpha=True,float_buffer=False)
 rgb=np.asarray(a,dtype=np.float32)/255
 if rgb.ndim==2:rgb=np.repeat(rgb[:,:,None],3,axis=2)
 im.colorspace_settings.name=space;im.pixels.foreach_set(np.concatenate([rgb,np.ones((N,N,1),dtype=np.float32)],axis=2).ravel());im.pack();return im
mat=bpy.data.materials.new('Original wet cryptomeria bark');mat.use_nodes=True
nodes=mat.node_tree.nodes;bs=nodes.get('Principled BSDF')
a=nodes.new('ShaderNodeTexImage');a.image=texture('Original bark pigment',data['color'],'sRGB')
r=nodes.new('ShaderNodeTexImage');r.image=texture('Original damp roughness',data['rough'],'Non-Color')
mat.node_tree.links.new(a.outputs['Color'],bs.inputs['Base Color']);mat.node_tree.links.new(r.outputs['Color'],bs.inputs['Roughness']);mesh.materials.append(mat)
bpy.ops.wm.save_as_mainfile(filepath=str(out/'屋久杉-裂けた樹皮の立体細部.blend'))
