// A continuous leaf tissue field. World texture plus the shoot's
// longitudinal UV support local variation without another texture read.
import {smooth} from './trail.js?v=7'
export function treeLeafTissue(t,age,damp,underside){
 const young=smooth(.27,.90,.49*t+.51*age)
 const veil=.19+young*.63
 const glaze=(.32+.68*damp)*(.37+.63*young)
 const roughness=.72-.30*glaze+(underside?.085:0)
 return {veil,roughness,gloss:(.064+.147*glaze)*(underside?.45:1)}
}
export const treeLeafTissueGLSL=`
vec3 treeLeafTissue(float t,float age,float damp,bool underside){
 float young=smoothstep(.27,.90,.49*t+.51*age);
 float veil=.19+young*.63;
 float glaze=(.32+.68*damp)*(.37+.63*young);
 return vec3(veil,.72-.30*glaze+(underside?.085:0.),(.064+.147*glaze)*(underside?.45:1.));
}
`
