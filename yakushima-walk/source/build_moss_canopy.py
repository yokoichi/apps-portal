"""Two original gnarled, low cedar silhouettes for the Shiratani moss grove.

Create editable Blender collections and a quantized mesh. No photographs
are sampled. Reference photographs serve to choose the overhead framing,
forked driftwood shapes and the position of living moss.
"""
from pathlib import Path
import argparse,random,math,struct,sys,zlib
import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree

P=argparse.ArgumentParser()
P.add_argument('--out',type=Path,required=True)
out=P.parse_args(sys.argv[sys.argv.index('--')+1:]).out
out.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
BARK,MOSS,LEAF=44,43,54
materials={}
for k,label,color in [(BARK,'Wet old cedar, irregular bark',(.139,.071,.039)),
                      (MOSS,'Evergreen epiphytes and moss',(.116,.241,.056)),
                      (LEAF,'Curved blue-green needles',(.083,.233,.078))]:
    mat=bpy.data.materials.new(label)
    mat.diffuse_color=(*color,1)
    materials[k]=mat

def model(group,label,pos,quads,kind,uv,shade):
    geo=bpy.data.meshes.new(label)
    geo.from_pydata(pos,[],quads);geo.update()
    geo.materials.append(materials[kind])
    layer=geo.uv_layers.new(name='Along the living branch')
    for loop in geo.loops:layer.data[loop.index].uv=uv[loop.vertex_index]
    for f in geo.polygons:f.use_smooth=True
    o=bpy.data.objects.new(label,geo);group.objects.link(o)
    o['kind']=kind;o['tone']=shade
    return o

def sample(points,i,t):
    p0=points[max(i-1,0)];p1=points[i]
    p2=points[i+1];p3=points[min(i+2,len(points)-1)]
    return .5*((2*p1)+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t*t+(-p0+3*p1-3*p2+p3)*t**3)

def branch(group,label,knots,radii,seed,sides=14,refine=3):
    P=[Vector(v) for v in knots]
    spine=[];width=[]
    for i in range(len(P)-1):
        for k in range(refine):
            t=k/refine
            spine.append(sample(P,i,t))
            q=t*t*(3-2*t)
            width.append((1-q)*radii[i]+q*radii[i+1])
    spine.append(P[-1]);width.append(radii[-1])
    verts=[];faces=[];uv=[]
    planted=[]
    length=0.;A=Vector((0,0,1))
    for k,(p,r) in enumerate(zip(spine,width)):
        v=(spine[min(k+1,len(spine)-1)]-spine[max(0,k-1)]).normalized()
        if abs(v.dot(A))>.95:A=Vector((0,1,0))
        B=v.cross(A).normalized();A=B.cross(v).normalized()
        if k:length+=(p-spine[k-1]).length
        for j in range(sides+1):
            a=math.tau*j/sides
            q=r*(1.+.112*math.sin(a*5.+seed+k*.21)+.078*math.cos(a*3.-seed+k*.17)
                 +.048*math.cos(a*9.+seed*2.+length*.91))
            scale=1.+.09*math.cos(length*7.4+a*2.7)
            local=A*math.cos(a)+B*math.sin(a)*scale
            point=p+q*local
            verts.append(point);uv.append((j/sides,min(1.,length*.063)))
            if k and j<sides:
                u=k*(sides+1)+j;v=u-(sides+1)
                faces.append((v,v+1,u+1,u))
            if a>.0 and 0<k<len(spine)-1 and local.z>.37 and r>.16 and math.sin(a*4+seed+length*7)>-.22:
                planted.append((point,local))
    return model(group,label,verts,faces,BARK,uv,.88),planted

def moss(group,label,src,seed,factor):
    rng=random.Random(seed)
    verts=[];uv=[];faces=[]
    for place,normal in src[::max(1,len(src)//43)][:49]:
        N=normal.normalized()
        A=N.cross(Vector((1,0,0)) if abs(N.x)<.94 else Vector((0,1,0))).normalized()
        B=N.cross(A)
        q=rng.uniform(.040,.149)*factor
        if q<.018:continue
        off=place-N*.014
        base=len(verts)
        for i in range(4):
            t=i/3.
            for k in range(7):
                a=math.tau*k/7.
                r=q*max(.01,math.cos(t*math.pi*.5))*(1+.16*math.sin(a*3+seed))
                verts.append(off+(A*math.cos(a)+B*math.sin(a))*r+N*(t*.58*q))
                uv.append((k/7,t))
                if i:
                    j=base+i*7+k;u=base+i*7+(k+1)%7
                    faces.append((j-7,u-7,u,j))
    if faces:model(group,label,verts,faces,MOSS,uv,.91)

def crowns(group,axes,seed):
    R=random.Random(seed)
    verts=[];faces=[];uv=[];tones=[]
    twigs=[];tfaces=[];tuv=[]
    for n,(a,b,c) in enumerate(axes):
        a,b,c=Vector(a),Vector(b),Vector(c)
        for j in range(10):
            t=(j+.4)/10
            start=a.lerp(b,t) if j<4 else b.lerp(c,t)
            length=R.uniform(.50,1.36)*(.78+.39*t)
            az=R.uniform(-math.pi,math.pi)
            D=Vector((math.cos(az),math.sin(az),R.uniform(-.31,.52)))
            A=Vector((-D.y,D.x,0))
            # All blades grow from the actual attached twig; the
            # XZ fringe cannot read as a separate floating card forest.
            axis=D.normalized()
            B=axis.cross(A).normalized()
            base=len(twigs)
            for k in range(4):
                u=k/3
                p=start+D*(u*length)
                r=.016*(1.-.85*u)
                for m in range(4):
                    th=m*math.tau/4
                    twigs.append(p+r*(math.cos(th)*A+math.sin(th)*B))
                    tuv.append((m/4,u))
                    if k:
                        one=base+k*4+m;two=base+k*4+(m+1)%4
                        tfaces.append((one-4,two-4,two,one))
            for k in range(8):
                phase=k/7.
                off=(1 if k%2 else -1)*R.uniform(.45,.83)
                root=start+D*(phase*length)
                blade=(D*.42+A*off).normalized()*R.uniform(.13,.32)*(1-.32*phase)
                # Small leaves on the same shoot still differ in terminal
                # size, roll, and reflected light. Keep the old tessellation.
                phase0=seed+n*2.327+j*.965+k*1.733
                lace=math.sin(phase0)
                age=.77+.15*math.cos(phase0*.72)+.086*math.sin(phase0*.183)
                roll=.39*math.sin(phase0*1.79)
                blade*=.87+.22*math.cos(phase0*1.50)
                stem=Vector((-blade.y,blade.x,0)).normalized()
                narrow=(stem+Vector((0,0,roll)))*blade.length*(.108+.035*lace)
                rise=blade.length*(.115+.12*math.cos(phase0*1.30))
                ia=len(verts)
                for i in range(4):
                    w=i/3.
                    width=(.014+.017*(.5+.5*lace) if i in (0,3)
                           else math.sin(math.pi*w)**(.92+.31*lace)*(1+.15*math.cos(phase0+w*4)))
                    curl=(.55+.45*w)*math.sin(math.pi*w)*rise-.12*blade.length*w**3
                    v=root+blade*w+Vector((0,0,curl))
                    edge=narrow*width
                    camber=Vector((0,0,blade.length*.035*math.sin(phase0+w*3.1)*width))
                    verts.extend((v+edge,v-edge-camber))
                    uv.extend(((0,w),(1,w)))
                    tones.extend((min(.99,age*(.86+.19*w)),min(.99,age*(.83+.17*w))))
                    if i:
                        u=ia+i*2
                        faces.append((u-2,u,u+1,u-1))
    model(group,'Twig stalks connected to the boughs',twigs,tfaces,BARK,tuv,.75)
    obj=model(group,'Individual leaflets on splayed twigs',verts,faces,LEAF,uv,.84)
    field=obj.data.attributes.new('Leaf tissue maturity','FLOAT','POINT')
    field.data.foreach_set('value',tones)
    return obj

def sculpt(g,idx):
    phase=555+371*idx
    key=1 if idx==0 else -1
    def U(x,y,z):
        if idx==0:return (x,y,z)
        # The second shelter leans uphill in two short limbs with an
        # adjacent scar: not a mirrored copy of the landmark.
        return (-x*.91+.07*z, y*1.20-.086*z+(x*.11 if z>3.1 else 0),
                z*.87+(.39*math.sin(x*1.25+z*.3) if z>3.1 else 0))
    root=[U(-.06,.03,-.53),U(.10,.05,.61),U(.31,.21,1.53),U(-.04,.43,2.66),
          U(-.52,.84,4.31),U(-.90,1.22,5.75),U(-.66,1.59,7.55),U(-1.21,2.08,9.90),
          U(-1.09,2.51,12.55),U(-1.58,2.42,14.1)]
    wood=[branch(g,'Sculptural canted cedar',root,[1.29,.93,.74,.68,.57,.50,.37,.24,.13,.047],phase,22)]
    for j,(a,x,y) in enumerate([(0,1.62,1.31),(.84,-.77,1.76),(1.65,-1.19,.68),(2.53,-1.43,-.95),(4.6,.32,-1.75)]):
        wood.append(branch(g,'Buttress rooted below the talus',[
             U(x*.20,y*.18,1.05),U(x*.52,y*.29,.41),U(x*.82,y*.80,.15),U(x*1.24,y*1.31,-.31)],
             [.41,.28,.154,.022],phase+j+12,13))
    cond=[
      (3,[(-1.08,.61,3.46),(-2.42,.54,3.73),(-3.67,.88,4.20),(-5.11,1.35,4.18),(-6.62,1.61,4.58),(-7.51,1.86,5.38)], [.48,.37,.27,.21,.125,.061,.016]),
      (5,[(-2.59,1.84,5.88),(-4.23,1.70,5.23),(-6.38,2.14,5.55),(-8.61,2.67,6.18)], [.38,.30,.209,.118,.019]),
      (4,[(1.23,1.03,4.89),(2.57,1.44,5.26),(3.76,2.29,6.38)], [.41,.30,.183,.026]),
      (6,[(-2.93,1.98,7.45),(-4.26,.81,7.17),(-5.32,-.62,7.86)], [.37,.28,.164,.031]),
      (6,[(.25,2.40,7.68),(1.92,3.48,8.35),(3.68,3.43,9.44)],[.30,.23,.131,.019]),
      (7,[(-2.16,3.71,10.22),(-3.01,5.37,10.06),(-4.55,6.23,10.31)],[.29,.198,.103,.015])
    ]
    if idx:
        cond[0]=(4,[(-1.27,.62,4.63),(-2.69,.35,4.66),(-4.12,-.93,4.54),(-6.68,-1.82,4.09)],
                  [.45,.35,.24,.133,.056])
        cond[1]=(5,[(-2.56,1.88,6.40),(-4.26,1.52,6.23),(-6.12,1.35,6.84),(-7.8,.88,7.45)],
                  [.35,.28,.193,.10,.024])
        cond[2]=(3,[(1.21,.52,2.35),(1.79,.94,2.21),(2.17,1.47,1.97)], [.39,.26,.175,.061])
    forks=[]
    for i,(nr,pts,radii) in enumerate(cond):
        points=[root[nr]]+[U(*p) for p in pts]
        wood.append(branch(g,'Curved branch with loaded elbows',points,radii,phase+i+20,16))
        # Smaller forks pick up the main bough then reach into the light,
        # without hiding the opening at the eye's own height.
        for j,station in enumerate([2,len(points)-2]):
            p=Vector(points[station])
            d=Vector((key*(-.56 if j==0 else -.61),(.66 if i%2 else -1.05),
                      (1 if j==0 else .61)*(.84+.18*(i%3))))
            points2=[p,p+d*.45,p+d+Vector((.10,.17,.045)),p+d*1.62+Vector((0,.13,-.10))]
            wood.append(branch(g,'Twisted offshoot',points2,[.152,.093,.047,.008],phase+i*3+j,9))
            forks.append((points2[1],points2[2],points2[3]))
        forks.append((points[-3],points[-2],points[-1]))
    for i,(obj,points) in enumerate(wood):
        if obj.name.startswith('C'):moss(g,'Colonies attached to the branch surfaces',points,phase+i,.89)
    crowns(g,forks,phase+150)
    return [p[0] for p in wood]

groups=[]
for i in range(2):
    g=bpy.data.collections.new(('Low moss bough arch','Counter-lean and open fork')[i]);scene.collection.children.link(g)
    groups.append((g,sculpt(g,i)))
packs=[]
for group,solid in groups:
    bpy.context.view_layer.update()
    graph=bpy.context.evaluated_depsgraph_get()
    # A real local visibility bake prevents a flat-lit underside.
    pp=[];ff=[]
    for obj in solid:
        d=obj.data;start=len(pp);pp.extend(v.co.copy() for v in d.vertices)
        ff.extend(tuple(n+start for n in face.vertices) for face in d.polygons)
    B=BVHTree.FromPolygons(pp,ff,all_triangles=False,epsilon=.00015)
    vertices=[];indices=[]
    for obj in group.objects:
        d=obj.data;d.calc_loop_triangles()
        base=len(vertices);kind=int(obj['kind'])
        uvs={}
        for loop in d.loops:uvs.setdefault(loop.vertex_index,d.uv_layers.active.data[loop.index].uv)
        for v in d.vertices:
            p=v.co;n=v.normal.normalized()
            u,w=uvs[v.index]
            tone=float(obj['tone'])
            if kind==LEAF:
                tone=d.attributes['Leaf tissue maturity'].data[v.index].value
            else:
                ref=Vector((1,0,0) if abs(n.x)<.93 else (0,1,0))
                s=n.cross(ref).normalized();t=n.cross(s).normalized()
                available=0.
                for j in range(10):
                    mu=math.sqrt((j+.5)/10.);r=math.sqrt(1.-mu*mu);phi=j*2.399963
                    ray=n*mu+s*(r*math.cos(phi))+t*(r*math.sin(phi))
                    hit=B.ray_cast(p+n*.023,ray,1.71)
                    available+=1. if hit[0] is None else min(.96,(hit[-1]/1.71)**.74)
                tone*=.52+.48*available/10.
            vertices.append(struct.pack('<hhhhhhBBHH',*(round(x*1000) for x in (p.x,p.z,p.y)),
                         *(round(x*32767) for x in (n.x,n.z,n.y)),kind,round(tone*255),round(u*65535),round(w*65535)))
        for tri in d.loop_triangles:
            c,b,a=tri.vertices;indices.extend((base+a,base+b,base+c))
    print(group.name,len(vertices),len(indices)//3)
    packs.append(struct.pack('<II',len(vertices),len(indices))+b''.join(vertices)+struct.pack('<'+'H'*len(indices),*indices))
raw=struct.pack('<4sHH',b'YKA1',len(packs),18)+b''.join(packs)
(out/'moss-boughs.yka').write_bytes(raw)
(out/'moss-boughs.ykz').write_bytes(struct.pack('<4sI',b'YKZ1',len(raw))+zlib.compress(raw,9))
for i,(g,_) in enumerate(groups):
    for obj in g.objects:obj.location.x=i*17.0
bpy.ops.wm.save_as_mainfile(filepath=str(out/'白谷雲水峡-苔をまとった張り出し枝.blend'))
