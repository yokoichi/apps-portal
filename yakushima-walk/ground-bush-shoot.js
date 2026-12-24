import {LAMINAE} from './branch-leaf-profiles.js?v=20261224.2'
import {groundBushTargets} from './ground-bush-targets.js?v=20261224.2'
// Existing shrub sheets are replaced with local original leaf geometry.
// Every lateral leaf has its own petiole; keep the original rooted node,
// breadth, rise and camera-facing extent instead of adding random bushes.
const {sin,cos,abs,min,max,hypot,PI}=Math
const add=(a,b,t=1)=>a.map((x,i)=>x+b[i]*t)
const sub=(a,b)=>add(a,b,-1)
const unit=a=>{const n=hypot(...a)||1;return a.map(x=>x/n)}
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const dot=(a,b)=>a.reduce((v,x,i)=>v+x*b[i],0)
export function groundBushCandidate(p,a,L,W,kind,path,floor){
 if(kind!==13||L<.32||L>1.4||W<.22||W>1.55)return false
 const z=p[2],d=p[0]-path(z),h=p[1]-floor(z)
 return groundBushTargets.some(q=>abs(q[0]-z)<.045&&abs(q[1]-d)<.045&&abs(q[2]-h)<.055&&abs(q[3]-a)<.035&&abs(q[4]-L)<.045)
}
export function packGroundBush(m,p,a,L,W,rise,shade,bend,{path,limit,groundY,floor}){
 let state=Math.round(p[0]*17239+p[2]*9317+a*7345)>>>0
 const R=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296)
 const A=[cos(a),0,sin(a)],B=[-sin(a),0,cos(a)]
 const at=t=>add(add(p,A,L*t),[0,1,0],rise*t+bend*.89*sin(PI*t))
 const free=([x,y,z])=>y>=groundY(x,z)-.022&&(abs(x-path(z))>limit(z)+.14||y<floor(z)+.12)
 const knots=[0,.14,.29,.46,.64,.82,1].map(at)
 if(p[1]<groundY(p[0],p[2])-.072||!knots.slice(1).every(free))return 0
 m.tube(knots,[.0085,.007,.005,.004,.003,.002,.001].map(v=>v*min(1.5,max(.65,L/.8))),51,4,shade*.76,0,a)
 let count=0
 for(let j=0;j<9;j++){
  const t=(j+.9)/9.9,base=at(t),sgn=j%2?1:-1
  for(const sign of [sgn,-sgn]){
   if(j===8&&sign===-sgn)continue
   const span=W*(.22+.24*sin(t*2.9+.28))*(.80+.24*R()),advance=L*(.12+.13*R())*(1-.37*t)
   const dy=(.025+.11*R())*L*(j%3===0?-1:1)
   const D=unit(add(add([0,0,0],A,advance),B,sign*span).map((x,i)=>i===1?x+dy:x))
   const e=unit(cross([0,1,0],D)),up=unit(cross(D,e))
   const size=hypot(advance,span,dy)*(.68+.16*R()),wide=size*(.27+.105*R())
   const pet=add(base,D,.12*size),profile=LAMINAE[(j+Math.floor(R()*LAMINAE.length))%LAMINAE.length]
   const points=profile.p.map(([s,u,h])=>add(add(add(pet,D,size*.88*s),e,u*wide),up,h*size))
   if(!free(pet)||!points.every(free))continue
   m.tube([base,pet],[.0024,.0015],51,3,shade*.82,0,a+sign*.61)
   const norms=points.map(()=>[0,0,0])
   for(const [i,j,k] of profile.t){
    let n=cross(sub(points[j],points[i]),sub(points[k],points[i]))
    if(dot(n,up)<0)n=n.map(x=>-x)
    for(const q of [i,j,k])norms[q]=add(norms[q],n)
   }
   const first=m.n,tone=shade*(.75+.22*R())
   for(let i=0;i<points.length;i++){
    let n=unit(norms[i]);if(hypot(...n)<.95)n=up
    m.point(points[i],n,54,tone*(.91+.13*profile.uv[i][1]),...profile.uv[i])
   }
   for(const [i,j,k] of profile.t)m.tri(first+i,first+j,first+k)
   count++
  }
 }
 return count
}
