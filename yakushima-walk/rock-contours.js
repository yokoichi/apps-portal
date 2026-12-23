// Refine only the dry rocks that fill the walking eye-line. Original
// sculpted ring points and random sequence are retained. Added half-ring
// points cut the obvious straight polygon sides between weathered corners.
const {hypot,min,max}=Math
export function refineRockRings(mesh,start,first,levels,sides,rx,ry,rz,groundY,allow=null){
 const stride=10,count=(levels+1)*sides,extra=mesh.n
 const at=(k,i)=>(start+k*sides+(i+sides)%sides)*stride
 const bowLimit=.062*min(rx,rz),yLimit=.048*ry
 // The original bottom and shoulder stay fixed. In between, a limited
 // Catmull midpoint retains stone irregularity rather than a perfect ball.
 for(let k=0;k<=levels;k++)for(let i=0;i<sides;i++){
   const v=mesh.v,A=at(k,i),B=at(k,i+1),P=at(k,i-1),Q=at(k,i+2)
   const delta=j=>(v[A+j]+v[B+j]-v[P+j]-v[Q+j])*.0625
   const weight=allow?Math.min(allow(v[A],v[A+1],v[A+2]),allow(v[B],v[B+1],v[B+2])):1
   const dx=delta(0)*weight,dz=delta(2)*weight,len=hypot(dx,dz)
   const taper=len>bowLimit?bowLimit/len:1
   const x=(v[A]+v[B])*.5+dx*taper,z=(v[A+2]+v[B+2])*.5+dz*taper
   let y=(v[A+1]+v[B+1])*.5+min(yLimit,max(-yLimit,delta(1)*weight))
   // Do not round an underground sill out of the actual terrain.
   if(v[A+1]<groundY(v[A],v[A+2])-.018&&v[B+1]<groundY(v[B],v[B+2])-.018)
     y=min(y,groundY(x,z)-.018)
   const n=[v[A+3]+v[B+3],v[A+4]+v[B+4],v[A+5]+v[B+5]],length=hypot(...n)||1
   mesh.point([x,y,z],n.map(x=>x/length),v[A+6],(v[A+7]+v[B+7])*.5,v[A+8],v[A+9])
 }
 // Rebuild only the faces of this one rock; original surface points
 // remain in place for moss and adjacent pieces.
 mesh.m=first
 const id=(k,i)=>start+k*sides+(i+sides)%sides
 const mid=(k,i)=>extra+k*sides+(i+sides)%sides
 for(let k=1;k<=levels;k++)for(let i=0;i<sides;i++){
   mesh.cell(id(k-1,i),mid(k-1,i),mid(k,i),id(k,i))
   mesh.cell(mid(k-1,i),id(k-1,i+1),id(k,i+1),mid(k,i))
 }
 return count
}
