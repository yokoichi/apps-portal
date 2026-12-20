import {smooth} from './trail.js?v=7'
export function midRidgeWeight(distance,light){
  return smooth(78,190,distance)*(1-smooth(418,1070,distance))*(1-smooth(.37,.89,light))
}
export const summitReliefGLSL=`
float ridgeAirFill(float distance,float strike){
  return smoothstep(78.,190.,distance)*(1.-smoothstep(418.,1070.,distance))*
    (1.-smoothstep(.37,.89,strike));
}
// The denser middle slopes below the rock carry cool bounced sky;
// close hornfels and the far silhouette keep their own appearance.
vec3 ridgeReliefTint(vec3 land,float weight,float valley,float patchwork,float lit){
  float shade=weight*(.31+.69*valley);
  vec3 cool=vec3(.103,.177,.200);
  vec3 warm=vec3(.327,.301,.173);
  vec3 up=mix(cool,warm,smoothstep(.46,.82,lit)*(.34+.20*patchwork));
  return mix(land,land*vec3(.91,1.017,1.105)+up*.39,shade*(.38+.45*patchwork));
}
`;
