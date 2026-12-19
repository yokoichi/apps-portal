// Modeled evergreen shoots for the low branches a walker can actually
// see. The larger blades are curled and taper onto their petioles.
const {abs,cos,sin,PI,hypot}=Math
const sum=(a,b,k=1)=>a.map((v,i)=>v+b[i]*k)
const vec=(a,r=0)=>[cos(a),r,sin(a)]
const sub=(a,b)=>sum(a,b,-1)
const mid=(a,b,t)=>sum(a,sub(b,a),t)
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const norm=a=>{const n=hypot(...a)||1;return a.map(v=>v/n)}
const tipSpan=z=>(z>95&&z<121)||(z>179&&z<203)||(z>269&&z<318)||(z>348&&z<382)
export function evergreenDetailSite(z,d,a){
  // Side view first: reserve detail for a limb that points at the trail.
  return tipSpan(z)&&abs(d)<6.83&&cos(a)*Math.sign(d)<-.30
}
export function addEvergreenSprig(m,from,az,size,tint,seed,{path,floor,limit}){
  const clear=([x,y,z])=>y>floor(z)+2.61||abs(x-path(z))>limit(z)+.43
  if(!clear(from))return 0
  const R=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  const elbow=sum(from,vec(az-.17,.27),.34*size)
  const tip=sum(elbow,vec(az+.18,-.32),.46*size)
  if(![elbow,tip].every(clear))return 0
  m.tube([from,elbow,tip],[.013,.0095,.0029].map(n=>n*size),2,5,tint*.77,0,az)
  const position=t=>t<.44?mid(from,elbow,t/.44):mid(elbow,tip,(t-.44)/.56)
  let count=0
  for(let group=0;group<3;group++){
    const a=az+(group%2===0?1:-1)*(.65+R()*.88)
    const start=position(.24+group*.237)
    const bend=sum(start,vec(a,.25*(R()-.51)),.14*size)
    const end=sum(bend,vec(a+.31,-.38),.18*size)
    if(![bend,end].every(clear))continue
    m.tube([start,bend,end],[.0062,.0045,.0014].map(n=>n*size),2,3,tint*.81,0,a)
    const color=(.73+.22*R()+.03*group)*tint
    for(let j=0;j<5;j++){
      const stem=j<2?mid(start,bend,.31+j*.43):mid(bend,end,.24+(j-2)*.27)
      const b=a+(j===4?.38:(j%2===0?1:-1)*(.72+.58*R()))
      const length=size*(.12+.175*R())*(1-.19*j/4)
      const skew=(R()-.48)*.55,angle=R()*.68-.35
      const axis=norm(vec(b,angle)),side=norm(vec(b+PI*.5,skew)),up=norm(cross(side,axis))
      const base=sum(stem,axis,length*.105)
      const apex=sum(sum(base,axis,length),up,-length*(.045+.12*R()))
      const width=length*(.15+.11*R())
      const waist=sum(sum(base,axis,length*.35),up,length*(.04+.071*R()))
      const shoulder=sum(sum(base,axis,length*.68),up,length*.097)
      const pts=[stem,base,sum(waist,side,-width*.92),waist,sum(waist,side,width),
        sum(shoulder,side,-width*.75),shoulder,sum(shoulder,side,width*.80),apex]
      const sides=[0,0,-1,0,1,-1,0,1,0]
      const u=[.5,.5,0,.5,1,.07,.5,.94,.5],v=[0,.06,.35,.35,.35,.68,.68,.68,1]
      if(!pts.every(clear))continue
      const startV=m.n
      const tone=color*(.81+.25*R())
      for(let h=0;h<9;h++){
        const face=norm(sum(up,side,sides[h]*.58))
        m.point(pts[h],face,58,tone*(.83+.17*v[h]+.061*sides[h]),u[h],v[h])
      }
      for(const [a,b,c] of [[0,1,2],[0,4,1],[1,3,2],[1,4,3],[2,3,5],[3,6,5],[3,4,7],[3,7,6],[5,6,8],[6,7,8]])
        m.tri(startV+a,startV+b,startV+c)
      count++
    }
  }
  return count
}
