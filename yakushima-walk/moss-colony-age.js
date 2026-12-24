// A large moss cushion consists of mature olive tips, cool wet stems
// and small old brown patches; not a single green pigment. Use coherent
// world coverage, existing tissue relief, and actual material wetness.
import {smooth} from './trail.js?v=7'
export const mossAgeWeight=(z,dist,coverage)=>smooth(261,276,z)*(1-smooth(317,335,z))*
 (1-smooth(7,16,dist))*smooth(.42,.88,coverage)
export function mossAgeTint(colony,tissue,wet,up){
 const mature=smooth(.35,.76,.69*colony+.31*tissue+.13*up-.17*wet)
 const old=smooth(.66,.91,.65*colony+.35*(1-tissue))*(1-wet*.65)
 return [(.91+.21*mature+.12*old),(.95-.035*old),(1.02-.10*mature-.17*old)]
}
export const mossAgeGLSL=`
float mossAgeWeight(float z,float dist,float coverage){
 return smoothstep(261.,276.,z)*(1.-smoothstep(317.,335.,z))*
 (1.-smoothstep(7.,16.,dist))*smoothstep(.42,.88,coverage);
}
vec3 mossAgeTint(float colony,float tissue,float wet,float up){
 float mature=smoothstep(.35,.76,.69*colony+.31*tissue+.13*up-.17*wet);
 float old=smoothstep(.66,.91,.65*colony+.35*(1.-tissue))*(1.-wet*.65);
 return vec3(.91+.21*mature+.12*old,.95-.035*old,1.02-.10*mature-.17*old);
}
`
