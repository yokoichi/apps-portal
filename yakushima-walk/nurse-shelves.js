// A few weathered shelf fungi suggest succession on the old fallen cedar.
// Their anchors are points on the actual indexed bark, not in free space.
const {cos,sin,max,hypot,abs}=Math
const mix=(a,b,t)=>a+(b-a)*t
const unit=(x,y,z)=>{const h=hypot(x,y,z)||1;return [x/h,y/h,z/h]}
const anchors=[
 [0,.32,.24,.29],[1,.48,.32,.31],[3,.51,.23,.27],
]
export function nurseShelfSites(vertices,first,stride,loft,groundY){
 const read=(row,col)=>vertices.subarray((first+row*loft+col)*stride,(first+row*loft+col)*stride+6)
 const sites=[]
 for(let g=0;g<anchors.length;g++){
  const [row,lower,size,spread]=anchors[g]
  let best=-Infinity,section=-1
  for(let j=0;j<loft-1;j++){
   const a=read(row,j),d=read(row+1,j)
   const nx=(a[3]+d[3])*.5,ny=(a[4]+d[4])*.5
   if(nx<.72||ny<-.38||ny>.48)continue
   const x=mix(a[0],d[0],lower),z=mix(a[2],d[2],lower),y=mix(a[1],d[1],lower)
   if(y-groundY(x,z)<.22)continue
   const w=nx-abs(ny-.04)*.97
   if(w>best){best=w;section=j}
  }
  if(section<0)continue
  for(let k=0;k<3;k++){
   // Along the same first triangle of Mesh.cell. Deviations in height
   // follow the bark facet itself, which remains wrapped around the log.
   const a=read(row,section),b=read(row,section+1),d=read(row+1,section)
   const u=.07+.23*k,t=lower+(k-1)*.14
   const p=Array.from(a,(value,i)=>value*(1-u-t)+b[i]*u+d[i]*t)
   if(p[1]-groundY(p[0],p[2])<.22)continue
   const N=unit(p[3],p[4],p[5]),E=unit(N[0],0,N[2])
   const anchor=p.slice(0,3)
   sites.push({anchor,N,E,size:size*(.85-.18*k),spread:spread*(.69+.087*k),phase:g*1.84+k*2.6})
  }
 }
 return sites
}
export function nurseShelfSurface(site){
 const {anchor:p,N,E,size,spread,phase}=site
 const H=[-E[2],0,E[0]]
 const start=p.map((v,i)=>v-N[i]*.044)
 const bands=[.04,.19,.41,.67,.86,1.0],cols=13
 const vertices=[]
 for(let layer=0;layer<2;layer++){
  for(let i=0;i<bands.length;i++)for(let j=0;j<cols;j++){
   const u=j/(cols-1),t=bands[i],a=(u-.5)*2.84,curve=cos(a)
   const fan=.96+.185*sin(a*3.3+phase)+.089*cos(a*7.4+phase)
   const advance=size*t*fan*(.46+.54*curve)
   const side=spread*sin(a)*t*(.74+.26*curve)*fan
   const arch=(.034*sin(t*2.71)-.055*t*t+.020*sin(a*3.4+phase)*t*t)
   const surface=layer===0?arch:arch-(.006+.045*sin(t*3.03))*max(.48,curve)
   const pos=start.map((v,k)=>v+E[k]*advance+H[k]*side+(k===1?surface:0))
   const bevel=i===bands.length-1?.31:.074
   const n=unit(bevel*E[0]+.13*H[0]*sin(a),layer===0?.91:-.92,bevel*E[2]+.13*H[2]*sin(a))
   vertices.push({pos,n,u,t,shade:.76+(.14-.026*layer)*curve})
  }
 }
 const triangles=[],rows=cols*bands.length
 for(let i=1;i<bands.length;i++)for(let j=1;j<cols;j++){
   const b=i*cols+j,a=b-cols,c=b-1,d=a-1
   triangles.push([d,a,c],[a,b,c],[d+rows,c+rows,a+rows],[a+rows,c+rows,b+rows])
 }
 for(let j=1;j<cols;j++){
  const a=rows-cols+j-1,b=a+1
  triangles.push([a,a+rows,b],[b,a+rows,b+rows])
 }
 return {vertices,triangles}
}
export function packNurseShelves(m,first,loft,stride,groundY){
 const sites=nurseShelfSites(m.v,first,stride,loft,groundY)
 for(const site of sites){
  const {vertices,triangles}=nurseShelfSurface(site)
  const ids=vertices.map(q=>m.point(q.pos,q.n,84,q.shade,q.u,q.t))
  for(const [a,b,c] of triangles)m.tri(ids[a],ids[b],ids[c])
 }
 return sites.length
}
