// Specific visible old-growth trunks gain the contorted S-profile
// and rounded bearing around the main fork of humid mixed woodland.
// Preserve their original planted roots and every branch attachment.
import {path,floor,limit} from './trail.js?v=7'
const {sin,cos,abs,max,min}=Math
export const heroGroveSite=z=>z>284&&z<318
export function heroGroveAxis(axis,p,z,height){
 if(!heroGroveSite(z))return axis
 const side=Math.sign(p[0]-path(p[2])),s=sin(z*.712),a=height*.067
 return axis.map((q,i)=>{
  if(i<3)return q
  // Main trunk leans into the light at the lower fork, then twists
  // back before its upper shoots diverge; never merely a straight pole.
  const dx=[0,0,0,-.92,.53,-.36,.28][i]*a*side
  const dz=[0,0,0,.47,-.73,.53,.32][i]*a*(.69+.31*s)
  const r=[q[0]+dx,q[1],q[2]+dz],clear=limit(r[2])+.88
  if(r[1]<floor(r[2])+3.45&&abs(r[0]-path(r[2]))<clear)r[0]=path(r[2])+side*clear
  return r
 })
}
export function roundedHeroBole(axis,width,phase){
 const points=[],radii=[]
 for(let i=0;i<axis.length-1;i++){
  points.push(axis[i]);radii.push(width[i])
  if(i===0)continue
  const a=axis[max(0,i-1)],b=axis[i],c=axis[i+1],d=axis[min(axis.length-1,i+2)]
  // A constrained cubic midpoint follows natural changing bend and
  // keeps both exact endpoints. No new tangent basis is reset.
  const mid=b.map((v,k)=>(v+c[k])*.5+((v+c[k])-(a[k]+d[k]))*.049)
  const r=(width[i]+width[i+1])*.5*(1+.085*sin(phase+i*1.79))
  if(i===1)mid[1]=(b[1]+c[1])*.5
  const side=Math.sign(b[0]-path(b[2]))
  if(mid[1]<floor(mid[2])+2.55&&abs(mid[0]-path(mid[2]))<limit(mid[2])+r+.33)
    mid[0]=path(mid[2])+side*(limit(mid[2])+r+.33)
  points.push(mid);radii.push(r)
 }
 points.push(axis.at(-1));radii.push(width.at(-1))
 return {points,radii}
}
