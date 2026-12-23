// Humus at the foot of a living mat is an actual transitional material,
// not an abrupt paint mask. Keep the result within the old damp grove.
import {smooth} from './trail.js?v=7'
export const mossFeltWeight=(z,dist)=>smooth(258,277,z)*(1-smooth(314,333,z))*(1-smooth(8,20,dist))
export const mossSoilBoundary=(coverage,organic)=>smooth(.035,.18,coverage)*(1-smooth(.37,.68,coverage))*(.44+.56*smooth(.25,.67,organic))
export const mossFeltGLSL=`
float mossFeltWeight(float z,float dist){
 return smoothstep(258.,277.,z)*(1.-smoothstep(314.,333.,z))*(1.-smoothstep(8.,20.,dist));
}
float mossSoilBoundary(float coverage,float organic){
 return smoothstep(.035,.18,coverage)*(1.-smoothstep(.37,.68,coverage))*(.44+.56*smoothstep(.25,.67,organic));
}
`
