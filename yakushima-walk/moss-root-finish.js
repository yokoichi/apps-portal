import {band,smooth} from './trail.js?v=7'
const range=[263,278,311,337], view=[7,20]
export function rootFinishWeight(z,dist){
 return band(...range,z)*(1-smooth(...view,dist))
}
export const rootFinishGLSL=`
float rootFinishWeight(float z,float dist){
  return smoothstep(${range[0]}.0,${range[1]}.0,z)*(1.-smoothstep(${range[2]}.0,${range[3]}.0,z))
    *(1.-smoothstep(${view[0]}.0,${view[1]}.0,dist));
}
vec4 mossRootAccent(vec2 uv,vec4 tile,vec4 fine,float up){
  float twist=uv.x+.047*sin(uv.y*2.68)+.027*tile.b;
  float seams=.63*n(vec2(twist*7.3,uv.y*.77))+.37*fine.r;
  float cracks=smoothstep(.47,.82,seams);
  float mineral=smoothstep(.55,.79,.66*fine.g+.34*tile.b);
  float mossNape=smoothstep(.24,.86,up)*smoothstep(.43,.79,.58*tile.g+.28*cracks+.14*fine.b);
  float shoulder=smoothstep(.12,.7,up);
  vec3 lift=mix(vec3(.82,.78,.75),vec3(1.25,1.14,1.05),(.62*cracks+.38*mineral)*(.57+.43*shoulder));
  return vec4(lift,mossNape);
}
`;
