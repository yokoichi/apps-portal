import {senescentLeaf} from './broadleaf-age.js?v=20261224.2'
// Replace a few actual low, eye-facing leaf sheets with individual
// Blender-authored blades growing from attached curved branchlets.
// At most three sprays per tile; the other cards remain lightweight.
import {LAMINAE} from './branch-leaf-profiles.js?v=20261224.2'
const {sin,cos,abs,hypot,min,max,PI}=Math
const add=(a,b,k=1)=>a.map((v,i)=>v+b[i]*k)
const sub=(a,b)=>add(a,b,-1)
const mul=(a,k)=>a.map(v=>v*k)
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const unit=a=>{const n=hypot(...a)||1;return a.map(v=>v/n)}
const targets=[
 // z, side offset, age height, angle, original type. Exact existing
 // actual cedar/broadleaf attachment positions, not added random trees.
 [154.57,1.41,3.78,9.67,6],[156.06,-.35,4.18,7.33,6],
 [230.86,-2.37,3.97,6.89,6],[230.28,-.95,4.22,6.64,6],
 [269.67,-.87,3.32,-.04,40],[269.67,-.87,3.32,1.24,40],
 [278.12,1.74,2.79,4.09,6],[278.52,.79,3.26,1.54,6],
 [295.53,.23,3.88,1.13,40],[295.53,.23,3.88,2.41,40],
 [306.54,-.33,4.37,-.04,40],
 [317.95,.09,5.49,1.76,40],[317.95,.09,5.49,3.04,40],
 [413.84,-1.24,4.29,-1.14,6]
]
export function nearCardSite(p,angle,length,kind,path,floor){
 const z=p[2],d=p[0]-path(z),h=p[1]-floor(z)
 if(length<.8||length>3.2)return false
 return targets.some(([Z,D,H,A,K])=>kind===K&&abs(z-Z)<.085&&abs(d-D)<.09&&abs(h-H)<.10&&abs(angle-A)<.13)
}
// Keep the authored blade perimeter and double curvature at medium eye
// distance, skipping alternate longitudinal rows rather than replacing it
// with a flat leaf card. The closest authored leaves are unchanged.
const COMPACT=LAMINAE.map(profile=>{
 const count=profile.p.length/3-1,rows=[0,Math.round(count*.25),Math.round(count*.5),Math.round(count*.75),count]
 const p=[],uv=[],t=[]
 for(const r of rows)for(let j=0;j<3;j++){p.push(profile.p[r*3+j]);uv.push(profile.uv[r*3+j])}
 for(let r=0;r<rows.length-1;r++)for(let k=0;k<2;k++){
  const j=r*3+k;t.push([j,j+1,j+4],[j,j+4,j+3])
 }
 return {p,uv,t}
})
function blade(m,origin,angle,size,tipRise,roll,tone,variant,free,compact=false){
 const profile=(compact?COMPACT:LAMINAE)[variant],direction=unit([cos(angle),tipRise,sin(angle)]),
   edge=unit([-sin(angle),roll,cos(angle)])
 let N=unit(cross(direction,edge));if(N[1]<0)N=mul(N,-1)
 const petiole=add(origin,direction,size*.09),axis=mul(direction,size*.91),width=size*(.235+.065*sin(variant*2.21+roll))
 const pts=profile.p.map(([t,u,h])=>add(add(add(petiole,axis,t),edge,u*width),N,h*size))
 if(![origin,...pts].every(free))return 0
 const normals=pts.map(()=>[0,0,0])
 for(const [a,b,c] of profile.t){
  let n=cross(sub(pts[b],pts[a]),sub(pts[c],pts[a]));if(n[0]*N[0]+n[1]*N[1]+n[2]*N[2]<0)n=mul(n,-1)
  for(const k of [a,b,c])normals[k]=add(normals[k],n)
 }
 m.tube([origin,petiole],[.0018,.0015],51,3,tone*.80,0,angle)
 const base=m.n,kind=senescentLeaf(origin,variant,tone)?90:54
 for(let i=0;i<pts.length;i++){
  const [u,t]=profile.uv[i]
  m.point(pts[i],unit(normals[i]),kind,tone*(.89+.16*t-.063*abs(u-.5)*2),u,t)
 }
 for(const [a,b,c] of profile.t)m.tri(base+a,base+b,base+c)
 return 1
}
export function actualCardBranches(m,p,a,L,W,rise,shade,bend,env,compact=false){
 const {path,floor,limit}=env,free=([x,y,z])=>y>floor(z)+2.48||abs(x-path(z))>limit(z)+.42
 const seed=Math.round(p[0]*8197+p[2]*6517+a*7323)
 let s=seed>>>0
 const R=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
 const at=t=>[p[0]+cos(a)*L*t,p[1]+rise*t+(bend-L*.058)*sin(t*PI),p[2]+sin(a)*L*t]
 const main=[0,.24,.51,.76,.99].map(at)
 if(!main.every(free))return 0
 m.tube(main,[.027,.019,.013,.007,.0028],44,6,shade*.85,0,a)
 let kept=0
 for(let j=0;j<7;j++){
  const t=.15+j*.121,root=at(t),side=j%2?-1:1,angle=a+side*(.83+.30*R())
  const reach=W*(.22+.17*R())*(.63+.37*sin(t*PI))
  const dx=cos(angle),dz=sin(angle)
  const y=reach*(.15+.38*R())*(j%3===0?-1:1)
  const mid=[root[0]+dx*reach*.56,root[1]+y*.66,root[2]+dz*reach*.56]
  const tip=[root[0]+cos(angle+side*.21)*reach,root[1]+y-.065,root[2]+sin(angle+side*.21)*reach]
  if(![root,mid,tip].every(free))continue
  m.tube([root,mid,tip],[.011,.006,.0023],44,4,shade*.88,0,angle)
  const count=(compact?8:10)+(j%2===0?2:0)
  for(let k=0;k<count;k++){
   const t0=.08+(k+.2)/count*.91,pt=t0<.56?mix(root,mid,t0/.56):mix(mid,tip,(t0-.56)/.44)
   const h=angle+(k%2?1:-1)*(.53+.51*R())+side*.17*t0
   const size=(.115+.105*R())*(.78+.26*sin(t0*PI))*min(1.19,max(.83,L*.61))
   const ink=shade*(.70+.38*R()),tilt=-.29+.56*R(),roll=-.53+1.06*R()
   kept+=blade(m,pt,h,size,tilt,roll,ink,(j+k)%LAMINAE.length,free,compact)
  }
 }
 return kept
}
