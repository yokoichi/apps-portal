// Localized banks of valley humidity; the terrain still writes real
// depth so mist behind a nearer ridge does not veil its face.
export const summitAtmosphere=`
float gorgeDrift(vec3 ray,float depth,vec3 centre,vec3 extent,float w){
  vec3 q=(eye-centre)/extent,v=ray/extent;
  float a=dot(v,v), b=dot(v,q), c=dot(q,q)-1.;
  float det=b*b-a*c;
  if(det<=0.)return 0.;
  float d=sqrt(det);
  float near=max(0.,(-b-d)/a),far=min(depth,(-b+d)/a);
  if(far<=near)return 0.;
  vec3 p=eye+ray*mix(near,far,.56);
  vec2 at=p.xz*vec2(.016,.012)+vec2(-time*.0009,w);
  float fray=.83*n(at)+.17*n(at*1.75+vec2(.16,.39));
  float bellow=1.-clamp(length((p-centre)/extent),0.,1.);
  return (1.-exp(-(far-near)*.009))*(.14+.86*smoothstep(.21,.77,fray))*smoothstep(.04,.61,bellow);
}
vec3 overGorge(vec3 color,vec3 ray,float dist){
  if(dist<100.||ray.z<.23||ray.y>.055)return color;
  float right=gorgeDrift(ray,dist,vec3(143.,26.,975.),vec3(126.,9.5,73.),.7);
  float valley=gorgeDrift(ray,dist,vec3(-22.,17.,817.),vec3(84.,8.0,78.),.3);
  float bend=gorgeDrift(ray,dist,vec3(-93.,29.,713.),vec3(201.,12.5,89.),.1);
  float spur=gorgeDrift(ray,dist,vec3(101.,41.,862.),vec3(137.,10.,67.),.48);
  float mist=1.-(1.-.58*right)*(1.-.78*valley)*(1.-.81*bend)*(1.-.72*spur);
  return mix(color,vec3(.615,.734,.729),mist);
}
`;
