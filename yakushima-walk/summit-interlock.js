// Interlocked canopy layers. The original Blender crown height and AO
// maps overlap; a smooth height comparison preserves the uppermost
// crown and fills its recesses rather than averaging two forests flat.
import {smooth} from './trail.js?v=7'
export function interlockWeight(upper,lower,blend,amount){
 const select=smooth(-.13,.13,lower-upper+(blend-.5)*.16)
 return blend+(select-blend)*amount
}
export function canopyReliefStrength(dist,above,veg){
 return smooth(24,59,dist)*(1-smooth(260,630,dist))*(1-smooth(.60,.92,above))*smooth(.19,.63,veg)
}
export const summitInterlockGLSL=`
float interlockWeight(float upper,float lower,float blend,float amount){
 float select=smoothstep(-.13,.13,lower-upper+(blend-.5)*.16);
 return mix(blend,select,amount);
}
float canopyReliefStrength(float dist,float above,float veg){
 return smoothstep(24.,59.,dist)*(1.-smoothstep(260.,630.,dist))*(1.-smoothstep(.60,.92,above))*smoothstep(.19,.63,veg);
}
vec3 interlockedCanopy(vec4 c,float weight,float sunlight){
 float valley=(1.-smoothstep(.21,.57,c.r))*(1.-smoothstep(.48,.83,c.a));
 float tip=smoothstep(.41,.86,c.r)*smoothstep(.47,.89,c.a);
 return mix(vec3(1.),mix(vec3(1.),vec3(.39,.51,.54),valley*.83)*mix(vec3(1.),vec3(1.49,1.47,1.16),tip*(.56+.44*sunlight)),weight);
}
`;
