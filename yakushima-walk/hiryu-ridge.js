// An elevated granite catchment, behind the slot. Feather the outer
// boundaries into the original slope; don't tilt the path or the creek
// running alongside the path. This is reconstruction, not surveyed DEM.
import {smooth,band} from './trail.js?v=7'
import {hiryuBend,hiryuLevel} from './cascade-sculpt.js?v=20261218.3'
export function catchment(x,d,z,terrain,foot){
  if(d>-2.95||z<36.4||z>69.6)return terrain
  const X=x+1.52,Z=z-36.12,t=(-9.32*X+10.30*Z)/192.9524
  const cross=.737*X+.675*Z
  const profile=band(.47,.96,1.31,1.78,t)*(1.-smooth(3.3,8.7,Math.abs(cross+.76)))
  const offPath=smooth(2.95,5.74,-d)
  if(profile===0||offPath===0)return terrain
  const lane=hiryuBend(Math.min(1,Math.max(0,t)))
  const gutter=1.-smooth(.55,1.69,Math.abs(cross-lane))
  const floorRidge=foot+hiryuLevel(Math.min(1.0,Math.max(0,t)),cross)
  const cn=1./(1.+((cross+2.6)/3.74)**2)
  const boulders=.35*Math.cos(.75*cross+t*14.4)+.26*Math.sin(.385*x+z*.752)
  const crest=foot+6.26+.95*cn+boulders
  const slip=floorRidge-.61+.62*smooth(.93,1.15,t)
  const target=(1.-gutter)*crest+gutter*Math.min(crest,slip)
  return terrain+Math.max(0,target-terrain)*profile*offPath
}
