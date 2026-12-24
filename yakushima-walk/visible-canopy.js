// Only legacy cards actually seen at walking-eye cameras are upgraded.
// The original attachment and curve determine each 3-D cedar branch.
import {visibleCanopyTargets} from './visible-canopy-targets.js?v=20261224.2'
import {addCedarShoot} from './cedar-shoot-mesh.js?v=20261224.2'
const {sin,cos,abs,min,max,PI}=Math
// Quantized z buckets avoid a route-wide scan for every distant card.
const byZ=new Map()
for(const r of visibleCanopyTargets){
 const k=Math.floor(r[0]*10)
 const q=byZ.get(k)??[];q.push(r);byZ.set(k,q)
}
export function visibleCanopyTarget(p,a,L,k,path,floor){
 const z=p[2],cell=Math.floor(z*10),d=p[0]-path(z),h=p[1]-floor(z)
 for(let i=cell-1;i<=cell+1;i++)for(const row of byZ.get(i)??[]){
   const [Z,D,H,A,X,K]=row
   if(k===K&&abs(z-Z)<.025&&abs(d-D)<.03&&abs(h-H)<.03&&abs(a-A)<.03&&abs(L-X)<.04)return row
 }
 return null
}
export const visibleCanopyTier=(...args)=>visibleCanopyTarget(...args)?.[6]??0
export const visibleCanopySite=(...args)=>!!visibleCanopyTarget(...args)
// Where an old painted fan floated at a crown centroid, extend a
// small living branch to its actual nearest original woody surface.
export function anchorCanopyBranch(m,p,anchor,L,shade,{path,floor,limit,groundY}){
 if(!anchor)return true
 const diff=p.map((v,i)=>v-anchor[i]),distance=Math.hypot(...diff)
 if(distance<.05||distance>1.53)return false
 const d=diff.map(v=>v/distance),flat=Math.hypot(d[0],d[2])||1
 const side=[-d[2]/flat,0,d[0]/flat],curve=distance*.066*sin(p[2]*1.71+p[0])
 const first=m.n,faces=m.m
 const start=anchor.map((v,i)=>v-d[i]*.032),end=p.map((v,i)=>v+d[i]*.022)
 const at=t=>anchor.map((v,i)=>v+diff[i]*t+
   (side[i]*curve+(i===1?distance*.056:0))*sin(t*PI))
 const width=min(.058,.029+.016*distance),tip=min(.030,.012+.007*L)
 m.tube([start,at(.34),at(.69),end],[width,width*.82,tip*1.14,tip],44,6,shade*.88,0,p[2])
 for(let i=first*10;i<m.n*10;i+=10){
  const [x,y,z]=m.v.subarray(i,i+3)
  if(y<=groundY(x,z)+.04||!(y>floor(z)+2.65||abs(x-path(z))>limit(z)+.40)){
   m.n=first;m.m=faces;return false
  }
 }
 return true
}
export function actualCedarCard(m,p,angle,L,W,rise,shade,bend,env,compact=false){
 const {path,floor,limit,groundY}=env
 const free=([x,y,z])=>y>floor(z)+2.69||abs(x-path(z))>limit(z)+.43
 const finalFree=([x,y,z])=>(!groundY||y>groundY(x,z)+.05)&&(y>floor(z)+2.66||abs(x-path(z))>limit(z)+.41)
 const at=t=>[p[0]+cos(angle)*L*t,p[1]+rise*t+(bend-.08*L)*sin(t*PI),p[2]+sin(angle)*L*t]
 const nodes=[0,.21,.43,.67,.83,1].map(at)
 if(!nodes.every(free))return 0
 // More slender on saplings, more robust at the base of long boughs.
 const radius=min(.031,.012+.007*L)
 m.tube(nodes,[1.,.81,.62,.41,.22,.08].map(q=>radius*q),44,5,shade*.85,0,angle)
 const seed=Math.round(p[0]*2363+p[2]*5731+angle*9313)
 let n=0,R=seed>>>0
 const rand=()=>((R=Math.imul(R,1664525)+1013904223>>>0)/4294967296)
 const count=L<1.0?(compact?4:5):(compact?6:8)
 for(let j=0;j<count;j++){
   const t=.12+j/(count-.45)*.86,origin=at(t),side=j%2?1:-1
   const a=angle+side*(.62+.61*rand())+(j===count-1?-.36*side:0)
   const width=W*(.29+.14*rand())*(.58+.42*sin(t*PI))
   const scale=max(.55,min(2.1,width/.36))
   n+=addCedarShoot(m,origin,a,scale,shade*(.91+.20*rand()),seed+j*613,env)
   // Back the actual individual needles with small curved sprig
   // silhouettes on the same woody shoot, never with a metre-wide
   // horizontal sheet. This preserves crown volume when seen below.
   const tuftCount=compact||L<1.0?2:3
   for(let k=0;k<tuftCount;k++){
     const t0=.24+k*.265,h=a+(t0*t0)*.34
     const root=[origin[0]+cos(h)*scale*t0*.36,
        origin[1]+(.145-.24*t0)*scale*t0*.36,
        origin[2]+sin(h)*scale*t0*.36]
     const turn=a+(k%2?1:-1)*(.70+.43*rand()),ell=scale*(.22+.14*rand()),
       wide=ell*(.58+.21*rand()),loft=ell*(-.18+.35*rand())
     const sv=m.n,sf=m.m
     m.spray(root,turn,ell,wide,loft,25,shade*(.80+.19*rand()),ell*.085)
     let valid=true
     for(let i=sv*10;i<m.n*10;i+=10)if(!finalFree(m.v.subarray(i,i+3)))valid=false
     if(!valid){m.n=sv;m.m=sf}
   }
 }
 for(let i=0;i<m.n*10;i+=10)if(!finalFree(m.v.subarray(i,i+3)))return 0
 return n
}
