"""Three recognizable Shiratani silhouettes, original art made in Blender.
Buke: moss armor. Kuge: a pale ribbed side and split buttresses.
Kaminari: an old, hollow riven stem, not an illustrated lightning event.
References: official trail-name material and observed landmark photographs.
"""
from pathlib import Path
import argparse,math,random,struct,sys,zlib
import bpy
from mathutils import Vector,noise
from mathutils.bvhtree import BVHTree
P=argparse.ArgumentParser();P.add_argument('--out',type=Path,required=True)
out=P.parse_args(sys.argv[sys.argv.index('--')+1:]).out
out.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
SC=bpy.context.scene
V=lambda x,y,z:Vector((x,z,y))
mats={}
for k,name,c in [(44,'Ancient cedar bark',(.153,.083,.046)),(37,'Pale silver cedar grain',(.39,.364,.316)),
  (69,'Dark damp moss',(.095,.176,.053)),(55,'Charred-looking recess',(.082,.042,.027)),
  (64,'Riven dark-red sapwood',(.296,.155,.077)),(54,'Glossy attached shade foliage',(.098,.237,.070))]:
    m=bpy.data.materials.new(name);m.diffuse_color=(*c,1);mats[k]=m
def M(g,name,v,f,u,kind,light=.90):
    if not f:return None
    m=bpy.data.meshes.new(name);m.from_pydata(v,[],f);m.update();m.materials.append(mats[kind])
    layer=m.uv_layers.new(name='Riven stratum')
    for k in m.loops:layer.data[k.index].uv=u[k.vertex_index]
    for x in m.polygons:x.use_smooth=True
    obj=bpy.data.objects.new(name,m);g.objects.link(obj)
    obj['materialID']=kind;obj['light']=light
    return obj

def tube(g,name,points,radii,kind,seed,n=13):
    p=list(map(lambda v:V(*v),points));v=[];f=[];uv=[];A=Vector((0,1,0));total=0.
    for i,(q,ri) in enumerate(zip(p,radii)):
        D=(p[min(i+1,len(p)-1)]-p[max(i-1,0)]).normalized()
        if abs(D.dot(A))>.9:A=Vector((1,0,0))
        B=D.cross(A).normalized();A=B.cross(D).normalized()
        if i:total+=(q-p[i-1]).length
        for k in range(n+1):
            a=k/n*math.tau
            r=ri*(1+.15*math.sin(a*3+seed+total*.72)+.087*math.cos(7*a+.73*seed))
            v.append(q+(A*math.cos(a)+B*math.sin(a))*r)
            uv.append((k/n,min(.999,total*.067)))
            if i and k<n:
                u=i*(n+1)+k
                f.append((u-n-1,u-n,u+1,u))
    return M(g,name,v,f,uv,kind,.89)

def shell(g,kind,idx,height,radius,breaks,aperture,lean):
    N=45;H=24
    rings=[];inner=[];alpha=[]
    for j in range(H+1):
        f=j/H
        y=-.55+(height+.55)*f
        ridge=(1-f)**.69*.79+.10+.17*math.exp(-f*12.4)
        if idx in (0,2):ridge+=.16*f**6
        center=V(lean[0]*f+.31*math.sin(f*4)*f,y,lean[1]*f)
        ring=[];core=[];errors=[]
        for i in range(N+1):
            a=i/N*math.tau
            c,s=math.cos(a),math.sin(a)
            bump=.14*math.sin(a*4+f*5.9+idx)+.13*math.sin(a*7-f*4.3+idx*2)
            ridge0=(1.+bump+.10*math.cos(13*a+idx+f*3.)+.057*math.cos(19*a+f*22))
            r=radius*ridge*ridge0
            end=(f**9)*(breaks*(.37*math.sin(a*5.5+idx)+.63*math.cos(a*3.3+.8)+.18*math.cos(a*19)))
            y0=y+end
            p=center+V(r*c,y0-y,r*s*(1.12 if idx==1 else .91))
            ring.append(p)
            # The cavity stays inside the shell at every sector;
            # dark wood is actual thickness, not a flat black decal.
            v=.63+.08*math.cos(a*5.+idx)+.061*math.sin(f*5)
            core.append(center+V(v*r*c,y0-y-.027,v*r*s*(1.12 if idx==1 else .91)))
            angle=math.atan2(math.sin(a-aperture),math.cos(a-aperture))
            if idx==2:
                width=.80-.54*math.sin(f*math.pi*.47)+.12*math.sin(f*15.)
                cut=min(width-abs(angle),(f-.077)*4.,(.905-f)*3.6)
            elif idx==1:
                width=.64-.49*f+.083*math.sin(f*10.1)
                cut=min(width-abs(angle),(f-.027)*5.,(.382-f)*4.1)
            else:
                width=.35-.11*f+.085*math.sin(f*18.4)
                cut=min(width-abs(angle),(f-.10)*4.,(.448-f)*3.6)
            errors.append(cut)
        rings.append(ring);inner.append(core);alpha.append(errors)
    v=[p for r in rings for p in r];inside=[p for r in inner for p in r]
    uv=[(i/N,j/H) for j in range(H+1) for i in range(N+1)]
    fields=[p for r in alpha for p in r]
    old=[]
    for j in range(1,H+1):
        for i in range(N):
            q=j*(N+1)+i;a=q-N-1;b=a+1
            old.extend(((a,b,q+1),(a,q+1,q)))
    # Clip the shell along the actual curved scar contour, not to the
    # discretized columns. Weld the matching inset faces at every cut.
    ov=[];ou=[];outside=[];cache={}
    rv=[];ru=[];rim=[]
    def find(a,b,t):
        pair=(a,) if a==b else (min(a,b),max(a,b))
        if pair not in cache:
            row=v[a].lerp(v[b],t)
            U=tuple(x+(y-x)*t for x,y in zip(uv[a],uv[b]))
            cache[pair]=len(ov);ov.append(row);ou.append(U)
        return cache[pair]
    def join(a,b,t,c,d,u):
        # Orient the wall from the visible outer lip back into the
        # opening so its normal cannot face into the intact bark.
        p=v[a].lerp(v[b],t);q=v[c].lerp(v[d],u)
        x=inside[a].lerp(inside[b],t);y=inside[c].lerp(inside[d],u)
        at=len(rv);rv.extend((p,q,y,x));ru.extend(((.11,.32),(.19,.42),(.83,.64),(.82,.51)))
        rim.append((at,at+1,at+2,at+3))
    for f in old:
        keep=[];edges=[]
        for k in range(3):
            a,b=f[k],f[(k+1)%3]
            if fields[a]<=0:keep.append(find(a,a,0))
            if (fields[a]<=0)!=(fields[b]<=0):
                t=fields[a]/(fields[a]-fields[b])
                keep.append(find(a,b,t));edges.append((a,b,t))
        if len(keep)>=3:outside.append(tuple(keep))
        if len(edges)==2:join(*edges[0],*edges[1])
    for i in range(N):
        a=H*(N+1)+i;b=a+1;ix=len(rv)
        rv.extend([v[a],v[b],inside[b],inside[a]])
        ru.extend(((i/N,.49),((i+1)/N,.49),((i+1)/N,.30),(i/N,.30)))
        rim.append((ix,ix+1,ix+2,ix+3))
    outerObj=M(g,'Riven flutes and old growth rings',ov,outside,ou,kind,.975 if idx==1 else .88)
    chamber=[tuple(reversed(f)) for f in old
             if idx==2 or (idx==1 and f[0]//(N+1)<H*.50)
             or (idx==0 and (H*.045<=f[0]//(N+1)<H*.60 or f[0]//(N+1)>=H*.87))]
    M(g,'Inner wall of the cavity',inside,chamber,uv,55 if idx==2 else 64,.68)
    M(g,'Thin rounded edges of the crack',rv,rim,ru,64,.70)
    return outerObj

def moss_skin(g,o,seed,coverage):
    v=[];f=[];uv=[];cache={}
    d=o.data;d.calc_loop_triangles()
    style=[]
    for a in d.vertices:
        p=a.co
        slow=noise.fractal(p*1.83+Vector((.4,seed*.16,.73)),.87,2.39,4)
        finer=noise.noise_vector(p*7.3+Vector((.11,2.8,seed*.23))).x
        value=.46*slow+.10*finer+.21*a.normal.z+coverage-.59
        if p.z<.02:value-=.27
        style.append(value)
    def place(a,b,t):
        k=(a,) if a==b else (min(a,b),max(a,b))
        if k not in cache:
            A,B=d.vertices[a],d.vertices[b]
            p=A.co.lerp(B.co,t)
            n=A.normal.lerp(B.normal,t).normalized()
            v0=.021+.014*math.cos(p.x*7.2+p.z*5.29)
            base=p+n*v0
            cache[k]=len(v);v.append(base)
            uv.append((.32+.54*max(0.,min(1.,style[a]+.31)),.52+.36*math.sin(p.z*.91+p.y*.81)**2))
        return cache[k]
    for face in d.loop_triangles:
        ids=face.vertices;keep=[]
        for i in range(3):
            a,b=ids[i],ids[(i+1)%3]
            if style[a]>0:keep.append(place(a,a,0))
            if (style[a]>0)!=(style[b]>0):
                t=style[a]/(style[a]-style[b]);keep.append(place(a,b,t))
        if len(keep)>=3:f.append(tuple(keep))
    M(g,'Contoured low moss coat',v,f,uv,69,.86)

def leaf_group(g,root,seed,height):
    above=V(*root);R=random.Random(seed);pos=[];faces=[];uv=[]
    for j in range(11):
        a=R.uniform(0,math.tau)
        D=Vector((math.cos(a),math.sin(a),R.uniform(-.13,.49)))
        width=R.uniform(.34,.97)
        stem=[above+D*width*(j/3) for j in range(4)]
        tube(g,'Small epiphyte twig',[(v.x,v.z,v.y) for v in stem],[.021,.015,.009,.003],42 if 42 in mats else 44,seed+j,5)
        for k in range(5):
            t=k/4
            base=above+D*width*t
            A=Vector((-D.y,D.x,.35))
            stick=(D*.38+(1 if k%2 else -1)*A*.8).normalized()*R.uniform(.10,.23)
            across=Vector((-stick.y,stick.x,0)).normalized()*stick.length*.29
            start=len(pos)
            for i in range(5):
                s=i/4
                p=base+stick*s+Vector((0,0,math.sin(s*math.pi)*.085*height))
                rim=max(.008,math.sin(s*math.pi)**.76)*across
                pos.extend((p-rim,p,p+rim));uv.extend(((0,s),(.5,s),(1,s)))
                if i:
                    n=start+3*i
                    faces.extend(((n-3,n,n+1,n-2),(n-2,n+1,n+2,n-1)))
    M(g,'Clinging evergreen shoots',pos,faces,uv,54,.91)

def tree(g,idx):
    rng=random.Random(1272+idx*2618)
    height=[8.69,16.77,6.63][idx]
    breath=[1.40,1.28,1.49][idx]
    kind=[44,37,44][idx]
    aperture=[0.29,.17,math.pi-.29][idx]
    ob=shell(g,kind,idx,height,breath,[.88,.16,1.21][idx],aperture,
       [(-.41,1.08),(.78,-.42),(.57,.56)][idx])
    moss_skin(g,ob,143+idx*73,[.66,.34,.58][idx])
    for i in range(8):
        a=i*2.39996+idx*.39;l=rng.uniform(1.41,2.61)
        x,z=math.cos(a),math.sin(a)
        knots=[(x*.54,1.82 if idx==1 and i%3 else 1.15,z*.52),
         (x*.81,.63,z*.77),(x*l*.59,.18,z*l*.60),(x*l*.94,-.05,z*l*.89),(x*l,-.28,z*l)]
        root=tube(g,'Exposed buttress sinks below the leaves',knots,[.54,.359,.194,.071,.018],kind,721+i*39,16)
        if idx!=1 or i%2==0:moss_skin(g,root,310+i,[.67,.41,.58][idx])
    for i in range(7):
        a=i*2.39+.56
        x,z=math.cos(a),math.sin(a)
        h=height*(.31+.073*i)
        l=(.98+.14*i)*rng.uniform(.81,1.25)
        points=[(x*.55,h,z*.44),(x*.94,h+.45,z*.87),
          (x*l*1.21,h+.64,z*l*1.27),(x*l*1.63,h+1.02,z*l*1.52)]
        tube(g,'Short asymmetric survivor branch',points,[.23,.17,.11,.017],kind,913+i*67,11)
        if i in [1,4,6]:leaf_group(g,points[2],429+i*22,1.4)
    for i in range(4):
        a=i*1.79+idx*.44
        leaf_group(g,(.89*math.cos(a),.44+.76*i,.91*math.sin(a)),1305+i+idx*17,.77)

packs=[]
for i,name in enumerate(('Bukesugi • moss armour','Kugesugi • silver sheath','Kaminari-onji • hollow cedar')):
    g=bpy.data.collections.new(name);SC.collection.children.link(g);tree(g,i)
    vertices=[];indices=[]
    for obj in g.objects:
        d=obj.data;d.calc_loop_triangles()
        kind=int(obj['materialID']);light=float(obj['light']);base=len(vertices)
        uv={}
        for p in d.loops:uv.setdefault(p.vertex_index,d.uv_layers.active.data[p.index].uv)
        valid=sorted({k for f in d.loop_triangles for k in f.vertices});index={k:i for i,k in enumerate(valid)}
        for k in valid:
            v=d.vertices[k];p=v.co;n=v.normal.normalized();U,W=uv[v.index]
            tone=light*(.88+.098*math.sin(p.x*9.39+p.z*3.7)*math.cos(p.y*6.71-p.z*1.42))
            vertices.append(struct.pack('<hhhhhhBBHH',*(round(x*1000) for x in (p.x,p.z,p.y)),
                           *(round(x*32767) for x in (n.x,n.z,n.y)),kind,round(tone*255),round(U*65535),round(W*65535)))
        for tri in d.loop_triangles:
            a,b,c=tri.vertices
            indices.extend((base+index[a],base+index[c],base+index[b]))
        obj.location.x=i*7.
    print(name,len(vertices),len(indices)//3)
    assert len(vertices)<65535
    packs.append(struct.pack('<II',len(vertices),len(indices))+b''.join(vertices)+struct.pack('<'+'H'*len(indices),*indices))
raw=struct.pack('<4sHH',b'YKS3',len(packs),18)+b''.join(packs)
(out/'named-yakusugi.ykz').write_bytes(struct.pack('<4sI',b'YKZ3',len(raw))+zlib.compress(raw,9))
bpy.ops.wm.save_as_mainfile(filepath=str(out/'白谷雲水峡-武家杉と公家杉とかみなりおんじ.blend'))
