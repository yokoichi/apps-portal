// Exposed old roots on the humid worn glade should show irregular soil
// staining and dark surviving fibres, not a uniform yellow wooden dowel.
// The actual root mesh, soil contact and bark grain remain unchanged.
import {smooth,mix} from './trail.js?v=7'
export function runnerPatinaWeight(z,d,dist,up,moss){
 return smooth(274,280,z)*(1-smooth(314,323,z))*(1-smooth(1.22,2.72,Math.abs(d)))*
 (1-smooth(8,16,dist))*smooth(.12,.68,up)*(1-smooth(.13,.84,moss))
}
export function runnerPatina(grain,micro,coarse){
 const clean=smooth(.26,.79,.57*grain+.26*micro+.17*coarse)
 return [.58,.68,.78].map((x,i)=>mix(x,[.96,.98,.99][i],clean))
}
export const runnerPatinaGLSL=`
float runnerPatinaWeight(float z,float d,float dist,float up,float moss){
 return smoothstep(274.,280.,z)*(1.-smoothstep(314.,323.,z))*(1.-smoothstep(1.22,2.72,abs(d)))*
 (1.-smoothstep(8.,16.,dist))*smoothstep(.12,.68,up)*(1.-smoothstep(.13,.84,moss));
}
vec3 runnerPatina(float grain,float micro,float coarse){
 float clean=smoothstep(.26,.79,.57*grain+.26*micro+.17*coarse);
 return mix(vec3(.58,.68,.78),vec3(.96,.98,.99),clean);
}
`
