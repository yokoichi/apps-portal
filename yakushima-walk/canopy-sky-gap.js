// Looking upward between leaves reveals humid sky above the canopy, not
// the same opaque green fog used to join the distant landscape. Low
// angles and the separate open summit atmosphere retain their old colors.
import {mix,smooth} from './trail.js?v=7'
export function canopySkyGap(base,up,forestMood,cloud){
 const W=.86*smooth(.04,.52,up)*(1-.36*forestMood)
 const blue=smooth(.10,.60,up),c=[mix(.76,.43,blue),mix(.83,.63,blue),mix(.88,.81,blue)]
 return base.map((v,i)=>mix(v,mix(c[i],[.96,.955,.919][i],cloud*.74),W))
}
export const canopySkyGapGLSL=`
vec3 canopySkyGap(vec3 base,float up,float forestMood,float cloud){
 float W=.86*smoothstep(.04,.52,up)*(1.-.36*forestMood);
 float blue=smoothstep(.10,.60,up);
 vec3 c=mix(vec3(.76,.83,.88),vec3(.43,.63,.81),blue);
 return mix(base,mix(c,vec3(.96,.955,.919),cloud*.74),W);
}
`
