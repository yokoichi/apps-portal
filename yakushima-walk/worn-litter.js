// Small broken leaves and fine reddish cedar litter gather in actual
// shallow tread depressions. Leave the heavily worn walking center clear;
// clusters are not a repeated texture or a layer of decorative confetti.
import {packTreadLeaf} from './moss-litter.js?v=20261224.2'
const {sin,cos,abs,hypot,min,max,sqrt,PI}=Math
export function wornLitterSites(base,span,{path,limit,groundY,wetBank,random}){
 const R=random(129487+base*4711),sites=[]
 for(let z=base+.61+R()*.67;z<base+span-.62;z+=.83+R()*1.37){
  if(z<267.45||z>325.55)continue
  const s=R()<.5?-1:1,candidates=[]
  for(let j=0;j<4;j++){
    const d=s*(.39+R()*(min(.87,limit(z)*.83)-.39)),x=path(z)+d
    if(wetBank(d,z,.16))continue
    const y=groundY(x,z),q=[groundY(x-.14,z),groundY(x+.14,z),groundY(x,z-.17),groundY(x,z+.17)]
    const relief=max(...q)-min(...q)
    if(relief>.09)continue
    const lower=q.reduce((a,b)=>a+b,0)/4-y
    candidates.push({x,z,d,rank:lower+R()*.020})
  }
  candidates.sort((a,b)=>b.rank-a.rank)
  if(!candidates.length||candidates[0].rank<-.014||R()>.84)continue
  sites.push({...candidates[0],a:R()*PI*2,r:.062+.104*R(),count:5+Math.floor(R()*5)})
 }
 return sites
}
function fallenCedar(m,x,z,angle,len,phase,groundY,valid){
 const at=(t,w,h)=>{
  const X=x+len*t*cos(angle)-w*sin(angle),Z=z+len*t*sin(angle)+w*cos(angle)
  return [X,groundY(X,Z)+h,Z]
 }
 const verts=[],uv=[],faces=[]
 const push=(p,u,v)=>{verts.push(p);uv.push([u,v]);return verts.length-1}
 const cross=(t,w)=>at(t,w,.006)
 // Thin decomposed branch axis with taper, lying flat on the damp soil.
 for(let i=0;i<=3;i++){
  const t=i/3,r=.0018*(1-.63*t)
  push(cross(t,-r),0,t);push(cross(t,r),1,t)
  if(i){let a=(i-1)*2;faces.push([a,a+1,a+2],[a+1,a+3,a+2])}
 }
 for(let j=0;j<12;j++){
  const t=.09+j*.071,s=j%2?1:-1,l=len*(.22+.13*sin(j*2.4+phase)),lean=.054+.24*sin(j*.83+phase)**2
  const root=at(t,0,.006),mid=at(min(1.13,t+lean*.64),s*l*.58,.010),tip=at(min(1.23,t+lean),s*l,.0045)
  const a=push(root,.5,0),b=push(mid,0,.55),c=push([mid[0]+.002*cos(angle),mid[1],mid[2]+.002*sin(angle)],1,.55),d=push(tip,.5,1)
  faces.push([a,c,b],[b,c,d])
 }
 if(!verts.every(p=>valid(p[0],p[2])&&p[1]-groundY(p[0],p[2])<.029&&p[1]-groundY(p[0],p[2])>=-.004))return false
 const ids=verts.map((p,i)=>{
  const e=.015,dx=groundY(p[0]-e,p[2])-groundY(p[0]+e,p[2]),dz=groundY(p[0],p[2]-e)-groundY(p[0],p[2]+e),n=1/(hypot(dx,.030,dz)||1)
  return m.point(p,[dx*n,.030*n,dz*n],57,.66+.16*phase,...uv[i])
 })
 for(const [a,b,c] of faces)m.tri(ids[a],ids[b],ids[c])
 return true
}
export function packWornLitter(m,base,span,env){
 const {path,limit,groundY,wetBank,random}=env,R=random(181073+base*7091)
 const sites=wornLitterSites(base,span,env),valid=(x,z)=>{
  const d=x-path(z);return z>267&&z<326&&abs(d)>.28&&abs(d)<limit(z)*.90&&!wetBank(d,z,.13)
 }
 let leaves=0,needles=0
 for(const q of sites){
  for(let j=0;j<q.count&&leaves<125;j++){
   const angle=R()*PI*2,r=q.r*sqrt(R()),x=q.x+r*cos(angle),z=q.z+r*sin(angle)
   if(!valid(x,z))continue
   if(packTreadLeaf(m,x,z,q.a+(R()-.5)*4.6,.048+.072*R(),.20+.54*R(),groundY,valid))leaves++
  }
  if(R()>.36&&needles<16&&fallenCedar(m,q.x,q.z,q.a,.092+.083*R(),R(),groundY,valid))needles++
 }
 return {leaves,needles}
}
