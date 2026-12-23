// A wet ravine has weather-dependent visibility, not a single opaque
// teal sheet at every distance. More recognizable middle layers can
// coexist with the original close moisture and distant 52 m cutoff.
import {smooth} from './trail.js?v=7'
export const ravineAirDepth=(z,d,river,openness)=>1-.32*smooth(24,35,z)*(1-smooth(86,111,z))*
 smooth(8,17,d)*(1-smooth(36,51,d))*river*(1-openness)
export const ravineAirDepthGLSL=`
float ravineAirDepth(float z,float d,float river,float openness){
 return 1.-.32*smoothstep(24.,35.,z)*(1.-smoothstep(86.,111.,z))*
 smoothstep(8.,17.,d)*(1.-smoothstep(36.,51.,d))*river*(1.-openness);
}
`
