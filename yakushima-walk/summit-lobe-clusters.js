// The close crowns seen below Taikoiwa have nested, irregular clusters
// rather than one smooth dome. Sample the *actual rendered crown mesh*
// for every seat, retaining every original triangle and DEM vertex.
import {END} from './trail.js?v=7'
const S=10,STEP=3.2,MAX=8000,TAU=Math.PI*2,{min,max,cos,sin,hypot,floor,abs}=Math
export function makeCrownTopSampler({vertices:v,indices:f}){
 const grid=new Map(),key=(x,z)=>x+':'+z
 for(let i=0;i<f.length;i+=3){
   const a=f[i]*S,b=f[i+1]*S,c=f[i+2]*S
   if(v[a+6]!==48||hypot((v[a]+v[b]+v[c])/3,(v[a+2]+v[b+2]+v[c+2])/3-END)>135)continue
   const loX=floor(min(v[a],v[b],v[c])/STEP),hiX=floor(max(v[a],v[b],v[c])/STEP)
   const loZ=floor(min(v[a+2],v[b+2],v[c+2])/STEP),hiZ=floor(max(v[a+2],v[b+2],v[c+2])/STEP)
   for(let z=loZ;z<=hiZ;z++)for(let x=loX;x<=hiX;x++){
    const k=key(x,z),q=grid.get(k)??[];q.push([a,b,c]);grid.set(k,q)
   }
 }
 return (x,z)=>{
  let best=-Infinity
  for(const [a,b,c] of grid.get(key(floor(x/STEP),floor(z/STEP)))??[]){
   const dx=v[b]-v[a],dz=v[b+2]-v[a+2],ex=v[c]-v[a],ez=v[c+2]-v[a+2]
   const det=dx*ez-dz*ex;if(abs(det)<1e-7)continue
   const u=((x-v[a])*ez-(z-v[a+2])*ex)/det,w=(dx*(z-v[a+2])-dz*(x-v[a]))/det
   if(u>=-.001&&w>=-.001&&u+w<=1.001)best=max(best,v[a+1]+(v[b+1]-v[a+1])*u+(v[c+1]-v[a+1])*w)
  }
  return best
 }
}
export function summitCrownLobes(original,rendered){
 const a=original.vertices,top=makeCrownTopSampler(rendered),verts=[],faces=[],candidates=[]
 let seed=1563311
 const R=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(let i=0;i<a.length/S;){
   let next=i+1;while(next<a.length/S&&a[next*S+8]!==1)next++
   const x=a[i*S],y=a[i*S+1],z=a[i*S+2],d=hypot(x,z-END)
   if(d>24&&d<121&&next-i>=6){
    let r=.2,base=Infinity
    for(let j=i+1;j<next;j++)if(a[j*S+8]===0){r=max(r,hypot(x-a[j*S],z-a[j*S+2]));base=min(base,a[j*S+1])}
    const h=y-base
    if(r>=.70&&r<3.0&&h>.25&&h<3.2)candidates.push({x,y,z,d,r,h,tint:a[i*S+7],id:a[i*S+9],rank:d+R()*15})
   }
   i=next
 }
 candidates.sort((a,b)=>a.rank-b.rank)
 const start=rendered.vertices.length/S
 const point=(x,y,z,nx,ny,nz,tint,part,id)=>{
   const k=start+verts.length/S,n=hypot(nx,ny,nz)||1
   verts.push(x,y,z,nx/n,ny/n,nz/n,48,tint,part,id);return k
 }
 for(const c of candidates){
  if(faces.length/3+40>MAX)break
  const az=TAU*R(),count=c.d<70&&R()>.24?2:1
  for(let j=0;j<count;j++){
   const a=az+j*(2.2+.7*R()),shift=c.r*(.17+.21*R()),x=c.x+cos(a)*shift,z=c.z+sin(a)*shift
   const seat=top(x,z)
   if(!Number.isFinite(seat)||seat>c.y+.28||seat<c.y-c.h*.67)continue
   const r=c.r*(.30+.16*R()),w=r*(.68+.39*R()),lift=min(.65,max(.12,c.h*(.18+.17*R())))
   const phase=TAU*R(),N=c.d<69?7:6,rim=[],ridge=[]
   const tint=c.tint*(.92+.16*R()),id=(c.id+.13+.20*R())%1
   for(let k=0;k<N;k++){
    const t=phase+TAU*k/N,dx=cos(t),dz=sin(t),shape=.83+.25*R()
    const px=x+r*dx*shape,pz=z+w*dz*shape,g=top(px,pz)
    const rx=x+r*dx*.59,rz=z+w*dz*.59,h=top(rx,rz)
    if(!Number.isFinite(g)||!Number.isFinite(h)||abs(g-seat)>.83||abs(h-seat)>.68){rim.length=0;break}
    rim.push([px,g-.05,pz,dx*.72,.68,dz*.72,tint,.46,id])
    ridge.push([rx,h+lift*(.56+.16*sin(t*3+phase)),rz,dx*.57,.93,dz*.57,tint,.74,id])
   }
   if(rim.length!==N||faces.length/3+3*N>MAX)continue
   const peak=point(x,seat+lift,z,.09*cos(a),1,.12*sin(a),tint,1,id),o=rim.map(q=>point(...q)),s=ridge.map(q=>point(...q))
   for(let k=0;k<N;k++){const l=(k+1)%N;faces.push(peak,s[l],s[k],s[k],s[l],o[k],s[l],o[l],o[k])}
  }
 }
 const v=new Float32Array(rendered.vertices.length+verts.length),f=new Uint32Array(rendered.indices.length+faces.length)
 v.set(rendered.vertices);v.set(verts,rendered.vertices.length);f.set(rendered.indices);f.set(faces,rendered.indices.length)
 return {vertices:v,indices:f}
}
