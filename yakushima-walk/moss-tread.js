import {band,smooth} from './trail.js?v=7'
import {treadOffset} from './forest-tread.js?v=20261219.2'

export function mossTreadWeight(d,z){
 return band(237,256,308,338,z)*(1-smooth(.64,1.38,Math.abs(d-treadOffset(d,z))))
}
export const mossTreadGLSL=`
// Soft soil both from dark humus and the pale grains still exposed on
// the higher dry crowns. It is not a homogeneous track of light gravel.
float shadedDirt(float d,float z){
 return smoothstep(237.,256.,z)*(1.-smoothstep(308.,338.,z))
  *(1.-smoothstep(.64,1.38,abs(d-treadOffset(d,z))));
}
vec3 wetMulch(vec3 p,float d,vec4 fine,vec4 tile,float coarse,out float damp,out float pockets){
 float seam=n(vec2(p.x*.84+.21*p.z,p.z*.107-.266*p.x)+vec2(.14*tile.r,.249));
 float loops=n(p.xz*vec2(2.10,.408)+vec2(.025,.17*seam));
 float sediment=smoothstep(.25,.81,.66*seam+.21*loops+.13*coarse);
 float tint=smoothstep(.21,.83,.57*fine.g+.25*tile.r+.18*loops);
 float leafDust=smoothstep(.52,.83,.58*fine.r+.33*tile.g+.09*seam);
 damp=smoothstep(.27,.79,.54*seam+.24*loops+.22*coarse)*(1.-.62*leafDust);
 pockets=smoothstep(.47,.77,.68*loops+.32*sediment)
  *smoothstep(.16,.48,abs(d))*(1.-smoothstep(.79,1.09,abs(d)));
 vec3 leafOre=mix(vec3(.199,.124,.077),vec3(.504,.394,.268),tint);
 vec3 ground=mix(vec3(.125,.116,.092),vec3(.352,.321,.243),tint);
 vec3 lit=mix(leafOre,ground,.38+.53*damp);
 return mix(lit,vec3(.458,.387,.254)*(.84+.23*leafDust),leafDust*.30);
}
`
