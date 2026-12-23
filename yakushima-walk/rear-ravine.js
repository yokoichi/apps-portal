// Distant cedars on the actual outer gorge terrain. Plant only the two
// player-visible hillside strips, beyond the existing near/mid side
// trees, and submit them via the same conservative bounds. No shadows
// or LOD geometries in the close walking corridor or summit.
import {path} from './trail.js?v=7'
import {Mesh,SPAN,STRIDE,groundY,wetBank,random} from './world.js?v=20261221.2'
const {abs,cos,sin,hypot,min,max,PI}=Math
export const rearRavineSite=(z,d)=>z>27&&z<112&&abs(d)>26.0&&abs(d)<41.0
const shift=([x,y,z],a,l,h)=>[x+cos(a)*l,y+h,z+sin(a)*l]
const lerp=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t)
const empty=()=>({vertices:new Float32Array(0),indices:new Uint32Array(0)})
export function rearRavineTile(tile,side,stems=[]){
 const start=tile*SPAN
 if(start+SPAN<27||start>=112)return null
 const seed=(tile*615713)^(side>0?281571:194611),R=random(seed),trees=[],m=new Mesh(seed,1400)
 for(let j=0;j<20;j++){
  const z=start+SPAN*(j+.20+.66*R())/20
  const band=j%3===0?0:j%3===1?1:2
  const d=side*(26.1+band*4.54+R()*4.2+.45*sin(z*.47)),x=path(z)+d
  const r=.19+.27*R(),h=11.1+6.4*R(),a=R()*2*PI
  if(!rearRavineSite(z,d)||wetBank(d,z,1.2))continue
  if(stems.some(([sx,sz,sr])=>hypot(sx-x,sz-z)<1.5+sr+r)||trees.some(t=>hypot(t.x-x,t.z-z)<1.7+t.r+r))continue
  const y=min(groundY(x,z),groundY(x-r,z),groundY(x+r,z),groundY(x,z-r),groundY(x,z+r))-.12
  const p=[x,y,z],lean=h*(.025+.09*R()),q=shift(p,a,lean*.26,h*.39),c=shift(p,a+.21,lean*.7,h*.76),tip=shift(p,a-.25,lean,h)
  const light=.77+.20*R()
  m.tube([p,q,c,tip],[r*1.16,r*.80,r*.36,.019],2,4,light,0,a,true)
  for(let k=0;k<7;k++){
   const t=.13+.81*k/6,from=lerp(c,tip,t*.71)
   // Staggered, steep alternating foliage fans create an irregular
   // living silhouette; right and left both retain imperfect gaps.
   const direction=a+k*2.399963,run=h*(.125+.07*R())*(1-.34*t)
   const rise=run*(k%3===0?-.38:k%3===1?.63:.27)
   m.spray(from,direction,run,run*(.80+.24*R()),rise,k%4===0?40:25,light*(.90+.20*R()))
  }
  // Two lower visible boughs prevent a uniform top-heavy pole at distance.
  for(let k=0;k<2;k++){
   const from=lerp(q,c,.36+.43*k),a0=a+1.4+k*2.7,run=h*(.143+.062*R())
   const end=shift(from,a0,run*.47,run*.09)
   m.tube([from,end],[r*.19,.011],14,4,light,0,a0)
   m.spray(end,a0,run*.91,run*.71,run*(.11-.25*k),25,light)
  }
  trees.push({x,y,z,r})
 }
 if(trees.length<3)return null
 const mesh=m.pack(),lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity]
 for(let j=0;j<mesh.vertices.length;j+=STRIDE)for(let k=0;k<3;k++){
  lo[k]=min(lo[k],mesh.vertices[j+k]);hi[k]=max(hi[k],mesh.vertices[j+k])
 }
 const bounds=lo.map((x,i)=>(x+hi[i])*.5).concat(lo.map((x,i)=>(hi[i]-x)*.5+.66))
 return {...mesh,bounds,trees,shadow:empty()}
}
