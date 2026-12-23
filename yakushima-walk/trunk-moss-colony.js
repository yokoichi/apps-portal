// Damp lower cedar bark grows moss along its elongated furrows. The
// coherent colonies join small modeled tufts and roots without painting
// the entire trunk green, or placing new floating "moss stickers".
import {band,smooth} from './trail.js?v=7'
export const trunkMossWeight=(k,z,run,d)=>k===2||k===38||k===47?
 band(216,231,327,345,z)*(1-smooth(1.55,5.5,run))*(1-smooth(14,25,d)):0
export const trunkMossColony=(stripe,coarse,fine,run)=>
 smooth(.36,.76,.62*stripe+.26*coarse+.12*fine)*(.67+.33*(1-smooth(.7,4.2,run)))
export const trunkMossColonyGLSL=`
float trunkMossWeight(int k,float z,float run,float d){
 return (k==2||k==38||k==47)?smoothstep(216.,231.,z)*(1.-smoothstep(327.,345.,z))*
 (1.-smoothstep(1.55,5.5,run))*(1.-smoothstep(14.,25.,d)):0.;
}
float trunkMossColony(float stripe,float coarse,float fine,float run){
 return smoothstep(.36,.76,.62*stripe+.26*coarse+.12*fine)*(.67+.33*(1.-smoothstep(.7,4.2,run)));
}
`;
