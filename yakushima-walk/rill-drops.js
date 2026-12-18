// Occasional canopy drips remain after the rain. Place them only in the
// existing off-trail pools; the shallows and water volume do not move.
import {path,smooth} from './trail.js?v=7'
import {seepBed} from './moss-seep.js?v=20261219.1'

export const rainDropSites=Object.freeze([
 [267.61,-.22,8.16,2.13],[268.99,.28,6.34,3.42],[269.73,-.50,7.51,1.73],
 [276.11,-.33,6.48,3.58],[277.27,.26,8.79,5.53],[277.51,-.49,7.95,4.90],
].map(([z,across,period,phase])=>{
 const {x,width,level}=seepBed(z)
 return Object.freeze({x:path(z)+x+width*across,z,across,period,phase,level})
}))
const waveLifetime=1.08, drift=.063
export function dropRing(x,z,t,source){
 const age=((t+source.phase)%source.period+source.period)%source.period
 if(age>=waveLifetime)return {gx:0,gz:0,light:0}
 const X=x-source.x,Z=(z-source.z+drift*age)*1.13
 const r=Math.hypot(X,Z)
 const wave=.036+.47*age,delta=r-wave
 if(r>=.63)return {gx:0,gz:0,light:0}
 const decay=smooth(.016,.13,age)*(1-smooth(.41,waveLifetime,age))
 const crest=1-smooth(.013,.058,Math.abs(delta))
 const envelope=decay*(1-smooth(.028,.103,Math.abs(delta)))
 const derivative=Math.sin((delta+.011)*76.)*envelope/Math.max(r,.012)
 return {gx:X*derivative,gz:Z*derivative,light:decay*crest*.87}
}
export const rillDropGLSL=`
vec3 rainRing(vec2 plane,vec2 centre,vec2 rhythm){
  float age=mod(time+rhythm.y,rhythm.x);
  if(age>=1.08)return vec3(0.);
  vec2 p=plane-centre;
  p.y=(p.y+.063*age)*1.13;
  if(dot(p,p)>=.3969)return vec3(0.);
  float r=length(p);
  float delta=r-(.036+.47*age);
  float decay=smoothstep(.016,.13,age)*(1.-smoothstep(.41,1.08,age));
  float crest=1.-smoothstep(.013,.058,abs(delta));
  float soft=1.-smoothstep(.028,.103,abs(delta));
  float derivative=sin((delta+.011)*76.)*decay*soft;
  return vec3(p*(derivative/max(r,.012)),decay*crest*.87);
}
vec3 rainAfterStorm(vec2 p){
  vec3 rings=vec3(0.);
  ${rainDropSites.map(({x,z,period,phase})=>`rings+=rainRing(p,vec2(${x.toFixed(5)},${z.toFixed(5)}),vec2(${period.toFixed(2)},${phase.toFixed(2)}));`).join('\n  ')}
  return rings;
}
`
