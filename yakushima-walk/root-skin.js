// The exposed crown of a wet cedar root is worn, not pitch-black.
// Post-scan bark grain along the transported root UVs keeps the old
// material's cavities at the sides and moss intact along the margins.
import {smooth} from './trail.js?v=7'
export const rootSkinWeight=(z,d,up,moss)=>
 smooth(18,32,z)*(1-smooth(533,544,z))*
 (1-smooth(5,16,d))*smooth(-.04,.65,up)*(1-moss)
export const rootSkinGLSL=`
float rootSkinWeight(float z,float distance,float up,float moss){
  return smoothstep(18.,32.,z)*(1.-smoothstep(533.,544.,z))*
    (1.-smoothstep(5.,16.,distance))*smoothstep(-.04,.65,up)*(1.-moss);
}
vec3 wornRootSkin(vec2 uv,float fine,float coarse,float variation){
  float bend=.18*sin(uv.y*.69)+.095*sin(uv.y*1.74);
  float fibre=n(vec2((uv.x+bend)*8.56,uv.y*.52)+vec2(.04*variation,.19));
  float slits=smoothstep(.38,.72,.68*fibre+.32*fine);
  float ridge=smoothstep(.32,.76,.56*coarse+.27*fibre+.17*variation);
  vec3 wood=mix(vec3(.264,.183,.122),vec3(.510,.367,.227),ridge);
  return wood*(1.-.30*slits);
}
`;
