// Small refractive wave lenses on the *accepted riverbed hit*. The
// Hessian of the original analytic surface gives local convergence; it
// is an artistic approximation, not a hydrological simulation.
import {smooth} from './trail.js?v=7'
const waves=[
 [1.,0.,18.4,4.06,1.18,.42],
 [.43,.902828,24.2,4.68,-1.37,1.83],
 [-.808736,.588435,13.5,2.72,.81,3.11],
 [.207912,-.978148,29.1,4.19,1.62,2.52]
]
export function causticFocus(p,time,depth){
 let xx=0,yy=0,xy=0
 for(const [x,z,k,C,w,phase] of waves){
  const c=C*Math.cos(k*(x*p[0]+z*p[1])+w*time+phase)
  xx+=c*x*x;yy+=c*z*z;xy+=c*x*z
 }
 const q=Math.min(.92,Math.max(0,depth))*.247
 const det=(1+q*xx)*(1+q*yy)-q*q*xy*xy
 return smooth(1.10,3.12,1/(.13+Math.abs(det)))*smooth(.025,.10,depth)
}
export const causticFocusGLSL=`
float refractedCaustic(vec2 p,float t,float depth){
 float xx=0.,yy=0.,xy=0.;
 ${waves.map(([x,z,k,C,w,phase],i)=>`{
    vec2 d=vec2(${x.toFixed(7)},${z.toFixed(7)});
    float c=${C.toFixed(4)}*cos(${k.toFixed(4)}*dot(d,p)+(${w.toFixed(4)})*t+${phase.toFixed(4)});
    xx+=c*d.x*d.x;yy+=c*d.y*d.y;xy+=c*d.x*d.y;
 }`).join('\n ')}
 float q=clamp(depth,0.,.92)*.247;
 float determinant=(1.+q*xx)*(1.+q*yy)-q*q*xy*xy;
 return smoothstep(1.10,3.12,1./(.13+abs(determinant)))*smoothstep(.025,.10,depth);
}
`;
