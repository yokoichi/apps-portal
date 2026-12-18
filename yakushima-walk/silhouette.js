// A narrow outline resolve. Color-only detail must not be blurred as much
// as a geometry boundary, e.g. fine dark leaves against a bright sky.
import {smooth} from './trail.js?v=7'
export function silhouetteResolve(M,R,U,L,D,z,zR,zU,zL,zD){
  const contrast=Math.max(M,R,U,L,D)-Math.min(M,R,U,L,D)
  const gradient=[D-U,R-L]
  const span=Math.hypot(...gradient)||1
  const outline=Math.max(...[zR,zU,zL,zD].map(k=>Math.abs(k-z)))/Math.max(.33,z)
  const amount=smooth(.078,.268,contrast)*(.105+.413*smooth(.075,.52,outline))
  return {mix:amount,direction:gradient.map(g=>g/span)}
}
export const silhouetteGLSL=`
float gray(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
vec3 settleSilhouette(vec2 p,vec3 src,vec3 l,vec3 r,vec3 d,vec3 u,float z,float low,out float weight){
  vec4 g=vec4(gray(l),gray(r),gray(d),gray(u));
  float mid=gray(src);
  float upper=max(mid,max(max(g.x,g.y),max(g.z,g.w)));
  float lower=min(mid,min(min(g.x,g.y),min(g.z,g.w)));
  float span=upper-lower;
  weight=0.;
  if(span<.078)return src;
  vec2 dir=vec2(g.z-g.w,g.y-g.x);
  float size=length(dir);
  if(size<.010)return src;
  dir/=size;
  // Detect boundaries from depth on both sides of only the dominant
  // edge. Never use a far depth to spread oozing shadows through trunks.
  vec2 across=vec2(-dir.y,dir.x)*texel;
  vec2 diagonal=dir*texel*(low>.5?.59:.89);
  float dz=max(abs(cameraDepth(clamp(p+across,texel,1.-texel))-z),
               abs(cameraDepth(clamp(p-across,texel,1.-texel))-z))/max(z,.33);
  weight=smoothstep(.078,.268,span)*(.105+.413*smoothstep(.075,.52,dz));
  vec3 A=texture(colorBuffer,clamp(p+diagonal,texel,1.-texel)).rgb;
  vec3 B=texture(colorBuffer,clamp(p-diagonal,texel,1.-texel)).rgb;
  return mix(src,(A+B)*.5,weight*(low>.5?.83:1.));
}
`
