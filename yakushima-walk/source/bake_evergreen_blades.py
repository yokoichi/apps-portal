"""Original leaf microstructure, sculpted/baked in Blender 4.5.
--background --factory-startup --python bake_evergreen_blades.py -- --out ./leaf-bake
Output has two 256x256 UV leaf variants, wide and serrated. RGBA:
height field / physical roughness / pigment / thickness proxy, not opacity.
"""
from pathlib import Path
import argparse,math,random,struct,sys
import bpy
from mathutils import Vector,noise
from mathutils.bvhtree import BVHTree

p=argparse.ArgumentParser()
p.add_argument('--out',type=Path,required=True)
dst=p.parse_args(sys.argv[sys.argv.index('--')+1:]).out
dst.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
count=256
clip=lambda v,a=0.,b=1.:min(b,max(a,v))
q=lambda v:round(255*clip(v))
rgba=bytearray()
for version in range(2):
    r=random.Random(451090+version*132211)
    vertices=[]; faces=[]; veins=[]
    veins.append((0.,1.,0.,0.,.055,.013,.019))
    for side in [-1.,1.]:
        for j in range(10 if version==0 else 15):
            base=.083+j*(.079 if version==0 else .054)+r.uniform(-.019,.022)
            reach=(.25+.49*math.sin(math.pi*base)**.75)*side
            rise=(.14 if version==0 else .091)*(.73+.58*r.random())*(1.-.34*base)
            veins.append((base,rise,reach,.08*r.random(),.0165 if version==0 else .011,.0024,.0041))
            for k in range(3):
                frac=.28+k*.24+r.uniform(-.045,.05)
                height=base+rise*(.66*frac+.34*frac**.74)
                start=frac*reach
                endpoint=start+side*r.uniform(.12,.30)
                veins.append((height,.031+r.random()*.041,endpoint,start,.0058,.0016,.00165))

    def main_curve(v):
        return .016*math.sin(3.3*v)+(.029 if version else -.020)*v
    def vascular(u,v):
        result=0.
        for begin,span,end,start,wide,thin,h in veins:
            d=(v-begin)/span
            if d<-.044 or d>1.045:continue
            t=clip(d)
            c=start+(end-start)*(.53*t+.47*math.sin(t*1.571))+main_curve(v)
            sigma=max(thin,wide*(1.-t)**.75)
            ridge=math.exp(-((u-c)/(sigma+.0015))**2)
            result=max(result,ridge*h)
        return result
    def no(u,v,s):
        return .5+.5*noise.noise(Vector((u*s+2.37*version,v*s+4.99,version+.49)))
    def tissue(u,v):
        crown=(.026+.005*version)*(1.-u*u)*(.40+.60*math.sin(math.pi*v))
        flex=.009*math.sin(6*v-1.8*u)*(1.-u*u)
        bump=no(u,v,24.)*.0031+no(u,v,72.)*.0013
        return crown+flex+vascular(u,v)+bump

    # Shape and microscopic vein relief are explicit geometry in the file.
    for j in range(count+1):
        v=j/count
        for i in range(count+1):
            u=2*i/count-1.
            vertices.append((u,v,tissue(u,v)))
            k=len(vertices)-1
            if(i and j):
                c=count+1;faces.extend(((k-c-1,k-c,k-1),(k-c,k,k-1)))
    mesh=bpy.data.meshes.new(('Wide','Serrated')[version]+' leaf relief and venation')
    mesh.from_pydata(vertices,[],faces)
    mesh.update()
    obj=bpy.data.objects.new(mesh.name,mesh)
    bpy.context.collection.objects.link(obj)
    obj.location.x=2.4*version
    mat=bpy.data.materials.new(('Deep evergreen','Young serrated')[version]);mat.diffuse_color=((.078,.262,.08,1.),(.22,.39,.086,1.))[version]
    obj.data.materials.append(mat)
    tree=BVHTree.FromPolygons([v.co for v in mesh.vertices],faces,all_triangles=True)
    for j in range(count):
        v=(j+.5)/count
        for i in range(count):
            u=2.*(i+.5)/count-1.
            at,normal,_,_=tree.ray_cast(Vector((u,v,1.)),Vector((0,0,-1)),1.15)
            varnish=no(u*.97,v*.66,14.)
            chlorophyll=no(u,v,7.2)*.68+.32*no(u,v,19.)
            rib=clip(vascular(u,v)*58)
            bloom=clip(.265+.62*chlorophyll-.252*rib+.08*(1-v))
            oil=clip((varnish-.54)*2.8)
            rough=.37+.28*(1.-varnish)-.233*oil+.17*rib+.045*version
            dry=.42+.32*no(u,v,4.6)
            thickness=clip(.19+.49*(1.-u*u)*(.42+.58*math.sin(math.pi*v))+.179*rib+.16*dry)
            h=at.z if at is not None else .023
            rgba.extend((q(.23+h*10.),q(rough),q(bloom),q(thickness)))
(dst/'evergreen-blades.rgba').write_bytes(rgba)
bpy.ops.wm.save_as_mainfile(filepath=str(dst/'白谷雲水峡-照葉樹の葉脈.blend'))
print('Two authored and ray-baked 256x256 textures with irregular veins, wax, pigments and tissue')
