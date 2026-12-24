// Measured-looking small bruises in the top bevel of some existing cedar
// span boards. Do not move the structural end, bottom, center, or nails.
// Stable per-board seed. No random gaps or broken walking surfaces.
const standard=[-.5,-.33,.01,.295,.5],{abs,sin,floor,min,max}=Math
const fract=x=>x-floor(x)
function chipProfile(z,span){
 if(!span||z<55||z>89)return null
 const id=Math.round(z*4),seed=fract(sin(id*8.731+.41)*18863.514)
 if(seed>.38)return null
 const p=fract(sin(id*3.161+1.7)*12147.53),side=fract(sin(id*11.7)*6172.861)<.5?-1:1
 let u=(p-.5)*.79,w=.023+.024*fract(sin(id*2.719)*11318.4)
 return {u,w,side,depth:.010+.011*fract(sin(id*13.1+.82)*18793.71)}
}
export function boardRingSamples(z,span){
 const p=chipProfile(z,span)
 if(!p)return standard
 const knots=[p.u-p.w,p.u-p.w*.31,p.u+p.w*.18,p.u+p.w].map(v=>max(-.48,min(.48,v)))
 return [...new Set([...standard,...knots])].sort((a,b)=>a-b)
}
export function boardChip(z,u,side,span){
 const p=chipProfile(z,span)
 if(!p||side!==p.side)return 0
 const t=(u-p.u)/p.w,a=abs(t)
 return p.depth*max(0,1-a)*(.76+.24*(1+sin(t*8.9))*.5)
}
