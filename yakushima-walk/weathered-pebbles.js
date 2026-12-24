// Soil has stained displaced small granite fragments on the dry trail.
// The seed is constant across each actual rock, while the vertical
// facet parameter keeps the exposed mineral crest and earth-dark foot.
import {band,smooth} from './trail.js?v=7'
export function dryPebbleWeight(z,dist){return Math.max(band(153,163,253,262.5,z),band(284.5,290,308,317,z),band(333,344,398,407,z))*(1-smooth(10,25,dist))}
export function pebbleColour(seed,facet,grain){
 const tone=.5+.5*Math.sin(seed*3.47+1.2),salt=smooth(.73,.95,.5+.5*Math.cos(seed*5.61+.3))
 const toe=1-smooth(.04,.68,facet),patina=(.36+.64*smooth(.26,.77,grain))*(.35+.65*toe)
 return {tone,salt,patina}
}
export const weatheredPebbleGLSL=`
float dryPebbleWeight(float z,float dist){
 float a=smoothstep(153.,163.,z)*(1.-smoothstep(253.,262.5,z));
 float b=smoothstep(284.5,290.,z)*(1.-smoothstep(308.,317.,z));
 float c=smoothstep(333.,344.,z)*(1.-smoothstep(398.,407.,z));
 return max(a,max(b,c))*(1.-smoothstep(10.,25.,dist));
}
vec3 pebbleColour(float seed,float facet,float grain){
 float tone=.5+.5*sin(seed*3.47+1.2),salt=smoothstep(.73,.95,.5+.5*cos(seed*5.61+.3));
 float toe=1.-smoothstep(.04,.68,facet),patina=(.36+.64*smoothstep(.26,.77,grain))*(.35+.65*toe);
 return vec3(tone,salt,patina);
}
`
