// The roots of mature cedar are solid, irregular buttresses where
// gravity exposes the flank. Fit a soil-contacting web under existing
// root crowns on the upper slope, not new branches across the trail.
const {abs,pow,max,min,hypot,sin,cos}=Math
const N=16,L=7
const clamp=(x,a,b)=>min(b,max(a,x))
const unit=(x,y,z)=>{const h=hypot(x,y,z)||1;return [x/h,y/h,z/h]}
function curve(points,t){
 const u=clamp(t,0,1)*(points.length-1),i=Math.min(points.length-2,Math.floor(u)),a=u-i
 const A=points[max(0,i-1)],B=points[i],C=points[i+1],D=points[min(points.length-1,i+2)]
 return B.map((v,k)=>.5*((2*v)+(-A[k]+C[k])*a+(2*A[k]-5*v+4*C[k]-D[k])*a*a+(-A[k]+3*v-3*C[k]+D[k])*a*a*a))
}
export function rootFlare(points,radius,{path,limit,groundY}){
 const rows=[]
 for(let i=0;i<=N;i++){
  const t=i/N*.86,p=curve(points,t),a=curve(points,t-.02),b=curve(points,t+.02)
  const dir=unit(b[0]-a[0],0,b[2]-a[2]),phase=sin(points[0][2]*5.91+points[0][0]*2.31)
  const bridge=max(.039,radius*(.49*(1.-t)**.97+.127*sin(t*3.7+.49)))
  const top=p[1]-radius*(.15-.062*sin(t*4.3))
  const soil=groundY(p[0],p[2]),row=[]
  if(i>4&&top<soil-.04)break
  for(let j=0;j<L;j++){
   const v=j/3-1,w=v*bridge*(.91+.14*(1.-v)*phase+.05*cos(t*6+v))
   const x=p[0]+dir[2]*w,z=p[2]-dir[0]*w
   const dirt=groundY(x,z)
   const relief=pow(max(0,1-abs(v+.052*sin(t*8+phase))),.89)
   const loft=.035*radius*sin(19*t+v*7.3+phase)*relief
   // The web intersects the original round root at the crown and the
   // actual hillside at both irregular edges, rather than hovering.
   const y=dirt-.090+max(.022,top-dirt+.09)*relief+loft
   row.push([x,y,z])
  }
  if(row.some(([x,y,z])=>abs(x-path(z))<limit(z)+.24))break
  rows.push(row)
 }
 return rows.length>5?rows:[]
}
export function packRootFlare(m,points,radius,{path,limit,groundY},shade){
 const rows=rootFlare(points,radius,{path,limit,groundY})
 if(!rows.length)return
 const last=rows.length-1
 for(let i=0;i<rows.length;i++)for(let j=0;j<L;j++){
  const P=rows[i][j],a=rows[i][min(L-1,j+1)],b=rows[i][max(0,j-1)]
  const c=rows[min(last,i+1)][j],d=rows[max(0,i-1)][j]
  const x=c[0]-d[0],y=c[1]-d[1],z=c[2]-d[2]
  const u=a[0]-b[0],v=a[1]-b[1],w=a[2]-b[2]
  const n=unit(y*w-z*v,z*u-x*w,x*v-y*u)
  const h=m.point(P,n,31,shade*(.78+.13*cos(j*1.88+.73*i)),-1.08+j*.141,i*.235)
  if(i&&j)m.cell(h-L-1,h-1,h,h-L)
 }
}

// Mature cedar grips the bank with a continuous rib, not an elevated
// straight plank. Sample the visible earth at every point on each edge.
export function ridgeCedarRib(points,radius,{path,limit,groundY},compact=false){
 const result=[],segments=compact?12:24,width=compact?6:10
 const seed=points[0][0]*6.23+points[0][2]*.71
 for(let i=0;i<=segments;i++){
  const t=i/segments,p=curve(points,t),a=curve(points,t-.022),b=curve(points,t+.022)
  const T=unit(b[0]-a[0],0,b[2]-a[2])
  const crownSoil=groundY(p[0],p[2])
  const rise=max(0,p[1]-crownSoil)
  const width0=radius*(.47*(1.-t)**.86+.052)*(1.+.09*sin(t*14+seed))
  const fade=clamp((1.-t)/.24,0,1)
  const top=min(rise+.25*radius*(1.-t),radius*(2.27*pow(1.-t,2.6)+.10))*fade
  const line=[]
  for(let k=0;k<=width;k++){
   const u=2*k/width-1,v=u*width0*(1+.09*cos(seed+t*7.1+u*5.2))
   const z=p[2]-T[0]*v,center=path(z),edge=limit(z)+.246
   const raw=p[0]+T[2]*v, x=abs(raw-center)<edge?center+edge*(p[0]>path(p[2])?1:-1):raw
   const soil=groundY(x,z)
   const relief=pow(max(0,1.-abs(u+.084*sin(t*7.1+seed)*(1.-abs(u)))),1.13+.49*t)
   const d=abs(x-path(z))-limit(z)
   const space=clamp((d-.246)/.22,0,1)
   const grain=.94+.077*sin(u*14.9+seed)+.033*cos(t*46+u*14)
   line.push([x,soil-.062+top*relief*space*grain,z])
  }
  result.push(line)
 }
 return result
}
export function packRidgeCedarRoot(m,points,radius,env,shade,compact=false){
 const rows=ridgeCedarRib(points,radius,env,compact),last=rows.length-1,L=rows[0].length
 for(let i=0;i<rows.length;i++)for(let j=0;j<L;j++){
  const p=rows[i][j],a=rows[i][min(L-1,j+1)],b=rows[i][max(0,j-1)]
  const c=rows[min(last,i+1)][j],d=rows[max(0,i-1)][j]
  const x=c[0]-d[0],y=c[1]-d[1],z=c[2]-d[2],u=a[0]-b[0],v=a[1]-b[1],w=a[2]-b[2]
  let n=unit(y*w-z*v,z*u-x*w,x*v-y*u)
  if(n[1]<0)n=n.map(q=>-q)
  const h=m.point(p,n,31,shade*(.84+.09*cos(j*.59+i*.24)), -.99+.87*j/(L-1),i*.129*24/last)
  if(i&&j)m.cell(h-L-1,h-1,h,h-L)
 }
 return rows
}
