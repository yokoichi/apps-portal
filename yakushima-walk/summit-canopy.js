import {fillSteepSummitGaps} from './summit-slope-gaps.js?v=20261224.1'
import {summitCrownLobes} from './summit-lobe-clusters.js?v=20261224.1'
import {fillVisibleSummitFloor} from './summit-forest-floor.js?v=20261224.1'
import {roundNearCrowns} from './summit-crown-domes.js?v=20261224.1'
// Near crowns for the Copernicus polar grid. Every clump starts inside
// one of the rendered triangles, not on the unprojected source elevation.
import {END,floor} from './trail.js?v=7'

const cols=768,nearBudget=21980,budget=30800,shoulderBudget=2040,stride=10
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
  const horizon=new Float32Array(cols*160),looking=new Float32Array(cols*11)
  const eye=top+1.56
  for(let c=0;c<cols;c++){
    let angle=-Math.PI/2,front=-Math.PI/2
    for(let j=159;j>=0;j--){
      const k=(j*cols+c)*stride
      angle=Math.max(angle,Math.atan2(ground[k+1]-eye,Math.hypot(ground[k],ground[k+2]-END)))
      horizon[j*cols+c]=angle
    }
    // Approximate the visible surface for planting, not for rendering.
    // A raised crown can show over low terrain; a whole hill cannot.
    for(let j=0;j<11;j++){
      const k=(j*cols+c)*stride
      const d=Math.hypot(ground[k],ground[k+2]-END)
      const rise=Math.atan2(ground[k+1]-eye,d)
      looking[j*cols+c]=front
      front=Math.max(front,rise)
    }
  }
  const foregroundBudget=4930,roundingBudget=2140
  let frontFaces=0,roundedFaces=0
  let rimSeed=420581
  const rimRandom=()=>((rimSeed=(Math.imul(1664525,rimSeed)+1013904223)>>>0)/4294967296)
  // Spaced patches of low interlocking crowns make the exposed slope
  // continuous. Skip the backs of hills and go sparse over steeper scars.
  // They use part of the existing budget, not a new draw or landscape mesh.
  for(let group=0;group<254&&frontFaces+8<=foregroundBudget;group++){
    const col=384+(rimRandom()-.5)*(rimRandom()>.82?482:383)
    const row=4.45+4.8*rimRandom()**.94
    const width=.57+.45*rimRandom(),spread=.96+2.4*rimRandom()
    const crowns=13+Math.floor(16*rimRandom())
    for(let tree=0;tree<crowns&&frontFaces+8<=foregroundBudget;tree++){
      const az=rimRandom()*6.2831853,reach=Math.sqrt(rimRandom())*spread
      const i=Math.floor(col+Math.cos(az)*reach*35/(row+2)),j=Math.floor(row+Math.sin(az)*reach*.43)
      if(j<3||j>10)continue
      const f=(j*cols+i)*6+(rimRandom()>.5?3:0)
      const a=faces[f]*stride,b=faces[f+1]*stride,c=faces[f+2]*stride
      const t=Math.sqrt(rimRandom()),u=1-t,v=t*rimRandom(),w=t-v
      const x=ground[a]*u+ground[b]*v+ground[c]*w
      const y=ground[a+1]*u+ground[b+1]*v+ground[c+1]*w
      const z=ground[a+2]*u+ground[b+2]*v+ground[c+2]*w
      const d=Math.hypot(x,z-END),ny=ground[a+4]*u+ground[b+4]*v+ground[c+4]*w
      const creek=ground[a+7]*u+ground[b+7]*v+ground[c+7]*w
      const drain=ground[a+9]*u+ground[b+9]*v+ground[c+9]*w
      if(d<25||d>60||z<END+19||y>top-12||ny<.60||(creek>.09&&Math.abs(drain)<14))continue
      if(Math.atan2(y+1.3-eye,d)+.024<Math.min(looking[j*cols+i],looking[j*cols+i+4],looking[j*cols+i-4]))continue
      if(Math.atan2(y+1.4-eye,d)+.037>=horizon[(j+4)*cols+i])continue
      const size=width*(.67+.75*rimRandom()),broad=size*(.81+.46*rimRandom())
      const height=size*(.46+.43*rimRandom()),sides=6+Math.floor(2*rimRandom())
      const phase=rimRandom()*6.2831853,first=used
      tint=.91+.14*rimRandom();variant=rimRandom()
      const leanX=size*.11*Math.cos(phase),leanZ=size*.19*Math.sin(phase)
      const round=d<44.4&&roundedFaces+sides*2<=roundingBudget
        &&Math.sin(i*1.985+j*1.17+x*.277+z*.119)>.06
      point(x+leanX,y+height,z+leanZ,ground[a+3]*.45,1,ground[a+5]*.45,1)
      for(let k=0;k<sides;k++){
        const az=phase+(k+.31*(rimRandom()-.5))*6.2831853/sides
        const dx=Math.cos(az),dz=Math.sin(az),r=.84+.33*rimRandom()
        const px=x+r*size*dx,pz=z+r*broad*dz
        point(px,support(px,pz,j)-.105,pz,dx,.38+.39*rimRandom(),dz,0.)
        if(round){
          // Continue the crown well past its apex. Each shoulder is on
          // the same DEM slope, with lobes instead of symmetrical cones.
          const bulge=.55+.118*Math.cos(3*az+phase)+.052*Math.sin(5*az-k*.37)
          const wx=x+bulge*r*size*dx+leanX*.46,wz=z+bulge*r*broad*dz+leanZ*.46
          const swell=.76+.13*Math.sin(2*az+phase)*Math.cos(az*3.79)
          point(wx,support(wx,wz,j)+swell*height,wz,dx*.58,.79,dz*.58,swell)
        }
      }
      if(round){
        for(let k=0;k<sides;k++){
          const l=first+1+k*2,r=first+1+((k+1)%sides)*2
          face(first,r+1,l+1);face(l+1,r,l);face(r+1,r,l+1)
        }
        roundedFaces+=sides*2
      }else for(let k=0;k<sides;k++)face(first,first+1+(k+1)%sides,first+1+k)
      frontFaces+=sides
    }
  }
  const nearStart=used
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
  const nearEnd=used
  // Behind the near shoulders the canopy comes and goes in bands of
  // individual crowns, not an opaque mound or extra texture plane.
  // Sparser distant clusters intentionally leave rock ribs visible.
  for(let clump=0;clump<260&&n+18<=(budget-shoulderBudget)*3;clump++){
    const column=384+(random()-.5)*(random()<.78?344:552)
    const row=27+20*random()**1.19
    const spread=2.2+random()*5.8
    const stand=.79+random()*.29
    const scale=.67+random()*.61
    const clusters=7+Math.floor(11*random())
    for(let tree=0;tree<clusters&&n+18<=(budget-shoulderBudget)*3;tree++){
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
  // Keep short, loose groups on the side slopes the walker actually
  // sees when looking along the edge. Repurpose a small part of the
  // original triangle budget, rather than widening the whole forest.
  // A rear ridge envelope prevents these trees from tracing or changing
  // the existing summit skyline, even when the walker moves laterally.
  for(let clump=0;clump<146&&n+15<=indices.length;clump++){
    const side=clump%3===0?-1:1
    const azimuth=side*(.77+random()*.62)
    let c0=384
    while(bearings[c0]<azimuth)c0++
    while(bearings[c0-1]>azimuth)c0--
    const row=19+random()*25
    const broad=.79+.36*random(),stand=.83+.19*random()
    const clusters=5+Math.floor(9*random())
    for(let tree=0;tree<clusters&&n+15<=indices.length;tree++){
      const theta=random()*6.2831853,spread=Math.sqrt(random())*(2.8+4.0*broad)
      const col=Math.floor(c0+Math.cos(theta)*spread*31/(row+2))
      const j=Math.floor(row+Math.sin(theta)*spread*.37)
      if(j<18||j>45)continue
      const f=6*(j*cols+col)+(random()>.5?3:0)
      const a=faces[f]*stride,b=faces[f+1]*stride,c=faces[f+2]*stride
      const t=Math.sqrt(random()),u=1-t,v=random()*t,w=t-v
      const x=ground[a]*u+ground[b]*v+ground[c]*w
      const y=ground[a+1]*u+ground[b+1]*v+ground[c+1]*w
      const z=ground[a+2]*u+ground[b+2]*v+ground[c+2]*w
      const r=Math.hypot(x,z-END),ny=ground[a+4]*u+ground[b+4]*v+ground[c+4]*w
      const altitude=ground[a+8]*u+ground[b+8]*v+ground[c+8]*w
      const creek=ground[a+7]*u+ground[b+7]*v+ground[c+7]*w
      const drain=ground[a+9]*u+ground[b+9]*v+ground[c+9]*w
      if(r<102||r>267||ny<.46||altitude>.731||(creek>.08&&Math.abs(drain)<18))continue
      const size=broad*(.49+random()*.59),height=size*(.40+.28*random())
      const protectedAngle=Math.min(horizon[(j+5)*cols+col],horizon[(j+5)*cols+col-2],horizon[(j+5)*cols+col+2])
      if(Math.atan2(y+height-eye,r)+.034>=protectedAngle)continue
      const first=used,width=size*(.72+.55*random()),phase=6.2831853*random()
      tint=stand+.09*(random()-.50);variant=random()
      point(x,y+height,z,ground[a+3]*.41,1,ground[a+5]*.41,1)
      for(let k=0;k<5;k++){
        const angle=phase+(k+.28*(random()-.5))*6.2831853/5
        const dx=Math.cos(angle),dz=Math.sin(angle)
        const px=x+size*dx,pz=z+width*dz
        point(px,support(px,pz,j)-.095,pz,dx,.43+.36*random(),dz,0)
      }
      for(let k=0;k<5;k++)face(first,first+1+(k+1)%5,first+1+k)
    }
  }
  // Keep the original close rims and distant shoulders. A large share
  // of the near clumps used to place crowns directly on top of each
  // other, while adjacent visible hillsides stayed smooth. Spend those
  // duplicated triangles on the intervening slopes instead.
  const spacing=2.8,grid=new Map(),key=(x,z)=>Math.floor(x/spacing)+','+Math.floor(z/spacing)
  const occupancy=(x,z,radius,cutoff)=>{
    const sx=Math.floor(x/spacing),sz=Math.floor(z/spacing)
    let nearest=Infinity,overlap=false
    for(let dx=-3;dx<=3;dx++)for(let dz=-3;dz<=3;dz++){
      for(const p of grid.get((sx+dx)+','+(sz+dz))??[]){
        const d=Math.hypot(x-p.x,z-p.z)
        nearest=Math.min(nearest,d)
        overlap||=d<cutoff*(radius+p.radius)
      }
    }
    return {nearest,overlap}
  }
  const occupy=(x,z,radius)=>{
    const k=key(x,z);if(!grid.has(k))grid.set(k,[])
    grid.get(k).push({x,z,radius})
  }
  const map=new Int32Array(used).fill(-1)
  let count=0
  for(let first=0;first<used;){
    let end=first+1
    while(end<used&&vertices[end*stride+8]!==1)end++
    const x=vertices[first*stride],z=vertices[first*stride+2]
    let radius=0
    for(let i=first+1;i<end;i++)if(vertices[i*stride+8]===0)
      radius=Math.max(radius,Math.hypot(vertices[i*stride]-x,vertices[i*stride+2]-z))
    const d=Math.hypot(x,z-END),middle=first>=nearStart&&first<nearEnd&&d>=45
    if(!middle||!occupancy(x,z,radius,.47).overlap){
      if(first<nearEnd)occupy(x,z,radius)
      for(let i=first;i<end;i++)map[i]=count+i-first
      if(count!==first)vertices.copyWithin(count*stride,first*stride,end*stride)
      count+=end-first
    }
    first=end
  }
  let facesKept=0
  for(let i=0;i<n;i+=3)if(map[indices[i]]>=0){
    indices[facesKept++]=map[indices[i]];indices[facesKept++]=map[indices[i+1]];indices[facesKept++]=map[indices[i+2]]
  }
  n=facesKept;used=count
  // Use an independent deterministic sequence, so surviving authored
  // trees and the far silhouette have exactly their old coordinates.
  let gapSeed=781203
  const gapRandom=()=>((gapSeed=(Math.imul(1664525,gapSeed)+1013904223)>>>0)/4294967296)
  for(let attempt=0;attempt<36000&&n+36<=indices.length&&used+11<vertices.length/stride;attempt++){
    const i=384+Math.floor((gapRandom()-.5)*368)
    const j=9+Math.floor(gapRandom()*17)
    const f=(j*cols+i)*6+(gapRandom()>.5?3:0)
    const a=faces[f]*stride,b=faces[f+1]*stride,c=faces[f+2]*stride
    const t=Math.sqrt(gapRandom()),u=1-t,v=t*gapRandom(),w=t-v
    const x=ground[a]*u+ground[b]*v+ground[c]*w,y=ground[a+1]*u+ground[b+1]*v+ground[c+1]*w
    const z=ground[a+2]*u+ground[b+2]*v+ground[c+2]*w,d=Math.hypot(x,z-END)
    const ny=ground[a+4]*u+ground[b+4]*v+ground[c+4]*w
    const creek=ground[a+7]*u+ground[b+7]*v+ground[c+7]*w,drain=ground[a+9]*u+ground[b+9]*v+ground[c+9]*w
    if(d<46||d>143||z<END+10||y>top-12||ny<.54||(creek>.07&&Math.abs(drain)<16))continue
    const patch=.52+.21*Math.sin(x*.081+z*.032)+.22*Math.sin(z*.078-x*.043)
    if(patch<.28||gapRandom()>.55+.43*patch)continue
    const radius=.82+.52*gapRandom(),width=radius*(.72+.44*gapRandom()),height=radius*(.38+.34*gapRandom())
    const occ=occupancy(x,z,radius,.72)
    if(occ.overlap||occ.nearest>8.2||occ.nearest<2.03)continue
    const skyline=Math.min(horizon[(j+5)*cols+i],horizon[(j+5)*cols+i-2],horizon[(j+5)*cols+i+2])
    if(Math.atan2(y+height-eye,d)+.029>=skyline)continue
    const phase=gapRandom()*6.2831853,sides=6,first=used
    tint=.93+.105*gapRandom();variant=gapRandom()
    point(x+radius*.08*Math.cos(phase),y+height,z+width*.07*Math.sin(phase),ground[a+3]*.45,1,ground[a+5]*.45,1)
    const rims=[],shoulders=[]
    for(let k=0;k<sides;k++){
      const az=phase+(k+.26*(gapRandom()-.5))*6.2831853/sides,dx=Math.cos(az),dz=Math.sin(az)
      const rr=.83+.33*gapRandom(),px=x+radius*rr*dx,pz=z+width*rr*dz
      rims.push(used);point(px,support(px,pz,j)-.104,pz,dx,.44+.32*gapRandom(),dz,0)
      if(k%2===0){
        const bulge=.52+.11*Math.sin(az*3.3+phase),qx=x+radius*bulge*dx,qz=z+width*bulge*dz
        const lift=.65+.16*Math.cos(az*2.3+phase)
        shoulders.push(used);point(qx,support(qx,qz,j)+height*lift,qz,dx*.58,.82,dz*.58,lift)
      }else shoulders.push(-1)
    }
    for(let k=0;k<sides;k++){
      const l=rims[k],r=rims[(k+1)%sides],s=shoulders[k],t=shoulders[(k+1)%sides]
      if(s>=0){face(first,r,s);face(s,r,l)}
      else if(t>=0){face(first,t,l);face(t,r,l)}
      else face(first,r,l)
    }
    occupy(x,z,radius)
  }
  return {vertices:vertices.slice(0,used*stride),indices:indices.slice(0,n)}
}

export const summitCanopyDetail=dem=>{const original=summitCanopy(dem);return fillSteepSummitGaps(dem,summitCrownLobes(original,fillVisibleSummitFloor(dem,original,roundNearCrowns(dem,original))))}
