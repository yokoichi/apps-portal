// Sunlight clears across the near woodland in the photographer's
// Taikoiwa view. A world-anchored indirect/direct opening, not an overlay
// attached to the lens. Existing surveyed relief, river and far peaks stay.
import {smooth} from './trail.js?v=7'
// Photographer's summit image has more open light across the right
// valley shoulder and cooler shade beyond the river. Keep the relief.
const patches=[[-25,621,51,52,.73],[-63,735,83,83,.68],[12,673,45,68,.51],
 [72,645,69,87,.97],[135,745,104,110,.92],[91,820,78,126,.69]]
export function summitClearWindow(x,z,d,up,cloud,strike,water,aboveTree){
 const local=Math.max(...patches.map(([a,b,w,h,k])=>k*Math.exp(-(((x-a)/w)**2+((z-b)/h)**2))))
 return local*smooth(19,42,d)*(1-smooth(310,625,d))*smooth(.22,.82,up)*
 (.47+.53*(1-cloud))*(.54+.46*smooth(.12,.78,strike))*(1-water)*(1-aboveTree)
}
export const summitClearGLSL=`
float summitClearWindow(vec3 p,float d,float up,float cloud,float strike,float water,float aboveTree){
 float local=0.;
 ${patches.map(([a,b,w,h,k])=>" {vec2 q=(p.xz-vec2("+a+".0,"+b+".0))/vec2("+w+".0,"+h+".0);local=max(local,"+k+"*exp(-dot(q,q)));}").join("")}
 return local*smoothstep(19.,42.,d)*(1.-smoothstep(310.,625.,d))*smoothstep(.22,.82,up)
 *(.47+.53*(1.-cloud))*(.54+.46*smoothstep(.12,.78,strike))*(1.-water)*(1.-aboveTree);
}
`
