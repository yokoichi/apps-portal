import {path,floor,smooth} from './trail.js?v=7'

const sun=[.433,.797,.421]
export const BEAM_AXIS=Object.freeze(sun.map(k=>k/Math.hypot(...sun)))
// z, trail-side offset, width, length, level above the approximate soil.
export const beamAnchors=Object.freeze([
  [37.4,-2.4,1.1,10.8,.26],
  [75.5,3.06,1.25,13.2,.13],
  [137.9,-1.72,.93,10.4,.24],
  [237.5,1.46,.78,11.2,.18],
  [276.1,-2.29,.87,12.5,.24],
  [291.7,-1.92,1.14,13.3,.16],
  [308.5,2.64,.91,10.3,.32],
  [356.9,-1.6,1.28,13.1,.20],
  [512.4,2.15,.93,10.2,.26]
].map(([z,d,r,len,h])=>Object.freeze([path(z)+d,floor(z)+h,z,r,len])))
function amount(p,a){
 const q=p.map((v,i)=>v-a[i])
 const len=a[4],r=a[3]
 const t=q[0]*BEAM_AXIS[0]+q[1]*BEAM_AXIS[1]+q[2]*BEAM_AXIS[2]
 if(t<0||t>len)return 0
 const radial=Math.hypot(...q.map((v,i)=>v-t*BEAM_AXIS[i]))/(r*(.78+.39*t/len))
 return (1-smooth(.17,.98,radial))*smooth(.10,2.9,t)*(1-smooth(len*.75,len,t))
}
export const beamAt=p=>Math.max(...beamAnchors.map(a=>amount(p,a)))
const f=x=>Number(x.toFixed(5)).toFixed(5)
export const beamPathGLSL=`
float canopyColumn(vec3 p,vec3 centre,float radius,float len){
  vec3 axis=normalize(vec3(.433,.797,.421));
  vec3 q=p-centre;
  float t=dot(q,axis);
  if(t<0.||t>len)return 0.;
  float rad=length(q-t*axis)/(radius*(.78+.39*t/len));
  return (1.-smoothstep(.17,.98,rad))*smoothstep(.10,2.9,t)*(1.-smoothstep(len*.75,len,t));
}
float beamAt(vec3 p){
  float s=0.;
  ${beamAnchors.map(([x,y,z,r,l])=>`if(abs(p.z-${f(z)})<${f(l*.52+r)})s=max(s,canopyColumn(p,vec3(${f(x)},${f(y)},${f(z)}),${f(r)},${f(l)}));`).join('\n  ')}
  return s;
}
`
