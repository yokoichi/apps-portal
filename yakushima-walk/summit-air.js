// Model path extinction through two layers of the summit's air. Relative
// world units; atmospheric heights are above the mesh datum, not metres.
import {smooth} from './trail.js?v=7'
const DRY_DENSITY=.00074,HUMID_DENSITY=.001055,ELEVATION_DECAY=.028
const CLEARANCE=53,HEIGHT_PIVOT=25
const dryTint=[.471,.602,.743],wetTint=[.449,.622,.692]
const {exp,abs,max,min}=Math
// Integral of exp(-k*abs(h)) over altitude. Endpoint difference gives the
// actual mean density on a sightline, including rays crossing the inversion.
export function summitHumidityMean(a,b){
 a-=HEIGHT_PIVOT;b-=HEIGHT_PIVOT
 const primitive=h=>Math.sign(h)*(1-exp(-abs(h)*ELEVATION_DECAY))
 return abs(a-b)<.15?exp(-abs(.5*(a+b))*ELEVATION_DECAY)
      : (primitive(b)-primitive(a))/((b-a)*ELEVATION_DECAY)
}
export function summitExtinction(eyeHeight,landHeight,distance){
 const clear=max(0,distance-CLEARANCE)
 const air=summitHumidityMean(eyeHeight,landHeight)*HUMID_DENSITY
 const climb=1-.17*smooth(41,151,min(eyeHeight,landHeight))
 return 1-exp(-clear*(air+DRY_DENSITY*climb))
}
const scalar=a=>Number.isInteger(a)?a+'.0':String(a)
const glVec=a=>'vec3('+a.map(scalar).join(',')+')'
export const summitAirGLSL=`
float humidityPrimitive(float h){
  return sign(h)*(1.-exp(-abs(h)*${ELEVATION_DECAY}));
}
float summitHumidityMean(float a,float b){
  a-=${scalar(HEIGHT_PIVOT)};b-=${scalar(HEIGHT_PIVOT)};
  if(abs(a-b)<.15)return exp(-abs(.5*(a+b))*${ELEVATION_DECAY});
  return (humidityPrimitive(b)-humidityPrimitive(a))/((b-a)*${ELEVATION_DECAY});
}
vec3 airThroughSummit(vec3 land,vec3 p,vec3 dir,float distance,float cloud){
  float humidity=summitHumidityMean(eye.y,p.y)*${HUMID_DENSITY};
  float climb=1.-.17*smoothstep(41.,151.,min(eye.y,p.y));
  float dry=${DRY_DENSITY}*climb;
  float travel=max(0.,distance-${scalar(CLEARANCE)})*(dry+humidity);
  vec3 trans=exp(-travel*vec3(1.084,1.017,.928));
  float humidFraction=humidity/(dry+humidity);
  vec3 pigment=mix(${glVec(dryTint)},${glVec(wetTint)},humidFraction);
  // Forward scatter is a slight milky lift under clouds, not a warm
  // overlay; toward the open sky high ridges keep a cooler silhouette.
  float solar=pow(max(0.,dot(sun,dir)),4.9);
  pigment+=vec3(.109,.091,.062)*solar*(.48+.52*(1.-cloud));
  pigment+=vec3(.018,.024,.045)*smoothstep(-.16,.22,dir.y)*(1.-humidFraction);
  return land*trans+pigment*(1.-trans);
}
`
