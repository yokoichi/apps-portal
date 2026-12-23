// Fine silhouette rounding on a few large moss-bound dry rocks next to
// the actual walk. Preserve all source rings, attached moss anchors,
// material IDs, and the lower edge buried in actual triangulated soil.
const {abs,min,max,hypot}=Math
export const nearMossBoulder=(z,d,r,detail,rim,seat,wet)=>
 z>263&&z<336&&abs(d)>1.80&&abs(d)<5.75&&r>.44&&r<1.43&&detail>=7&&rim>.34&&!wet&&
 (seat==='ground'||seat==='rockbank'||seat==='outcrop')
export function subdivideMossBoulder(m,start,first,levels,sides,rx,ry,rz,ground){
 const id=(j,i)=>start+max(0,min(levels,j))*sides+(i+sides)%sides
 const base=m.n,rows=levels*2+1,cols=sides*2,existing=(j,i)=>j%2===0&&i%2===0
 const grid=Array.from({length:rows},()=>[])
 const vec=(j,i)=>Array.from(m.v.subarray(id(j,i)*10,id(j,i)*10+10))
 const mix=(a,b)=>a.map((x,i)=>(x+b[i])*.5)
 const mid=(a,b,p,q)=>{
  let r=mix(a,b),dx=(a[0]+b[0]-p[0]-q[0])*.049,dz=(a[2]+b[2]-p[2]-q[2])*.049
  const bound=.061*min(rx,rz),d=hypot(dx,dz),k=d>bound?bound/d:1
  r[0]+=dx*k;r[2]+=dz*k;r[1]+=max(-.045*ry,min(.045*ry,(a[1]+b[1]-p[1]-q[1])*.049))
  if(a[1]<ground(a[0],a[2])-.022&&b[1]<ground(b[0],b[2])-.022)
   r[1]=min(r[1],ground(r[0],r[2])-.02)
  return r
 }
 const horizontal=(j,i)=>i%2===0?vec(j,i/2):mid(vec(j,(i-1)/2),vec(j,(i+1)/2),vec(j,(i-3)/2),vec(j,(i+3)/2))
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
   if(existing(j,i)){grid[j][i]=id(j/2,i/2);continue}
   let q
   if(j%2===0)q=horizontal(j/2,i)
   else {
    const k=(j-1)/2,A=horizontal(k,i),B=horizontal(k+1,i),P=horizontal(k-1,i),Q=horizontal(k+2,i)
    q=mid(A,B,P,Q)
   }
   const n=hypot(q[3],q[4],q[5])||1
   grid[j][i]=m.point(q.slice(0,3),q.slice(3,6).map(x=>x/n),q[6],q[7],q[8],q[9])
 }
 m.m=first
 for(let j=1;j<rows;j++)for(let i=0;i<cols;i++){
  const k=(i+1)%cols;m.cell(grid[j-1][i],grid[j-1][k],grid[j][k],grid[j][i])
 }
 return levels*sides*6
}
