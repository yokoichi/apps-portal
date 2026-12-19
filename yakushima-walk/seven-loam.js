// Tannins and fine cedar duff collect beside the roots. This is local
// art, not a change to the walking grade or any surveyed tree shape.
import {band,smooth} from './trail.js?v=7'
const shoulder=(d,z)=>(1-smooth(2.4,3.4,Math.hypot(d+3.12,(z-243.8)*.61)))*smooth(-1.16,-.36,-d)
export const sevenLoamAmount=(d,z,dist)=>band(225,235,253,265,z)*
 Math.max((1-smooth(.58,1.49,Math.abs(d)))*.52,shoulder(d,z))*(1-smooth(12,23,dist))
export const sevenLoamGLSL=`
vec3 sevenLoam(vec3 p,float d,vec4 fine,vec4 tile,float coarse,float dist,out float moisture,out float tint){
 // Put cinnamon-brown, springy duff at the actual roots, not a line
 // drawn around the many triangles of the model. Keep mineral crown
 // patches light in the middle of the trail.
 float rootBed=(1.-smoothstep(2.4,3.4,length(vec2(d+3.12,(p.z-243.8)*.61))))*smoothstep(-1.16,-.36,-d);
 float trail=1.-smoothstep(.58,1.49,abs(d));
 float lengthwise=smoothstep(225.,235.,p.z)*(1.-smoothstep(253.,265.,p.z))*(1.-smoothstep(12.,23.,dist));
 float fibres=.49*tile.g+.27*fine.r+.24*coarse;
 float chip=smoothstep(.46,.79,.55*fine.g+.45*tile.r);
 float soft=smoothstep(.28,.755,.57*coarse+.29*tile.b+.14*fine.b);
 vec3 warm=mix(vec3(.117,.090,.065),vec3(.403,.297,.194),fibres);
 vec3 silt=mix(vec3(.114,.108,.078),vec3(.287,.273,.212),fibres);
 vec3 duff=mix(warm,silt,.68*soft);
 vec3 grain=mix(vec3(.315,.261,.193),vec3(.492,.426,.311),fibres);
 moisture=soft*(.46+.34*rootBed+.20*(1.-chip));
 tint=lengthwise*max(.52*trail,rootBed);
 return mix(duff,grain,chip*(.32+.31*trail)*(1.-.54*moisture));
}
`
