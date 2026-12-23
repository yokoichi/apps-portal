import {path,smooth} from './trail.js?v=7'
// Detailed loose gravel cannot stand on a high vertical granitic bank.
// Preserve seeded generation but remove the steepest unsupported garnish;
// otherwise clip the lower rings into the actual terrain triangles.
export function hiryuWallPebble([x,y,z],rx,rz,ground,waterHeight){
 if(z<34||z>53||x-path(z)>-3.15||y<waterHeight+.96)return 'keep'
 const span=[ground(x-rx*.78,z),ground(x+rx*.78,z),
  ground(x,z-rz*.78),ground(x,z+rz*.78)]
 const slope=(Math.max(...span)-Math.min(...span))/Math.max(.07,rx*1.56)
 return slope>1.71?'omit':slope>.57?'seat':'keep'
}
export function seatWallPebble(p,f,radius,ground){
 const g=ground(p[0],p[2])
 return Math.min(p[1],f<.11?g-.035:g+.024+radius*.35*smooth(.11,.91,f))
}
