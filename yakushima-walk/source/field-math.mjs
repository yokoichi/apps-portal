// Private, deterministic source for the original river field. The field is
// baked once, not simulated in the visitor's browser.
const {abs,min,max,hypot,sqrt,ceil,floor,exp}=Math
const finite=Number.isFinite
const sat=x=>min(1,max(0,x))
const mix=(a,b,t)=>a+(b-a)*t
const bump=(a,b,v)=>{const x=sat((v-a)/(b-a));return x*x*(3-2*x)}
const substrate=new Set([0,1,8,18,20,23,26,28,30,31,36,41,42,43,44,45,47,52])
export function rasterizeWater(tile,geometry,wetKind=4){
  const {width,height,bounds:[x0,z0,x1,z1]}=tile
  const dx=(x1-x0)/(width-1),dz=(z1-z0)/(height-1)
  const n=width*height
  const level=new Float32Array(n).fill(-Infinity),ground=new Float32Array(n).fill(-Infinity)
  const normalY=new Float32Array(n),depth=new Float32Array(n)
  for(const [ax,ay,az,bx,by,bz,cx,cy,cz,k] of geometry){
    const target=k===wetKind?level:substrate.has(k)?ground:null
    if(!target)continue
    const loX=max(0,ceil((min(ax,bx,cx)-x0)/dx-1e-6)),hiX=min(width-1,floor((max(ax,bx,cx)-x0)/dx+1e-6))
    const loZ=max(0,ceil((min(az,bz,cz)-z0)/dz-1e-6)),hiZ=min(height-1,floor((max(az,bz,cz)-z0)/dz+1e-6))
    if(loX>hiX||loZ>hiZ)continue
    const tx=bx-ax,tz=bz-az,ux=cx-ax,uz=cz-az
    const det=tx*uz-tz*ux
    if(abs(det)<1e-9)continue
    const sy=by-ay,vy=cy-ay
    const crossX=sy*uz-tz*vy,crossZ=tx*vy-sy*ux
    const N=abs(det)/hypot(crossX,det,crossZ)
    for(let j=loZ;j<=hiZ;j++)for(let i=loX;i<=hiX;i++){
      const px=x0+dx*i-ax,pz=z0+dz*j-az
      const s=(px*uz-pz*ux)/det,t=(tx*pz-tz*px)/det
      if(s< -1e-5||t< -1e-5||s+t>1.00001)continue
      const y=ay+s*sy+t*vy,cell=j*width+i
      if(y<=target[cell])continue
      target[cell]=y
      if(k===wetKind)normalY[cell]=N
    }
  }
  for(let p=0;p<n;p++){
    if(!finite(level[p]))continue
    const bed=finite(ground[p])?ground[p]:level[p]-(wetKind===4?.78:.34)
    const amount=level[p]-bed
    // No moving-water cell on a dry head or beside the actual polygon.
    depth[p]=amount>(tile.name==='falls'?.0045:.017)?min(2.8,amount):0
  }
  return {width,height,depth,level,normalY,ground,dx,dz,x0,z0}
}

// A seeded shallow-water flux and local weighted divergence projection.
// Raster coordinates are world x/z, so a dry obstacle has exactly zero
// face flux, with no velocity through the silhouette. This is a steady
// field, not time-evolving erosion or a research-scale fluid solver.
export function projectCurrent({width,height,depth,level,normalY,dx,dz,x0=0,z0=0},driver,settings={}){
  const n=width*height
  const vx=new Float32Array(n),vz=new Float32Array(n),foam=new Float32Array(n)
  const desiredX=new Float32Array(n),desiredZ=new Float32Array(n)
  const ax=new Float32Array(n+height),az=new Float32Array(n+width)
  const wx=new Float32Array(n+height),wz=new Float32Array(n+width)
  const flowDiv=new Float32Array(n),damp=new Float32Array(n)
  const faceX=width+1
  const openX=!!settings.wrapX||!!settings.openX,openZ=!!settings.openZ
  const at=(i,j)=>j*width+i
  const dAt=(i,j)=>i<0||j<0||i>=width||j>=height?0:depth[at(i,j)]
  for(let j=0;j<height;j++)for(let i=0;i<width;i++){
    const p=at(i,j),depthHere=depth[p]
    if(!depthHere)continue
    const ny=normalY?.[p]||1
    const lh=i>0&&depth[p-1]?level[p-1]:level[p],rh=i+1<width&&depth[p+1]?level[p+1]:level[p]
    const bh=j>0&&depth[p-width]?level[p-width]:level[p],th=j+1<height&&depth[p+width]?level[p+width]:level[p]
    const [a,b]=driver(x0+i*dx,z0+j*dz,depthHere,ny,(rh-lh)/(2*dx),(th-bh)/(2*dz))
    const scale=.61+.39*bump(.02,.32,depthHere)
    desiredX[p]=a*scale;desiredZ[p]=b*scale
    damp[p]=bump(.02,.14,depthHere)
  }
  const mass=d=>.41+.59*bump(.016,.34,d)
  for(let j=0;j<height;j++)for(let i=0;i<=width;i++){
    const f=j*faceX+i,left=dAt(i-1,j),right=dAt(i,j)
    if(left&&right){
      wx[f]=mass(min(left,right));ax[f]=.5*(desiredX[at(i-1,j)]+desiredX[at(i,j)])*wx[f]
    }else if(openX&&(i<=0||i===width)){
      const cell=at(i===width?i-1:0,j),dep=depth[cell]
      if(dep){wx[f]=mass(dep);ax[f]=desiredX[cell]*wx[f]}
    }
  }
  for(let j=0;j<=height;j++)for(let i=0;i<width;i++){
    const f=at(i,j),below=dAt(i,j-1),above=dAt(i,j)
    if(below&&above){
      wz[f]=mass(min(below,above));az[f]=.5*(desiredZ[at(i,j-1)]+desiredZ[at(i,j)])*wz[f]
    }else if(openZ&&(j<=0||j===height)){
      const cell=at(i,j===height?j-1:0),dep=depth[cell]
      if(dep){wz[f]=mass(dep);az[f]=desiredZ[cell]*wz[f]}
    }
  }
  for(let j=0;j<height;j++)for(let i=0;i<width;i++){
    const p=at(i,j),s=j*faceX+i
    if(!depth[p])continue
    flowDiv[p]=(ax[s+1]-ax[s])/dx+(az[p+width]-az[p])/dz
  }
  let pressure=new Float32Array(n),next=new Float32Array(n)
  const invX=1/(dx*dx),invZ=1/(dz*dz)
  const passes=settings.passes??128
  for(let it=0;it<passes;it++){
    for(let j=0;j<height;j++)for(let i=0;i<width;i++){
      const p=at(i,j),s=j*faceX+i
      if(!depth[p])continue
      const wl=wx[s]*invX,wr=wx[s+1]*invX,wb=wz[p]*invZ,wt=wz[p+width]*invZ
      const sum=wl+wr+wb+wt
      if(!sum)continue
      const mean=((i>0?wl*pressure[p-1]:0)+(i+1<width?wr*pressure[p+1]:0)+
        (j>0?wb*pressure[p-width]:0)+(j+1<height?wt*pressure[p+width]:0)-flowDiv[p])/sum
      // A small decay removes the otherwise unconstrained pressure constant
      // in isolated shallow pockets, while keeping the orthogonal split.
      next[p]=mix(pressure[p],mean*.9987,.94)
    }
    ;[pressure,next]=[next,pressure]
  }
  for(let j=0;j<height;j++)for(let i=0;i<=width;i++){
    const f=j*faceX+i
    if(wx[f])ax[f]-=wx[f]*((i<width?pressure[at(i,j)]:0)-(i>0?pressure[at(i-1,j)]:0))/dx
  }
  for(let j=0;j<=height;j++)for(let i=0;i<width;i++){
    const f=at(i,j)
    if(wz[f])az[f]-=wz[f]*((j<height?pressure[at(i,j)]:0)-(j>0?pressure[at(i,j-1)]:0))/dz
  }
  const seed=new Float32Array(n)
  for(let j=0;j<height;j++)for(let i=0;i<width;i++){
    const p=at(i,j),s=j*faceX+i
    if(!depth[p])continue
    const ux=(ax[s]+ax[s+1])/max(.75,wx[s]+wx[s+1])
    const uz=(az[p]+az[p+width])/max(.75,wz[p]+wz[p+width])
    const len=hypot(ux,uz),speed=min(2.55,len)
    const factor=len?speed/len:0
    vx[p]=ux*factor;vz[p]=uz*factor
    // Water which first encounters a solid head gets aerated; this seed
    // is then advected below with the very same solved directions.
    const v=hypot(desiredX[p],desiredZ[p])||1
    const cx=desiredX[p]/v,cz=desiredZ[p]/v
    const follow=(a,b)=>[
      min(width-1,max(0,Math.round(i+cx*a-b*cz))),
      min(height-1,max(0,Math.round(j+cz*a+b*cx)))
    ]
    const obstacle=follow(1.65,0),back=follow(-1.55,0),sideA=follow(.38,-1.42),sideB=follow(.38,1.42)
    const incidence=dAt(...obstacle)===0?1:0
    const exit=dAt(...back)===0?1:0
    const oneSide=(dAt(...sideA)===0)!==(dAt(...sideB)===0)?1:0
    const shear=hypot(ux-desiredX[p],uz-desiredZ[p])
    const roughSlope=normalY?1-normalY[p]:0
    const step=level[at(...obstacle)],slope=finite(step)?(level[p]-step)/max(dx,dz):0
    seed[p]=damp[p]*sat(.14*bump(.15, .94,shear)+
     v*(.21*incidence+.34*exit+.19*oneSide)+.56*bump(.08,.55,roughSlope)+.31*bump(.13,.78,slope))
  }
  let bubbles=seed.slice(),swap=new Float32Array(n)
  function lerpAt(x,z,field){
    const a=max(0,min(width-1,x)),b=max(0,min(height-1,z)),i=floor(a),j=floor(b)
    return mix(mix(field[at(i,j)],field[at(min(i+1,width-1),j)],a-i),
      mix(field[at(i,min(j+1,height-1))],field[at(min(i+1,width-1),min(j+1,height-1))],a-i),b-j)
  }
  for(let k=0;k<18;k++){
    for(let j=0;j<height;j++)for(let i=0;i<width;i++){
      const p=at(i,j)
      if(!depth[p])continue
      const delayed=lerpAt(i-vx[p]*.108/dx,j-vz[p]*.108/dz,bubbles)
      swap[p]=max(seed[p],delayed*(.858+.056*bump(.25,1.15,hypot(vx[p],vz[p]))))
    }
    ;[bubbles,swap]=[swap,bubbles]
  }
  foam.set(bubbles)
  return {vx,vz,foam,flowDiv}
}
