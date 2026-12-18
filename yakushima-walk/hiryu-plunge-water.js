// The Hiryu chute enters its pool around the five spray sources. This
// optical treatment reads the same water, terrain depth, and solved
// current. It adds no water plane, collision, image or sound.
const x0=-2.83,z0=37.38
const tx=.491, tz=-.871
const smooth=(a,b,n)=>{const v=Math.max(0,Math.min(1,(n-a)/(b-a)));return v*v*(3-2*v)}
export function plungeProfile(x,z){
 if(z<27.9||z>44.8||x< -7.6||x>2.94)return {bowl:0,shoulder:0}
 const x1=x-x0,z1=z-z0
 const along=x1*tx+z1*tz,side=-x1*tz+z1*tx
 const axis=Math.hypot((along-.55)/4.98,side/1.54)
 const bowl=1-smooth(.54,1.28,axis)
 const bed=(1-smooth(.68,1.35,Math.hypot((along-.79)/5.90,(side-.68)/2.07)))*(1-.78*bowl)
 return {bowl,shoulder:bed}
}
export const hiryuPlungeGLSL=`
vec4 plungePocket(vec2 p,float clock,out vec2 ripple){
  ripple=vec2(0.);
  if(p.y<27.9||p.y>44.8||p.x< -7.6||p.x>2.94)return vec4(0.);
  const vec2 down=vec2(${tx},${tz}),sideAxis=vec2(${-tz},${tx});
  vec2 q=p-vec2(${x0},${z0});
  vec2 uv=vec2(dot(q,down),dot(q,sideAxis));
  float bowl=1.-smoothstep(.54,1.28,length(vec2((uv.x-.55)/4.98,uv.y/1.54)));
  float bed=(1.-smoothstep(.68,1.35,length(vec2((uv.x-.79)/5.90,(uv.y-.68)/2.07))))*(1.-.78*bowl);
  // Elliptic ripples issue at the toe and are pushed downstream.
  // Where the river deepens and can no longer show the bed, their
  // light is seen only in the upward reflection and the bubbles.
  vec2 q0=uv*vec2(.70,1.27),q1=(uv-vec2(.43,.22))*vec2(.73,1.12);
  float d0=max(.022,length(q0)),d1=max(.022,length(q1));
  float flow=.072*sin(uv.x*1.63+uv.y*3.6-clock*.53);
  float wave0=sin(d0*15.7-clock*5.27+flow*3.6);
  float wave1=sin(d1*18.1-clock*5.92);
  float wet=(1.-smoothstep(.50,2.56,d0))*smoothstep(-.67,.67,uv.x);
  ripple=vec2(dot(vec2(wave0,d0*.053),vec2(.151,.22)),.113*wave1)*wet*.81;
  ripple=ripple.x*down+ripple.y*sideAxis;
  float crests=smoothstep(.483,.862,wave0*.5+.5)*smoothstep(.22,.83,n(q0*2.65+vec2(clock*.052,-clock*.023)));
  float density=1.-smoothstep(.54,1.81,d0);
  float ribbon=smoothstep(.08,.41,uv.x)*(1.-smoothstep(1.96,3.28,uv.x))
    *(1.-smoothstep(.21,1.11,abs(uv.y+.30-.16*sin(uv.x*2.4))));
  float seams=max(density*smoothstep(-.45,.39,uv.x),.43*ribbon)*crests;
  return vec4(bowl,bed,seams,wet);
}
`
