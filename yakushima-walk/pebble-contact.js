import {band,smooth} from './trail.js?v=7'
// Soil and moisture climb the lower facets of small stones in the shaded
// grove. Quartz still catches light on their upper edges.
export const contactPatina=(z,dist,facet,stain)=>
 band(268,283,310,330,z)*(1-smooth(9,24,dist))*
 (.31+.56*(1-smooth(.14,.76,facet)))*(.61+.39*smooth(.26,.80,stain))

export const pebbleContactGLSL=`
float grovePebblePatina(float z,float distance,float facet,float stain){
 return smoothstep(268.,283.,z)*(1.-smoothstep(310.,330.,z))
  *(1.-smoothstep(9.,24.,distance))*(.31+.56*(1.-smoothstep(.14,.76,facet)))
  *(.61+.39*smoothstep(.26,.80,stain));
}
`
