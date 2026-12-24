// Replace one unresolved low cedar card with attached woody geometry
// and individual keeled needles, while respecting the existing tile cap.
import {addCedarShoot} from './cedar-shoot-mesh.js?v=20261224.2'
const {sin,cos,abs}=Math
export function realNeedleSite(p,length,path,floor){
 const d=abs(p[0]-path(p[2])),h=p[1]-floor(p[2])
 return p[2]>339&&p[2]<399&&d>2.8&&d<6.2&&h>.84&&h<2.45&&length>.79&&length<1.53
}
export function realNeedleSpray(m,{p,angle,length,rise,shade,seed},env){
 const {path,floor,limit,groundY}=env
 const valid=([x,y,z])=>y>groundY(x,z)+.06&&(abs(x-path(z))>limit(z)+.43||y>floor(z)+2.69)
 const at=t=>[p[0]+cos(angle)*length*t,p[1]+rise*t+.05*sin(t*Math.PI),p[2]+sin(angle)*length*t]
 const shaft=[at(0),at(.39),at(.73),at(.98)]
 if(!shaft.every(valid))return 0
 m.tube(shaft,[.013,.010,.006,.0028].map(x=>x*length),14,5,shade*.75,0,angle)
 let count=0
 for(const [t,a,s] of [[.25,angle-.89,length*1.24],[.51,angle+1.15,length*1.19]]){
  const origin=at(t)
  count+=addCedarShoot(m,origin,a,s,shade*.84,seed+Math.round(t*917),env)
 }
 const packet=m.pack()
 for(let i=0;i<packet.vertices.length;i+=10)if(!valid(packet.vertices.subarray(i,i+3)))return 0
 return count
}
