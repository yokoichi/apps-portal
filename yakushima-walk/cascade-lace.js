import {smooth,clamp} from './trail.js?v=7'
export function laceWeight(across,down,slope,distance){
 return (1-smooth(.38,1.02,Math.abs(across)))*
   smooth(.11,.27,down)*(1-smooth(.78,.96,down))*
   smooth(.09,.35,slope)*(1-smooth(9,24,distance))
}
// Let the translucent core remain visible between coherent descending
// threads instead of painting an almost uniform white curtain.
export function waterThreadFoam(foam,weight,ribbons){
 return clamp(foam-.178*weight*(1-ribbons)+.160*weight*smooth(.54,.88,ribbons),0,.90)
}
export const laceGLSL=`
float waterThreadFoam(float foam,float weight,float ribbons){
 return clamp(foam-.178*weight*(1.-ribbons)+.160*weight*smoothstep(.54,.88,ribbons),0.,.90);
}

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
 float strand=n(ribbon);
 float second=n(vec2(lane*13.3+.13+.11*strand,uv.y*.71+t*1.39));
 float fibre=.62*strand+.38*second;
 fibre+=.081*sin(lane*15.7+strand*3.1+uv.y*.47+t*.62)*(1.-smoothstep(12.,24.,distanceToWater));
 float width=.042+.073*smoothstep(6.,21.,distanceToWater);
 return smoothstep(.52-width,.65+width,fibre);
}
`;
