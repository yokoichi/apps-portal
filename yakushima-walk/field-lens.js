// Optical framing, not a CSS crop. The same camera feeds sky, geometry, water and the JPEG.
import {clamp,floor,mix,smooth} from './trail.js?v=7'
const lenses=[.82,1,1.6,2.35]
export function boundedLens(x){
  return Number.isFinite(x)?clamp(x,.82,2.5):1
}
export function focalFor(w,h,zoom=1){
  return (h>w?1.08:1.54)*boundedLens(zoom)
}
export function cameraRise(z){
  return mix(Math.atan2(floor(z+4)-floor(z),4)*.72-.107,-.178,smooth(534,550,z))
}
export function nextLens(current){
  const next=lenses.find(x=>x>current+.025)
  return next??lenses[0]
}
export function pinchLens(initial,from,to){
  return Number.isFinite(to)&&from>=12&&to>0?boundedLens(initial*to/from):boundedLens(initial)
}
export function lensFrame(current,target,dt,reduced=false){
  if(reduced||Math.abs(target-current)<.006)return target
  return mix(current,target,1-Math.exp(-Math.max(dt,0)*16))
}
export function lensLabel(current){
  const x=Math.round(current*10)/10
  return (Math.abs(current-.82)<.024?'0.82':String(x))+'×'
}
export function dragGain(zoom){
  return 1/boundedLens(zoom)
}
function projection(p,zoom,w,h){
  const f=focalFor(w,h,zoom)
  return [(2*p.x-1)*w/(f*h),(1-2*p.y)/f]
}
export function zoomAnchor(oldPoint,newPoint,from,to,tilt,w,h){
  if(!(w>0&&h>0))return {yaw:0,pitch:0}
  const [a,b]=projection(oldPoint,from,w,h),[x,y]=projection(newPoint,to,w,h)
  // Solve for the ray's fixed world elevation, then recover its bearing.
  // There is no camera roll, so at the physical pitch limit we clamp the solution.
  const elevation=(Math.sin(tilt)+b*Math.cos(tilt))/Math.hypot(1,a,b)
  const base=Math.asin(clamp(elevation*Math.hypot(1,x,y)/Math.hypot(1,y),-1,1))-Math.atan(y)
  const next=clamp(base,-1.42,1.42)
  const bearing=(v,d,t)=>Math.atan2(v,Math.cos(t)-d*Math.sin(t))
  return {yaw:bearing(a,b,tilt)-bearing(x,y,next),pitch:next-tilt}
}
