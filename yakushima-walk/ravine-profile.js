// The visible dry faces across the stream break into weathered shelves.
// This is a local scenic reconstruction; no water or route points move.
import {band,smooth} from './trail.js?v=7'
const max=Math.max,min=Math.min
export function ravineTerrace(y,d,z,stream){
  if(z<82||z>109||d<7.5)return y
  const cutoff=stream.x+stream.width,e=d-cutoff
  if(e<.29||e>8.6)return y
  const banding=band(82,90,98,108,z)
  const weight=banding*smooth(.29,.84,e)*(1-smooth(6.55,8.55,e))
  const stagger=.20*Math.sin(z*.93)+.16*Math.cos(z*.517)-.082*Math.sin(d*1.2+z*1.7)
  const q=e+stagger
  const lip=stream.h+.63+1.78*smooth(.30,1.33,q)+.77*smooth(1.08,1.63,q)
  const block=3.59*smooth(1.82,3.31,q)+2.33*smooth(3.41,4.63,q)
  const crest=2.75*smooth(4.80,6.63,q)+1.33*smooth(6.43,7.45,q)
  const floor=lip+block+crest+.27*Math.sin(z*.82+d*.52)+.14*Math.sin(d*3.77-z*.63)
  return y+(min(y,floor)-y)*weight
}
export function steepRoot(x,z,r,ground){
  if(z>150)return false
  const u=Math.max(.31,r*1.21)
  const left=ground(x-u,z),right=ground(x+u,z),down=ground(x,z-u),up=ground(x,z+u)
  return Math.max(Math.abs(left-right),Math.abs(down-up))>u*2.16
}
export const ravineGlazeGLSL=`
float gorgeGranite(vec3 p,float offset,vec3 N){
  float reach=smoothstep(82.,90.,p.z)*(1.-smoothstep(100.,109.,p.z));
  float lower=(1.-smoothstep(14.,22.,p.z))*smoothstep(7.2,9.4,-offset)*(1.-smoothstep(12.,16.9,-offset));
  float opposite=smoothstep(46.,53.,p.z)*(1.-smoothstep(63.,71.,p.z))*
    smoothstep(8.4,10.65,-offset)*(1.-smoothstep(15.,21.,-offset));
  return max(max(lower*.81,opposite*.94),reach*smoothstep(8.25,10.95,offset)*(1.-smoothstep(14.8,18.,offset)))
    *smoothstep(.16,.76,1.-N.y);
}
`
