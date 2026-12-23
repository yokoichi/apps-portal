// Sculpt the existing high cloud banks with nested large billows and
// small-scale edge erosion. The volume boundaries, depth, march count
// and sunlit opening are unchanged. No extra texture is required.
import {smooth} from './trail.js?v=7'
export function cloudBillowDensity(envelope,wide,fold,grain){
 const edge=1-smooth(.17,.78,envelope)
 const erosion=edge*(.12+.25*smooth(.36,.72,1-grain))
 const shaped=.91*envelope+.60*(wide-.50)+.38*(fold-.50)-erosion
 return smooth(.025,.57,shaped)*smooth(.006,.30,envelope)
}
export const cloudBillowGLSL=`
float cloudBillowDensity(float envelope,float wide,float fold,float grain){
  float edge=1.-smoothstep(.17,.78,envelope);
  float erosion=edge*(.12+.25*smoothstep(.36,.72,1.-grain));
  float shaped=.91*envelope+.60*(wide-.50)+.38*(fold-.50)-erosion;
  return smoothstep(.025,.57,shaped)*smoothstep(.006,.30,envelope);
}
vec3 cloudBillowLighting(float envelope,float altitude,float bulk,float density,float detail,float phase){
  float shoulder=smoothstep(-.72,.67,altitude+.57*(bulk-.50));
  float rim=(1.-smoothstep(.10,.58,envelope))*smoothstep(.36,.72,bulk);
  float transmitted=.29+.43*shoulder+.15*rim*(.50+.50*phase)+.13*detail-.18*density*(1.-shoulder);
  return mix(vec3(.473,.583,.680),vec3(.985,.988,.978),clamp(transmitted,0.,1.));
}
`;
