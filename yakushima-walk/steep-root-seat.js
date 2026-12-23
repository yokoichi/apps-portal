// Detect unsupported chords between the original cedar root joints.
export function needsRootSeat(p,width,ground){
 for(let j=1;j<p.length-1;j++){
  const a=p[j],b=p[j+1],r0=width[j],r1=width[j+1]
  for(const t of [.25,.5,.75]){
   const x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t,z=a[2]+(b[2]-a[2])*t
   const r=r0+(r1-r0)*t
   if(y-r-ground(x,z)>.16+.25*r)return true
  }
 }
 return false
}
