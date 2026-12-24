// A narrow rain-fed crease in the bank facing the footway. This is a
// scene-specific surface detail, not a claim about a mapped tributary.
// The joined toe uses the same original creek mesh height and ends below it.
const {sin,cos,min,max,hypot,abs}=Math
const clamp=(v,lo=0,hi=1)=>min(hi,max(lo,v))
const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)}
const mix=(a,b,t)=>a+(b-a)*t
const TAU=2*Math.PI
const N=224,C=12
const kindBed=26,kindFilm=24,kindFoam=27
export const rainMark=.365
const axes=[
 [12.06,-11.57,.91]
]
function curve(t,[z,d,w]){
 return [
  z-3.06*t-.68*sin(t*3.9)+.095*sin(t*13.0),
  d+(d+7.06)*-t+.17*sin(t*6.56)+.10*sin(t*10.99),
  w*(.082+.103*t+.213*smooth(.38,.96,t))*(1-.61*smooth(.91,1,t))+.018*cos(t*15.3)
 ]
}
function exposedBank(mesh,groundY){
 const B=new Map(),v=mesh.v,f=mesh.f,key=(x,z)=>x+z*4096
 const W=.64,host=new Set([0,1,18,20,23,26,30,36,41,52,73,76])
 for(let i=0;i<mesh.m;i+=3){
   const a=f[i]*10,b=f[i+1]*10,c=f[i+2]*10
   if(!host.has(v[a+6]))continue
   const xx=v[a],yy=v[a+1],zz=v[a+2],X=v[b],Z=v[b+2],u=v[c],w=v[c+2]
   if(min(zz,Z,w)>12.85||max(zz,Z,w)<7.75||max(xx,X,u)<-12.4||min(xx,X,u)>-3.5)continue
   const dx=X-xx,dz=Z-zz,ex=u-xx,ez=w-zz,det=dx*ez-dz*ex
   if(abs(det)<1e-8)continue
   const rec=[xx,yy,zz,ez/det,ex/det,dz/det,dx/det,v[b+1]-yy,v[c+1]-yy]
   for(let z=Math.floor(min(zz,Z,w)/W);z<=Math.floor(max(zz,Z,w)/W);z++)
    for(let x=Math.floor(min(xx,X,u)/W);x<=Math.floor(max(xx,X,u)/W);x++){
     const id=key(x,z)
     if(!B.has(id))B.set(id,[])
     B.get(id).push(rec)
    }
 }
 return(x,z)=>{
   const g=groundY(x,z)
   let y=-Infinity
   for(const [X,Y,Z,ez,ex,dz,dx,dy,ey] of B.get(key(Math.floor(x/W),Math.floor(z/W)))||[]){
     const p=x-X,q=z-Z,a=p*ez-q*ex,b=q*dx-p*dz
     if(a>=-.001&&b>=-.001&&a+b<=1.001){
       const waterSeat=Y+a*dy+b*ey
       y=max(y,waterSeat)
     }
   }
   return Number.isFinite(y)?y:g
 }
}
function branchPoint(t,u,line,{path,groundY,stream,bank},layer){
 const [z,d,w]=curve(t,line),[zz,dd]=curve(clamp(t+.012),line)
 const [za,da]=curve(clamp(t-.012),line)
 const x=path(z)+d,rx=path(zz)+dd-path(za)-da,rz=zz-za
 const size=hypot(rx,rz)||1,s=1.
 const X=x-u*rz/size*w*s,Z=z+u*rx/size*w*s
 const water=stream(Z).h,Y=bank(X,Z)
 const rad=1-max(0,abs(u)-.14)**2
 const toe=smooth(.89,1.,t)
 // Keep the complete stream against the actual visible stone, not the
 // earlier analytic ground or a time-dependent blend below the bank.
 // Only blend into the receiving creek after the rock is submerged.
 const clearance=.022+.021*rad+.002*sin(t*TAU*4.13+u*3.9)
 const film=max(Y+clearance,water+.018*(1.-toe)+.002)
 const height=layer===0?Y+.006*rad:film
 return [X,height,Z]
}
function submit(m,rows,cols,sample,kind,shade,support){
 const grid=[]
 for(let r=0;r<=rows;r++){
  const row=[]
  for(let c=0;c<=cols;c++)row.push(sample(r/rows,c/cols*2.-1.))
  grid.push(row)
 }
 // Refine the thin film where a steep facet crosses the interior of
 // a triangle. Sampling only its corners left small swallowed patches.
 // The receiving creek toe is never lifted by an unrelated rock.
 if(support){
  const weights=[[1/3,1/3,1/3],[.5,.25,.25],[.25,.5,.25],[.25,.25,.5]]
  for(let pass=0;pass<2;pass++)for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
   const q=grid[r][c],a=grid[r+1][c],b=grid[r][c+1],d=grid[r+1][c+1]
   for(const corners of [[q,a,b],[a,d,b]]){
    let lift=0
    for(const W of weights){
     const at=[0,1,2].map(i=>corners.reduce((sum,v,j)=>sum+v[i]*W[j],0))
     lift=max(lift,support(at[0],at[2])+.012-at[1])
    }
    if(lift>.002)for(const v of corners)v[1]+=lift
   }
  }
 }
 for(let r=0;r<=rows;r++)for(let c=0;c<=cols;c++){
  const p=grid[r][c],a=grid[max(0,r-1)][c],b=grid[min(rows,r+1)][c]
  const d=grid[r][max(0,c-1)],e=grid[r][min(cols,c+1)]
  const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],u=e[0]-d[0],v=e[1]-d[1],w=e[2]-d[2]
  const nx=y*w-z*v,ny=z*u-x*w,nz=x*v-y*u,l=hypot(nx,ny,nz)||1
  // The cross-section axis is left-handed in a Y-up scene. Reverse the
  // winding wherever it would point into the rock face.
  const sg=ny>=0?1:-1
  const id=m.point(p,[nx/l*sg,ny/l*sg,nz/l*sg],kind,shade(r/rows,c/cols),
    c/cols*2-1,kind===kindFoam?r/rows:(1-r/rows)*5.60)
  if(r&&c){
    if(sg>0)m.cell(id-cols-2,id-1,id,id-cols-1)
    else m.cell(id-cols-2,id-cols-1,id,id-1)
  }
 }
 return grid
}
export function packEntryRaincourse(m,base,span,env){
 if(base!==0)return
 env={...env,bank:exposedBank(m,env.groundY)}
 for(const line of axes){
  submit(m,N,C,(t,u)=>branchPoint(t,u,line,env,0),kindBed,(t,u)=>.59+.13*cos(65*t+u*2.4))
  const film=submit(m,N,C,(t,u)=>branchPoint(t,u,line,env,1),kindFilm,()=>rainMark,env.bank)
  const onFilm=(t,u)=>{
    const a=clamp(t)*N,b=clamp((u+1)*.5)*C,r=min(N-1,Math.floor(a)),c=min(C-1,Math.floor(b)),y=a-r,x=b-c
    const q=film[r][c],e=film[r+1][c],f=film[r][c+1],g=film[r+1][c+1]
    return x+y<=1?q.map((v,i)=>v*(1-x-y)+e[i]*y+f[i]*x):
       e.map((v,i)=>v*(1-x)+f[i]*(1-y)+g[i]*(x+y-1))
  }
  for(let f=0;f<3;f++){
   const a=.517+f*.112,b=a+.203-f*.035
   submit(m,13,3,(t,u)=>{
    const at=mix(a,b,t),width=(.187+f*.055)*sin(PI*t)+.02
    const q=onFilm(at,(f-1)*.43+u*width+.06*sin(t*9.+f))
    return [q[0],q[1]+.006,q[2]]
   },kindFoam,(t,u)=>.49+.32*sin(PI*t))
  }
 }
}
const PI=Math.PI
