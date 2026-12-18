"""Original wind-pruned cedar silhouette for the ridge before the overlook.
    blender -b -t 3 -P build_wind_tree.py -- DIRECTORY
"""
import bpy
from mathutils import Vector
from mathutils.noise import noise_vector
from pathlib import Path
import math,random,struct,sys

dest=Path(sys.argv[sys.argv.index('--')+1]).resolve()
dest.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
R=random.Random(521740)
tau=math.tau
Up=Vector((0,0,1))
K={'trunk':38,'root':31,'dry':37,'broken':32,'leaf':49,'twig':51}
materials={}
colors={'trunk':(.245,.156,.099),'root':(.228,.125,.062),'dry':(.339,.277,.218),
        'broken':(.49,.314,.143),'leaf':(.10,.261,.088),'twig':(.113,.086,.036)}
for name,kind in K.items():
    mat=bpy.data.materials.new(name)
    mat.diffuse_color=colors[name]+(1,)
    materials[kind]=mat
packets=[]
def packet(name,vertices,quads,uv,kind,tone):
    me=bpy.data.meshes.new(name)
    me.from_pydata(vertices,[],quads)
    me.update()
    obj=bpy.data.objects.new(name,me)
    scene.collection.objects.link(obj)
    obj['material_kind']=K[kind]
    obj['tone']=tone
    me.materials.append(materials[K[kind]])
    lu=me.uv_layers.new(name='Sculpt coordinates')
    for loop in me.loops:
        lu.data[loop.index].uv=uv[loop.vertex_index]
    for f in me.polygons:f.use_smooth=True
    packets.append(obj)

def spline(points,t):
    q=max(0,min(1,t))*(len(points)-1)
    j=min(len(points)-2,int(q))
    u=q-j
    a,b,c,d=points[max(0,j-1)],points[j],points[j+1],points[min(len(points)-1,j+2)]
    return (2*b+(-a+c)*u+(2*a-5*b+4*c-d)*u*u+(-a+3*b-3*c+d)*u*u*u)*.5

def tube(name,source,radii,sides,rows,kind,tone,grain=.15,spiral=.1):
    pts=tuple(map(Vector,source))
    phase=R.uniform(0,tau)
    bark=name=="風向きに傾いた主幹"
    coords=[];indices=[];uvs=[]
    previous=None;arc=0
    for j in range(rows+1):
        t=(j/rows)**(1.32 if bark else 1.)
        O=spline(pts,t)
        T=(spline(pts,t+.006)-spline(pts,t-.006)).normalized()
        if previous is not None:arc+=(O-previous).length
        previous=O
        ref=Vector((0,1,.08)) if abs(T.y)<.87 else Vector((1,0,.16))
        B=T.cross(ref).normalized()
        N=B.cross(T).normalized()
        q=t*(len(radii)-1)
        k=min(len(radii)-2,int(q))
        s=q-k
        rad=(1-s)*radii[k]+s*radii[k+1]
        for i in range(sides+1):
            a=(i%sides)*tau/sides+spiral*t
            rr=rad*(1.+grain*(.42*math.sin(a*5.0+.69*phase+t*3.13)+.56*math.cos(a*11+.63*t+phase)+.35*math.cos(a*17-t*8)))
            if bark:
                # Interrupt the weathered ribs longitudinally. Denser
                # samples are placed where a standing walker can see them.
                groove=a+.116*math.sin(t*14+a*2.3)+.049*math.sin(t*31-a*3.4)
                strip=groove*2.228+.31*math.cos(a*1.13)+.045*math.sin(t*25+phase)
                face=(strip-math.floor(strip))
                bevel=pow(max(0,1.-abs(face-.57)*4.6),.57)
                notch=pow(max(0,1.-abs(face-.18)*5.4),1.47)
                age=(1.-t*.89)*(.55+.45*math.sin(t*9-a*2.4)**2)
                rr*=1.+age*(.147*bevel-.127*notch)
            if kind in ('trunk','dry') and t>.035:
                rr*=1+.045*noise_vector((O.x+math.cos(a),O.y+math.sin(a),.56*O.z),noise_basis='PERLIN_ORIGINAL').x
            coords.append(O+rr*(math.cos(a)*N+math.sin(a)*B))
            uvs.append((i/sides,min(1,arc/8.5)))
            if j and i:
                v=len(coords)-1;w=sides+1
                indices.append((v-w-1,v-w,v,v-1))
    for j,center in [(0,pts[0]),(rows,pts[-1])]:
        h=len(coords);coords.append(center);uvs.append((.5,.0 if j==0 else 1.))
        a=j*(sides+1)
        for l in range(sides):
            tri=(h,a+l,a+l+1) if j else (h,a+l+1,a+l)
            indices.append(tri)
    packet(name,coords,indices,uvs,kind,tone)

# The surviving trunk bends over the path high above the walker. The
# short dead leader is offset uphill, with a dark recessed tear below it.
main=[(0.,0.,-.65),(.03,-.02,.52),(.06,-.19,1.55),(-.27,-.02,2.51),
      (-.72,.39,3.65),(-1.20,.58,4.67),(-1.48,.44,5.68),(-1.39,.24,6.85),(-1.61,.33,7.49)]
tube('風向きに傾いた主幹',main,[.39,.354,.284,.245,.201,.145,.102,.061,.012],34,22,'trunk',.83,.22,.26)
leader=[(-.29,.02,2.73),(.22,.24,3.16),(.57,.39,3.82),(.65,.73,4.53),(.73,.53,5.13),(.86,.57,5.42),(.83,.63,5.51)]
tube('片側に残った折れ幹',leader,[.206,.172,.151,.121,.099,.070,.028],13,18,'dry',.78,.23,.21)
for i in range(4):
    a=i*tau/6+R.uniform(-.12,.13)
    A=Vector(leader[-2])
    B=Vector(leader[-1])+Vector((.015+.052*math.cos(a),.074*math.sin(a),R.uniform(-.16,.16)))
    C=B+Vector((.13*math.cos(a),.082*math.sin(a),.09+R.uniform(.06,.21)))
    tube('折れ口の木の繊維',[A,B,C],[.047,.021,.0025],5,6,'broken',.76,.13,.22)

for i,(angle,run,tip) in enumerate([(.26,1.46,-.15),(1.21,1.63,-.33),(2.44,1.16,-.20),
                                      (3.28,1.14,-.31),(4.04,1.73,-.29),(5.32,1.57,-.36)]):
    direction=Vector((math.cos(angle),math.sin(angle),0))
    step=lambda f,h:direction*(f*run)+Up*h
    arr=[step(.04,.56),step(.27,.26),step(.55,.14),step(.82,.041),step(1.,tip)]
    arr[3]+=Vector((.05*math.sin(angle),-.09*math.cos(angle),0))
    tube('土へ潜る板根 %02d'%i,arr,[.128,.111,.068,.037,.012],8,9,'root',.80,.22,.15)
    if i in (0,1,4,5):
        B=arr[2]
        to=direction.cross(Up).normalized()*.27
        tube('板根の分岐', [B,B.lerp(arr[4],.34)+to*.65+Up*.018,arr[4]+to], [.057,.034,.009],6,5,'root',.77,.19,.05)

foliage=[];shapes=[];mapping=[]
def blade(p,d,j,phase):
    side=d.cross(Up).normalized()
    if side.length<.20:side=Vector((0,1,0))
    normal=side.cross(d).normalized()
    l=R.uniform(.12,.22)*(1-.21*j)
    w=l*R.uniform(.107,.173)
    start=len(foliage)
    foliage.extend((p,
        p+d*l*.40-side*w+normal*w*.19,
        p+d*l*.54+normal*w*.38,
        p+d*l*.42+side*w+normal*w*.16,
        p+d*l+Up*(l*.06*math.sin(phase))))
    mapping.extend(((.5,0),(0,.42),(.5,.58),(1,.42),(.5,1)))
    shapes.extend(((start,start+2,start+1),(start,start+3,start+2),
                   (start+2,start+4,start+1),(start+2,start+3,start+4)))

def sprays(start,end,weight,phase):
    direct=(end-start).normalized()
    side=direct.cross(Up).normalized()
    if side.length<.15:side=Vector((1,0,0))
    for j in range(3):
        t=.28+j*.209
        base=start.lerp(end,t)
        length=R.uniform(.24,.40)*weight*(1-.39*t)
        hand=-1 if j%2 else 1
        bend=(side*hand*.91+direct*.69+Up*(R.uniform(-.3,.35)-.15*t)).normalized()
        endpt=base+bend*length
        tube('針葉につながる細枝',[base,(base+endpt)/2+Up*.02,endpt],[.009,.005,.0019],3,1,'twig',.72,.04)
        for i in range(3):
            s=i/3
            A=base.lerp(endpt,s)+Up*(.022*math.sin(math.pi*s))
            out=Up.cross(bend).normalized()
            for handed in (-1.,1.):
                fall=R.uniform(-.04,.43)+.06*math.sin(phase+i)
                look=(bend*.55+out*handed*R.uniform(.70,.99)+Up*fall).normalized()
                blade(A,look,s,phase+i+handed)

# Separate small clouds irregularly rather than many complete symmetrical rings.
boughs=[
 ((-.70,.38,3.62),(-1.34,.66,3.79),(-2.37,.91,3.94),2),
 ((-.91,.49,4.10),(-.42,-.32,4.12),(-.86,-1.37,4.00),3),
 ((-.97,.54,4.37),(-1.35,1.17,4.26),(-1.86,1.92,4.55),3),
 ((-1.17,.56,4.63),(-1.92,.62,4.69),(-2.99,.52,4.91),4),
 ((-1.37,.46,5.10),(-1.59,-.22,5.15),(-2.07,-1.23,5.52),3),
 ((-1.43,.47,5.48),(-.79,1.17,5.49),(-.37,1.72,5.67),3),
 ((-1.47,.41,5.76),(-2.15,.62,5.93),(-2.63,.97,6.25),3),
 ((-1.44,.29,6.31),(-1.22,-.36,6.47),(-1.46,-1.06,6.70),2),
 ((-1.46,.29,6.70),(-1.83,.78,6.84),(-2.20,1.23,7.08),2),
 ((-1.56,.32,7.17),(-1.36,.74,7.25),(-1.29,1.0,7.37),2),
]
for i,(A,B,C,cells) in enumerate(boughs):
    a,b,c=map(Vector,(A,B,C))
    o=(c-b).normalized();side=o.cross(Up).normalized()
    w=.101-i*.0068
    tube('不規則な枝段 %02d'%i,[a,b,c],[w,w*.61,w*.124],7,9,'trunk',.76+.021*i,.19,.21)
    for j in range(cells):
        t=.18+j*.66/max(1,cells-1)+R.uniform(-.047,.047)
        p=b.lerp(c,t)
        sign=1 if (j+i)%2 else -1
        scale=R.uniform(.48,.77)*(1.-i*.036)
        vec=(o*.4+side*sign*.75+Up*R.uniform(.09,.35)).normalized()
        end=p+vec*scale*1.32
        tube('若枝',[p,p.lerp(end,.58)+Up*.075,end],[w*.34,w*.19,.004],5,4,'twig',.76,.13)
        sprays(p.lerp(end,.39),end,1.-i*.043,i+j*.51)
    sprays(b.lerp(c,.38),c,.93-i*.038,1.3+i)
packet('針葉の立体シルエット',foliage,shapes,mapping,'leaf',.74)

# Local (x,z,y) stores the same shape on the web; normals are rotated
# alongside it. Signed 0.5 mm units cover the whole height at low cost.
vertices=[];faces=[]
for ob in packets:
    me=ob.data
    me.calc_loop_triangles()
    uv={}
    for loopt in me.loops:
        uv.setdefault(loopt.vertex_index,me.uv_layers.active.data[loopt.index].uv)
    base=len(vertices)
    kind=int(ob['material_kind']);tone=ob['tone']
    for v in me.vertices:
        p,n=v.co,v.normal.normalized()
        u,w=uv[v.index]
        loc=tuple(round(q*2048) for q in (p.x,p.z,p.y))
        norm=tuple(round(q*32767) for q in (n.x,n.z,n.y))
        if sum(q*q for q in norm)<1000000:norm=(0,32767,0)
        pal=round(max(.32,min(.99,tone+.061*math.cos(p.x*7.2+p.y*3.1+p.z*.941)))*255)
        vertices.append(struct.pack('<hhhhhhBBHH',*loc,*norm,kind,pal,round(65535*u),round(65535*w)))
    for tri in me.loop_triangles:
        a,b,c=tri.vertices
        faces.extend((base+a,base+c,base+b))
blob=struct.pack('<4sHHII',b'YKT2',1,18,len(vertices),len(faces))+b''.join(vertices)+struct.pack('<'+'H'*len(faces),*faces)
assert len(blob)<244000 and 2600<len(faces)//3<10500,(len(vertices),len(faces)//3,len(blob))
(dest/'wind-tree.ykd').write_bytes(blob)
bpy.ops.wm.save_as_mainfile(filepath=str(dest/'太鼓岩-尾根の風衝杉.blend'))
print(len(vertices),len(faces)//3,len(blob),'bytes')
