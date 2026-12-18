// Relative in-scattering through the actual summit terrain, not a
// color ramp painted onto the mountains. Coordinates are model units.
import {smooth} from './trail.js?v=7'
const LOW_DENSITY=.00083,BASIN_DENSITY=.00045,ELEVATION_DECAY=.0183
const CLEARANCE=53,HEIGHT_PIVOT=18
const hazeTint=[.447,.615,.712],skyTint=[.447,.579,.754]
const {exp,abs,max,min}=Math
export function summitExtinction(eyeHeight,landHeight,distance){
 const avg=.46*eyeHeight+.54*landHeight
 const thin=BASIN_DENSITY*exp(-abs(avg-HEIGHT_PIVOT)*ELEVATION_DECAY)
 const climb=1-.31*smooth(35,190,avg)
 const floor=1-smooth(-49,50,landHeight)
 return 1-exp(-max(0,distance-CLEARANCE)*((LOW_DENSITY+thin)*climb+.25*thin*floor))
}
const scalar=a=>Number.isInteger(a)?a+'.0':String(a)
const glVec=a=>'vec3('+a.map(scalar).join(',')+')'
export const summitAirGLSL=`
vec3 airThroughSummit(vec3 land,vec3 p,vec3 dir,float distance,float cloud){
  float avg=.46*eye.y+.54*p.y;
  float thin=${BASIN_DENSITY}*exp(-abs(avg-${scalar(HEIGHT_PIVOT)})*${ELEVATION_DECAY});
  float climb=1.-.31*smoothstep(35.,190.,avg);
  float valley=1.-smoothstep(-49.,50.,p.y);
  float travel=max(0.,distance-${scalar(CLEARANCE)})*((${LOW_DENSITY}+thin)*climb+.25*thin*valley);
  vec3 trans=exp(-travel*vec3(1.104,1.006,.884));
  float solar=pow(max(0.,dot(sun,dir)),4.2);
  vec3 pigment=mix(${glVec(hazeTint)},${glVec(skyTint)},
                  smoothstep(-.26,.115,dir.y+.028));
  // Forward scatter is small and only present where light can reach
  // the suspended air. It cannot paint a cloud across a dark near peak.
  pigment+=vec3(.110,.096,.071)*solar*(.47+.53*(1.-cloud));
  pigment=mix(pigment,vec3(.494,.625,.705),valley*.21);
  return land*trans+pigment*(1.-trans);
}
`
