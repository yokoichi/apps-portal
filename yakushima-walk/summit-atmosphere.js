// Thin gorge humidity follows the landscape. Integrated world-space
// intervals use the actual terrain depth: a cloud never paints over a
// nearer ridge and is continuous through the skyline edge.
export const summitAtmosphere=`
vec2 vapourInterval(vec3 ray,float distance,vec3 centre,vec3 extent){
  vec3 q=(eye-centre)/extent,v=ray/extent;
  float a=dot(v,v),b=dot(v,q),c=dot(q,q)-1.;
  float det=b*b-a*c;
  if(det<=0.)return vec2(0.);
  float d=sqrt(det);
  return vec2(max(0.,(-b-d)/a),min(distance,(-b+d)/a));
}
float gorgeDrift(vec3 ray,float depth,vec3 centre,vec3 extent,float w){
  vec2 hit=vapourInterval(ray,depth,centre,extent);
  if(hit.y<=hit.x)return 0.;
  vec3 p=eye+ray*mix(hit.x,hit.y,.59);
  vec2 at=p.xz*vec2(.012,.008)+vec2(-time*.00062,w);
  float filament=n(at*vec2(1.96,.68)+vec2(.032*p.y,.37));
  float fray=.68*n(at)+.21*n(at*1.76+vec2(.15,.37))+.11*filament;
  float bellow=1.-clamp(length((p-centre)/extent),0.,1.);
  return (1.-exp(-(hit.y-hit.x)*.0087))*(.085+.915*smoothstep(.25,.78,fray))*smoothstep(.024,.62,bellow);
}
vec3 overGorge(vec3 color,vec3 ray,float dist){
  if(dist<73.||ray.z<.12||ray.y>.059)return color;
  float right=gorgeDrift(ray,dist,vec3(143.,33.,975.),vec3(123.,7.6,96.),.7);
  float valley=gorgeDrift(ray,dist,vec3(-22.,10.,817.),vec3(94.,6.8,83.),.3);
  float bend=gorgeDrift(ray,dist,vec3(-113.,18.,771.),vec3(172.,8.5,104.),.1);
  float spur=gorgeDrift(ray,dist,vec3(103.,49.,862.),vec3(122.,8.,84.),.48);
  float mist=1.-(1.-.43*right)*(1.-.66*valley)*(1.-.48*bend)*(1.-.45*spur);
  float envelope=smoothstep(74.,153.,dist)*smoothstep(.125,.334,ray.z)*(1.-smoothstep(.033,.060,ray.y));
  float pearl=pow(max(0.,dot(ray,sun)),5.8);
  return mix(color,mix(vec3(.591,.699,.752),vec3(.740,.799,.797),pearl),mist*.87*envelope);
}
vec4 cloudShoulder(vec3 ray,float dist,vec3 centre,vec3 radius,float salt){
  vec2 hit=vapourInterval(ray,dist,centre,radius);
  if(hit.y<=hit.x)return vec4(0.);
  float delta=(hit.y-hit.x)/4.;
  vec3 mixed=vec3(0.);
  float rest=1.;
  for(int i=0;i<4;i++){
    vec3 p=eye+ray*(hit.x+(float(i)+.50)*delta);
    vec3 local=(p-centre)/radius;
    vec2 at=p.xz*vec2(.0039,.0062)+vec2(time*.00043,salt+local.y*.143);
    float broad=.62*n(at)+.38*n(at*2.97+vec2(.39,local.y*.184));
    float fringe=n(at*5.72+vec2(.023+local.y*.11,.70));
    float envelope=1.-dot(local,local);
    float density=smoothstep(.036,.72,envelope*.91+.62*(broad-.54)+.17*(fringe-.48));
    float shade=smoothstep(-.61,.46,local.y+.48*(broad-.49));
    vec3 cool=vec3(.617,.708,.787),rim=vec3(.985,.973,.937);
    vec3 illuminate=mix(cool,rim,.27+.69*shade);
    float a=1.-exp(-delta*density*.014);
    mixed+=rest*a*illuminate;
    rest*=1.-a;
  }
  return vec4(mixed,1.-rest);
}
vec3 ridgeClouds(vec3 color,vec3 dir,float dist){
  if(openness<.46||dir.z<.12||dir.y<.014||dir.y>.47||dist<282.)return color;
  // Layer count and extents are independent from the view. Long thin
  // cloud bands cross the real ridge silhouette instead of following it.
  vec4 far=cloudShoulder(dir,dist,vec3(-356.+time*.15,187.,1418.),
                         vec3(248.,23.,129.),.26);
  vec4 near=cloudShoulder(dir,dist,vec3(168.+time*.13,157.,1160.),
                          vec3(160.,19.,116.),.68);
  float ready=smoothstep(.46,.96,openness)*smoothstep(.014,.043,dir.y)
    *smoothstep(.12,.37,dir.z)*smoothstep(283.,364.,dist);
  color=mix(color,far.rgb+color*(1.-far.a),ready*.84);
  return mix(color,near.rgb+color*(1.-near.a),ready*.80);
}
`;
