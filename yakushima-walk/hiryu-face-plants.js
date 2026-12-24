// Waterfall plants live on the actual dry granite shoulder. Select exposed
// triangles after the flume and shoulder are sculpted, never a free point
// in the gorge. All leaf vertices must remain above solid and water.
import {decodeEpiphyteFerns,placeEpiphyte} from './epiphyte-fern.js?v=20261224.1'
const {sin,cos,abs,hypot}=Math
const sub=(a,b)=>a.map((v,i)=>v-b[i])
const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x]
const unit=a=>{const p=hypot(...a)||1;return a.map(v=>v/p)}
export function hiryuFacePlants(m,first,last,solid,water,bankWater,{path,groundY,limit}){
 const v=m.v,f=m.f,candidates=[]
 let seed=241224
 const R=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const dry=(x,z,pad=.11)=>{
  for(const [a,b] of [[0,0],[pad,0],[-pad,0],[0,pad],[0,-pad]]){
   if(Number.isFinite(water(x+a,z+b)))return false
  }
  return true
 }
 for(let j=first;j<last;j+=3){
   const ids=[f[j]*10,f[j+1]*10,f[j+2]*10],kind=v[ids[0]+6]
   if(kind!==1&&kind!==26)continue
   const a=v.subarray(ids[0],ids[0]+3),b=v.subarray(ids[1],ids[1]+3),c=v.subarray(ids[2],ids[2]+3)
   const face=cross(sub(b,a),sub(c,a)),area=hypot(...face)*.5
   if(area<.012||area>1.85)continue
   const N=unit(face);if(N[1]<0)for(let k=0;k<3;k++)N[k]*=-1
   if(N[1]<.37||N[1]>.985||N[0]<-.45)continue
   const u=.22+R()*.30,w=.17+R()*.25
   const p=[0,1,2].map(k=>a[k]*(1-u-w)+b[k]*u+c[k]*w)
   const [x,y,z]=p,d=x-path(z),h=y-groundY(x,z)
   if(z<37.5||z>45.9||d>-2.4||d< -13.8||h<.22||y<bankWater(x,z)+.30||!dry(x,z,.27))continue
   if(abs(y-solid(x,z))>.031)continue
   // Favor cracks in the upper side, frame rather than cover the run.
   const growth=.66+.18*sin(z*5.38+x*2.27)+.16*cos(x*1.19-y*3.0)
   const scale=1.22+R()*.93
   candidates.push({p,N,scale,tilt:(R()-.5)*.73,variant:R()<.47?0:1,score:.14*abs(d+5.4)-.74*growth+.26*R()})
 }
 const data=decodeEpiphyteFerns(),picked=[],audit=[]
 candidates.sort((a,b)=>a.score-b.score)
 for(const q of candidates){
   if(picked.length>=16)break
   if(picked.some(o=>hypot(...sub(o.p,q.p))<.61))continue
   const plant=placeEpiphyte(data[q.variant],q,{path,groundY,limit})
   if(!plant)continue
   let clear=true
   for(let i=0;i<plant.vertices.length;i+=10){
     const [x,y,z,nx,ny,nz,kind]=plant.vertices.subarray(i,i+7)
     const rock=solid(x,z),river=bankWater(x,z)
     if((kind===58||kind===87)&&(y<rock+.003||!dry(x,z,.05)||y<river+.16)){clear=false;break}
   }
   if(!clear)continue
   picked.push(q);m.append(plant)
   audit.push({p:q.p,N:q.N,scale:q.scale,variant:q.variant,triangles:plant.indices.length/3})
 }
 return audit
}
