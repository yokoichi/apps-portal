// Distinct grain behaves within each transverse cedar board. The
// low-frequency knots and old split fibres are UV-anchored to the
// actual planks. Nothing is painted across adjacent boards or gaps.
import {smooth} from './trail.js?v=7'
export const boardEndWear=(z,dist,up)=>Math.max(smooth(-5,-3,z)*(1-smooth(15,17,z)),smooth(55,57,z)*(1-smooth(87,89,z)))*
 (1-smooth(6,13,dist))*smooth(.58,.87,up)
export const boardEndWearGLSL=`
vec3 boardEndWear(vec3 p,vec2 uv,vec2 dx,vec2 dy,float dist,float up){
 float here=max(smoothstep(-5.,-3.,p.z)*(1.-smoothstep(15.,17.,p.z)),
  smoothstep(55.,57.,p.z)*(1.-smoothstep(87.,89.,p.z)));
 float w=here*(1.-smoothstep(6.,13.,dist))*smoothstep(.58,.87,up);
 if(w<.004)return vec3(0.);
 float id=floor(p.z*4.+.5),seed=fract(sin(id*4.412+1.98)*13242.43),
  salt=fract(sin(id*8.719+.72)*6383.71),rare=step(.72,salt);
 vec2 K=vec2(.26+.43*seed,.24+.45*fract(seed*13.13));
 vec2 q=(uv-K)*vec2(18.2,5.7);
 q.y+=.13*sin(q.x*.65+seed*5.);
 float radius=length(q),knot=(1.-smoothstep(.53,1.33,radius))*rare;
 float ring=.5+.5*sin(7.2*radius+.7*sin(q.x*4.2)*sin(q.y*5.1));
 float woodline=uv.y*42.+4.3*n(vec2(uv.x*1.2+seed*4.,uv.y*2.1))+2.7*knot*sin(q.x*.81);
 float edgeAA=1.-smoothstep(.15,1.12,max(length(dx),length(dy))*42.);
 float fibres=smoothstep(.73,.93,.5+.5*sin(woodline*6.283185))*edgeAA;
 float checking=(1.-smoothstep(.024,.084,abs(q.y+.14*sin(q.x*4.5))))
  *smoothstep(.22,1.2,abs(q.x))*(1.-smoothstep(2.6,3.7,abs(q.x)))*rare;
 float oldEnd=smoothstep(.71,.98,abs(uv.x-.5)*2.)*.22;
 return vec3(w*(.11*fibres+.32*knot*(.51+.49*ring)+.44*checking),
    w*(.10*oldEnd+.22*knot*(1.-ring)),w);
}
`
