"""Original delicate pendant bryophyte templates for humid Yakushima forest.
Inspired by local reports of pendant moss on branches; not a measured species.
No photos, commercial assets or downloaded mesh. Actual curved leaf geometry.
"""
import bpy, math, random, struct, base64, json, argparse, sys
from pathlib import Path
from mathutils import Vector
from math import sin,cos,pi
parser=argparse.ArgumentParser()
parser.add_argument('--out',type=Path,required=True)
args=parser.parse_args(sys.argv[sys.argv.index('--')+1:])
out=args.out;out.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
def mat(name,col,roughness):
    m=bpy.data.materials.new(name);m.diffuse_color=(*col,1)
    m.use_nodes=True;node=m.node_tree.nodes.get('Principled BSDF')
    node.inputs['Base Color'].default_value=(*col,1);node.inputs['Roughness'].default_value=roughness
    return m
stalk=mat('Brown-green slender moss axes',(.070,.125,.045),.72)
leaves=[mat('Pale moist young leaves',(.155,.234,.046),.52),mat('Muted olive mature leaves',(.119,.197,.044),.64),mat('Deep evergreen shaded leaf',(.075,.133,.041),.69)]
def make(variant):
    rng=random.Random(241224+variant*163)
    v=[];f=[];meta=[];face_mat=[]
    def pt(p,kind,tone,u,w):
        v.append(Vector(p));meta.append((kind,tone,u,w));return len(v)-1
    def tri(a,b,c,mi):
        f.append((a,b,c));face_mat.append(mi)
    def tube(points,rads,tone):
        for j,p in enumerate(points):
            d=(points[min(j+1,len(points)-1)]-points[max(0,j-1)]).normalized()
            n=d.cross(Vector((0,1,0))).normalized()
            if n.length<.5:n=d.cross(Vector((1,0,0))).normalized()
            B=d.cross(n).normalized()
            ring=[pt(p+rads[j]*(cos(k*pi/2)*n+sin(k*pi/2)*B),51,tone,k/4,j/(len(points)-1)) for k in range(4)]
            if j:
                for k in range(4):
                    l=(k+1)%4;tri(ring[k]-4,ring[l]-4,ring[l],0);tri(ring[k]-4,ring[l],ring[k],0)
    def leaf(base,D,A,L,W,shade,mi,phase):
        D=D.normalized();A=A-D*A.dot(D);A.normalize()
        N=D.cross(A).normalized()
        b=pt(base,58,shade,.5,0)
        mid=base+D*(L*.41)+N*(L*.09)
        v0=pt(mid-A*W,58,shade*.95,0,.4);v1=pt(mid+A*W,58,shade*.95,1,.4)
        end=pt(base+D*L+N*(L*.18*cos(phase)),58,shade*1.04,.5,1)
        tri(b,v1,v0,mi);tri(v0,v1,end,mi)
    # Fine, slightly tangled, tapering moss threads with minute leaflets.
    # At walking distance the foliage reads as soft fibers, never vines.
    n=8+variant
    for i in range(n):
        a=i*2.399963+rng.uniform(-.38,.38)
        radius=.018+rng.uniform(.003,.055)
        root=Vector((radius*cos(a),radius*sin(a),.022))
        length=rng.uniform(.12,.43)*(1+.12*variant)
        B=Vector((cos(a),sin(a),0))
        bend=rng.uniform(.026,.074);phase=rng.random()*2*pi
        points=[]
        for j in range(17):
            t=j/16;p=root+B*bend*sin(pi*t*.86)+Vector((.020*sin(t*pi*3+phase)*sin(t*pi),.017*cos(t*pi*2.2+phase)*sin(t*pi),-length*t))
            points.append(p)
        tube(points,[.00145*(1-.83*j/16) for j in range(17)],.72+.12*rng.random())
        for j in range(1,16):
            p=points[j];axis=(points[j+1]-points[j-1]).normalized()
            angle=a+j*2.399963+phase;side=Vector((cos(angle),sin(angle),0));side=(side-axis*side.dot(axis)).normalized()
            length0=(.004+.007*rng.random())*(1-.32*j/16)
            for q in range(2):
                pos=points[j-1].lerp(p,.49+.47*q)
                for alt in [-1,1]:
                    D=(side*alt+axis*(.36+.59*rng.random())).normalized()
                    leaf(pos,D,axis,length0*(.78+.36*rng.random()),length0*(.16+.07*rng.random()),.67+.22*rng.random(),1+int(rng.random()*3),phase)
            if j%3==1 and j<13:
                k=.028+.071*rng.random()*(1-.51*j/16)
                q=p+side*k*.42+axis*k*.27
                r=q+side*k*.17+axis*k*.79
                tube([p,q,r],[.00105,.00065,.00021],.79)
                for t in range(1,7):
                    c=t/7
                    cur=p.lerp(q,c*2) if c<.5 else q.lerp(r,(c-.5)*2)
                    direct=(r-p).normalized()
                    sd=Vector((cos(angle+t*2.399963),sin(angle+t*2.399963),0))
                    for alt in [-1,1]:
                        leaf(cur,sd*alt*.76+direct*.58,direct,.0038+.0058*rng.random(),.0014,.68+.20*rng.random(),1+int(rng.random()*3),phase+t)
    mesh=bpy.data.meshes.new('Pendant moss sculpt '+str(variant));mesh.from_pydata(v,[],f);mesh.update()
    for m in [stalk,*leaves]:mesh.materials.append(m)
    for p,c in zip(mesh.polygons,face_mat):p.material_index=c;p.use_smooth=True
    obj=bpy.data.objects.new('Takasago-like hanging moss '+str(variant),mesh);bpy.context.collection.objects.link(obj)
    mesh.calc_loop_triangles()
    packed=bytearray(struct.pack('<HH',len(v),len(mesh.loop_triangles)*3))
    for p,(kind,tone,u,w) in zip(mesh.vertices,meta):
        x,y,z=p.co;nx,ny,nz=p.normal
        # Millimetre quantization (0.02mm) and normalized signed-byte normals.
        packed+=struct.pack('<hhhbbbBBBB',round(x*50000),round(z*50000),round(y*50000),round(nx*127),round(nz*127),round(ny*127),kind,round(tone*255),round(u*255),round(w*255))
    for tri in mesh.loop_triangles:
        a,b,c=tri.vertices;packed+=struct.pack('<HHH',a,c,b)
    obj.location.x=(variant-.5)*.55
    print(variant,'vertices',len(v),'triangles',len(mesh.loop_triangles),'bytes',len(packed),flush=True)
    return base64.b64encode(packed).decode()
pieces=[make(0),make(1)]
(out/'pendant-moss-data.js').write_text('// Original Blender mesh; generated deterministically by build_pendant_moss.py\nexport const pendantMossData='+json.dumps(pieces[:1],separators=(',',':'))+'\n')
# Save an editable proof with a dark backdrop and close inspection camera.
bpy.ops.object.camera_add(location=(.76,-1.17,-.18));cam=bpy.context.object
aim=Vector((0,0,-.25));cam.rotation_euler=(aim-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.type='ORTHO';cam.data.ortho_scale=1.05;bpy.context.scene.camera=cam
for loc,power,size,col in [((-1,-1,1),150,2,(.8,.95,1)),((.9,.3,.1),65,1,(.84,1,.72))]:
    bpy.ops.object.light_add(type='AREA',location=loc);L=bpy.context.object;L.data.energy=power;L.data.shape='DISK';L.data.size=size;L.data.color=col;L.rotation_euler=(aim-L.location).to_track_quat('-Z','Y').to_euler()
sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.samples=24;sc.cycles.use_denoising=False;sc.render.resolution_x=1000;sc.render.resolution_y=720;sc.render.resolution_percentage=100
sc.world=bpy.data.worlds.new('Forest shadow');sc.world.color=(.035,.045,.035)
sc.render.image_settings.file_format='PNG';sc.render.filepath=str(out/'pendant-moss-preview.png')
bpy.ops.wm.save_as_mainfile(filepath=str(out/'yakushima-pendant-moss.blend'))
bpy.ops.render.render(write_still=True)
