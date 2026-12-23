"""Original 3D volume evergreen crown projection for the Yakushima field walk.
Broad, gently serrated waxy blades and woody petioles inspired by Japanese
evergreen vegetation, no borrowed photo or geometry. Orthographic bake
stores pixel coverage and optical tissue in the existing atlas layout.
"""
import sys,json,base64,math,argparse
from pathlib import Path
import numpy as np
from PIL import Image
p=argparse.ArgumentParser();p.add_argument('--out',type=Path,required=True);p.add_argument('--proof',type=Path,required=True);a=p.parse_args()
a.out.mkdir(parents=True,exist_ok=True);a.proof.mkdir(parents=True,exist_ok=True)
R=np.random.default_rng(601892)
v=[];f=[];inks=[];species=[]
def norm(x):return x/(np.linalg.norm(x)+1e-12)
def add_mesh(points,faces,tissue,kind):
    i=len(v);v.extend(points)
    for face in faces:f.append(tuple(i+j for j in face));inks.append(tissue);species.append(kind)
def curve(a,b,c,t):return (1-t)**2*a+2*(1-t)*t*b+t*t*c
def spine(t):return np.array([.5+.028*math.sin(t*4.8)-.016*t,.021+.938*t,.031*math.sin(t*7.5)])
def tube(points,radii):
    verts=[];faces=[]
    for j,p in enumerate(points):
        d=norm(points[min(len(points)-1,j+1)]-points[max(0,j-1)])
        u=norm(np.cross(d,[0,0,1]));w=norm(np.cross(d,u))
        for k in range(5):
            th=k*math.tau/5;verts.append(p+radii[j]*(u*math.cos(th)+w*math.sin(th)))
            if j:
                x=(j-1)*5+k;y=(j-1)*5+(k+1)%5
                faces.extend(((x,y,y+5),(x,y+5,x+5)))
    add_mesh(verts,faces,51,0)
def blade(root,direction,length,width,roll,seed,tone):
    d=norm(direction);u=norm(np.cross(d,[0,0,1]));w=norm(np.cross(d,u))
    up=u*math.sin(roll)+w*math.cos(roll);side=u*math.cos(roll)-w*math.sin(roll)
    start=root+d*length*.10
    tube([root,start],[width*.07,width*.05])
    pts=[];fs=[]
    for j in range(6):
        t=j/5
        crest=start+d*length*t+side*width*.14*math.sin(t*4.6+seed)*math.sin(math.pi*t)+up*length*(.14*math.sin(math.pi*t)-.12*t**3)
        profile=max(.012,math.sin(math.pi*t)**.82)*(1.04-.24*t)
        for k in [-1,0,1]:
            serr=1+.075*math.sin(j*2.8+k*seed)*abs(k)
            pts.append(crest+side*(k*width*profile*serr)+up*(width*profile*(.22*(1-k*k)-.10*abs(k))))
        if j:
            for k in range(2):
                i=(j-1)*3+k
                fs.extend(((i,i+1,i+4),(i,i+4,i+3)))
    add_mesh(pts,fs,tone,1)
    # The same vein is part of the 3D leaf surface, a short narrow ridge
    # with lower optical transmission than the thinner lamina.
    vec=[];vf=[]
    for j in range(5):
        q=np.asarray(pts[j*3+1])+up*width*.016
        g=max(.0003,width*(.045-.006*j))
        vec.extend([q-side*g,q+side*g])
        if j:
            i=j*2;vf.extend(((i-2,i-1,i),(i-1,i+1,i)))
    add_mesh(vec,vf,100,1)
def spray(a,b,c,scale,side):
    tube([curve(a,b,c,i/4) for i in range(5)],[.0028*scale*(1-.83*i/4) for i in range(5)])
    for j in range(10):
        t=(j+.47)/10
        q=curve(a,b,c,t)
        s=-1 if j%2==0 else 1
        d=np.array([side*(.55+.45*R.random()),s*(.58+.52*R.random()),.50*(R.random()-.5)])
        L=scale*(.060+.046*R.random())*(1-.27*t)
        width=L*(.25+.12*R.random())
        blade(q,d,L,width,(R.random()-.5)*1.15,R.random()*math.tau,168+int(66*R.random()))
tube([spine(i/36) for i in range(37)],[.0073*(1-.88*i/36) for i in range(37)])
# A full bough has several secondary sprays around the branch, including
# behind the frontal projection. The irregular edge is built from real
# curved leaves, not a painted oval silhouette.
for j in range(19):
    t=.044+j*.047+(R.random()-.5)*.030
    s=-1 if j%4 in [1,2] else 1
    a0=spine(t);dx=s*(.21+.23*R.random())*(.48+.52*math.sin(math.pi*t)**.75)*(1-.36*t**4)
    b=a0+np.array([dx*.56,.022+.036*R.random(),.088*math.sin(j*2.39)])
    c=a0+np.array([dx,.095+.079*R.random(),.092*math.cos(j*2.41)])
    spray(a0,b,c,1.06+.24*R.random(),s)
    for k in range(4):
        q=curve(a0,b,c,.15+k*.21+.10*R.random());si=-1 if k%2==1 else 1
        b2=q+np.array([dx*.13,si*.031,.056*math.sin(j+k*3)])
        c2=q+np.array([dx*(.15+.23*R.random()),si*(.066+.042*R.random()),.084*math.cos(j*2.1+k)])
        spray(q,b2,c2,.80+.27*R.random(),s)
    # Distant boughs retain a second thin twig offset through depth.
    if j%3==0:
        e=a0+np.array([dx*.46,-.012,.125])
        tip=a0+np.array([dx*.77,.077,-.068])
        spray(a0,e,tip,.91,s)
# Same supersampled software orthographic projection used in the sugi bake.
S=256;HI=S*3;Z=np.full((HI,HI),-1e4,dtype=np.float32);T=np.zeros((HI,HI),np.uint8)
P=np.array(v,dtype=np.float32);P[:,:2]=(P[:,:2]*.88+.06)*(HI-12)+6
for face,tone in zip(f,inks):
    a0,b,c=P[list(face)]
    lo=np.maximum(np.floor(np.min([a0[:2],b[:2],c[:2]],axis=0)).astype(int),0)
    hi=np.minimum(np.ceil(np.max([a0[:2],b[:2],c[:2]],axis=0)).astype(int),HI-1)
    if np.any(hi<lo):continue
    ab=b-a0;ac=c-a0;det=ab[0]*ac[1]-ab[1]*ac[0]
    if abs(det)<1e-5:continue
    Y,X=np.ogrid[lo[1]:hi[1]+1,lo[0]:hi[0]+1];X=X+.5-a0[0];Y=Y+.5-a0[1]
    u=(X*ac[1]-Y*ac[0])/det;w=(Y*ab[0]-X*ab[1])/det
    d=a0[2]+u*ab[2]+w*ac[2];sl=(slice(lo[1],hi[1]+1),slice(lo[0],hi[0]+1))
    mask=(u>=0)&(w>=0)&(u+w<=1)&(d>Z[sl]);Z[sl][mask]=d[mask];T[sl][mask]=tone
area=(T>0).reshape(S,3,S,3).sum(axis=(1,3))
tissue=T.astype(np.float32).reshape(S,3,S,3).sum(axis=(1,3))/np.maximum(area,1)
rgba=np.zeros((S,S,4),np.uint8);rgba[:,:,:2]=255;rgba[:,:,2]=tissue.astype(np.uint8);rgba[:,:,3]=(area*255/9).astype(np.uint8)
packed=(((rgba[:,:,3].astype(np.uint16)+8)//17)<<4)|((rgba[:,:,2].astype(np.uint16)+8)//17);packed[area==0]=0
flat=packed.astype(np.uint8).ravel().tolist();rle=bytearray();i=0
while i<len(flat):
    k=1
    while i+k<len(flat) and flat[i+k]==flat[i] and k<255:k+=1
    rle.extend((k,flat[i]));i+=k
encoded=base64.b64encode(rle).decode()
record={'verts':len(v),'triangles':len(f),'coverage':float((area>=4).mean()),'area':float(area.mean()/9),'encoded':len(encoded)}
(a.proof/'crown-cluster-report.json').write_text(json.dumps(record,indent=2));print(json.dumps(record))
Image.fromarray(rgba).save(a.proof/'crown-cluster-atlas.png')
np.savez_compressed(a.proof/'crown-cluster-editable.npz',verts=np.asarray(v,dtype=np.float32),faces=np.asarray(f,dtype=np.int32),kind=np.asarray(species,dtype=np.uint8))
Image.fromarray(rgba).save(a.out/'ravine-crown-cluster.webp',lossless=True,method=6)
