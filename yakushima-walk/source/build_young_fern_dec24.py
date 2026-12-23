"""Original small shaded-forest fern study. Blender 4.5.9, no external art.
Author individual rolled rachis and feathered glossy pinnae, then pack YKF1.
"""
import argparse, math, random, struct, sys
from pathlib import Path
import bpy
from mathutils import Vector
ap=argparse.ArgumentParser();ap.add_argument('--out',type=Path,required=True)
out=ap.parse_args(sys.argv[sys.argv.index('--')+1:]).out;out.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
R=random.Random(21408643); TAU=math.tau; UP=Vector((0,0,1))
M={}
for kind,name,color,rough in [(51,'シダの細い軸',(.15,.19,.09),.75),(58,'柔らかい羽片・明暗のある葉脈',(.135,.33,.095),.47)]:
    m=bpy.data.materials.new(name);m.use_nodes=True;m.diffuse_color=(*color,1)
    n=m.node_tree.nodes; bs=n.get('Principled BSDF');bs.inputs['Base Color'].default_value=(*color,1);bs.inputs['Roughness'].default_value=rough
    bs.inputs['Subsurface Weight'].default_value=.12 if kind==58 else 0
    noise=n.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=110;noise.inputs['Detail'].default_value=2.6
    bump=n.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.22;bump.inputs['Distance'].default_value=.006 if kind==58 else .014
    m.node_tree.links.new(noise.outputs['Fac'],bump.inputs['Height']);m.node_tree.links.new(bump.outputs['Normal'],bs.inputs['Normal'])
    M[kind]=m
def append(name,points,faces,kind,uv,shade):
    me=bpy.data.meshes.new(name);me.from_pydata(points,[],faces);me.update()
    ob=bpy.data.objects.new(name,me);bpy.context.scene.collection.objects.link(ob)
    ob['kind']=kind;ob['shade']=shade;me.materials.append(M[kind])
    lay=me.uv_layers.new(name='葉の幅・葉脈の長さ')
    for loop in me.loops:lay.data[loop.index].uv=uv[loop.vertex_index]
    for f in me.polygons:f.use_smooth=True
def tube(name,seq,widths,n=5,shade=.70):
    verts=[];faces=[];uv=[]
    for k,p in enumerate(seq):
        d=(seq[min(k+1,len(seq)-1)]-seq[max(0,k-1)]).normalized()
        w=d.cross(UP if abs(d.dot(UP))<.93 else Vector((1,0,0))).normalized();v=d.cross(w).normalized()
        for i in range(n):
            a=i*TAU/n;verts.append(p+widths[k]*(math.cos(a)*w+math.sin(a)*v));uv.append((i/n,k/(len(seq)-1)))
            if k:
                a=(k-1)*n+i;b=(k-1)*n+(i+1)%n;faces.append((a,b,b+n,a+n))
    faces.extend((tuple(range(n-1,-1,-1)),tuple(range(len(verts)-n,len(verts)))))
    append(name,verts,faces,51,uv,shade)
# Asymmetric low spreading fronds, not a radial pinwheel. Every pinna
# originates at the continuous solid rachis; older tips curl downward.
for f,(angle,L,H,num) in enumerate([
    (.10,.88,.58,9),(.96,.73,.69,7),(1.91,.94,.52,9),
    (2.84,.82,.67,8),(3.83,.98,.48,9),(4.76,.73,.55,7),(5.65,.80,.70,8)]):
    A=angle+R.uniform(-.10,.12);rad=Vector((math.cos(A),math.sin(A),0));side=Vector((-math.sin(A),math.cos(A),0))
    collar=Vector((R.uniform(-.026,.026),R.uniform(-.023,.023),.012))
    drift=.09*math.sin(f*2.1+.8)
    def axis(t):
        reach=L*(.18*t+.82*t**1.42)
        height=H*(1.20*math.sin(t*2.46)-.18*t**3)
        return collar+rad*reach+side*(drift*t*t+.046*math.sin(3.8*t)*t)+UP*height
    seq=[collar-UP*.17,collar-UP*.04]+[axis(k/15) for k in range(16)]
    tube('葉軸 '+str(f+1),seq,[.010,.013]+[.014*(1-k/15)**1.2+.0016 for k in range(16)],5,.76+R.uniform(-.07,.10))
    for k in range(num):
        t=.245+.69*(k+.20)/num
        for sign in (-1,1):
            q=t+.014*(sign>0)+R.uniform(-.008,.008)
            stem=axis(q); tangent=(axis(q+.007)-axis(q-.007)).normalized()
            cross=tangent.cross(UP).normalized()*sign
            direct=(cross*(.94-.23*q)+tangent*(.36+.44*q)).normalized()
            span=(.078+.199*(math.sin(math.pi*(.13+.84*k/num))**.79))*(.81+.28*L)*R.uniform(.91,1.08)
            width=span*(.18+.055*R.random())*(1-.22*q)
            normal=UP.cross(direct).normalized()
            # 12 segments capture the silhouette of shallow, incised
            # lobes without any high-opacity card or repeating outline.
            steps=(0,.055,.13,.22,.31,.39,.48,.57,.65,.74,.82,.90,.962,1)
            verts=[];faces=[];uv=[]
            twist=R.uniform(-.29,.30);droop=R.uniform(.075,.21);rise=R.uniform(.045,.16)
            for j,u in enumerate(steps):
                prof=max(.0007,math.sin(math.pi*u))**.62*(1-.31*u)
                mid=stem+direct*span*u+UP*span*(rise*math.sin(math.pi*u)-droop*u*u)
                for e,v in enumerate((-1,0,1)):
                    tooth=1+(.21 if j%2 else -.16)*abs(v)*(1-.48*u)
                    curl=prof*width*(.30*(1-v*v)+twist*v-.17*abs(v))*math.sin(math.pi*.93*u)
                    verts.append(mid+normal*(v*width*prof*tooth*(1+.105*v))+UP*curl)
                    uv.append(((v+1)*.5,u))
                    if j and e:
                        a=(j-1)*3+e-1;faces.append((a,a+3,a+4,a+1))
            append(f'羽片 {f+1}-{k+1}-{sign}',verts,faces,58,uv,R.uniform(.66,.90)+(f==3)*.035)
    # Small terminal leaf at tapered end, not an open protruding wire.
    a=axis(.927);b=axis(.965);c=axis(1.015)
    append('葉先 '+str(f+1),[a,b-side*.023,b+UP*.008,b+side*.021,c],[(0,1,2),(0,2,3),(1,4,2),(2,4,3)],58,[(.5,0),(0,.5),(.5,.5),(1,.5),(.5,1)],.8)
# Buried rootlets provide realistic attachment.
for k in range(7):
    a=k*TAU/7;d=Vector((math.cos(a),math.sin(a),0));p=d*.015-UP*.02;q=d*(.06+.035*R.random())-UP*.09;r=d*(.13+.09*R.random())-UP*.20
    tube('地中の根',[p,q,r],[.010,.006,.002],5,.66)
def pack():
    verts=[];ind=[]
    for ob in bpy.context.scene.objects:
        m=ob.data;m.calc_loop_triangles(); uv={}
        for e in m.loops:uv.setdefault(e.vertex_index,m.uv_layers.active.data[e.index].uv)
        base=len(verts);kind=int(ob['kind']);shade=ob['shade']
        for v in m.vertices:
            p=v.co;n=v.normal.normalized(); u,w=uv[v.index]
            xyz=tuple(round(n*1000) for n in (p.x,p.z,p.y));norm=tuple(round(n*32767) for n in (n.x,n.z,n.y))
            if sum(x*x for x in norm)<1000000:norm=(0,32767,0)
            tone=int(min(.97,max(.29,shade+.021*math.sin(p.x*12+p.y*15+p.z*13)))*255)
            verts.append(struct.pack('<hhhhhhBBHH',*xyz,*norm,kind,tone,round(max(0,min(1,u))*65535),round(max(0,min(1,w))*65535)))
        for tri in m.loop_triangles:
            a,b,c=tri.vertices;ind.extend((base+a,base+c,base+b))
    assert len(verts)<12000 and len(ind)<36900,(len(verts),len(ind))
    return struct.pack('<4sHHII',b'YKF1',1,18,len(verts),len(ind))+b''.join(verts)+struct.pack('<'+'H'*len(ind),*ind),len(verts),len(ind)//3
blob,v,t=pack();(out/'young-fern.ykd').write_bytes(blob)
bpy.ops.wm.save_as_mainfile(filepath=str(out/'屋久島-羽状の小さなシダ.blend'))
print('Fern:',v,'vertices',t,'triangles',len(blob),'bytes')
