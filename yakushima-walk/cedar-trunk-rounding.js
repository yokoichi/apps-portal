// More actual rounded cross-sections on a handful of close, mature
// trunks; retain all original branch and root attachment centerlines.
import {limit} from './trail.js?v=7'
const visibleBole=z=>(z>16&&z<47)||(z>230&&z<268)
export const cedarTrunkSite=(z,d,r,sides,knots)=>visibleBole(z)&&d>Math.max(2.1,r*1.22+limit(z)+.33)&&d<5.8&&r>.55&&sides===16&&knots>=6
const mix=(a,b,t)=>a+(b-a)*t
export function cedarTrunkRefine(points,radii,sides,phase){
 const result=[],widths=[]
 for(let i=0;i<points.length-1;i++){
   result.push(points[i]);widths.push(radii[i])
   if(i===0||i>=points.length-2)continue
   const a=points[i],b=points[i+1],r=(radii[i]+radii[i+1])*.5
   const q=a.map((v,k)=>mix(v,b[k],.5))
   const flex=r*.055
   q[0]+=flex*Math.sin(phase+i*1.98)
   q[2]+=flex*Math.cos(phase*.82+i*2.16)
   result.push(q);widths.push(r*(.96+.045*Math.sin(phase+i*2.22)))
 }
 result.push(points.at(-1));widths.push(radii.at(-1))
 return {points:result,radii:widths,sides:sides+8}
}
