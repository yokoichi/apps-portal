import {smooth,mix} from './trail.js?v=7'
const norm=(a)=>{const n=Math.hypot(...a)||1;return a.map(x=>x/n)}
// A moss mat follows the same triangle heightfield the walker sees.
// On steep ground it is a shallow draped cushion, not a sphere resting
// only on its hidden uphill edge.
export function conformMossCushion(m,first,end,p,rx,ry,rz,ground){
 const [x,,z]=p,levels=[ground(x-rx*.85,z),ground(x+rx*.85,z),ground(x,z-rz*.85),ground(x,z+rz*.85)]
 const grade=(Math.max(...levels)-Math.min(...levels))/Math.max(.06,Math.max(rx,rz)*1.7)
 const weight=smooth(.43,1.13,grade)
 if(weight<.002)return weight
 for(let k=first*10;k<end*10;k+=10){
   const x=m.v[k],z=m.v[k+2],f=m.v[k+9],g=ground(x,z)
   const coat=f<=.10?-.024-.023*Math.max(0,-f):.009+ry*.72*smooth(.10,1.,f)
   let y=mix(m.v[k+1],g+coat,weight)
   if(f<.08)y=Math.min(y,g-.018*weight)
   m.v[k+1]=y
   const normal=norm([ground(x-.028,z)-ground(x+.028,z),.056,ground(x,z-.028)-ground(x,z+.028)])
   const old=Array.from(m.v.subarray(k+3,k+6)),blend=.65*weight*(.48+.52*Math.max(0,f))
   m.v.set(norm(old.map((v,i)=>mix(v,normal[i],blend))),k+3)
 }
 return weight
}
