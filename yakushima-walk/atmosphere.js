// Scene units, not geodetic data. The cloud bank is a bounded air volume
// rather than a background image projected onto the horizon.
export const CLOUD_BOTTOM=91,CLOUD_TOP=161
export const CLOUD_RANGE=1370
export function cloudSpan(altitude,up){
  if(up<=.004)return null
  const a=Math.max(0,(CLOUD_BOTTOM-altitude)/up)
  const b=Math.min(CLOUD_RANGE,(CLOUD_TOP-altitude)/up)
  return b>a?[a,b]:null
}
export const cloudFormation=`
const vec3 cloudCentres[9]=vec3[9](
  vec3(-213.,115.,847.),vec3(-186.,136.,844.),vec3(-99.,148.,894.),
  vec3(-265.,118.,779.),vec3(-102.,117.,986.),vec3(238.,121.,953.),
  vec3(260.,144.,931.),vec3(79.,130.,836.),vec3(-19.,153.,458.));
const vec3 cloudRadii[9]=vec3[9](
  vec3(93.,25.,98.),vec3(67.,36.,78.),vec3(42.,32.,58.),
  vec3(81.,32.,68.),vec3(58.,22.,72.),vec3(112.,31.,126.),
  vec3(83.,39.,89.),vec3(67.,31.,84.),vec3(67.,21.,68.));
// The same silhouettes also shade the slope, under a directional sun.
float cloudFormationAt(vec3 p){
  p.x+=time*.28;
  float field=-2.;
  for(int i=0;i<9;i++){
    vec3 v=(p-cloudCentres[i])/cloudRadii[i];
    field=max(field,1.-dot(v,v));
  }
  return field;
}
`;
export const cloudVolume=`
uniform float lowSky;
vec2 cloudBounds(vec3 point,vec3 ray){
  point.x+=time*.28;
  vec2 hit=vec2(100000.,0.);
  for(int i=0;i<9;i++){
    vec3 radius=cloudRadii[i]*1.065;
    vec3 p=(point-cloudCentres[i])/radius,d=ray/radius;
    float a=dot(d,d),b=dot(p,d),c=dot(p,p)-1.,q=b*b-a*c;
    if(q>.0&&a>.00000001){
      vec2 interval=(-b+vec2(-1.,1.)*sqrt(q))/a;
      if(interval.y>.0)hit=vec2(min(hit.x,interval.x),max(hit.y,interval.y));
    }
  }
  return hit;
}
float vnoise(vec3 p){
  float i=floor(p.y),r=fract(p.y),s=r*r*(3.-2.*r);
  vec2 v=p.xz+i*vec2(.173,.413);
  return mix(n(v),n(v+vec2(.173,.413)),s);
}
float cloudField(vec3 p,float high){
  vec3 world=p*vec3(.0043,.018,.0041)+vec3(.131+time*.00035,.173,.42);
  world.y+=(n(world.xz*.52)-.5)*.61;
  float bulk=vnoise(world);
  float swirl=vnoise(world*vec3(2.68,1.81,2.51)+vec3(.16,.23,bulk*.14));
  float detail=high>.5?vnoise(world*vec3(6.17,3.13,5.71)+vec3(bulk*.22,.19,swirl*.14)):swirl;
  return .60*bulk+.29*swirl+.11*detail;
}
vec3 cloudSky(vec3 ray,vec3 background){
  if(openness<.15||ray.y<.005)return background;
  vec2 hit=cloudBounds(eye,ray);
  float start=max(max(.0,hit.x),(${CLOUD_BOTTOM}.0-eye.y)/ray.y);
  float end=min(min(${CLOUD_RANGE}.0,hit.y),(${CLOUD_TOP}.0-eye.y)/ray.y);
  if(end<=start)return background;
  int steps=lowSky>.5?8:14;
  float lengthOfStep=(end-start)/float(steps);
  float variance=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.50;
  vec3 scattering=vec3(.0);
  float left=1.;
  for(int i=0;i<14;i++){
    if(i>=steps||left<.025)break;
    float rayLength=start+lengthOfStep*(float(i)+.52+variance*.21);
    vec3 point=eye+ray*rayLength;
    float altitude=(point.y-${CLOUD_BOTTOM}.0)/(${CLOUD_TOP-CLOUD_BOTTOM}.0);
    float form=smoothstep(.018,.255,altitude)*(1.-smoothstep(.79,.995,altitude));
    float envelope=cloudFormationAt(point);
    if(envelope<-.20)continue;
    float raw=cloudField(point,1.-lowSky);
    float fringe=smoothstep(.335,.691,raw);
    float density=smoothstep(.107,.69,envelope+(raw-.53)*1.31)*form*(.37+.63*fringe);
    if(density<.004)continue;
    float shadow=smoothstep(.12,.77,cloudFormationAt(point+sun*27.)+(raw-.59)*.36);
    float rim=1.-smoothstep(.052,.47,envelope);
    vec3 cool=vec3(.563,.674,.759),warm=vec3(.994,.987,.970);
    vec3 shade=mix(cool,warm,clamp(.30+altitude*.64+.34*rim-.31*shadow,0.,1.));
    float opacity=1.-exp(-density*lengthOfStep*.047);
    scattering+=left*opacity*shade;
    left*=1.-opacity;
  }
  vec3 sky=scattering+left*background;
  return mix(background,sky,smoothstep(.15,.96,openness)*smoothstep(.018,.049,ray.y)*.82);
}
`;
