import {smooth} from './trail.js?v=7'

// Atlas-grown shrubs in the sheltered middle grove are waxy but not lime
// coloured. Preserve the caustic variation and the fresh tips elsewhere.
export const groveLeafShade=(z,dist,age)=>
 smooth(264,280,z)*(1-smooth(314,331,z))*
 (1-smooth(8,22,dist))*(.52+.48*smooth(.25,.83,age))

export const groveLeafGLSL=`
float groveShadeLeaf(float z,float dist,float age){
 return smoothstep(264.,280.,z)*(1.-smoothstep(314.,331.,z))
  *(1.-smoothstep(8.,22.,dist))*(.52+.48*smoothstep(.25,.83,age));
}
`
