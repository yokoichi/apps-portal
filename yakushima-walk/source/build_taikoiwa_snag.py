"""Editable, original weathered snag for Taikoiwa; Blender 4.5 LTS.
Run: blender -b --factory-startup --threads 2 -P build_taikoiwa_snag.py -- OUTPUT
"""
from pathlib import Path
from mathutils import Vector
import bpy, bmesh, math, random, struct, sys
out=Path(sys.argv[sys.argv.index('--')+1]).resolve()
out.mkdir(exist_ok=True,parents=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
R=random.Random(56019)
M=[]; Tau=math.tau
zaxis=Vector((0,0,1))
material={}
for code,label,rgb in [(37,"銀灰色の枯れ肌",(.36,.32,.27)),(32,"裂けた芯",(.45,.29,.17)),(31,"岩の間に根付く部分",(.25,.20,.13))]:
    m=bpy.data.materials.new(label);m.diffuse_color=(*rgb,1)
    material[code]=m
def spline(p,t):
    q=max(0,min(1,t))*(len(p)-1)
    j=min(len(p)-2,int(q)); f=q-j
    a,b,c,d=p[max(j-1,0)],p[j],p[j+1],p[min(j+2,len(p)-1)]
    return (2*b+(-a+c)*f+(2*a-5*b+4*c-d)*f*f+(-a+3*b-3*c+d)*f**3)/2
def tube(label,loc,radii,steps,sides,kind,gray,split=0):
    P=[Vector(p) for p in loc]
    phase=R.uniform(-math.pi,math.pi)
    v=[];faces=[]; tex=[]
    previous=None
    for j in range(steps+1):
        t=j/steps; O=spline(P,t)
        direction=(spline(P,t+.003)-spline(P,t-.003)).normalized()
        # Parallel-transport the last ring around the curved snag.
        # Switching the reference axis at a threshold used to twist
        # the entire weathered trunk by almost 180 degrees.
        if previous is None:
            X=direction.cross(zaxis if abs(direction.z)<.87 else Vector((0,1,0))).normalized()
        else:
            X=previous-direction*previous.dot(direction)
            if X.length<.00001:X=direction.cross(zaxis if abs(direction.z)<.87 else Vector((0,1,0)))
            X.normalize()
            if X.dot(previous)<0:X=-X
        Y=direction.cross(X).normalized()
        previous=X.copy()
        q=t*(len(radii)-1);k=min(len(radii)-2,int(q));f=q-k
        radius=radii[k]*(1-f)+radii[k+1]*f
        for i in range(sides):
            a=Tau*i/sides+.42*t
            hills=1+.135*math.sin(5*a+phase+t*2.01)+.081*math.cos(10*a-phase+.41*t)+.047*math.cos(17*a+t*7)
            corr=1-.29*max(0,math.cos(3*a+1.4*phase))**6*math.sin(t*9.1+.64)**2
            sliver=(.63*math.sin(3*a+phase)+.37*math.cos(7*a-2*phase))*split*t**6
            v.append(O+(X*math.cos(a)+Y*math.sin(a))*radius*hills*corr+sliver*direction)
            tex.append((i/sides,t))
            if j:
                n=(i+1)%sides;h=(j-1)*sides;s=j*sides
                faces.append((h+i,h+n,s+n,s+i))
    faces.append(tuple(reversed(range(sides))))
    faces.append(tuple(steps*sides+i for i in range(sides)))
    mesh=bpy.data.meshes.new(label);mesh.from_pydata(v,[],faces);mesh.update()
    bm=bmesh.new();bm.from_mesh(mesh)
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    bm.to_mesh(mesh);bm.free()
    ob=bpy.data.objects.new(label,mesh);bpy.context.scene.collection.objects.link(ob)
    ob.data.materials.append(material[kind])
    for face in mesh.polygons:face.use_smooth=len(face.vertices)==4
    M.append((ob,tex,kind,gray))
trunk=[(0,0,-.57),(-.06,-.10,.18),(-.13,-.15,.91),(-.43,.06,1.78),
       (-.49,.32,2.35),(-.69,.27,3.07),(-.92,.13,3.66),(-1.11,.23,4.41)]
tube('風雨で縦に裂けた幹',trunk,[.335,.350,.247,.204,.169,.116,.080,.035],23,24,37,.82,.098)
roots=[(.36,.89,-.41),(1.37,.82,-.45),(2.55,1.00,-.38),(3.43,1.27,-.32),(4.80,.96,-.42),(5.66,.89,-.46)]
for i,(phi,run,end) in enumerate(roots):
    u=Vector((math.cos(phi),math.sin(phi),0))
    side=zaxis.cross(u)
    pts=[u*.101+zaxis*.26,u*(run*.32)+side*.026+zaxis*.047,u*(run*.71)+side*.106-zaxis*.035,u*run+side*.22+zaxis*end]
    tube('岩を抱く根 %02d'%i,pts,[.107,.079,.033,.007],9,8,31,.72)
branches=[
 ([(-.23,-.10,1.36),(.38,-.26,1.71),(.87,-.37,2.42),(1.20,-.48,2.65),(1.54,-.33,2.80)],[.121,.082,.057,.024,.012],.070),
 ([(-.51,.28,2.16),(-.94,.49,2.54),(-1.65,.43,2.75),(-2.10,.37,3.24)],[.105,.071,.036,.014],.085),
 ([(-.63,.29,2.82),(-.39,.01,3.22),(-.21,-.42,3.58),(-.32,-.59,3.87)],[.076,.041,.026,.011],.069),
 ([(-.79,.26,3.41),(-1.40,-.17,3.77),(-1.71,-.38,3.96)],[.073,.038,.010],.075),
 ([(.73,-.35,2.26),(.73,-.72,2.53),(.76,-.94,2.82)],[.043,.027,.008],.046),
 ([(-1.44,.47,2.68),(-1.59,.74,3.12),(-1.67,.92,3.34)],[.050,.029,.009],.046),
 ]
for i,(coords,radii,wedge) in enumerate(branches):
    tube('欠けた枝 %02d'%i,coords,radii,9,10 if i<2 else 8,37,.83+i*.013,wedge)
    tip=Vector(coords[-1]);direction=(tip-Vector(coords[-2])).normalized()
    side=direction.cross(zaxis).normalized()
    for j in range(3):
        splint=tip+side*(.015*(j-1))-direction*.067
        end=tip+direction*(.045+.033*j)+side*(.022*(j-1))
        tube('枝先の繊維',[splint,splint.lerp(end,.55),end],[.024,.016,.004],4,5,32,.72+.04*j,.025)
for j in range(4):
    p=Vector(trunk[-1]);a=1.61*j
    off=Vector((.041*math.cos(a),.046*math.sin(a),0))
    tube('木の芯のささくれ',[p+off-zaxis*.23,p+off*1.19,p+off*1.63+zaxis*(.144+.083*(j%3))],
      [.042,.021,.003],6,6,32,.79+j*.017,.025)
V=[];F=[]
for ob,tex,kind,tone in M:
    mesh=ob.data;mesh.calc_loop_triangles();base=len(V)
    for v in mesh.vertices:
        p=v.co;n=v.normal.normalized();u,w=tex[v.index]
        xyz=tuple(round(q*2048) for q in (p.x,p.z,p.y))
        nn=tuple(round(q*32767) for q in (n.x,n.z,n.y))
        if sum(q*q for q in nn)<1000000:nn=(0,32767,0)
        looking=.031*math.cos(6.8*p.x-9.7*p.y+.56*p.z)+.029*math.sin(13.1*p.x+7.9*p.y)
        shade=round(255*max(.38,min(.99,tone+looking)))
        V.append(struct.pack('<hhhhhhBBHH',*xyz,*nn,kind,shade,round(65535*u),round(65535*w)))
    for tri in mesh.loop_triangles:
        a,b,c=tri.vertices;F.extend((base+a,base+c,base+b))
blob=struct.pack('<4sHHII',b'YKT2',1,18,len(V),len(F))+b''.join(V)+struct.pack('<'+'H'*len(F),*F)
assert 900<len(F)//3<4300 and len(blob)<98000,(len(V),len(F)//3,len(blob))
(out/'taikoiwa-snag.ykd').write_bytes(blob)
bpy.ops.wm.save_as_mainfile(filepath=str(out/'太鼓岩-風化した枯れ木.blend'))
print(len(V),len(F)//3,len(blob),'bytes')
