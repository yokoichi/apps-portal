import {smooth} from './trail.js?v=7'

export const CAUSTIC_NEAR=7,CAUSTIC_FAR=18
export function bedLightWeight(depth,sun,distance,bubbles){
  return smooth(.047,.23,depth)*(1-smooth(.53,1.31,depth))*
    smooth(.24,.85,sun)*(1-smooth(CAUSTIC_NEAR,CAUSTIC_FAR,distance))*
    (1-.84*smooth(.24,.81,bubbles))
}

export const bedLightGLSL=`
float bedLightWeight(float depth,float sun,float distance,float bubbles){
  return smoothstep(.047,.23,depth)*(1.-smoothstep(.53,1.31,depth))*
    smoothstep(.24,.85,sun)*(1.-smoothstep(${CAUSTIC_NEAR}.0,${CAUSTIC_FAR}.0,distance))*
    (1.-.84*smoothstep(.24,.81,bubbles));
}
// Two families of convergent wave crests are projected on the actual
// riverbed hit, not on the upper water. The same solved flow moves both.
float bladeWeb(vec2 p,float t,float aperture){
  const mat2 turn=mat2(.81,.588,-.588,.81);
  vec2 q = (p+vec2(.046,-.035)*t)*4.72;
  vec2 v=turn*q+vec2(n(q*.089+t*.014),n(q*.061+.23))*.63;
  float u=sin(v.x*3.51+.83*sin(v.y*1.71+t*.37));
  float w=sin(v.y*3.12+.75*sin(v.x*1.49-t*.29));
  float cell=abs(.38*u+.48*w+.14*sin((v.x+v.y)*2.09));
  float core=1.-smoothstep(aperture,aperture*2.17,cell);
  float falloff=.45+.55*smoothstep(.24,.78,n(v*.079+.03*t));
  return core*falloff;
}
`
