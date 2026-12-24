// Coarse native Yakushima granite grain on the solid waterfall faces.
// Wet rock retains its film, darker albedo and flowing water shader;
// the world-space mineral detail only changes the opaque stone.
import {smooth} from './trail.js?v=7'
export const wetGraniteNear=z=>z>18&&z<61
export const wetGraniteWeight=(z,dist,moss,wet)=>smooth(22,28,z)*(1-smooth(52,58,z))*(1-smooth(12,22,dist))*
 (1-smooth(.24,.82,moss))*(.58+.42*smooth(.18,.75,wet))
export const wetGraniteGLSL=`
float wetGraniteWeight(float z,float dist,float moss,float wet){
 return smoothstep(22.,28.,z)*(1.-smoothstep(52.,58.,z))*(1.-smoothstep(12.,22.,dist))*
 (1.-smoothstep(.24,.82,moss))*(.58+.42*smoothstep(.18,.75,wet));
}
`
