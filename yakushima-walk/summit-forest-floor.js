// The forest seen from Taikoiwa is not a meadow with a few isolated
// treetops. Fill only visible spaces between existing crowns. All rims
// are seated on the exact indexed DEM; retain the original silhouette,
// every original tree, river marks, and the rock at the observer.
import {END,floor} from './trail.js?v=7'
const COLS=768,ROWS=160,S=10,TAU=Math.PI*2,MAX=15600
const {sin,cos,hypot,min,max,atan2}=Math
const eye=floor(END)+1.56
function bracket(a,x){
 let lo=0,hi=a.length-1
 while(hi-lo>1){const mid=(lo+hi)>>1;if(x>=a[mid])lo=mid;else hi=mid}
 return lo
}
export function makeSummitFloorSampler({vertices:g,indices:f}){
 const angles=Array.from({length:COLS},(_,i)=>atan2(g[(20*COLS+i)*S],g[(20*COLS+i)*S+2]-END))
 const ranges=Array.from({length:ROWS},(_,j)=>hypot(g[j*COLS*S],g[j*COLS*S+2]-END))
 const forward=new Float32Array(ROWS*COLS),rear=new Float32Array(ROWS*COLS)
 for(let i=0;i<COLS;i++){
  let ahead=-Math.PI/2,behind=-Math.PI/2
  for(let j=0;j<ROWS;j++){
   const k=(j*COLS+i)*S,ang=atan2(g[k+1]-eye,ranges[j])
   forward[j*COLS+i]=ahead;ahead=max(ahead,ang)
  }
  for(let j=ROWS-1;j>=0;j--){
   const k=(j*COLS+i)*S,ang=atan2(g[k+1]-eye,ranges[j])
   rear[j*COLS+i]=behind;behind=max(behind,ang)
  }
 }
 const at=(x,z)=>{
  const d=hypot(x,z-END),a=atan2(x,z-END)
  if(d<ranges[0]||d>ranges.at(-1)||a<=angles[0]||a>=angles.at(-1))return null
  const i=bracket(angles,a),j=bracket(ranges,d)
  for(let k=max(0,j-1);k<=min(ROWS-2,j+1);k++)for(let t=0;t<2;t++){
   const q=(k*COLS+i)*6+t*3,A=f[q]*S,B=f[q+1]*S,C=f[q+2]*S
   const ux=g[B]-g[A],uz=g[B+2]-g[A+2],vx=g[C]-g[A],vz=g[C+2]-g[A+2]
   const det=ux*vz-uz*vx,dx=x-g[A],dz=z-g[A+2],u=(dx*vz-dz*vx)/det,v=(ux*dz-uz*dx)/det
   if(u<-.001||v<-.001||u+v>1.001)continue
   const m=h=>g[A+h]*(1-u-v)+g[B+h]*u+g[C+h]*v
   return {height:m(1),ny:m(4),nx:m(3),nz:m(5),river:m(7),alt:m(8),drain:m(9),i,j,d}
  }
  return null
 }
 const visible=(q,height)=>{
   const {i,j,d}=q
   if(j>=ROWS-6||i<3||i>=COLS-3)return false
   const view=atan2(height-eye,d)
   const front=min(forward[j*COLS+i],forward[j*COLS+i-2],forward[j*COLS+i+2])
   const back=min(rear[(j+4)*COLS+i],rear[(j+4)*COLS+i-2],rear[(j+4)*COLS+i+2])
   return view+.025>=front&&view+.020<back
 }
 return {at,visible}
}
export function fillVisibleSummitFloor(dem,original,rounded){
 const {at,visible}=makeSummitFloorSampler(dem)
 const grid=new Map(),step=3,key=(x,z)=>Math.floor(x/step)+':'+Math.floor(z/step)
 const store=(x,z,r)=>{const k=key(x,z);if(!grid.has(k))grid.set(k,[]);grid.get(k).push([x,z,r])}
 const overlap=(x,z,r,cut)=>{
   const a=Math.floor(x/step),b=Math.floor(z/step)
   for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++)for(const [px,pz,pr] of grid.get((a+i)+':'+(b+j))??[])
    if(hypot(px-x,pz-z)<cut*(pr+r))return true
   return false
 }
 const v=original.vertices
 for(let i=0;i<v.length/S;){
  let j=i+1;while(j<v.length/S&&v[j*S+8]!==1)j++
  const x=v[i*S],z=v[i*S+2],d=hypot(x,z-END)
  if(d>=25&&d<235){let r=.2;for(let k=i+1;k<j;k++)if(v[k*S+8]===0)r=max(r,hypot(x-v[k*S],z-v[k*S+2]));store(x,z,r)}
  i=j
 }
 const verts=[],faces=[],base=rounded.vertices.length/S
 let seed=920772
 const R=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
 const point=(x,y,z,nx,ny,nz,shade,level,id)=>{
  let len=hypot(nx,ny,nz)||1,i=base+verts.length/S
  verts.push(x,y,z,nx/len,ny/len,nz/len,48,shade,level,id)
  return i
 }
 const candidates=[]
 for(let z=END+22;z<END+220;z+=2.8)for(let x=-188;x<=188;x+=2.8){
  const px=x+(R()-.5)*2.4,pz=z+(R()-.5)*2.4,d=hypot(px,pz-END)
  if(d<35||d>219||Math.abs(atan2(px,pz-END))>1.35)continue
  const q=at(px,pz)
  if(!q||q.height>floor(END)-12||q.ny<.52||q.alt>.742||(q.river>.075&&Math.abs(q.drain)<17))continue
  const patch=.53+.24*sin(px*.075+pz*.052)+.21*cos(px*.053-pz*.061)
  if(patch<.18||R()>.58+.41*patch)continue
  const size=(1.05+.62*R())*(d>140?1.13:1),width=size*(.75+.49*R()),height=size*(.37+.36*R())
  if(overlap(px,pz,size,.66)||!visible(q,q.height+height))continue
  candidates.push({x:px,z:pz,q,d,size,width,height,sort:d+.58*d*R()+(1-patch)*21})
 }
 candidates.sort((a,b)=>a.sort-b.sort)
 for(const {x,z,q,d,size,width,height} of candidates){
  if(faces.length/3+21>MAX)break
  if(overlap(x,z,size,.66))continue
  const phase=R()*TAU,id=R(),shade=.88+.15*R(),sides=d<92?7:6,rims=[],shoulder=[]
  for(let j=0;j<sides;j++){
   const a=phase+(j+.29*(R()-.5))*TAU/sides,b=.86+.28*R(),dx=cos(a),dz=sin(a)
   const xx=x+size*b*dx,zz=z+width*b*dz,g=at(xx,zz)
   const t=.59+.13*sin(a*3.05+phase),yy=x+size*t*dx,ww=z+width*t*dz,h=at(yy,ww)
   if(!g||!h||g.height>floor(END)-9||(g.river>.08&&Math.abs(g.drain)<17)){rims.length=0;break}
   rims.push([xx,g.height-.105,zz,dx,.54,dz])
   shoulder.push([yy,h.height+height*(.63+.16*cos(a*2.7+phase)),ww,dx*.68,.86,dz*.68])
  }
  if(rims.length!==sides)continue
  const first=point(x,q.height+height,z,q.nx*.20,1,q.nz*.20,shade,1,id)
  const r=rims.map(p=>point(...p,shade,0,id))
  const s=d<92?shoulder.map(p=>point(...p,shade,.66,id)):null
  for(let j=0;j<sides;j++){
   const k=(j+1)%sides
   if(s){faces.push(first,s[k],s[j],s[j],r[k],r[j],s[k],r[k],s[j])}
   else faces.push(first,r[k],r[j])
  }
  store(x,z,size)
 }
 const vv=new Float32Array(rounded.vertices.length+verts.length),ff=new Uint32Array(rounded.indices.length+faces.length)
 vv.set(rounded.vertices);vv.set(verts,rounded.vertices.length);ff.set(rounded.indices);ff.set(faces,rounded.indices.length)
 return {vertices:vv,indices:ff}
}
