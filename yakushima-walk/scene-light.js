// Stable openings in the uneven canopy, positioned on the walking scene.
// Used by world-space bounce and shaft rendering, never by the camera path.
import {path} from './trail.js?v=7'
export const openings=Object.freeze([
  [33.7,-2.55,3.8,6.7,.72],
  [69.1,2.45,3.3,7.1,.68],
  [101.2,-.8,3.8,7.3,.60],
  [134.4,.4,7.0,5.1,.77],
  [184.9,1.45,3.4,6.5,.62],
  [237.8,-.1,4.0,6.7,.52],
  [277.7,2.9,3.4,5.0,.61],
  [288.8,-2.8,4.9,5.5,.79],
  [306.9,2.0,4.2,6.7,.68],
  [350.1,-2.5,5.2,7.5,.61],
  [407.8,.55,5.1,7.5,.64],
  [474.1,-3.0,4.1,8.5,.61],
  [521.6,2.5,4.8,6.8,.70]
].map(([z,d,rx,rz,k])=>Object.freeze([path(z)+d,z,rx,rz,k])))
export function lightPools(x,z){
  let t=0
  for(const [ox,oz,rx,rz,k] of openings){
    if(Math.abs(z-oz)>=2.7*rz)continue
    const dx=(x-ox)/rx,dz=(z-oz)/rz
    t=Math.max(t,k*Math.exp(-dx*dx-dz*dz))
  }
  return t
}
const gl=x=>Number(x.toFixed(4)).toFixed(4)
export const sceneLight=`
float lightPools(vec2 p){
  float amount=0.;
  ${openings.map(([x,z,rx,rz,k])=>`if(abs(p.y-${gl(z)})<${gl(rz*2.7)}){
   vec2 g=(p-vec2(${gl(x)},${gl(z)}))*vec2(${gl(1/rx)},${gl(1/rz)});
   amount=max(amount,${gl(k)}*exp(-dot(g,g)));
  }`).join('\n  ')}
  return amount;
}
`
