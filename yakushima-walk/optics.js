// Water reads copies of opaque colour and depth; it never samples from the
// framebuffer it writes to. Coordinates share the renderer's camera basis.
export const waterOptics=`
uniform sampler2D beforeColor;
uniform highp sampler2D beforeDepth;
uniform sampler2D probeMap;
uniform highp sampler2DShadow shade;
uniform float probeMix, reflectionTier;
float sceneDepth(vec2 p){return .059995/max(.000021,1.000021-texture(beforeDepth,p).r);}
vec3 eyeRay(vec2 p){
  vec2 ndc=p*2.-1.;
  return forward+rightDir*ndc.x/lens.x+upDir*ndc.y/lens.y;
}
vec3 screen(vec3 p){
  vec3 v=p-eye;
  float z=dot(v,forward);
  return vec3(.5+.5*vec2(dot(v,rightDir),dot(v,upDir))*lens/max(.013,z),z);
}
float margin(vec2 p){return min(min(p.x,p.y),min(1.-p.x,1.-p.y));}
vec3 linear(vec3 c){return c*c;}
vec3 encoded(vec3 c){return sqrt(max(c,vec3(0.)));}
vec3 reflectionProbe(vec3 ray,float lod){
  vec3 sky=linear(skyColor(ray))*.48;
  if(probeMix<.016)return sky;
  vec2 p=vec2(atan(ray.x,ray.z)/6.2831853+.5,acos(clamp(ray.y,-1.,1.))/3.14159265);
  vec3 light=exp2(textureLod(probeMap,p,lod).rgb*4.)-1.;
  return mix(sky,light/(1.+light*.66)*.45,probeMix*.89);
}
float sunlight(vec3 p,vec3 nor){
  vec3 q=lightSpace(p+nor*.032)*.5+.5;
  float fade=1.-smoothstep(.405,.496,max(abs(q.x-.5),abs(q.y-.5)));
  return mix(.48,texture(shade,q-vec3(0.,0.,.00038)),fade);
}
// Near, upward rays can reflect the actual bank or a cedar trunk. Misses
// and screen edges fade to the directional probe, not to black.
vec3 geometryReflection(vec3 p,vec3 r,vec3 normal,vec3 fallback){
  float t=.29,lastT=.06,lastDiff=-1.;
  vec3 best=fallback;
  for(int i=0;i<9;i++){
    vec3 q=screen(p+t*r);
    if(q.z<.09||margin(q.xy)<.009)break;
    float d=sceneDepth(q.xy);
    float diff=q.z-d;
    if(diff>.0&&lastDiff<.0&&diff<max(.46,t*.54)){
      float a=lastT,b=t;
      for(int j=0;j<3;j++){
        float h=.5*(a+b);
        vec3 uv=screen(p+h*r);
        if(uv.z>sceneDepth(uv.xy))b=h;else a=h;
      }
      vec3 uv=screen(p+(.5*(a+b))*r);
      float at=sceneDepth(uv.xy);
      vec3 hit=eye+eyeRay(uv.xy)*at;
      float away=dot(hit-p,normal);
      float weight=smoothstep(.026,.095,margin(uv.xy))*(1.-smoothstep(7.,16.,t))
                   *smoothstep(.035,.18,away)*.91;
      if(dot(hit-p,r)>.17){
        best=mix(fallback,linear(texture(beforeColor,uv.xy).rgb),weight);
        if(weight>.015)break;
      }
    }
    lastT=t;lastDiff=diff;
    t=t*1.41+.16;
  }
  return best;
}
float delta(vec2 s,vec2 di){return n(s+di)-n(s-di);}
void main(){
  vec3 normal0=normalize(normal);
  vec3 ray=world-eye;float distanceToWater=length(ray);
  vec3 dir=ray/max(.002,distanceToWater);
  if(kind==27){
    float rope=(1.-smoothstep(.35,1.,abs(uv.x)))*uv.y*(1.-uv.y)*2.27;
    float bubbles=.58*n(vec2(uv.x*.83+uv.y*.53,uv.y*1.48-time*.57))
                   +.42*n(vec2(uv.x*.59+uv.y*.24,uv.y*4.21-time*1.08));
    float broken=smoothstep(.35,.69,bubbles);
    float shadow=sunlight(world,normal0);
    vec3 color=mix(vec3(.60,.72,.71),vec3(.92,.941,.914),shadow);
    pixel=vec4(color,rope*broken*min(.86,lightness));
    return;
  }
  bool cascade=kind==24&&world.z<61.;
  bool ford=kind==24&&!cascade;
  vec2 s=ford?uv*vec2(.31,.36):cascade?uv*vec2(.69,.48):world.xz*vec2(.19,.36);
  float rate=ford?-.29:cascade?.62:.22;
  vec2 flow=s+vec2(.021*time,rate*time);
  vec2 crossflow=vec2(s.x*1.53+s.y*.29,s.y*.58)+vec2(.036*time,rate*1.51*time);
  vec2 t=vec2(delta(flow,vec2(.011,.0)),delta(flow,vec2(.0,.018)));
  vec2 q=vec2(delta(crossflow,vec2(.026,.0)),delta(crossflow,vec2(.0,.023)));
  vec2 slope=t*.57+q*.46;
  vec3 N=normalize(normal0+vec3(slope.x,0.,slope.y)*(cascade?.98:1.06));
  vec3 P=screen(world);vec2 original=clamp(P.xy,vec2(.001),vec2(.999));
  float zBed=sceneDepth(original);
  float vFacing=clamp(dot(-dir,N),0.,1.);
  float distanceUnder=clamp((zBed-P.z)/max(.12,dot(dir,forward)),0.,5.2);
  float thickness=distanceUnder*max(.13,abs(dot(dir,normal0)));
  vec3 refracted=refract(dir,N,.7519);
  float underwaterRay=clamp(thickness/max(.14,abs(dot(refracted,normal0))),0.,5.7);
  vec3 distorted=screen(world+refracted*underwaterRay);
  vec2 shift=original+(distorted.xy-original)*(cascade?.41:.81);
  float inView=smoothstep(.009,.06,margin(shift));
  float refractedDepth=sceneDepth(clamp(shift,vec2(.002),vec2(.998)));
  // Do not pull a dry stone, unrelated riverbank, or the sky through the
  // surface when the refracted ray leaves the water.
  float disjoint=abs(refractedDepth-zBed)/max(.64,distanceUnder*.88);
  float accept=inView*smoothstep(P.z-.009,P.z+.11,refractedDepth)*(1.-smoothstep(.77,2.6,disjoint));
  vec3 bed=linear(texture(beforeColor,mix(original,shift,accept)).rgb);
  vec3 extinction=exp(-vec3(.96,.51,.395)*underwaterRay);
  vec3 scattered=vec3(.035,.108,.098)*(1.+.26*n(flow*.73));
  float shadeValue=sunlight(world,N);
  float shiver=n(crossflow*vec2(2.37,1.35)+slope*.24);
  float caustic=(1.-smoothstep(.018,.096,abs(shiver-.519)))*smoothstep(.18,.83,shadeValue)
                *smoothstep(.13,.37,thickness)*(1.-smoothstep(.59,1.53,thickness));
  vec3 transmitted=(bed*(.98+caustic*.28))*extinction+scattered*(1.-extinction);
  vec3 reflectRay=reflect(dir,N);
  vec3 reflected=reflectionProbe(reflectRay,cascade?2.9:1.5);
  float fresnel=.0204+.9796*pow(1.-vFacing,5.);
  if(reflectionTier>.5&&distanceToWater<30.&&fresnel>.073&&reflectRay.y>.037&&!cascade)
    reflected=geometryReflection(world+N*.038,reflectRay,N,reflected);
  vec3 c=mix(transmitted,reflected,fresnel*(cascade?.67:.90));
  float banding=.43*n(flow)+.34*n(crossflow*vec2(2.3,.81))+.23*n(s*.61);
  float bit=smoothstep(.563,.733,banding);
  float seam=smoothstep(.009,.039,thickness)*(1.-smoothstep(.059,.18,thickness));
  float sweep=.68*n(flow*vec2(1.61,.85))+.32*n(crossflow*vec2(2.47,1.17));
  float scatteredFroth=smoothstep(.603,.742,sweep)*smoothstep(.036,.143,thickness)
    *(1.-smoothstep(.33,.73,thickness));
  // The steeper sheets entrain air, but glassy pauses between the
  // drops still show submerged granite. Thin, irregular streams spend
  // less light on foam than a uniform white strip would.
  float drop=smoothstep(.155,.66,1.-normal0.y);
  float spark=smoothstep(.38,.81,.63*n(flow*vec2(2.6,1.41))+.37*n(crossflow*vec2(3.1,.93)));
  float turbulent=mix(.31,.91,drop)*(.59+.41*spark);
  float foam=bit*(cascade?turbulent:.019)+seam*smoothstep(.48,.69,banding)*.59+
    scatteredFroth*(cascade?.21+.23*drop:.20);
  float solar=pow(max(0.,dot(reflectRay,sun)),cascade?65.:96.);
  c+=solar*vec3(.79,.68,.54)*shadeValue*(.22+.88*n(crossflow));
  c+=vec3(.14,.214,.262)*smoothstep(.615,.78,sweep)*fresnel*(.38+.62*shadeValue);
  c=mix(c,vec3(.71,.78,.744)*(.76+.24*shadeValue),clamp(foam,.0,.84));
  float haze=smoothstep(8.,45.,distanceToWater);
  vec3 colour=mix(encoded(c),vec3(.474,.609,.647),haze*.54);
  float edge=1.-smoothstep(.81,1.045,abs(uv.x));
  pixel=vec4(colour,(cascade?.86:.95)*(.18+.82*edge));
}
`;
