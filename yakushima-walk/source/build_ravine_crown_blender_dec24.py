"""Rebuild the original 3D evergreen branch study in Blender from source data."""
from pathlib import Path
import sys, bpy, numpy as np
out=Path(sys.argv[sys.argv.index('--')+1]);r=np.load(out/'crown-cluster-editable.npz')
bpy.ops.wm.read_factory_settings(use_empty=True)
for k,label,rgb in [(0,'Woody petioles and twigs',(.19,.09,.04,1)),(1,'Curved Japanese evergreen leaf lamina',(.11,.28,.065,1))]:
    faces=r['faces'][r['kind']==k];used=np.unique(faces)
    remap=np.full(len(r['verts']),-1,dtype=np.int32);remap[used]=np.arange(len(used))
    mesh=bpy.data.meshes.new(label)
    mesh.from_pydata(r['verts'][used].tolist(),[],remap[faces].tolist());mesh.update()
    obj=bpy.data.objects.new(label,mesh);bpy.context.collection.objects.link(obj)
    mat=bpy.data.materials.new(label);mat.diffuse_color=rgb;mesh.materials.append(mat)
    for poly in mesh.polygons:poly.use_smooth=True
bpy.ops.wm.save_as_mainfile(filepath=str(out/'屋久島-渓谷の広葉樹冠.blend'))
