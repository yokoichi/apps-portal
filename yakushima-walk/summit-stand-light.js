// Actual mid-near crown geometry seen from the lip has coherent stands,
// not a uniform carpet of spherical bright tops. Vary the leaf tissue
// by the original crown ID, shared slope microfield and incoming light.
// The embedded skirt, terrain, real river and far peaks are untouched.
import {smooth,mix} from './trail.js?v=7'
export function summitTissueWeight(kind,dist,shoulder,alt,river){
 return kind===48?smooth(26,45,dist)*(1-smooth(110,175,dist))*smooth(.10,.69,shoulder)*(1-alt)*(1-river):0
}
export function summitTissueTint(stand,species,micro,shoulder,sun){
 const mix3=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t))
 const age=smooth(.23,.75,.66*stand+.34*species),face=smooth(.13,.87,sun)
 const base=mix3([.77,.87,.94],[1.13,1.10,.87],age)
 const leaf=mix3([.86,.97,1.04],[1.08,1.10,.94],face)
 const relief=.87+.26*smooth(.22,.78,micro)
 const dome=1-.09*smooth(.52,.92,shoulder)*(1-face)
 return base.map((v,i)=>v*leaf[i]*relief*dome)
}
export const summitStandLightGLSL=`
float summitTissueWeight(int kind,float d,float shoulder,float alt,float river){
 return kind==48?smoothstep(26.,45.,d)*(1.-smoothstep(110.,175.,d))*smoothstep(.10,.69,shoulder)*(1.-alt)*(1.-river):0.;
}
vec3 summitTissueTint(float stand,float species,float micro,float shoulder,float sun){
 float age=smoothstep(.23,.75,.66*stand+.34*species),face=smoothstep(.13,.87,sun);
 vec3 base=mix(vec3(.77,.87,.94),vec3(1.13,1.10,.87),age);
 vec3 leaf=mix(vec3(.86,.97,1.04),vec3(1.08,1.10,.94),face);
 float relief=.87+.26*smoothstep(.22,.78,micro);
 float dome=1.-.09*smoothstep(.52,.92,shoulder)*(1.-face);
 return base*leaf*relief*dome;
}
`
