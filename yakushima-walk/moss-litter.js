// Folded, wet leaf chips with a rooted stalk and edges conforming to the
// rendered slope. Reuse the old paper-leaf budget rather than add a pass.
const {cos,sin,hypot}=Math
export function seatedTreadLeaf(x,z,angle,length,phase,groundY){
 const sn=sin(angle),cs=cos(angle),curl=.009+.012*phase
 const points=[
  [.04,0,.003],[.43,-.178,.011],[.46,0,.013],[.48,.213,.008],
  [.79,-.141,curl*.72],[.78,.149,curl*.56],[1.,.016,curl],
 ].map(([p,q,h])=>{
  const X=x+length*(p*cs-q*sn),Z=z+length*(p*sn+q*cs)
  return [X,groundY(X,Z)+h,Z]
 })
 const faces=[[0,2,1],[0,3,2],[1,2,4],[2,3,5],[2,5,4],[4,5,6]]
 for(const f of faces){
   const [a,b,c]=f.map(i=>points[i])
   const X=(a[0]+b[0]+c[0])/3,Z=(a[2]+b[2]+c[2])/3
   const h=(a[1]+b[1]+c[1])/3-groundY(X,Z)
   if(!Number.isFinite(h)||h<-.004||h>.027)return null
 }
 return {points,faces}
}
export function packTreadLeaf(m,x,z,angle,length,phase,groundY,valid=null){
 const v=seatedTreadLeaf(x,z,angle,length,phase,groundY)
 if(!v||valid&&!v.points.every(([x,,z])=>valid(x,z)))return false
 const kinds=phase<.77?56:57
 const coordinates=[[.50,0],[0,.43],[.50,.46],[1,.48],[.12,.79],[.88,.78],[.52,1]]
 const ids=v.points.map((p,i)=>{
   const e=.021,dx=groundY(p[0]-e,p[2])-groundY(p[0]+e,p[2])
   const dz=groundY(p[0],p[2]-e)-groundY(p[0],p[2]+e)
   const inv=1/(hypot(dx,.042,dz)||1),t=coordinates[i]
   const c=.68+.29*phase
   return m.point(p,[dx*inv,.042*inv,dz*inv],kinds,c,t[0],t[1])
 })
 for(const [a,b,c] of v.faces)m.tri(ids[a],ids[b],ids[c])
 return true
}
