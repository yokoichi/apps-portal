// A granite stream's clear shallows have little suspension; keep the
// existing deeper olive/teal pockets and actual whitewater. Only use a
// valid refracted bed sample, never dry geometry or a sky pixel.
import {smooth,clamp} from './trail.js?v=7'
export function clearStreamWindow(depth,bubbles,distance,accepted,solved,quiet,plunge){
 return smooth(.025,.15,depth)*(1-smooth(.48,1.26,depth))*(1-smooth(.19,.64,bubbles))*
  (1-smooth(12,26,distance))*clamp(accepted,0,1)*clamp(solved,0,1)*
  (.65+.35*quiet)*(1-clamp(plunge,0,1))
}
export const streamClearwaterGLSL=`
float clearStreamWindow(float depth,float bubbles,float distanceToWater,float accepted,float solved,float quiet,float plunge){
 return smoothstep(.025,.15,depth)*(1.-smoothstep(.48,1.26,depth))*(1.-smoothstep(.19,.64,bubbles))*
  (1.-smoothstep(12.,26.,distanceToWater))*clamp(accepted,0.,1.)*clamp(solved,0.,1.)*
  (.65+.35*quiet)*(1.-clamp(plunge,0.,1.));
}
`
