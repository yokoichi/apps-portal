// Near crowns for the Copernicus polar grid. Every clump starts inside
// one of the rendered triangles, not on the unprojected source elevation.
import {END,floor} from './trail.js?v=7'

const cols=768,nearBudget=21980,budget=30800,stride=10
const top=floor(END)
export function summitCanopy(dem){
  const ground=dem.vertices,faces=dem.indices
  const vertices=new Float32Array(37000*stride),indices=new Uint32Array(budget*3)
  let state=121570,used=0,n=0
  const random=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296)
  let tint=1,variant=0
  function point(x,y,z,nx,ny,nz,t){
    const i=used++*stride,k=1/Math.sqrt(nx*nx+ny*ny+nz*nz)
    vertices[i]=x;vertices[i+1]=y;vertices[i+2]=z
    vertices[i+3]=nx*k;vertices[i+4]=ny*k;vertices[i+5]=nz*k
    vertices[i+6]=48;vertices[i+7]=tint;vertices[i+8]=t;vertices[i+9]=variant
  }
  function face(a,b,c){
    indices[n++]=a;indices[n++]=b;indices[n++]=c
  }
  // Sample each rim against the same indexed plane as the visible slope.
  // Pulling the whole perimeter into the ground leaves no levitating edges.
  const bearings=new Float64Array(cols)
  for(let i=0;i<cols;i++)bearings[i]=Math.atan2(ground[(20*cols+i)*stride],ground[(20*cols+i)*stride+2]-END)
  function support(x,z,row){
    const a=Math.atan2(x,z-END)
    let lo=0,hi=cols-1
    while(hi-lo>1){
      const mid=(lo+hi)>>1
      if(bearings[mid]>a)hi=mid
      else lo=mid
    }
    for(let k=0;k<3;k++){
      const j=row+(k===0?0:k===1?-1:1)
      let f=(j*cols+lo)*6
      for(let q=0;q<2;q++,f+=3){
        const a=faces[f]*stride,b=faces[f+1]*stride,c=faces[f+2]*stride
        const ux=ground[b]-ground[a],uz=ground[b+2]-ground[a+2]
        const vx=ground[c]-ground[a],vz=ground[c+2]-ground[a+2]
        const dx=x-ground[a],dz=z-ground[a+2],det=ux*vz-vx*uz
        const u=(dx*vz-dz*vx)/det,v=(dz*ux-dx*uz)/det
        if(u>=-.001&&v>=-.001&&u+v<=1.001){
          return ground[a+1]*(1-u-v)+ground[b+1]*u+ground[c+1]*v
        }
      }
    }
    throw Error('No support under crown')
  }
  // Alternating groups of wind-shaped large crowns and younger understory
  // give the near slopes discontinuous rims. Leave occasional open gullies.
  for(let clump=0;clump<445&&n+81<=nearBudget*3;clump++){
    const column=384+(random()-.5)*(random()<.86?302:417)
    const row=8+17*Math.sqrt(random())
    const spread=2.7+random()*6.3
    const mass=.80+.85*random(),stand=.933+random()*.13
    const clusters=9+Math.floor(12*random())
    for(let tree=0;tree<clusters&&n+81<=nearBudget*3;tree++){
      const theta=random()*6.2831853,reach=Math.sqrt(random())*spread
      const i=Math.floor(column+Math.cos(theta)*reach*38/(row+2))
      const j=Math.floor(row+Math.sin(theta)*reach*.21)
      if(j<8||j>25)continue
      const f=6*(j*cols+i)+(random()>.5?3:0)
      const a=faces[f]*stride,b=faces[f+1]*stride,c=faces[f+2]*stride
      // Uniform area sampling in the selected terrain triangle.
      const t=Math.sqrt(random()),u=1-t,v=random()*t,w=t-v
      const x=ground[a]*u+ground[b]*v+ground[c]*w
      const y=ground[a+1]*u+ground[b+1]*v+ground[c+1]*w
      const z=ground[a+2]*u+ground[b+2]*v+ground[c+2]*w
      const d=Math.hypot(x,z-END)
      if(d<45||d>145||z<END+8||y>top-11||ground[a+4]<.52)continue
      const size=mass*(.55+.69*random()),width=size*(.63+.72*random())
      const height=size*(.35+.46*random())
      const sides=5+Math.floor(random()*4),phase=6.2831853*random()
      tint=stand+random()*.09-.045
      variant=random()
      const first=used
      const centerLean=.21*Math.sin(phase)
      const broad=variant>.26
      point(x+size*centerLean,y+height,z+width*.10*Math.cos(phase),ground[a+3]*.51,1,ground[a+5]*.51,1)
      for(let k=0;k<sides;k++){
        const angle=phase+(k+(random()-.5)*.53)*6.2831853/sides
        const dx=Math.cos(angle),dz=Math.sin(angle),r=.71+.59*random()
        const px=x+size*r*dx,pz=z+width*r*dz
        point(px,support(px,pz,j)-.105,pz,dx,.27+.40*random(),dz,0)
        if(broad){
          // Asymmetric shoulders of the larger crowns leave a
          // discontinuous edge instead of the earlier conical mounds.
          const hand=.52+.21*Math.sin(k*1.28+phase)+.12*random()
          const wx=x+size*hand*dx+size*centerLean*.47,wz=z+width*hand*dz
          const gy=support(wx,wz,j)
          const step=(.64+.17*Math.sin(k*1.78-phase))*height
          point(wx,gy+step,wz,dx*.51,.69+.31*random(),dz*.52,.64+.30*variant)
        }
      }
      if(broad)for(let k=0;k<sides;k++){
        const ll=first+1+k*2,rr=first+1+2*((k+1)%sides)
        face(first,rr+1,ll+1)
        face(ll+1,rr, ll)
        face(rr+1,rr,ll+1)
      }
      else for(let k=0;k<sides;k++)face(first,first+1+(k+1)%sides,first+1+k)
    }
  }
  // Behind the near shoulders the canopy comes and goes in bands of
  // individual crowns, not an opaque mound or extra texture plane.
  // Sparser distant clusters intentionally leave rock ribs visible.
  for(let clump=0;clump<260&&n+18<=indices.length;clump++){
    const column=384+(random()-.5)*(random()<.78?344:552)
    const row=27+20*random()**1.19
    const spread=2.2+random()*5.8
    const stand=.79+random()*.29
    const scale=.67+random()*.61
    const clusters=7+Math.floor(11*random())
    for(let tree=0;tree<clusters&&n+18<=indices.length;tree++){
      const a=random()*6.2831853,r=Math.sqrt(random())*spread
      const i=Math.floor(column+Math.cos(a)*r*31/(row+2))
      const j=Math.floor(row+Math.sin(a)*r*.32)
      if(j<27||j>47)continue
      const f=6*(j*cols+i)+(random()>.5?3:0)
      const u0=faces[f]*stride,u1=faces[f+1]*stride,u2=faces[f+2]*stride
      const t=Math.sqrt(random()),u=1-t,v=random()*t,w=t-v
      const x=ground[u0]*u+ground[u1]*v+ground[u2]*w
      const y=ground[u0+1]*u+ground[u1+1]*v+ground[u2+1]*w
      const z=ground[u0+2]*u+ground[u1+2]*v+ground[u2+2]*w
      const d=Math.hypot(x,z-END)
      const ny=u*ground[u0+4]+v*ground[u1+4]+w*ground[u2+4]
      const drain=u*ground[u0+9]+v*ground[u1+9]+w*ground[u2+9]
      const river=u*ground[u0+7]+v*ground[u1+7]+w*ground[u2+7]
      if(d<155||d>293||y>top-6||ny<.49||(river>.10&&Math.abs(drain)<17.))continue
      const size=scale*(.73+.69*random()),width=size*(.75+.43*random())
      const phase=6.2831853*random(),height=size*(.33+.53*random())
      const sides=6
      tint=stand+.061*(random()-.50);variant=random()
      const first=used
      point(x,y+height,z,ground[u0+3]*.45,1,ground[u0+5]*.45,1)
      for(let k=0;k<sides;k++){
        const angle=phase+(k+.28*(random()-.5))*6.2831853/sides
        const dx=Math.cos(angle),dz=Math.sin(angle)
        const px=x+size*dx,pz=z+width*dz
        point(px,support(px,pz,j)-.095,pz,dx,.44+.38*random(),dz,0)
      }
      for(let k=0;k<sides;k++)face(first,first+1+(k+1)%sides,first+1+k)
    }
  }
  return {vertices:vertices.slice(0,used*stride),indices:indices.slice(0,n)}
}
