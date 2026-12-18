// A few leaves tumble under the canopy and settle; minute particles are
// visible only in the actual sun patches. No camera-attached overlay.
import {path,limit} from './trail.js?v=7'
export const airRooms=Object.freeze([
 [37.4,2.4,4.2,3.6],[98.7,-1.9,2.3,2.5],[184.6,1.9,3.2,3.6],
 [270.6,-2.21,2.9,4.0],[281.8,2.63,3.9,4.1],[291.9,-2.1,2.9,4.2],
 [350.2,2.68,2.8,3.6],[407.8,-2.11,3.4,3.8],[468.2,2.0,2.7,4.1]
].map(Object.freeze))
export const airRoomAt=z=>airRooms.filter(([p])=>Math.abs(p-z)<20.0)
const spiral=n=>n*2.3999632297
export function packAir(rooms,ground,rand,high=true){
 const vertices=[],indices=[]
 for(const [z,d,R,Z] of rooms){
  const random=rand(177911+Math.round(z*6493)),x=path(z)+d
  const count=high?30:14
  for(let j=0;j<count;j++){
   const phi=spiral(j),reach=.25+.70*random(),u=x+R*reach*Math.cos(phi),v=z+Z*reach*Math.sin(phi)
   const seed=random(),leaf=j%9===1&&j<count-2
   const base=vertices.length/10
   const y=ground(u,v)+(leaf?4.0+2.57*random():.85+3.51*random())
   const span=leaf?.039+.063*random():.0048+.009*random()
   const L=leaf?.53+.38*random():.36+.9*random()
   const style=leaf?.2+.74*random():0.
   const spread=leaf?.24+.42*random():.07+.18*random()
   for(const [a,b] of [[-1.,-1.],[1.,-1.],[1.,1.],[-1.,1.]])
    vertices.push(u,y,v,L,span,style,seed,spread,a,b)
   indices.push(base,base+1,base+2,base,base+2,base+3)
  }
 }
 return {vertices:new Float32Array(vertices),indices:new Uint32Array(indices)}
}
export const airVertex=`#version 300 es
precision highp float;
layout(location=0) in vec3 source;
layout(location=1) in vec3 blade;
layout(location=2) in vec4 properties;
uniform vec3 eye,rightDir,upDir,forward;
uniform vec2 lens;
uniform float time;
out vec3 point;
out vec2 local;
out float alpha,style,spin;
void main(){
  float seed=properties.x;
  bool leafy=blade.z>.12;
  float base=seed*19.;
  float t=fract(time*(leafy?.094:.031)+seed);
  vec3 p=source;
  vec2 wind=vec2(sin(time*.42+base),cos(time*.49+base*.81));
  p.xz+=properties.y*(wind*.17+vec2(sin(t*8.41+base),cos(t*6.61+base)));
  float fall=leafy?(t*(.46+.54*t))*5.81:.39*sin(time*.58+seed*29.);
  p.y-=fall*blade.x;
  point=p;
  vec3 delta=p-eye;
  float range=length(delta);
  float fade=smoothstep(.08,.23,t)*(1.-smoothstep(.63,.90,t));
  alpha=(1.-smoothstep(11.5,21.8,range))*smoothstep(.80,2.35,range)*fade;
  local=properties.zw;style=blade.z;
  spin=time*(.32+seed*2.31)+base;
  if(leafy){
    vec3 a=vec3(cos(spin),.36*sin(spin*.82),sin(spin));
    vec3 b=vec3(-sin(spin)*cos(spin*.77),sin(spin*.77),cos(spin)*cos(spin*.77));
    p+=a*local.x*(blade.y*.49)+b*local.y*blade.y;
  }else p+=rightDir*local.x*blade.y+upDir*local.y*blade.y*.83;
  delta=p-eye;
  float z=dot(delta,forward);
  gl_Position=vec4(dot(delta,rightDir)*lens.x,dot(delta,upDir)*lens.y,z*1.000042-.11999,z);
}`
export const airFragment=`#version 300 es
precision highp float;
precision highp sampler2DShadow;
in vec3 point;
in vec2 local;
in float alpha,style,spin;
uniform sampler2DShadow shade;
uniform vec3 anchor;
out vec4 pixel;
const vec3 sun=vec3(.433,.797,.421);
float lit(vec3 p){
  vec3 q=p-anchor,e=normalize(vec3(sun.z,0.,-sun.x));
  vec3 at=.5+.5*vec3(dot(q,e)/27.,dot(q,cross(e,sun))/27.,-dot(q,sun)/60.);
  float inMap=1.-smoothstep(.395,.491,max(abs(at.x-.5),abs(at.y-.5)));
  return inMap*texture(shade,at-vec3(0.,0.,.00038));
}
void main(){
  if(alpha<.006)discard;
  float sunlit=lit(point);
  if(style<.12){
    float rim=1.-smoothstep(.28,1.,dot(local,local));
    float spot=rim*alpha*.30*smoothstep(.54,.89,sunlit);
    if(spot<.009)discard;
    pixel=vec4(.843,.866,.716,spot);
  }else{
    float width=(1.-pow(abs(local.y),1.31));
    float taper=width*(.76+.05*sin(local.y*9.4+2.1*style));
    float edge=1.-smoothstep(taper-.079,taper,abs(local.x+.14*local.y));
    if(edge<.035)discard;
    float vein=(1.-smoothstep(.018,.076,abs(local.x+.15*local.y)))*width;
    vec3 tone=mix(vec3(.22,.243,.118),vec3(.507,.346,.168),style);
    float flutter=.73+.27*sin(spin*1.77);
    tone*=mix(.70,1.44,sunlit*flutter);
    pixel=vec4(tone+vec3(.133,.071,.025)*vein,alpha*edge*.92);
  }
}`
