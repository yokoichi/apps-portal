// Listener-space placements. Coordinates describe this compressed scene,
// not a measured recording of the real trail. No artwork is needed at boot.
import {band,clamp,heading,mix,path,smooth} from './trail.js?v=7'
import {seepBed} from './moss-seep.js?v=20261219.1'
import {boardwalkAt} from './board-grain.js?v=20261219.1'
import {stoneTreadAt} from './kusugawa-stonework.js?v=20261219.1'
import {onKuguriTimber} from './kuguri-timber.js?v=20261219.2'
const BASE={brook:.54,fall:.63,ford:.73,seep:.24}
export const WATER_SECTIONS=Object.freeze({fall:'water-fall',ford:'water-ford',seep:'water-moss'})
export function upcomingWater(z){
  if(z<68)return 'fall'
  if(z<166)return 'ford'
  if(z>204&&z<297)return 'seep'
  return null
}
export const WIND_SECTIONS=Object.freeze({canopy:'wind-canopy',ridge:'wind-ridge'})
export function upcomingWind(z){
  if(z>442&&z<514)return ['canopy','ridge']
  if(z>=514)return ['ridge']
  return z>103?['canopy']:[]
}
const {sin,cos,hypot,sqrt,PI}=Math
function localSource(z,offset,yaw,sx,sz,span=.66){
  const dx=sx-path(z)-offset,dz=sz-z,side=dx*cos(yaw)-dz*sin(yaw)
  return span*side/hypot(dx,dz,2.65)
}
function channel(z,yaw,offset,start,x,gain,rawBrightness,floor=980,span=.54){
  const pan=localSource(z,offset,yaw,path(start)+x,start,span)
  return {gain,pan,hz:mix(floor,rawBrightness,clamp(sqrt(gain/.59),0,1))}
}
export function soundField(z,yaw,offset=0){
  const absolute=heading(z)+yaw
  const fallReach=band(11,32,41,65,z)
  const fordReach=band(107,130,138,163,z)
  const bridge=band(46,64,78,101,z)
  const brookReach=1-smooth(84,126,z)
  const seepReach=band(251.6,266.2,276.4,290.2,z)
  const forest=band(145,216,436,510,z)
  // A small canopy opens beyond Satsuki before the river crossing.
  // Let a quiet, off-path caller live here without bleeding into the falls.
  const birdCover=Math.max(forest,.52*band(89,99,111,121,z))
  const exposed=smooth(503,549,z)
  const creekX=mix(-4.75,5.9,smooth(48,94,z))+.75*sin(z*.17-1)-offset*.07
  const nearBank=clamp(1-.064*(hypot(creekX-offset,1)-4.75),.73,1.20)
  const sheltered=1-.22*bridge-.21*fallReach
  // The two visually shallow basins have quiet faces and a brighter
  // lip. Follow the rendered channel, with a continuous blend as the
  // walker leaves the lower spill and approaches the upper one.
  const upper=smooth(271.5,277.4,z)
  const rippleZ=mix(270.53,278.39,upper),rippleX=seepBed(rippleZ).x
  const seepNear=clamp((4.44/hypot(rippleX-offset,(z-rippleZ)*.28,1.36))**.72,.65,1.21)
  const crest=Math.max(0,1-Math.abs(z-rippleZ)/2.95)
  return {
    brook:channel(z,absolute,offset,z+2.4,creekX,BASE.brook*brookReach*nearBank*sheltered,3760,980),
    fall:channel(z,absolute,offset,37.4,-7.1,BASE.fall*fallReach*(1-.084*offset),2550,720),
    ford:channel(z,absolute,offset,134.1,-1.15,BASE.ford*fordReach*(1-.055*offset),4920,1250),
    seep:channel(z,absolute,offset,rippleZ,rippleX,BASE.seep*seepReach*seepNear*(.82+.22*crest),5080+510*crest,1430,.66),
    canopy:{gain:.146*forest,hz:1940,pan:.105*sin(.33+z*.02-absolute)},
    ridge:{gain:.178*exposed,hz:1620,pan:.143*sin(.77-absolute)},
    forest,birdCover,exposed,wind:mix(.019,.059,exposed)
  }
}

// Build the wrap in decoded PCM, inside the AAC encoder's lead-in and
// tail. A cosine/sine blend joins the tail into a retained piece of the
// head; last and first samples are then adjacent in the original.
export function stitchLoop(data,from,to,overlap){
  if(!Number.isInteger(from)||!Number.isInteger(to)||!Number.isInteger(overlap)||
     from<0||to>data.length||overlap<2||to-from<3*overlap)return new Float32Array(0)
  const f=new Float32Array(to-from-overlap)
  for(let i=0;i<f.length-overlap;i++)f[i]=data[from+overlap+i]
  for(let i=0;i<overlap;i++){
    const theta=i/(overlap-1)*PI/2
    f[f.length-overlap+i]=data[to-overlap+i]*cos(theta)+data[from+i]*sin(theta)
  }
  return f
}
export function footSurface(z,offset=0){
  if(boardwalkAt(z)||onKuguriTimber(z,path(z)+offset,path))return 'wood'
  // Ten water-crossing treads are centred between 130.5 and 136.9.
  // Don't reuse wet, open gravel throughout the approach to the river.
  if(stoneTreadAt(z)||(z>130.13&&z<137.34)||z>=548)return 'stone'
  return 'soil'
}
// The renderer uses sin(2*phase) for the subtle up/down motion.
// A foot meets the floor at a bottom crossing, not on a separate clock.
export function stepContact(before,after){
  if(!Number.isFinite(before)||!Number.isFinite(after)||after<=before||after-before>PI)return false
  const bottom=3*PI/4
  return Math.floor((after-bottom)/PI)>Math.floor((before-bottom)/PI)
}

export function birdAnchor(z,offset,azimuth,distance){
  const a=heading(z)+azimuth
  return {x:path(z)+offset+distance*sin(a),z:z+distance*cos(a)}
}
export function birdBalance(z,offset,yaw,anchor){
  // Once placed, a caller stays in that tree as the listener walks or turns.
  return localSource(z,offset,heading(z)+yaw,anchor.x,anchor.z,.48)
}
