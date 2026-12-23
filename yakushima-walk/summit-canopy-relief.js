// Tree-crown relief is not merely a green noise overlay. The original
// Blender height/normal/occlusion bake already describes crown overlaps.
// Tint only the continuous woodland on the middle-distance relief,
// preserving rivers, high peaks, and the actual DEM silhouette.
import {smooth} from './trail.js?v=7'
export function crownReliefWeight(distance,altitude,vegetation,river=0){
 return (1-smooth(335,660,distance))*smooth(24,58,distance)*
   (1-smooth(.72,.96,altitude))*smooth(.15,.73,vegetation)*(1-river)
}
export const crownReliefGLSL=`
float crownReliefWeight(float distance,float aboveTree,float vegetation){
 return (1.-smoothstep(335.,660.,distance))*smoothstep(24.,58.,distance)*
   (1.-aboveTree)*smoothstep(.15,.73,vegetation);
}
vec3 crownRelief(vec4 crown,float weight,float light){
  float height=crown.r,occlusion=crown.a;
  float recess=(1.-smoothstep(.14,.49,height))*(1.-smoothstep(.38,.65,occlusion));
  float crest=smoothstep(.32,.76,height)*smoothstep(.40,.73,occlusion);
  float spacing=(recess*.58+max(.0,.54-occlusion)*.66);
  // Separate rounded canopy highlights from tiny inter-crown contact
  // shade. Shadow sides are cooler, never literal black stipple.
  vec3 valley=vec3(.355,.47,.53),tip=vec3(1.31,1.19,.95);
  vec3 relief=mix(vec3(1.),valley,spacing)*mix(vec3(1.),tip,crest*(.35+.56*light));
  return mix(vec3(1.),relief,weight);
}
`;
