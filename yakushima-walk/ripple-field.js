// Local velocity differences reveal where a shallow current wraps a
// boulder. A flat deep pool doesn't get the same bright foam.
import {smooth} from './trail.js?v=7'
export function shorelineWeight(thickness,speed,shear,aeration){
  return smooth(.006,.031,thickness)*(1.-smooth(.069,.216,thickness))*
    smooth(.11,.48,speed)*smooth(.07,.36,shear)*(.48+.52*smooth(.13,.61,aeration))
}
export const rippleFieldGLSL=`
float shoreWeight(float depth,float velocity,float shear,float bubbles){
  return smoothstep(.006,.031,depth)*(1.-smoothstep(.069,.216,depth))*
    smoothstep(.11,.48,velocity)*smoothstep(.07,.36,shear)*(.48+.52*smoothstep(.13,.61,bubbles));
}
// Pair samples along the bank-to-bank direction of the same world-space
// current grid we use for advection. The velocity change in the eddy is
// a soft source of surface curl, anchored to the actual obstruction.
vec2 bankShear(vec2 worldPoint,vec2 along,float depth,int region){
  vec2 side=vec2(-along.y,along.x);
  float wide=.28+.37*smoothstep(.029,.50,depth);
  vec4 a=currentAt(worldPoint-side*wide,region);
  vec4 b=currentAt(worldPoint+side*wide,region);
  float scale=smoothstep(.012,.053,min(a.b,b.b));
  float difference=dot(b.rg-a.rg,along);
  return vec2(difference*scale,abs(a.b-b.b));
}
`;
