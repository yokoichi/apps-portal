// Separate water optical response from the simulation. Local flow, air
// entrainment and wave slopes roughen the reflected canopy; calm pockets
// preserve fresher, more compact highlights. No shoreline/geometry changes.
import {clamp,mix,smooth} from './trail.js?v=7'
export function streamReflectionFinish(speed,bubbles,quiet,slope,distance,solved){
 const fade=clamp(solved,0,1)*(1-smooth(17,32,distance))
 const turbulence=clamp(.43*smooth(.04,.55,speed)+.44*smooth(.06,.68,bubbles)+.22*smooth(.04,.22,slope),0,1)
 const roughness=.10+.88*turbulence*(1-.56*quiet)
 return [mix(1.5,mix(.65,4.10,roughness),fade),mix(1,1-.55*roughness,fade),
   mix(96,mix(148,46,roughness),fade)]
}
export const streamReflectionGLSL=`
vec3 streamReflectionFinish(float speed,float bubbles,float quiet,float slope,float distanceToWater,float solved){
 float fade=clamp(solved,0.,1.)*(1.-smoothstep(17.,32.,distanceToWater));
 float turbulence=clamp(.43*smoothstep(.04,.55,speed)+.44*smoothstep(.06,.68,bubbles)+.22*smoothstep(.04,.22,slope),0.,1.);
 float roughness=.10+.88*turbulence*(1.-.56*quiet);
 return vec3(mix(1.5,mix(.65,4.10,roughness),fade),mix(1.,1.-.55*roughness,fade),
   mix(96.,mix(148.,46.,roughness),fade));
}
`
