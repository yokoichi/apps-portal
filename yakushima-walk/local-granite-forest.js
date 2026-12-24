// The same original Yakushima biotite granite mineral atlas extends to
// exposed dry forest stones. The river beds and walking geometry never
// change, and loading starts only well beyond the opening landscape.
import {smooth} from './trail.js?v=7'
export const localGraniteNear=z=>z>146&&z<425||z>530
export function localGraniteWeight(z,dist,moss){
 const dry=Math.max(smooth(151,161,z)*(1-smooth(254,262,z)),
  smooth(285,292,z)*(1-smooth(400,423,z)))
 return dry*(1-smooth(8,17,dist))*(1-smooth(.12,.65,moss))
}
export const localGraniteGLSL=`
float localGraniteWeight(float z,float dist,float moss){
  float dry=max(smoothstep(151.,161.,z)*(1.-smoothstep(254.,262.,z)),
    smoothstep(285.,292.,z)*(1.-smoothstep(400.,423.,z)));
  return dry*(1.-smoothstep(8.,17.,dist))*(1.-smoothstep(.12,.65,moss));
}
`
