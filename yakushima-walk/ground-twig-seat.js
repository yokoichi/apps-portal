// Small broken cedar twigs settle on the real uneven grade; preserve
// their original extent and avoid turning them into floating stones.
const {min,max,hypot,abs}=Math
export function seatFallenTwig(P,{groundY,path,floor,limit}){
 const points=[],radii=[],K=7
 const [a,b,c]=P
 for(let i=0;i<=K;i++){
   const t=i/K,u=1-t
   const x=u*u*a[0]+2*u*t*b[0]+t*t*c[0],z=u*u*a[2]+2*u*t*b[2]+t*t*c[2]
   const r=min(.057,.012+.046*(1-t)**.89)
   const g=groundY(x,z)
   const lift=r*(.41+.19*Math.sin(t*8.2))-.006
   const y=abs(x-path(z))<limit(z)+.06?min(g+lift,floor(z)+.071-r):g+lift
   points.push([x,y,z]);radii.push(r)
 }
 return {points,radii}
}
export function slopeMossSite(p,r,path,g){
 const [x,,z]=p
 if(z<150||z>527||abs(x-path(z))>6.2)return false
 const h=[g(x-r,z),g(x+r,z),g(x,z-r),g(x,z+r)]
 return max(...h)-min(...h)>max(.085,r*.52)
}
