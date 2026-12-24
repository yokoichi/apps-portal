"""Rebuild original Shiratani deadwood study in Blender 4.5 LTS.
blender --background --factory-startup --python build_deadwood.py -- --out DIR
The authored axis is Blender Z-up. The compact runtime output uses Y-up.
"""
import argparse
import math
import random
import struct
import sys
from pathlib import Path

import bpy
from mathutils import Vector, noise
from mathutils.bvhtree import BVHTree

parser = argparse.ArgumentParser()
parser.add_argument('--out', type=Path, required=True)
args = parser.parse_args(sys.argv[sys.argv.index('--')+1:])
out = args.out.resolve()
out.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

TAU = math.tau
BARK, WOOD, MOSS, GRANITE, INNER, SHOOT, ROOTBALL = 42, 53, 43, 41, 55, 54, 77
groups = []
mats = {}
for k,label,rgb,rough in [
    (BARK,'Cryptomeria bark • damp longitudinal fibres',(.125,.066,.031),.70),
    (WOOD,'Exposed cedar • darkened splinters',(.36,.205,.094),.77),
    (MOSS,'Saturated moss • raised colonies',(.109,.235,.055),.89),
    (GRANITE,'Weathered Yakushima granite',(.29,.28,.243),.74),
    (INNER,'Damp cryptomeria cavity wood',(.17,.102,.051),.81),
    (SHOOT,'Evergreen shoots in sheltered wood',(.105,.31,.076),.41),
    (ROOTBALL,'Wet soil held within the root plate',(.145,.103,.063),.90),
]:
    mat=bpy.data.materials.new(label)
    mat.diffuse_color=(*rgb,1)
    mat.use_nodes=True
    nd=mat.node_tree.nodes
    lk=mat.node_tree.links
    bs=nd.get('Principled BSDF')
    bs.inputs['Base Color'].default_value=(*rgb,1)
    bs.inputs['Roughness'].default_value=rough
    tex=nd.new('ShaderNodeTexNoise')
    coord=nd.new('ShaderNodeTexCoord')
    scale=nd.new('ShaderNodeVectorMath')
    scale.operation='MULTIPLY'
    scale.inputs[1].default_value=(4.2,4.2,.44) if k in (BARK,WOOD) else (1.,1.,1.3)
    tex.inputs['Scale'].default_value=22
    tex.inputs['Detail'].default_value=4
    lk.new(coord.outputs['Object'],scale.inputs[0])
    lk.new(scale.outputs[0],tex.inputs['Vector'])
    bump=nd.new('ShaderNodeBump')
    bump.inputs['Strength'].default_value=.33
    bump.inputs['Distance'].default_value=.065 if k==BARK else .041
    lk.new(tex.outputs['Fac'],bump.inputs['Height'])
    lk.new(bump.outputs['Normal'],bs.inputs['Normal'])
    mats[k]=mat


def collection(label):
    group=bpy.data.collections.new(label)
    scene.collection.children.link(group)
    groups.append(group)
    return group


def mesh(group,label,points,faces,kind,uv=None,levels=0,ratio=1):
    def create(dst,name):
        me=bpy.data.meshes.new(name);me.from_pydata(points,[],faces);me.update()
        obj=bpy.data.objects.new(name,me);dst.objects.link(obj)
        me.materials.append(mats[kind]);obj['kind']=kind
        for f in me.polygons:f.use_smooth=(kind not in (WOOD,ROOTBALL))
        if uv:
            layer=me.uv_layers.new(name='Runtime detail UV')
            for loop in me.loops:layer.data[loop.index].uv=uv[loop.vertex_index]
        return obj
    obj=create(group,label)
    if levels:
        d=obj.modifiers.new('Control cage to sculpt','SUBSURF');d.levels=levels;d.render_levels=levels
    if ratio<1:
        dec=obj.modifiers.new('Browser geometry budget','DECIMATE');dec.ratio=ratio;dec.use_collapse_triangulate=True
    return obj


def smoothstep(v):
    v=max(0,min(1,v))
    return v*v*(3-2*v)


def axial(group,label,knots,radii,kind= BARK,sides=16,seed=1,splinter=False,tipRag=1.):
    pts,uv,faces=[],[],[]
    P=[Vector(k) for k in knots]
    run=0.
    for i,(p,r) in enumerate(zip(P,radii)):
        t=(P[min(i+1,len(P)-1)]-P[max(0,i-1)]).normalized()
        a=t.cross(Vector((0,0,1)) if abs(t.z)<.89 else Vector((0,1,0))).normalized()
        b=t.cross(a).normalized()
        if i:run+=(p-P[i-1]).length
        for j in range(sides):
            ang=TAU*j/sides
            pattern=.064*math.sin(7*ang+seed)+.068*math.sin(11*ang+i*.54)+.108*math.sin(4*ang+seed*.76)
            delta=(a*math.cos(ang)+b*math.sin(ang))*r*(1+pattern)
            ragged=splinter and i==len(P)-1
            end=(.24*math.sin(9*ang+seed)+.11*math.sin(3*ang)) if ragged else 0
            if ragged and seed==73:
                # Old stump erodes into a small number of deep clefts.
                # Low broad shoulders between them stay rounded; short,
                # uneven axial fibers at their edge replace pointed teeth.
                cleft=max(0.,math.cos(ang*2-.65))**8
                second=max(0.,math.cos(ang+1.7))**11
                edge=.031*math.sin(17*ang+seed)+.018*math.sin(23*ang+1)
                end=.087*math.sin(ang-.4)+.102*math.sin(3*ang+.5)+.052*math.sin(7*ang)+edge-.23*cleft-.15*second
            pts.append(tuple(p+delta+t*(end*tipRag)))
            uv.append((j/(sides-1),min(.99,run*.22)))
            if i:
                v=(i-1)*sides+j;u=(i-1)*sides+(j+1)%sides
                faces.append((v,u,u+sides,v+sides))
    faces.append(tuple(range(sides-1,-1,-1)))
    if not splinter: faces.append(tuple(range((len(P)-1)*sides,len(P)*sides)))
    obj=mesh(group,label,pts,faces,kind,uv)
    if splinter:
        # Natural fractures draw the eye with irregular recessed, coloured growth bands,
        # never a flat sawn face. Separate topology keeps material colours continuous per face.
        ring=[Vector(v) for v in pts[-sides:]]
        center=P[-1]-t*(.28*tipRag)
        vs=[];ust=[];fs=[]
        for j,r in enumerate((.10,.27,.43,.65,.80,1.0)):
            for k,edge in enumerate(ring):
                at=center.lerp(edge,r)
                relief=(.051*math.sin(k*6.2+seed)+.028*math.cos(j*3+k*.84))*math.sin(math.pi*r)
                at+=t*(relief*(.36+.64*tipRag))
                vs.append(tuple(at));ust.append((k/(sides-1),r))
                if j:
                    u=(j-1)*sides+k;w=(j-1)*sides+(k+1)%sides
                    # Outer grain faces point along the snapped axis. Inward
                    # normals turn the back-facing highlight chalk-white.
                    fs.append((w,u,u+sides,w+sides))
        fs.append(tuple(range(sides)))
        mesh(group,label+' / concentric ruptured heartwood',vs,fs,WOOD,ust)
    return obj


def cushion(group,center,scale,seed,kind=MOSS):
    rr=random.Random(seed)
    c=Vector(center)
    pts=[];uv=[];faces=[]
    for k in range(6):
        phi=math.pi*.5*k/5
        for j in range(11):
            a=TAU*j/11
            r=(1+.17*math.sin(a*4+seed)+.13*rr.random())*math.cos(phi)
            v=Vector((scale[0]*r*math.cos(a),scale[1]*r*math.sin(a),scale[2]*math.sin(phi)))
            pts.append(tuple(c+v));uv.append((rr.random(),.3+.65*k/5))
            if k:
                l=(k-1)*11+j;m=(k-1)*11+(j+1)%11
                faces.append((l,m,m+11,l+11))
    return mesh(group,'Moss lobe' if kind==MOSS else 'Micaceous rock edge',pts,faces,kind,uv)


def root_flare(group,base,seed,num=6,size=1.):
    rand=random.Random(seed)
    x,y,z=base
    for i in range(num):
        a=TAU*i/num+rand.uniform(-.2,.2)
        r=rand.uniform(.55,1.23)*size
        at=lambda t,f,h:(x+r*f*math.cos(a+t),y+r*f*math.sin(a+t),z+h*size)
        axial(group,'Sinuous anchoring root',[
            at(0,.12,.45),at(.12,.36,.255),at(-.17,.67,.11),
            at(.11,1,.03),at(.26,1.25,-.17)],
            [v*size for v in (.29,.24,.151,.081,.028)],BARK,10,seed+i)


stump=collection('00 • cleft cryptomeria stump')
stump_shell=axial(stump,'Split, sloping stump',[(0,0,-.25),(-.05,-.05,.06),(-.12,.02,.42),(-.15,.05,.77),(-.20,.11,1.12)],
      [.85,.78,.63,.57,.48],BARK,42,73,True,.83)
root_flare(stump,(0,0,0),69,8,1.)
# Thin weathered fracture fibers. Their roots are within the stump shell;
# tips vary in shape and lean, all finish at a believable old broken edge.
for i,(x,y,z,h) in enumerate([(.20,.36,.70,1.09),(-.56,.04,.65,1.21),(-.31,.52,.76,1.10),
    (.26,-.18,.71,1.03),(-.14,-.32,.72,1.12),(-.39,-.32,.71,1.03),
    (.04,.46,.77,1.14),(.25,.15,.80,1.02)]):
    phase=math.sin(i*2.397+.3)
    axial(stump,'Frayed springwood fiber',[(x,y,z),(x-.025,y+.029,z+.12),
        (x-.065+.025*phase,y+.043,(z+h)*.5),(x-.097+.04*phase,y+.071,h)],
          [.052+.011*math.cos(i),.041,.022,.006],WOOD,6,22+i)
# Thin weathered fibers along the actual bark surface. Sample the mesh
# itself: each edge shares a ray hit and no splinter hangs in free air.
treeBVH=BVHTree.FromPolygons([v.co for v in stump_shell.data.vertices],
    [tuple(p.vertices) for p in stump_shell.data.polygons])
# Moss colonies actually conform to the bark instead of growing as
# horizontal cushions suspended on a steep trunk. Sample the sculpted
# bark with radial rays at every perimeter and internal vertex.
for i,(x,y,z) in enumerate([(.50,.12,.25),(.42,-.22,.35),(-.60,.18,.39),(.17,.62,.24),
    (-.28,.50,.45),(.22,-.51,.29),(-.51,-.25,.36),(-.08,.68,.18)]):
    angle=math.atan2(y,x); pts=[]; uv=[]; faces=[];N=11
    R=random.Random(192+i);w=.14+.024*(i%3);h=.086+.024*(i%4)
    for j,r in enumerate((1.,.71,.41,.11)):
        for k in range(N):
            a=TAU*k/N
            rough=1.+.12*math.sin(a*4+i)+.065*math.cos(a*7+i)
            zz=z+h*r*math.sin(a)*rough
            aa=angle+w*r*math.cos(a)*rough
            D=Vector((math.cos(aa),math.sin(aa),0))
            center=Vector((-.13*zz,.08*zz,zz))
            hit,normal,idx,dist=treeBVH.ray_cast(center+D*1.6,-D)
            if hit is None:break
            relief=-.005+.026*(1-r)*(.72+.45*R.random())
            pts.append(tuple(hit+normal*relief));uv.append((k/N,.34+.66*(1-r)))
            if j:
                u=(j-1)*N+k;v=(j-1)*N+(k+1)%N
                faces.append((u,v,v+N,u+N))
        if len(pts)!=(j+1)*N:break
    if len(pts)==4*N:
        faces.append(tuple(range(3*N,4*N)))
        mesh(stump,'Moss patch following the curved trunk',pts,faces,MOSS,uv)

log=collection('01 • snapped nurse log and sapwood')
def cavity(group):
    sides=34
    nr=13
    rings=[]
    for internal in (False,True):
        verts=[];uv=[];quads=[]
        for i in range(nr):
            t=i/(nr-1)
            y=-1.42+t*2.91
            x=.14-.33*math.sin(t*math.pi*.92)
            h=.47+.066*math.sin(t*math.pi*1.66)
            base=.46+.066*math.sin(t*math.pi*1.49)
            for j in range(sides):
                s=j*math.tau/sides
                twist=.061*math.sin(s*5-1.52*t)+.078*math.cos(s*3+.31*t)+.024*math.sin(s*13+.21*i)
                radius=base*(1+twist)
                if internal:radius*=.69-.06*t+.028*math.cos(s*3-.55)
                # Uneven shoulders frame the dark hollow at
                # the open lip; no face exists across its centre.
                end=((1-t)**5)*(.072*math.sin(s*7+.95)+.037*math.cos(s*13)
                                 +.092*math.cos(s*3-.7)-.042*math.sin(s*2+.2))
                verts.append((x+math.cos(s)*radius,y-end,h+math.sin(s)*radius))
                uv.append((j/(sides-1),t))
                if i:
                    q=(i-1)*sides+j;n=(i-1)*sides+(j+1)%sides
                    face=(q,n,n+sides,q+sides)
                    quads.append(face if internal else face[::-1])
        if internal:
            quads.append(tuple((nr-1)*sides+j for j in range(sides)))
        else:
            quads.append(tuple((nr-1)*sides+j for j in range(sides-1,-1,-1)))
        obj=mesh(group,'Hollow rot chamber' if internal else 'Riven bark cylinder',
           verts,quads,INNER if internal else BARK,uv)
        if not internal:shell=obj
        rings.append(verts[:sides])
    pts=[];uv=[];faces=[]
    for k in range(4):
        for j in range(sides):
            t=k/3.
            at=Vector(rings[0][j]).lerp(Vector(rings[1][j]),t)
            at.y-=math.sin(math.pi*t)*(.028+.017*math.sin(j*5.4))
            pts.append(at);uv.append((j/(sides-1),t))
            if k:
                q=(k-1)*sides+j;n=(k-1)*sides+(j+1)%sides
                faces.append((q,q+sides,n+sides,n))
    mesh(group,'Broken growth rings around the opening',pts,[q[::-1] for q in faces],WOOD,uv)
    # Follow the wood between the two actual lip rings. Each split starts
    # behind the break within the shell and has a faceted taper and tip.
    ribs=[]; ribuv=[]; ribfaces=[]
    for j,reach,width,turn in [(3,.19,.058,-.022),(6,.25,.046,.031),(9,.27,.068,-.017),
       (12,.16,.045,.026),(15,.14,.042,-.022),(21,.24,.048,.019),
       (26,.18,.052,.023),(31,.25,.060,.016)]:
        P=Vector(rings[0][j]).lerp(Vector(rings[1][j]),.41)
        a=j*math.tau/sides
        R=Vector((math.cos(a),0,math.sin(a)))
        S=Vector((-math.sin(a),0,math.cos(a)))
        n=len(ribs)
        # Narrow split tangentially; flared, unbroken base behind the lip.
        for k,(t,w,h) in enumerate([(-.34,1.,.025),(.10,.80,.039),(.58,.51,.021),(1.,.11,.005)]):
            v=P+Vector((0,-t*reach,0))+S*(turn*t*t)+R*(.021*t)
            for side,thick in [(-1,0),(0,-1),(1,0),(0,1)]:
                ribs.append(v+S*(side*w*width*.64)+R*(thick*h*.67))
                ribuv.append((j/sides,.46+.43*k/3))
            if k:
                for q in range(4):
                    f=n+(k-1)*4+q; b=n+(k-1)*4+(q+1)%4
                    ribfaces.append((f,f+4,b+4,b))
        ribfaces.append((n+12,n+13,n+14,n+15))
    mesh(group,'Long split fibres at the torn mouth',ribs,ribfaces,WOOD,ribuv)
    return shell

def cavity_leaf(group,base,angle,length,width,tint,shade_leaf=False):
    A=Vector((math.cos(angle),math.sin(angle),0))
    B=Vector((-A.y,A.x,0))
    coords=[];faces=[];uv=[]
    sections=(0.,.12,.25,.40,.54,.69,.84,1.) if shade_leaf else [i/5 for i in range(6)]
    for i,k in enumerate(sections):
        if not shade_leaf:
            w=(.025+.975*math.sin(k*math.pi)**.78)*width
            mid=base+A*(length*k)+Vector((0,0,length*(.46*math.sin(2.16*k)-.11*k)))
            for j in (-1,0,1):
                v=mid+B*(w*j)
                v.z-=.19*w*abs(j)*(1+.34*tint)
                coords.append(v);uv.append(((j+1)*.5,k))
            if i:
                p=(i-1)*3
                for j in range(2):faces.append((p+j,p+j+3,p+j+4,p+j+1))
            continue
        # Narrow petiole, then an oval blade. The midrib and each side
        # bend separately so overlapping shade leaves don't read as cards.
        blade=max(0.,(k-.12)/.88)
        taper=(.031+.969*math.sin(blade*math.pi)**.82)*width
        mid=base+A*(length*k)+B*(length*.077*math.sin(math.pi*k)*(.44+tint))+Vector((0,0,length*(.40*math.sin(2.44*k)-.095*k)))
        for j in (-1,0,1):
            scallop=1.+.085*math.sin(k*28.2+tint*2.7+j*1.31)
            w=taper*(1+.12*j*(tint-.4))*scallop
            v=mid+B*(j*w)
            v.z-=abs(j)*taper*(.29+.21*k+.13*j*math.sin(k*4.+tint))
            coords.append(v);uv.append(((j+1)*.5,k))
        if i:
            p=(i-1)*3
            for j in range(2):faces.append((p+j,p+j+3,p+j+4,p+j+1))
    mesh(group,'Rolled shade leaves on nurse log' if shade_leaf else 'Small shoots at the base of the opening',coords,faces,SHOOT,uv)

log_shell=cavity(log)
for i in range(10):
    rng=random.Random(77801+i)
    s=i*2.399963
    ox=.093+rng.uniform(-.23,.23);oy=-1.18+rng.uniform(-.19,.51)
    z=.21+rng.uniform(-.079,.16)
    root=Vector((ox,oy,z))
    stem=root+Vector((math.cos(s)*.072,math.sin(s)*.067,.075+rng.random()*.16))
    axial(log,'Living growth on the inner wall',[root,root.lerp(stem,.58),stem],
      [.013,.008,.003],INNER,5,778+i)
    cavity_leaf(log,stem,s,.065+rng.random()*.14,.026+rng.random()*.020,rng.random(),True)
for i,(x,y,h) in enumerate([(.43,.03,.69),(-.60,-.26,.79),(.20,.67,.98)]):
    axial(log,'Old branch fracture',[(x*.46,y,.47),(x*.84,y-.15,.55),(x,y-.24,h)],[.156,.114,.058],BARK,12,10+i,True)
bpy.context.view_layer.update()
log_skin=BVHTree.FromObject(log_shell,bpy.context.evaluated_depsgraph_get())
for i in range(10):
    r=random.Random(i+22)
    y=-1.32+i*.149
    x=(-.07+.21*math.sin(i*2.72))*r.uniform(.61,1.8)
    hit,_,_,_=log_skin.ray_cast(Vector((x,y,2.90)),Vector((0,0,-1)),4)
    if hit is None:continue
    cushion(log,(x,y,hit.z-.032),(r.uniform(.12,.22),r.uniform(.16,.29),r.uniform(.075,.14)),125+i)
for i,(x,y) in enumerate([(-.21,1.06),(.32,.16),(-.33,-.94)]):
    cushion(log,(x,y,-.21),(.45,.36,.31),83+i,GRANITE)

shelf=collection('02 • root shelf over granite')
for i,(x,y,z,rx,ry,rz) in enumerate([
    (.05,-.32,-.24,.68,.61,.84),(-.44,.35,-.22,.64,.71,.71),(.47,.36,-.28,.56,.41,.57),
]):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4,radius=1)
    obj=bpy.context.object;obj.name='Water-worn, flaked granite'
    for c in list(obj.users_collection):c.objects.unlink(obj)
    shelf.objects.link(obj)
    for v in obj.data.vertices:
        p=v.co.normalized()
        warp=.11*noise.fractal(p*2.8+Vector((7.1,13.2+i,2.8)),.92,2.13,3)
        q=(p*(1+warp));q.z=min(q.z,.83+.055*p.y-.12*p.x)
        v.co=(x+q.x*rx,y+q.y*ry,z+q.z*rz)
    obj.data.materials.append(mats[GRANITE]);obj['kind']=GRANITE
    for p in obj.data.polygons:p.use_smooth=True
    d=obj.modifiers.new('Decimate eroded bedrock','DECIMATE');d.ratio=.27;d.use_collapse_triangulate=True
for j,(x,y) in enumerate([(-.12,-.6),(.42,-.33),(-.57,.42),(.51,.55),(-.70,.17),(-.34,.89),(.07,-.72),(.16,-.22)]):
    cushion(shelf,(x,y,.25+(j%3)*.052),(.25,.28,.10),320+j)
for i,(a,b,c,d) in enumerate([
    ((-.73,.88,-.12),(-.58,.65,.59),(-.34,.23,.76),(-.13,-.86,-.18)),
    ((-.38,.95,-.11),(-.28,.57,.49),(.19,.08,.65),(.85,-.59,-.17)),
    ((-.55,1.02,.05),(-.26,.61,.50),(.35,.19,.43),(1.,.24,-.22)),
    ((-.59,.82,-.12),(-.58,.50,.59),(-.82,.17,.47),(-1.09,-.34,-.18)),
]):
    axial(shelf,'Exposed root clutching split rock',[a,b,c,d],[.145,.155,.11,.034],BARK,12,121+i)

# An uprooted sugi leans against the shoulder rather than over the walk.
# The tilted soil plate is a continuous irregular form; large roots branch
# separately and bite into the real terrain after the browser's bedding.
throw=collection('03 • windthrow root plate and weathered sugi')
axial(throw,'Canted trunk with snapped fibres',[
      (.15,-.63,.37),(.26,-.23,.40),(.42,.21,.43),(.58,.74,.40),
      (.60,1.16,.31),(.44,1.71,.43),(.31,1.97,.49)],
      [.49,.46,.42,.36,.32,.29,.21],BARK,28,58,True,.61)
axial(throw,'Old lateral limb tracking the soil',[
      (.38,.22,.61),(.63,.46,.71),(.91,.66,.62),(1.23,.72,.37)],
      [.19,.152,.086,.023],BARK,12,102,True,.46)
axial(throw,'Upward charred branch, snapped long ago',[
      (.47,.83,.65),(.31,.97,.84),(.16,1.12,.99),(.21,1.28,1.18)],
      [.112,.087,.049,.016],BARK,11,616)
# A ragged, tapered wall of soil on the windward side uses the same angular
# samples as the exposed roots. Holes are genuine gaps between woody arcs.
G=random.Random(90982)
n=37
clod=[];uv=[];faces=[]
rings=((.013,.025),(.19,.071),(.45,.125),(.68,.115),(.86,.071),(1.,.031),(.91,-.20),(.67,-.29),(.41,-.37),(.018,-.33))
def profile(a,k=0):
    return (.95+.17*math.cos(a-.84)+.18*math.cos(a*3+.93)+.11*math.sin(a*4-1.22)
            +.056*math.sin(a*7+.55)+.037*math.cos(a*11-k*.23))
for k,(r,w) in enumerate(rings):
    for j in range(n):
        a=j*math.tau/n
        # Clods break up the smooth outline and face of the original root
        # ball. Use deterministic low- and mid-frequency variation on the
        # same closed control cage; all attached roots retain their axes.
        amp=profile(a,k)*r*(1+.071*math.sin(a*17+.92*k)+.038*math.cos(a*11-1.6*k))
        X=1.10*amp*math.cos(a)
        h=1.04*amp*math.sin(a)+.053*math.sin(a*5+k*.81)
        y=-.783-.26*h+.09*X+w+.065*math.sin(a*3+.65)+.049*math.sin(a*6-.7*k)
        z=.53+h+.052*math.sin(a*2+k*.53)
        crumb=math.sin(X*19.1+z*11.6)*math.cos(z*18.7-X*6.1)
        clump=math.sin(X*8.4-z*11.1+.8)*math.cos(z*9.7+X*3.8)
        y+=(.062*crumb+.083*clump)*math.sin(math.pi*min(1.,r+.02)) + .023*math.sin(a*13+k)
        clod.append((X-.061*r,y,z));uv.append((j/(n-1),k/(len(rings)-1)))
        if k:
            prev=(k-1)*n+j;t=(k-1)*n+(j+1)%n
            faces.append((prev,t,t+n,prev+n))
mesh(throw,'Soil core split beside the exposed roots',clod,faces,ROOTBALL,uv)
# Small angular clods are rooted in the exposed windward soil surface.
# A closed six-point control mesh adds relief without covering the roots
# or consuming the original larger wood geometry's triangle budget.
for j in range(18):
    ring=6+j%3
    k=(j*7+j//3*2)%n
    x,y,z=clod[ring*n+k]
    r=.052+.049*(.5+.5*math.sin(j*4.23))
    depth=.021+.026*(.5+.5*math.cos(j*3.37))
    pts=[(x+r,y-.009,z),(x-.82*r,y+.009,z+.14*r),
         (x,y+.004,z+r*.75),(x+.14*r,y+.009,z-r*.88),
         (x+.18*r,y-depth,z+.12*r),(x,y+depth,z)]
    mesh(throw,'Angular soil aggregate %02d'%j,pts,
         [(0,2,4),(2,1,4),(1,3,4),(3,0,4),(2,0,5),(1,2,5),(3,1,5),(0,3,5)],ROOTBALL)

for j,(a,length,width,branch) in enumerate([
    (-.18,1.39,.176,True),(.48,1.31,.178,True),(1.08,1.31,.219,True),
    (1.68,1.03,.182,False),(2.08,1.12,.191,True),(2.57,1.32,.194,True),
    (3.16,1.51,.199,True),(3.51,1.38,.175,False),(4.09,1.22,.143,True),
    (4.91,1.17,.174,False),(5.55,1.54,.173,True)]):
    q=G.random()
    knot=lambda t,r,h:((length*r*math.cos(a+t))-.081,-1.015-.21*length*r*math.sin(a+t)+h,.49+length*r*math.sin(a+t))
    bend=.38*(q-.28)
    p=[knot(-.33+bend,.08,-.03),knot(-.27,.25,-.05),knot(-.16,.40,-.07),
       knot(.009+.32*bend,.56,-.11),knot(.067+.39*bend,.71,-.117),
       knot(-.04+bend,.85,-.127+.087*q),knot(-.21+bend,.98,-.16)]
    if j in (0,6,8):
        x,y,z=p[-1];p[-1]=(x,y-.29,min(-.17,z-.50))
    if j in (7,9,10):
        x,y,z=p[-1];p[-1]=(x,y-.15,min(-.23,z))
    axial(throw,'Torn structural cedar root',p,[width*.85,width*.82,width*.71,width*.59,width*.42,width*.28,width*.16],BARK,9,810+j,True,.16+.12*q)
    if branch:
        source=Vector(p[3]);swing=Vector((-.25 if j in (0,1,2,3) else .33,-.13,.21*(q-.48)))
        end=source+swing*2.2+Vector((.06,-.045,-.20+.32*q))
        axial(throw,'Bifurcating finer root',[source,source+.58*swing,source+1.25*swing,end], [.075,.059,.038,.009],BARK,7,440+j)
    if 0<j<7 and j%3:
        x,y,z=p[4]
        cushion(throw,(x*.89,y+.038,z-.028),(.161,.142,.098),8131+j)
# Dark fine roots hang across the front and stop unevenly rather than tracing
# clean radial marks. These shorter lines are irregularly split, not spokes.
for j in range(8):
    u=G.random()
    x=(-.64+.184*j)+.12*G.random();z=.69+.45*G.random()
    a=(x,-1.115+.25*abs(x)-.18*z,z)
    q=(x+.16*(u-.7),a[1]-.049,z-.15-.09*u)
    e=(q[0]+.18*(u-.73),q[1]+.070-.09*u,q[2]-.20-.31*u)
    t=(e[0]+.18*(u-.44),e[1]+.04,e[2]-.22)
    axial(throw,'Soft root fibre emerging from damp soil',[a,q,e,t],[.030,.021,.015,.005],BARK,6,744+j)
# Stone fragments and fibrous rootlets share the same soil bed and give
# scale to the large dark roots. Their front remains asymmetric.
for j,(x,y,z) in enumerate([(-.49,-.82,.42),(.41,-.91,.30),(.32,-.91,.84),(-.28,-.98,1.18)]):
    cushion(throw,(x,y,z),(.11+.055*G.random(),.079,.098+.045*G.random()),9912+j,GRANITE)
for j,(x,y,z) in enumerate([(-.37,-.35,.55),(.46,.23,.62),(.57,.64,.64),(.26,1.27,.55),(-.63,-.56,.54)]):
    root=Vector((x,y,z));mid=root+Vector((.04,.006,.072));tip=mid+Vector((.055,-.048,.097))
    axial(throw,'Fresh leaves along the fallen trunk',[root,mid,tip],[.014,.010,.005],BARK,6,1570+j)
    for k in range(3):
        t=.25+.35*k;a=(j*2.399+k*1.75)
        cavity_leaf(throw,root.lerp(tip,t),a,.11+.065*G.random(),.029+.017*G.random(),G.random())

# Keep the curved leaf UVs and fine roots; decimate hidden/round mass
# on the compact runtime copy, with full editable control mesh retained.
for obj in throw.objects:
    if len(obj.data.vertices)>59 and int(obj['kind'])!=SHOOT:
        modifier=obj.modifiers.new('Browser budget • preserve the original root controls','DECIMATE')
        modifier.ratio=(.58 if obj.name.startswith(('Moss lobe','Micaceous','Soil core','Torn structural')) else .78)
        modifier.use_collapse_triangulate=True

# Native editable geometry remains in the .blend. The compact file is an
# evaluated mesh, with quantized smooth normals and bounded checked indices.
graph=bpy.context.evaluated_depsgraph_get()
packs=[]
for g in groups:
    verts=[];inds=[]
    for obj in g.objects:
        data=obj.evaluated_get(graph)
        me=data.to_mesh()
        me.calc_loop_triangles()
        kind=int(obj['kind'])
        uvs=me.uv_layers.active
        base=len(verts)
        uv_lookup={}
        if uvs:
            for loop in me.loops:uv_lookup.setdefault(loop.vertex_index,uvs.data[loop.index].uv)
        for v in me.vertices:
            n=v.normal.normalized();p=v.co
            uv=uv_lookup.get(v.index,(.5,.48+.34*min(.8,max(0.,p.z))))
            wob=.10*math.sin(p.x*5.72+p.z*9.32+p.y*3.44)+.09*math.sin(p.y*8.77-p.x*8.3)
            shade=(.82+wob if kind==WOOD else .83+wob if kind==BARK else .77+wob)
            if obj.name.startswith('Rolled shade leaves'):
                shade*=.78
            if obj.name.startswith('Riven bark cylinder'):
                shade*=.88
            us,vs=(uv[0],uv[1])
            verts.append(struct.pack('<hhhhhhBBHH',*(round(a*1000) for a in (p.x,p.z,p.y)),
              *(round(k*32767) for k in (n.x,n.z,n.y)),kind,round(255*min(.98,max(.38,shade))),
              round(max(0,min(1,us))*65535),round(max(0,min(1,vs))*65535)))
        for f in me.loop_triangles:
            a,b,c=f.vertices
            inds.extend((base+a,base+c,base+b))
        data.to_mesh_clear()
    assert len(verts)<65536 and len(inds)<15000,(g.name,len(verts),len(inds))
    packs.append(struct.pack('<II',len(verts),len(inds))+b''.join(verts)+struct.pack('<'+'H'*len(inds),*inds))
    print(g.name,len(verts),len(inds)//3)
(out/'deadwood.ykd').write_bytes(struct.pack('<4sHH',b'YKD1',len(packs),18)+b''.join(packs))
# Offset editable motifs for a clean overview; export above uses local space.
for i,g in enumerate(groups):
    for ob in g.objects:ob.location.x=3.6*i
bpy.ops.wm.save_as_mainfile(filepath=str(out/'白谷雲水峡-森の倒木と古株.blend'))
