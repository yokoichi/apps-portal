// Preserve the scanned bark weave; add broader longitudinal creases that
// remain legible between the wet root flare and shaded higher trunk.
// World-space warp and two scales prevent repeated horizontal stripes.
import {smooth} from './trail.js?v=7'
export function cedarBarkFinish(longitudinal,fine,macro,surface,moss,up,distance){
 const W=(1-smooth(14,32,distance))*(1-smooth(.12,.88,moss))*(1-smooth(.30,.92,up))
 const crack=(1-smooth(.035,.145,Math.abs(longitudinal-.52)))*smooth(.28,.72,fine)*(.55+.45*macro)
 const ridge=smooth(.55,.8,longitudinal)*smooth(.36,.78,surface)*(.54+.46*fine)
 const flakes=smooth(.49,.81,.53*fine+.47*macro)*(1-.62*crack)
 return [W*crack,W*ridge,W*flakes]
}
export const cedarBarkGLSL=`
vec3 cedarBarkFinish(float longitudinal,float fine,float macro,float surface,float moss,float up,float distance){
 float W=(1.-smoothstep(14.,32.,distance))*(1.-smoothstep(.12,.88,moss))*(1.-smoothstep(.30,.92,up));
 float crack=(1.-smoothstep(.035,.145,abs(longitudinal-.52)))*smoothstep(.28,.72,fine)*(.55+.45*macro);
 float ridge=smoothstep(.55,.8,longitudinal)*smoothstep(.36,.78,surface)*(.54+.46*fine);
 float flakes=smoothstep(.49,.81,.53*fine+.47*macro)*(1.-.62*crack);
 return W*vec3(crack,ridge,flakes);
}
`
