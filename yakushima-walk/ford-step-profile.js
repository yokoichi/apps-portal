// Rounding a river-worn stepping stone does not mean every block is an
// identical egg. Keep centres and the walking crown, shaping only dry
// granite shoulders with a small differentiated weathered offset.
import {smooth} from './trail.js?v=7'
export function fordStepContour(px,py,pz,{x,y,z,rx,ry,rz,f,t,a,seed}){
 const edge=smooth(-.16,.32,f)*(1-smooth(.77,.985,f))
 const joint=.62*Math.sin(2*a+seed)+.38*Math.cos(3*a-seed*.71)
 const flank=.084*edge*joint
 const shear=.07*edge*Math.sin(a*4+seed*.61)
 const dx=rx*t*(Math.cos(a)*flank-Math.sin(a)*shear)
 const dz=rz*t*(Math.sin(a)*flank+Math.cos(a)*shear)
 const dy=ry*edge*(.055*Math.sin(3*a+seed*.94)-.031*Math.cos(a*2+seed))
 return [px+dx,py+dy,pz+dz]
}
export const fordStepGLSL=`
vec3 fordStepGrain(vec3 p,vec2 uv,float grain,float bed,float damp,float distance){
 float fading=1.-smoothstep(8.,23.,distance);
 float mineral=n(vec2(p.x*.81+p.z*.49,p.y*1.43+p.z*.16)+vec2(uv.x*.19,.24));
 float seam=(1.-smoothstep(.022,.096,abs(mineral-.52)))*smoothstep(.26,.79,bed);
 float variety=smoothstep(.16,.84,fract(uv.x*.271));
 vec3 tone=mix(vec3(.85,.97,1.04),vec3(1.083,1.021,.901),variety);
 return mix(vec3(1.),tone*(1.-.24*seam)+vec3(.048,.042,.026)*smoothstep(.68,.91,grain)*(1.-damp),fading);
}
`;
