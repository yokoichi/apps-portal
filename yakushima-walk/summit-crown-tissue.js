// The actual tree crowns closest to Taikoiwa deserve a second scale of
// detail; the distant terrain keeps its original surveyed silhouette.
import {smooth} from './trail.js?v=7'
export const nearCrownTissue=(d,above)=>.86*(1-smooth(72,230,d))*(1-smooth(.66,1,above))
export const nearRidgeTissue=(d,above,veg)=>.58*smooth(22,67,d)*(1-smooth(190,420,d))*(1-smooth(.63,.96,above))*smooth(.2,.73,veg)
export const summitCrownTissueGLSL=`
float nearCrownTissue(float d,float above){return .86*(1.-smoothstep(72.,230.,d))*(1.-smoothstep(.66,1.,above));}
float nearRidgeTissue(float d,float above,float veg){
 return .58*smoothstep(22.,67.,d)*(1.-smoothstep(190.,420.,d))*(1.-smoothstep(.63,.96,above))*smoothstep(.2,.73,veg);
}
vec3 canopyFoliageTissue(vec4 canopy,float weight,float sun){
 float pocket=(1.-smoothstep(.26,.62,canopy.r))*(1.-smoothstep(.24,.68,canopy.a));
 float young=smoothstep(.38,.76,canopy.r)*smoothstep(.37,.79,canopy.a);
 vec3 a=mix(vec3(1.),vec3(.36,.54,.57),pocket);
 vec3 b=mix(vec3(1.),vec3(1.38,1.29,.972),young*(.50+.50*sun));
 return mix(vec3(1.),a*b,weight);
}
`
