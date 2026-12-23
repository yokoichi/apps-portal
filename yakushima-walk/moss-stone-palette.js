// Slightly varied mineral brightness on dry small stones, with damp soil
// retained at the base. No extra randomness, geometry or asset downloads.
export function soilStainedStone(seed,up){
 const mix=(a,b,t)=>a+(b-a)*t
 const band=.5+.5*Math.sin(seed*2.41+.67)
 const high=mix(.83,.99,band**1.65)
 const low=high*(.855+.04*Math.sin(seed*4.6))
 return mix(low,high,Math.max(0,Math.min(1,(up+1)*.5)))
}
