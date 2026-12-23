// Add one rounded/lobed shoulder on selected nearest visible crown fans.
// The terrain, original crown vertex array, distant crowns and original
// placement RNG remain completely untouched. Only the summit draw gains
// at most 3,600 triangles, after the actual DEM is ready.
import {END} from './trail.js?v=7'
const STRIDE=10,COLS=768,ROWS=160,EXTRA=3600
export function roundNearCrowns(dem,base){
 const ground=dem.vertices,faces=dem.indices,v=base.vertices,indices=base.indices
 const bearings=Array.from({length:COLS},(_,i)=>Math.atan2(ground[(20*COLS+i)*STRIDE],ground[(20*COLS+i)*STRIDE+2]-END))
 const ranges=Array.from({length:ROWS},(_,i)=>Math.hypot(ground[i*COLS*STRIDE],ground[i*COLS*STRIDE+2]-END))
 const between=(a,x)=>{
  let lo=0,hi=a.length-1
  while(hi-lo>1){const mid=(lo+hi)>>1;if(x>=a[mid])lo=mid;else hi=mid}
  return lo
 }
 const groundAt=(x,z)=>{
  const a=Math.atan2(x,z-END),d=Math.hypot(x,z-END),i=between(bearings,a),j=between(ranges,d)
  for(let k=Math.max(0,j-1);k<=Math.min(ROWS-2,j+1);k++)for(let q=0;q<2;q++){
   const f=(k*COLS+i)*6+q*3
   const a=faces[f]*STRIDE,b=faces[f+1]*STRIDE,c=faces[f+2]*STRIDE
   const x1=ground[b]-ground[a],z1=ground[b+2]-ground[a+2]
   const x2=ground[c]-ground[a],z2=ground[c+2]-ground[a+2]
   const dx=x-ground[a],dz=z-ground[a+2],det=x1*z2-x2*z1
   const u=(dx*z2-x2*dz)/det,w=(x1*dz-dx*z1)/det
   if(u>=-.001&&w>=-.001&&u+w<=1.001)return ground[a+1]*(1-u-w)+ground[b+1]*u+ground[c+1]*w
  }
  return NaN
 }
 const fanFaces=new Map()
 for(let i=0;i<indices.length;i+=3){
  const a=indices[i],b=indices[i+1],c=indices[i+2]
  if(v[a*STRIDE+8]===1&&v[b*STRIDE+8]===0&&v[c*STRIDE+8]===0){
   const list=fanFaces.get(a)??[];list.push(i);fanFaces.set(a,list)
  }
 }
 const candidates=[]
 for(let first=0;first<v.length/STRIDE;){
  let end=first+1
  while(end<v.length/STRIDE&&v[end*STRIDE+8]!==1)end++
  const x=v[first*STRIDE],z=v[first*STRIDE+2],d=Math.hypot(x,z-END),sides=end-first-1
  if(d>=25&&d<82&&sides>=5&&sides<=8&&fanFaces.get(first)?.length===sides){
   const y=v[first*STRIDE+1],h=y-groundAt(x,z)
   if(h>.19&&h<2.5)candidates.push({first,end,d,x,y,z,h})
  }
  first=end
 }
 candidates.sort((a,b)=>(a.d+4.2*Math.sin(a.x*.39+a.z*.48))-(b.d+4.2*Math.sin(b.x*.39+b.z*.48)))
 const extra=[],newFaces=[],changed=new Uint32Array(indices)
 for(const c of candidates){
  const {first,end,x,y,z,h}=c,sides=end-first-1
  if(newFaces.length/3+sides*2>EXTRA)break
  const part=[],baseTint=v[first*STRIDE+7],variant=v[first*STRIDE+9]
  for(let j=first+1;j<end;j++){
   const dx=v[j*STRIDE]-x,dz=v[j*STRIDE+2]-z,az=Math.atan2(dz,dx),r=.61+.09*Math.cos(3*az+variant*6.2)+.045*Math.sin(5*az)
   const px=x+dx*r,pz=z+dz*r,seat=groundAt(px,pz)
   const lift=h*(.68+.13*Math.sin(2*az+variant*5.2))
   const py=Math.min(y-.027,seat+lift)
   if(!Number.isFinite(py)||py-seat<.10){part.length=0;break}
   const nx=Math.cos(az)*.72,ny=.82,nz=Math.sin(az)*.72,len=Math.hypot(nx,ny,nz)
   part.push(px,py,pz,nx/len,ny/len,nz/len,48,baseTint,.65+.08*Math.cos(az*3.1+variant*6.2),variant)
  }
  if(part.length!==sides*STRIDE)continue
  const baseId=(v.length+extra.length)/STRIDE
  extra.push(...part)
  const shoulder=i=>baseId+i-first-1
  for(const i of fanFaces.get(first)){
   const b=indices[i+1],c=indices[i+2],nb=shoulder(b),nc=shoulder(c)
   changed[i+1]=nb;changed[i+2]=nc
   newFaces.push(nc,b,c,nb,b,nc)
  }
 }
 const vv=new Float32Array(v.length+extra.length),ff=new Uint32Array(indices.length+newFaces.length)
 vv.set(v);vv.set(extra,v.length);ff.set(changed);ff.set(newFaces,changed.length)
 return {vertices:vv,indices:ff}
}
