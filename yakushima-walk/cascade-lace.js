import {smooth} from './trail.js?v=7'
export function laceWeight(across,down,slope,distance){
 return (1-smooth(.38,1.02,Math.abs(across)))*
   smooth(.11,.27,down)*(1-smooth(.78,.96,down))*
   smooth(.09,.35,slope)*(1-smooth(9,24,distance))
}
export const laceGLSL=`
float cascadeLaceWeight(float across,float down,float slope,float distanceToWater){
 return (1.-smoothstep(.38,1.02,abs(across)))*
   smoothstep(.11,.27,down)*(1.-smoothstep(.78,.96,down))*
   smoothstep(.09,.35,slope)*(1.-smoothstep(9.,24.,distanceToWater));
}
// A thin sloping film alternates threads of aerated water and clear gaps.
// Long downhill marks move faster than the slower cross-stream swirl.
float cascadeLace(vec2 uv,float t,float shear,float distanceToWater){
 float lane=uv.x+.038*sin(6.7*uv.y)+.027*sin(13.1*uv.y-.9*t)+.024*shear;
 vec2 ribbon=vec2(lane*8.7,uv.y*.37+t*.97);
 float fibre=.64*n(ribbon)+.36*n(vec2(lane*13.3+.13,uv.y*.71+t*1.39));
 float width=.042+.073*smoothstep(6.,21.,distanceToWater);
 return smoothstep(.52-width,.65+width,fibre);
}
`;
