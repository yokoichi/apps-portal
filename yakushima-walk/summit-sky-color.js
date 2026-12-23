// At the rock, blue sky opens above humid near-horizon scatter. Keep
// genuine cloud geometry and its shadows; only refine the clear air.
import {smooth} from './trail.js?v=7'
export const summitSkyWindow=(alt,open)=>smooth(.022,.28,alt)*smooth(.65,.99,open)
export const summitSkyColorGLSL=`
vec3 summitSkyColor(vec3 original,vec3 ray,float open){
 float weight=smoothstep(.022,.28,ray.y)*smoothstep(.65,.99,open);
 vec3 clear=mix(vec3(.48,.75,.86),vec3(.058,.455,.702),smoothstep(.047,.39,ray.y));
 return mix(original,clear,weight*.72);
}
`;
