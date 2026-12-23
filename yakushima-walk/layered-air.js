// Local, bounded aerial perspective: the low damp channel carries more
// mist than the crown, without an opaque near-field blanket. Preserve the
// existing distant geometry/fog cutoff and the separate summit atmosphere.
import {smooth} from './trail.js?v=7'
export function layeredAirScale(distance,relativeHeight,ravine,lee,openness){
  const middle=smooth(1.8,11,distance)*(1-smooth(24,49,distance))*(1-openness)
  const low=1-smooth(-.4,6.2,relativeHeight)
  const damp=ravine*low*(.27+.73*lee)
  return 1+middle*(-.29+.17*damp-.07*(1-low))
}
export const layeredAirGLSL=`
float layeredAirScale(float distance,float relativeHeight,float ravine,float lee,float openness){
  float middle=smoothstep(1.8,11.,distance)*(1.-smoothstep(24.,49.,distance))*(1.-openness);
  float low=1.-smoothstep(-.4,6.2,relativeHeight);
  float damp=ravine*low*(.27+.73*lee);
  return 1.+middle*(-.29+.17*damp-.07*(1.-low));
}
`
