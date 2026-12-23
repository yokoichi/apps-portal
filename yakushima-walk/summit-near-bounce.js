import {smooth} from './trail.js?v=7'
// Fog-free nearby crown folds receive a small amount of shared diffuse
// green sky bounce; relief and far ridges retain original direct lighting.
export function summitNearBounce(distance,strike,aboveTree,openWater){
 return smooth(14,24,distance)*(1-smooth(92,158,distance))*
 (1-smooth(.25,.80,strike))*(1-aboveTree)*(1-openWater)
}
export const summitNearBounceGLSL=`
float summitNearBounce(float d,float strike,float aboveTree,float openWater){
 return smoothstep(14.,24.,d)*(1.-smoothstep(92.,158.,d))*
 (1.-smoothstep(.25,.80,strike))*(1.-aboveTree)*(1.-openWater);
}`
