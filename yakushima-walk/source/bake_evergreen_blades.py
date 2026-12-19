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
    vertices=[]; faces=[]; veins=[]; reticulation=[]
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

            # Fine loops follow the main vein instead of a regular grid.
            for k in range(2):
                frac=.39+k*.28+r.uniform(-.046,.052)
                pu=frac*reach
                pv=base+rise*(.66*frac+.34*frac**.74)
                reticulation.append((pv,.017+.024*r.random(),
                    pu+side*r.uniform(.11,.22),pu,.0041,.0013,.00105+r.random()*.00063))
    veins.extend(reticulation)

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
    def cell_relief(u,v):
        # Elongated jagged cell seams curve around the lamina. The signed
        # relief breaks up highlights, rather than stamping colored dots.
        bend=u*.81+.068*math.sin(5.9*v+1.8*u)
        u0=bend+.031*(no(u,v,14.)-.5)
        v0=v+.027*(no(u,v,16.)-.5)
        a=math.sin(49*u0+27*v0)
        b=math.sin(21*u0-72*v0+1.7)
        lumen=clip(.55+.31*a+.16*b)
        seam=math.exp(-((lumen-.51)/.18)**2)
        return (.00054+.00024*version)*seam*(.54+.46*no(u,v,28.))
    def tissue(u,v):
        crown=(.026+.005*version)*(1.-u*u)*(.40+.60*math.sin(math.pi*v))
        flex=.009*math.sin(6*v-1.8*u)*(1.-u*u)
        bump=no(u,v,24.)*.0031+no(u,v,72.)*.0013
        return crown+flex+vascular(u,v)+bump+cell_relief(u,v)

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
            # Drip runs concentrate on a few wrinkles, not a uniform
            # white coat. Extend along the leaf, sparse across it.
            varnish=.66*no(u*1.17,v*.51,14.)+.34*no(u*.78,v*.33,27.)
            matte=no(u*.96,v*.72,9.7)
            flow=clip((varnish-.525)*3.8)*(.61+.39*math.sin(math.pi*v))
            fibre=cell_relief(u,v)*850.
            rim=clip((abs(u)-.36)*1.60)
            chlorophyll=no(u,v,7.2)*.68+.32*no(u,v,19.)
            rib=clip(vascular(u,v)*58)
            bloom=clip(.259+.62*chlorophyll-.215*rib+.087*(1-v)-.052*fibre+.042*rim)
            rough=.40+.23*(1.-matte)-.298*flow+.179*rib+.035*version
            rough+=.039*rim+.050*fibre
            dry=.42+.32*no(u,v,4.6)
            thickness=clip(.175+.50*(1.-u*u)*(.42+.58*math.sin(math.pi*v))+.234*rib+.133*dry
                           -.069*rim+.036*fibre)
            h=at.z if at is not None else .023
            rgba.extend((q(.23+h*10.),q(rough),q(bloom),q(thickness)))
(dst/'evergreen-blades.rgba').write_bytes(rgba)
bpy.ops.wm.save_as_mainfile(filepath=str(dst/'白谷雲水峡-照葉樹の葉脈.blend'))
print('Two authored and ray-baked 256x256 textures with irregular veins, wax, pigments and tissue')
