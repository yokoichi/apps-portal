import {NEEDLE_KIND} from './cedar-needle-material.js?v=20261224.2'
// Three-dimensional cedar tips only on hand-authored near boughs.
// A little tapered woody axis carries spiraled, keeled needles.
const {cos,sin,abs,hypot}=Math
const plus=(a,b,k=1)=>a.map((x,i)=>x+b[i]*k)
const vec=(a,h)=>[cos(a),h,sin(a)]
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const unit=(a)=>{const n=hypot(...a)||1;return a.map(x=>x/n)}
export function addCedarShoot(m,origin,az,s,shade,seed,{path,floor,limit},kind=NEEDLE_KIND){
  const handy=([x,y,z])=>y>floor(z)+2.69||abs(x-path(z))>limit(z)+.43
  if(!handy(origin))return 0
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  const center=t=>plus(origin,vec(az+(t*t)*.34,.145-.24*t),s*t*.36)
  const first=[origin,center(.53),center(1)]
  if(!first.every(handy))return 0
  m.tube(first,[.010*s,.007*s,.0025*s],2,4,shade*.82,0,az)
  let added=0
  for(let i=0;i<5;i++){
    const p=center(.22+.159*i)
    const a=az+(i%2?1:-1)*(.61+.32*random())+.21*(i/4)
    const length=s*(.104+.061*random())*(1-.095*i)
    const elbow=plus(p,vec(a,.13+.23*random()),length*.52)
    const tip=plus(elbow,vec(a+.18,-.18),length*.48)
    if(![p,elbow,tip].every(handy))continue
    m.tube([p,elbow,tip],[.0048*s,.0033*s,.0011*s],2,3,shade*.90,0,a)
    const phase=random()*6.283
    for(let j=0;j<9;j++){
      const t=.08+j*.102,center=t<.52?plus(p,plus(elbow,p,-1),t/.52):plus(elbow,plus(tip,elbow,-1),(t-.52)/.48)
      const spin=phase+j*2.399,di=a+sin(spin)*.96
      const reach=s*(.035+.041*random())*(1-.48*t),wid=reach*(.061+.039*random())
      const blade=vec(di,cos(spin)*.88+.09),side=unit(vec(di+1.570796,sin(spin)*.48))
      const shoulder=plus(center,blade,reach*.48),point=plus(center,vec(di+.18,blade[1]*.66+.16),reach)
      const n=unit(cross(side,blade))
      const left=plus(shoulder,side,-wid),right=plus(shoulder,side,wid*.83)
      const crest=plus(shoulder,n,wid*.47)
      if(![center,left,right,crest,point].every(handy))continue
      const c=shade*(.73+.26*random()+.13*t),v=m.n
      m.point(center,n,kind,c*.79,.50,0)
      m.point(left,unit(plus(n,side,-.30)),kind,c,0,.48)
      m.point(crest,n,kind,c*1.05,.50,.48)
      m.point(right,unit(plus(n,side,.30)),kind,c*.94,1,.48)
      m.point(point,n,kind,c*.98,.50,1)
      m.tri(v,v+1,v+2);m.tri(v,v+2,v+3)
      m.tri(v+1,v+4,v+2);m.tri(v+2,v+4,v+3)
      added++
    }
  }
  return added
}
