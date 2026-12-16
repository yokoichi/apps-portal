// Near crowns for the Copernicus polar grid. Every clump starts inside
// one of the rendered triangles, not on the unprojected source elevation.
import {END,floor} from './trail.js?v=7'

const cols=768,budget=21980,stride=10
const top=floor(END)
export function summitCanopy(dem){
  const ground=dem.vertices,faces=dem.indices
  const vertices=new Float32Array(27000*stride),indices=new Uint32Array(budget*3)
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
  for(let clump=0;clump<470&&n+24<=indices.length;clump++){
    const column=384+(random()-.5)*(random()<.86?302:417)
    const row=8+17*Math.sqrt(random())
    const spread=2.7+random()*6.3
    const mass=.80+.85*random(),stand=.933+random()*.13
    const clusters=9+Math.floor(12*random())
    for(let tree=0;tree<clusters&&n+24<=indices.length;tree++){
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
      const size=mass*(.63+.59*random()),width=size*(.67+.58*random())
      const height=size*(.36+.39*random())
      const sides=5+Math.floor(random()*4),phase=6.2831853*random()
      tint=stand+random()*.09-.045
      variant=random()
      const first=used
      point(x,y+height,z,ground[a+3]*.51,1,ground[a+5]*.51,1)
      for(let k=0;k<sides;k++){
        const angle=phase+(k+(random()-.5)*.40)*6.2831853/sides
        const dx=Math.cos(angle),dz=Math.sin(angle),r=.75+.48*random()
        const px=x+size*r*dx,pz=z+width*r*dz
        point(px,support(px,pz,j)-.079,pz,dx,.34+.44*random(),dz,0)
      }
      for(let k=0;k<sides;k++)face(first,first+1+(k+1)%sides,first+1+k)
    }
  }
  return {vertices:vertices.slice(0,used*stride),indices:indices.slice(0,n)}
}
