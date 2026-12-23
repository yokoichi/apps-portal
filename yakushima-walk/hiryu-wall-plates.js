// Narrow sheets of granitic bedrock welded into the toe-facing steep
// bank. Actual terrain samples seat every ring; no new water or route.
const {cos,sin,PI,hypot}=Math
export const wallPlateSites=Object.freeze([
 [45.82,-6.53,.63,1.29,.33,-.28],
 [47.12,-6.42,.68,1.35,.35,.24],
 [48.37,-6.55,.58,1.32,.40,-.38],
 [49.42,-7.02,.65,1.45,.36,.22],
 [50.18,-7.61,.56,1.08,.34,-.31],
 [47.72,-7.44,.56,1.39,.32,.34]
].map(Object.freeze))
const normalize=(x,y,z)=>{const l=hypot(x,y,z)||1;return[x/l,y/l,z/l]}
export function hiryuWallPlates(m,base,span,{path,groundY,stream}){
 const N=17,levels=[1,.83,.61,.38,.12],start=m.n
 let built=0
 for(const [z0,d,rx,rz,high,angle] of wallPlateSites){
  if(z0<base||z0>=base+span)continue
  const x0=path(z0)+d,ca=cos(angle),sa=sin(angle),rows=[]
  for(let k=0;k<levels.length;k++){
   const ring=levels[k],r=[]
   for(let j=0;j<N;j++){
    const a=2*PI*j/N
    const irregular=1+.089*cos(a*3+z0)+.057*sin(a*5-z0*.3)
    const x=rx*ring*cos(a)*irregular,z=rz*ring*sin(a)*irregular
    const xx=x0+ca*x-sa*z,zz=z0+sa*x+ca*z
    const ground=groundY(xx,zz),damp=(.82+.13*cos(a*4.8+z0*.4+k*.67))
    let y=ground-.06+high*(1-ring)*damp+
      .052*high*sin(a*6+k*.81)*sin(PI*ring)
    r.push([xx,y,zz])
   }
   rows.push(r)
  }
  if(!rows.every(r=>r.every(([x,y,z])=>x-path(z)<-4.8&&y>stream(z).h+.72)))continue
  const first=m.n,shade=.74+.091*sin(z0*.84+d)
  for(let k=0;k<rows.length;k++)for(let j=0;j<N;j++){
   const p=rows[k][j],a=rows[k][(j+N-1)%N],b=rows[k][(j+1)%N],u=rows[Math.max(0,k-1)][j],v=rows[Math.min(rows.length-1,k+1)][j]
   const A=b.map((x,i)=>x-a[i]),B=v.map((x,i)=>x-u[i])
   let n=normalize(A[1]*B[2]-A[2]*B[1],A[2]*B[0]-A[0]*B[2],A[0]*B[1]-A[1]*B[0])
   if(n[1]<0)n=n.map(x=>-x)
   const q=m.point(p,n,36,shade*(.91+.09*sin(j*1.38+k*.47)),j/N,k/4)
   if(k){
    const prev=q-N,next=first+k*N+(j+1)%N
    m.cell(prev,next-N,next,q)
   }
  }
  const center=[x0,groundY(x0,z0)+high*.84-.045,z0]
  const n=normalize(groundY(x0-.03,z0)-groundY(x0+.03,z0),.06,groundY(x0,z0-.03)-groundY(x0,z0+.03))
  const q=m.point(center,n,36,shade,.5,1),ring=q-N
  for(let j=0;j<N;j++)m.tri(ring+j,ring+(j+1)%N,q)
  built++
 }
 return built
}
