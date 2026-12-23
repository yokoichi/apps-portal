"""Editable interpretive Kugurisugi and Nanahonsugi for the white valley.
References: Forestry Agency giant-cedar photographs img_32 and img_33.
All geometry/material controls are original; no source photo pixels.
"""
import argparse,math,random,struct,sys,zlib
from pathlib import Path
import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree
P=argparse.ArgumentParser();P.add_argument('--out',type=Path,required=True)
out=P.parse_args(sys.argv[sys.argv.index('--')+1:]).out
out.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene
BARK,MOSS,LEAF,EXPOSED=44,43,54,64
materials={}
for k,name,c in [(BARK,'Deep wet cedar bark',(.134,.072,.049)),(MOSS,'Felty damp moss',(.098,.226,.061)),
                  (LEAF,'Needled broad sprays',(.093,.242,.051)),(EXPOSED,'Dark red cedar scar',(.26,.112,.061))]:
    m=bpy.data.materials.new(name);m.diffuse_color=(*c,1.);materials[k]=m
V=lambda x,y,z:Vector((x,z,y)) # author as X / up / route
Z=Vector((0,0,1))
def separate(G,name,raw,polys,uv,shade,kind):
    data=bpy.data.meshes.new(name)
    data.from_pydata(raw,[],polys);data.update();data.materials.append(materials[kind])
    lt=data.uv_layers.new(name='Longitudinal cedar grain')
    for l in data.loops:lt.data[l.index].uv=uv[l.vertex_index]
    for f in data.polygons:f.use_smooth=True
    o=bpy.data.objects.new(name,data);G.objects.link(o)
    o['tone']=shade;o['kind']=kind
    return o
def Cat(P,i,t):
    a,b,c,d=P[max(0,i-1)],P[i],P[i+1],P[min(len(P)-1,i+2)]
    return .5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t)

def tube(G,name,P,R,seed,n=16,blocks=3,oval=1.0,tear=0.0,phase=.41):
    P=list(map(lambda p:V(*p),P));spine=[];radii=[];run=0.
    phi=seed*.731
    for i in range(len(P)-1):
        for j in range(blocks):
            t=j/blocks;q=t*t*(3-2*t)
            spine.append(Cat(P,i,t));radii.append(R[i]*(1-q)+R[i+1]*q)
    spine.append(P[-1]);radii.append(R[-1])
    verts=[];faces=[];uv=[];strip=[]
    A=Vector((1.,0,0))
    for k,(p,r) in enumerate(zip(spine,radii)):
        if k:run+=(p-spine[k-1]).length
        T=(spine[min(k+1,len(spine)-1)]-spine[max(0,k-1)]).normalized()
        if abs(T.dot(A))>.94:A=Vector((0,1,0))
        B=T.cross(A).normalized()
        A=B.cross(T).normalized()
        for j in range(n+1):
            theta=j/n*math.tau
            cos,sin=math.cos(theta),math.sin(theta)
            rs=(1+.16*math.sin(theta*4+phi+k*.38)+.11*math.cos(theta*7+phi*.48)
                  +.064*math.cos(15*theta-k*.43))
            rs*=1+.20*math.exp(-k*.19)*math.sin(theta*3+phase)
            t=k/(len(spine)-1)
            broken=tear*math.exp(-((t-.50)*3.8)**2)*(max(0,math.cos(theta-phi-1.31))**5)
            at=p+(A*cos+B*sin*oval)*r*(rs-broken*.28)
            verts.append(at);uv.append((j/n,min(.999,run*.047)))
            if k and j<n:
                q=k*(n+1)+j
                f=(q-n-1,q-n,q+1,q)
                edge=math.cos(theta-phi-1.31+.37*math.sin(t*11.2))
                if tear>.01 and edge>.73+.16*math.sin(t*14.2) and .16<t<.825:
                    strip.append(f)
                else:faces.append(f)
    # Bark and split heartwood are distinct runtime materials, but a
    # carved stripe must not create a razor-like normal seam. Compute
    # the smooth side normals before separating the material patches.
    # The two UV seam columns at 0 and 1 share the same geometric normal.
    smooth=[Vector((0,0,0)) for _ in verts]
    def weld(k):
        return k- n if k%(n+1)==n else k
    for f in faces+strip:
        q0,q1,q2,q3=(verts[j] for j in f)
        N=(q1-q0).cross(q2-q0)+(q2-q0).cross(q3-q0)
        for i in f:smooth[weld(i)]+=N
    def skin(o,ids):
        attr=o.data.attributes.new('Continuous cedar skin','FLOAT_VECTOR','POINT')
        for slot,i in enumerate(ids):
            N=smooth[weld(i)]
            attr.data[slot].vector=N.normalized() if N.length>1e-11 else o.data.vertices[slot].normal
    mesh=separate(G,name,verts,faces,uv,.90,BARK)
    skin(mesh,range(len(verts)))
    if strip:
        use=sorted({i for f in strip for i in f});ids={a:j for j,a in enumerate(use)}
        scar=separate(G,name+' / weathered exposed heartwood',[verts[i] for i in use],
                 [tuple(ids[a] for a in f) for f in strip],[uv[i] for i in use],.90,EXPOSED)
        skin(scar,use)
    return mesh

def foliage(G,knots,seed):
    rng=random.Random(seed)
    p=list(map(lambda p:V(*p),knots));v=[];f=[];uv=[];branches=[];dye=[]
    for i in range(6):
        t=(i+.25)/6.;at=p[0].lerp(p[1],t) if i<2 else p[1].lerp(p[2],t)
        azi=rng.uniform(0,math.tau)
        D=Vector((math.cos(azi),math.sin(azi),rng.uniform(-.27,.50)))
        A=Vector((-D.y,D.x,0));B=D.cross(A).normalized()
        w=rng.uniform(.61,1.50)
        stem=[at+D*(w*j/3) for j in range(4)]
        def ext(P):return (P.x,P.z,P.y)
        branches.append(tube(G,'Thin cedar shoot attached to limb',[ext(p) for p in stem],
                              [.024,.015,.009,.002],seed+i,5,1))
        for k in range(8):
            base=at+D*(w*k/7)
            # The stems keep the original geometry and random draws.
            # Independent phase gives each living needle a curved axis,
            # roll and taper; the older interior remains darker.
            flare=rng.random();length=rng.uniform(.15,.48)
            palette=random.Random(seed*13331+i*7117+k*1859)
            sideSign=1 if (k+i)%2 else -1
            roll=palette.uniform(-.58,.64)
            droop=palette.uniform(.070,.224)
            flareAngle=sideSign*(.37+.24*palette.random())
            h=D*(.31+palette.random()*.20)+A*flareAngle+B*(.065+.22*flare)
            along=h.normalized()*length*(.87+.14*palette.random())
            across=Z.cross(along).normalized()
            N=along.normalized().cross(across)
            width=length*palette.uniform(.107,.163)
            skew=palette.uniform(-.29,.29)
            offset=len(v)
            baseTone=palette.uniform(.50,.95)*(.84+.15*k/7.)
            for j in range(4):
                q=j/3;arc=math.sin(math.pi*q)
                y=base+along*q+Z*(length*(.116*arc-droop*q*q))
                y+=across*(q*q*roll*length*.15)
                theta=roll*(.22+.78*q)
                blade=across*math.cos(theta)+N*math.sin(theta)
                rim=width*max(.018,arc**.81)*(1-.24*q)
                v.extend([y-blade*rim*(1+skew),y+blade*rim*(1-skew)]);uv.extend([(0,q),(1,q)])
                dye.extend((baseTone*(.86+.12*q)-.038,baseTone*(.91+.072*q)+.026))
                if j:
                    a=offset+j*2;f.append((a-2,a-1,a+1,a))
    if f:
        o=separate(G,'Individually rolled tapered cedar needles',v,f,uv,.83,LEAF)
        attr=o.data.attributes.new('Needle age and illumination','FLOAT','POINT')
        for vertex,value in zip(attr.data,dye):vertex.value=max(.13,min(.99,value))
    return branches

def lichen(G,body,seed,cap,front=False):
    rng=random.Random(seed)
    vs=[];fs=[];uv=[]
    graph=bpy.context.evaluated_depsgraph_get()
    bvs=BVHTree.FromObject(body,graph)
    picks=[v for v in body.data.vertices if (v.normal.z>.30 or front and v.normal.y<-.38 and v.normal.z>-.49) and .06<v.co.z<cap]
    if not picks:return
    rng.shuffle(picks)
    for v in picks[:52]:
        p=v.co;N=v.normal.normalized();A=N.cross(Vector((0,1,0))).normalized()
        B=N.cross(A);r=rng.uniform(.063,.224)
        first=len(vs)
        for i in range(3):
            t=i/2
            for j in range(7):
                th=j*math.tau/7
                off=(A*math.cos(th)+B*math.sin(th))*r*max(.006,math.cos(t*math.pi*.5))
                start=p+off+N*.16
                q,n,_,_=bvs.ray_cast(start,-N,.36)
                if q is None:q=p+off*.33-N*.029
                vs.append(q+N*(t*r*.31-.018));uv.append((j/7,t))
                if i:
                    u=first+i*7+j;b=first+i*7+(j+1)%7
                    fs.append((u-7,b-7,b,u))
    if fs:separate(G,'Moss follows the exposed bark skin',vs,fs,uv,.85,MOSS)

def close_moss(G,body,seed,cap,front=False):
    """Low irregular mats fixed against the actual visible root faces."""
    rng=random.Random(seed)
    graph=bpy.context.evaluated_depsgraph_get()
    bvh=BVHTree.FromObject(body,graph)
    picks=[v for v in body.data.vertices
           if (v.normal.z>.29 or front and v.normal.y<-.36 and v.normal.z>-.47)
           and .10<v.co.z<cap]
    rng.shuffle(picks)
    v=[];f=[];tex=[]
    for i,site in enumerate(picks[:52]):
        p=site.co
        n=site.normal.normalized()
        axis=n.cross(Vector((0,1,0)) if abs(n.y)<.91 else Vector((1,0,0))).normalized()
        bitangent=n.cross(axis)
        r=rng.uniform(.063,.197)
        stretch=rng.uniform(.86,1.41)
        angle=rng.uniform(0,math.tau)
        target=[]
        sides=8
        for ring,(rad,lift) in enumerate(((1.,-.006),(.70,.012),(.34,.028),(.02,.025))):
            for k in range(sides):
                th=k/sides*math.tau+angle
                boundary=1+.22*math.sin(3*th+angle)+.12*math.cos(5*th-i)
                delta=(axis*math.cos(th)*stretch+bitangent*math.sin(th))*r*rad*boundary
                hit=None
                for attempt in (1.,.60,.29):
                    q,N,_,_=bvh.ray_cast(p+delta*attempt+n*.153,-n,.32)
                    if q is not None and N.dot(n)>.49:
                        bump=lift*(.86+.20*math.sin(th*4.0+i)*math.cos(ring*.8))
                        hit=q+N*bump
                        break
                if hit is None:break
                target.append(hit)
            if len(target)!=(ring+1)*sides: break
        if len(target)!=4*sides:continue
        start=len(v)
        v.extend(target)
        for j in range(4):
            for k in range(sides):
                tex.append((k/(sides-1),j/3))
                if j:
                    A=start+j*sides+k
                    B=start+j*sides+(k+1)%sides
                    f.append((A-sides,B-sides,B,A))
    if f:separate(G,'Kugurisugi damp skin / hand-seated low moss',v,f,tex,.88,MOSS)

def kuguri(G):
    primary=[]
    root1=[(-2.53,-.37,-.43),(-1.82,.30,-.27),(-1.48,1.02,-.22),(-1.20,1.98,-.07),(-.78,2.82,.03),(-.32,3.36,.14),(-.20,3.78,.35)]
    root2=[(2.66,-.46,.50),(2.02,.32,.42),(1.43,1.09,.25),(1.26,1.98,.20),(.86,2.76,.20),(.38,3.36,.23),(-.20,3.70,.36)]
    primary.append(tube(G,'Weather-riven root jamb',root1,[.88,.73,.58,.41,.43,.56,.56],72,24,4,1.21,.67))
    primary.append(tube(G,'Living root folding over the opening',root2,[.78,.63,.49,.38,.37,.39,.50],14,24,4,1.09,.51))
    pts=[(-.43,3.60,.25),(-.62,4.10,.47),(-.64,4.84,.70),(-.70,6.07,.63),(-.83,7.81,.81),(-.44,9.4,.61),(-.57,11.50,.83),(-.18,13.1,1.04),(-.49,14.68,1.11)]
    primary.append(tube(G,'Living cedar above the root chamber',pts,[.91,.81,.67,.51,.40,.31,.23,.136,.025],38,25,4,1.11,.19))
    # A riven sidewall and a second living root draped over the front
    # face form the asymmetric, layered entrance of the actual tree.
    primary.append(tube(G,'Outer root buttress and exposed heartwood',[
      (-2.12,-.32,-.48),(-2.10,.49,-.56),(-1.92,1.19,-.53),
      (-1.64,1.91,-.43),(-1.37,2.53,-.38),(-.86,3.25,-.27),(-.48,3.79,.08)
    ],[.68,.60,.49,.41,.34,.28,.18],146,23,4,1.14,.79))
    primary.append(tube(G,'Living mossy root looping around the mouth',[
      (-.86,4.57,.18),(-.42,4.11,-.28),(.29,3.60,-.38),(.86,3.03,-.40),
      (1.24,2.54,-.42),(1.44,1.79,-.43),(1.47,1.23,-.48),(1.82,.51,-.63),(2.08,-.27,-.73)
    ],[.11,.146,.165,.163,.146,.141,.167,.196,.037],226,20,4,1.13,.18))
    primary.append(tube(G,'Thick slanted root across the lower outer cedar',[
      (-1.67,1.65,-.27),(-1.93,1.18,-.66),(-2.37,.68,-1.02),
      (-2.84,.16,-1.54),(-3.21,-.30,-1.89)
    ],[.28,.23,.19,.12,.023],702,19,4,1.17,.64))
    primary.append(tube(G,'Knotted descending right-side root',[
      (1.08,2.78,.04),(1.46,2.45,-.44),(1.72,1.86,-.64),
      (1.89,1.22,-.48),(2.29,.61,-.76),(2.65,-.34,-1.08)
    ],[.14,.21,.26,.21,.18,.026],735,18,4,1.16,.47))
    for i,knots in enumerate([
       [(-1.63,.40,-.24),(-1.53,.20,-1.04),(-1.60,.03,-1.57),(-1.03,-.24,-2.24)],
       [(1.67,.53,.49),(1.90,.24,1.01),(2.34,.083,1.88),(2.17,-.23,2.59)],
       [(-1.62,.51,-.33),(-2.29,.21,-.79),(-2.98,.13,-1.18),(-3.43,-.30,-1.50)],
       [(1.55,.78,.35),(1.74,.27,-.52),(1.74,.098,-1.31),(2.16,-.28,-2.21)],
       [(1.33,1.06,.34),(1.58,.40,.99),(1.65,.11,1.54),(1.39,-.24,2.19)]
    ]):
        primary.append(tube(G,'Tapered intertwined surface root',knots,[.31,.173,.083,.016],
                            310+i*91,13,3,1.13,.17))
    limbs=[
      ([pts[2],(-1.78,5.15,1.05),(-3.23,6.21,1.11),(-3.75,7.08,1.64)],[.31,.24,.14,.019]),
      ([pts[3],(.94,6.55,.79),(1.71,6.35,1.52),(3.42,7.42,2.19)],[.28,.21,.11,.019]),
      ([pts[5],(-.78,9.95,1.92),(-1.50,10.58,3.19),(-2.52,11.43,4.12)],[.25,.19,.093,.012]),
      ([pts[6],(.41,11.64,1.51),(1.75,12.21,2.51),(2.42,12.66,2.96)],[.203,.158,.094,.012])
    ]
    for i,(p,r) in enumerate(limbs):
        primary.append(tube(G,'Low bough of the root-arch cedar',p,r,341+i*91,13,3))
        primary.extend(foliage(G,p[-3:],784+i*29))
    bpy.context.view_layer.update()
    for i,p in enumerate(primary[:7]):close_moss(G,p,99+i*129,5.5,front=i in [0,1,3,4])
    return primary

def seven(G):
    P=[(.05,-.55,.08),(.13,.61,-.09),(-.09,1.85,-.08),(-.27,3.31,.02),
       (-.11,4.7,.24),(.12,6.45,.46),(.18,7.85,.29),(.52,9.5,.55),
       (.83,10.74,.37),(.26,12.65,.49),(.68,14.84,.55),(.43,17.92,.86)]
    thick=[1.57,1.19,1.05,.93,.88,.80,.73,.61,.48,.38,.27,.10]
    p=[tube(G,'Massive asymmetrical old-growth trunk',P,thick,613,34,4,1.11,.97)]
    rng=random.Random(331)
    for j in range(7):
        a=j*2.399963+rng.uniform(-.20,.20);d=rng.uniform(1.43,2.27)
        xx=math.cos(a);zz=math.sin(a)
        roots=[(xx*.38,1.25,zz*.31),(xx*.89,.43,zz*.73),
               (xx*d*.78,.09,zz*d*.73),(xx*d,-.31,zz*d)]
        p.append(tube(G,'Flaring roots on the trail shoulder',roots,[.57,.32,.16,.021],278+j,17,3,1.08,.13))
    for i,(n,a,k,h) in enumerate([(7,.76,2.2,17.2),(7,3.82,1.87,16.34),(8,1.91,2.17,18.16),
                                 (8,5.44,1.91,14.98),(8,2.92,1.23,16.05),(9,.18,1.96,18.87),(9,4.66,1.08,18.43)]):
        x,y,z=P[n];xx=math.cos(a);zz=math.sin(a)
        knobs=[P[n],(x+k*xx*.52,y+.81,z+k*zz*.32),(x+k*xx*.85,y+2.05,z+k*zz*.76),
               (x+k*xx*1.12,.44*(y+2.)+.56*h,z+k*zz*.91),(x+k*xx*1.56,h,z+k*zz*1.18)]
        p.append(tube(G,'Forked leader '+str(i+1),knobs,[.49,.38,.30,.191,.031],17+i*119,18,3,1.07,.35))
        p.extend(foliage(G,knobs[-3:],101+i*223))
        for j in range(2):
            rr=knobs[j+2];v=math.cos(a+.98+j)*1.51;u=math.sin(a+.98+j)*1.51
            sprouts=[rr,(rr[0]+v*.42,rr[1]+.41,rr[2]+u*.51),(rr[0]+v,rr[1]+1.01,rr[2]+u)]
            p.append(tube(G,'Small fork of leader '+str(i+1),sprouts,[.184,.107,.0093],i*41+j,11,2))
    bpy.context.view_layer.update()
    for i,o in enumerate(p[:6]):lichen(G,o,741+i*317,8.5,front=i in [0,3])
    return p

packs=[]
for index,(label,build) in enumerate([('Kuguri cedar: roots and riven arch',kuguri),('Nanahon cedar: seven rising leaders',seven)]):
    G=bpy.data.collections.new(label);S.collection.children.link(G)
    solids=build(G);pp=[];ff=[]
    for o in solids:
        start=len(pp);pp.extend(v.co.copy() for v in o.data.vertices)
        ff.extend(tuple(i+start for i in f.vertices) for f in o.data.polygons)
    rootBVH=BVHTree.FromPolygons(pp,ff,all_triangles=False,epsilon=.00012)
    packed=[];idx=[]
    for o in G.objects:
        d=o.data;d.calc_loop_triangles();base=len(packed);kind=int(o['kind'])
        # Drop unused split vertices (one bark object excludes the carved
        # strip). Keep normal and UV values from the actual visible face.
        actual=sorted({a for face in d.loop_triangles for a in face.vertices})
        remap={a:k for k,a in enumerate(actual)}
        uvs={}
        for l in d.loops:uvs.setdefault(l.vertex_index,d.uv_layers.active.data[l.index].uv)
        for k in actual:
            v=d.vertices[k];n=v.normal.normalized();p=v.co;u,w=uvs[k]
            if 'Continuous cedar skin' in d.attributes:
                n=d.attributes['Continuous cedar skin'].data[k].vector.normalized()
            light=float(o['tone'])
            if kind==LEAF and 'Needle age and illumination' in d.attributes:
                light=d.attributes['Needle age and illumination'].data[k].value
            if kind!=LEAF:
                A=n.cross(Vector((0,1,0) if abs(n.y)<.95 else (1,0,0))).normalized()
                B=n.cross(A)
                total=0.
                for j in range(9):
                    mu=math.sqrt((j+.5)/9);q=math.sqrt(1.-mu*mu);a=2.399963*j
                    d0=n*mu+q*(math.cos(a)*A+math.sin(a)*B)
                    probe=rootBVH.ray_cast(p+n*.016,d0,1.7)
                    total+=1. if probe[0] is None else (probe[-1]/1.7)**.64
                light*=.61+.39*total/9
            packed.append(struct.pack('<hhhhhhBBHH',*(round(e*1000) for e in (p.x,p.z,p.y)),
                                     *(round(e*32767) for e in (n.x,n.z,n.y)),kind,
                                     round(light*255),round(u*65535),round(w*65535)))
        for f in d.loop_triangles:
            a,b,c=f.vertices
            idx.extend((base+remap[a],base+remap[c],base+remap[b]))
        o.location.x=11.8*index
    print(label,len(packed),len(idx)//3)
    assert len(packed)<65535
    packs.append(struct.pack('<II',len(packed),len(idx))+b''.join(packed)+struct.pack('<'+'H'*len(idx),*idx))
raw=struct.pack('<4sHH',b'YKS2',len(packs),18)+b''.join(packs)
(out/'yakusugi-history.ykz').write_bytes(struct.pack('<4sI',b'YKZ2',len(raw))+zlib.compress(raw,9))
bpy.ops.wm.save_as_mainfile(filepath=str(out/'白谷雲水峡-くぐり杉と七本杉.blend'))
