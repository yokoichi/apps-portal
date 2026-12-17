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
  float fray=.64*n(at)+.36*n(at*2.65+vec2(.16,.39));
  float bellow=1.-clamp(length((p-centre)/extent),0.,1.);
  return (1.-exp(-(far-near)*.009))*smoothstep(.255,.695,fray)*smoothstep(.04,.61,bellow);
}
vec3 overGorge(vec3 color,vec3 ray,float dist){
  if(dist<100.||ray.z<.23||ray.y>.055)return color;
  float right=gorgeDrift(ray,dist,vec3(143.,26.,975.),vec3(126.,9.5,73.),.7);
  float valley=gorgeDrift(ray,dist,vec3(-22.,17.,817.),vec3(84.,8.0,78.),.3);
  float bend=gorgeDrift(ray,dist,vec3(-102.,13.,746.),vec3(102.,6.5,52.),.1);
  float mist=1.-(1.-.54*right)*(1.-.78*valley)*(1.-.64*bend);
  return mix(color,vec3(.615,.734,.729),mist);
}
`;
