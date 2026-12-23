// A photographic toe instead of crushing every small channel in damp
// forest shadows. True black remains black; bright leaves and open
// mountain sky keep the pre-existing grade.
import {smooth,mix} from './trail.js?v=7'
export function forestShadowToe(c,mood,openness){
 const contrast=1.081+.033*mood
 const graded=c.map(v=>Math.max(0,(v-.224)*contrast+.224))
 const y=.2126*c[0]+.7152*c[1]+.0722*c[2]
 const recover=(1-smooth(.035,.175,y))*.70*(1-openness)
 return c.map((v,i)=>mix(graded[i],v,recover))
}
export const shadowToeGLSL=`
vec3 forestShadowToe(vec3 c,float mood,float openness){
  float contrast=1.081+.033*mood;
  vec3 graded=max(vec3(0.),(c-.224)*contrast+.224);
  float luma=dot(c,vec3(.2126,.7152,.0722));
  float recover=(1.-smoothstep(.035,.175,luma))*.70*(1.-openness);
  return mix(graded,c,recover);
}
`;
