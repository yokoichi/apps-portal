// Local leaf mats settle on either side of the wet compacted trail.
// Layer the shoulder drifts instead of spreading identical confetti
// across the whole path. This is original folded lamina geometry.
import {packTreadLeaf} from './moss-litter.js?v=20261224.2'
const {sin,cos,abs}=Math,TAU=Math.PI*2
export function leafPocketSites(base,span,{random,path,limit,groundY,wetBank}){
 const R=random(723141+base*4511),out=[]
 for(let z=base+.37+R()*.51;z<base+span-.55;z+=.55+R()*1.14){
  if(z<264||z>328)continue
  const side=R()<.5?-1:1
  const edge=limit(z),d=side*(edge*.68+.17+.26*R())
  const x=path(z)+d,n=sin(z*2.81+side*1.6)+.45*cos(z*.62)
  if(n<-.68||wetBank(d,z,.23))continue
  const rx=.19+.29*R(),rz=.28+.40*R(),height=groundY(x,z)
  const slope=Math.abs(groundY(x+.14,z)-groundY(x-.14,z))
  if(slope>.155||!Number.isFinite(height))continue
  out.push({x,z,rx,rz,side,az:R()*TAU,count:9+Math.floor(R()*7)})
 }
 return out
}
export function packGroveLeafPockets(m,base,span,env){
 const {random,path,groundY,wetBank,limit}=env
 const R=random(820547+base*22991),pockets=leafPocketSites(base,span,env)
 const valid=(x,z)=>z>263&&z<329&&abs(x-path(z))>limit(z)*.47&&abs(x-path(z))<1.56&&!wetBank(x-path(z),z,.12)
 let kept=0
 for(const {x,z,rx,rz,az,count} of pockets)for(let j=0;j<count&&kept<220;j++){
   const a=R()*TAU,r=Math.sqrt(R()),xx=x+rx*r*cos(a),zz=z+rz*r*sin(a)
   if(!valid(xx,zz))continue
   const leafAngle=az+(R()-.5)*5.7
   const length=.082+.126*R()**1.28
   // Mostly decomposed umber leaves, a few paler fresh remnants.
   const tone=.12+.58*R()+(j%13===0?.25:0)
   if(packTreadLeaf(m,xx,zz,leafAngle,length,Math.min(.97,tone),groundY,valid))kept++
 }
 return kept
}
