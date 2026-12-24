// The old close dressing used irregular stone topology for bolt heads.
// Keep exactly the same placements, with seated machined metal washers,
// beveled hex caps, and the source plank's camber.
import {boardRingSamples} from './bridge-board-chips.js?v=20261224.1'
const {sin,cos,PI,hypot,min,max}=Math
const TAU=PI*2
export function boardTopForFastener(z,d,span,floor){
 const nominal=(span?1.46:1.83)+.0275
 const u=max(-.5,min(.5,d/nominal)),run=boardRingSamples(z,span)
 const wobble=.008*sin(z*19.4)+.004*cos(z*27.6)
 const bend=(floor(z+.13)-floor(z-.13))*.07+.006*sin(z*8.2)
 const high=v=>floor(z)+wobble+.004*sin(z*28.11)+(.5+v)*bend+.007*cos(v*5.1+z*8.8)
 let i=1;while(i<run.length-1&&u>run[i])i++
 const a=run[i-1],b=run[i],t=(u-a)/(b-a)
 return high(a)+(high(b)-high(a))*t
}
function turned(m,p,rings,sides,kind,shade,phase){
 const [x,y,z]=p
 for(let i=1;i<rings.length;i++){
  const [r0,h0]=rings[i-1],[r1,h1]=rings[i]
  for(let j=0;j<sides;j++){
   const a=phase+j*TAU/sides,b=phase+(j+1)*TAU/sides
   const at=(r,h,t)=>[x+r*cos(t),y+h,z+r*sin(t)]
   const n=[cos((a+b)*.5)*(h1-h0),r0-r1,sin((a+b)*.5)*(h1-h0)],s=hypot(...n)||1,N=n.map(v=>v/s)
   const points=[at(r0,h0,a),at(r0,h0,b),at(r1,h1,b),at(r1,h1,a)]
   const ids=points.map((q,j)=>m.point(q,N,kind,shade,j===0||j===3?0:1,i/(rings.length-1)))
   m.cell(ids[0],ids[3],ids[2],ids[1])
  }
 }
 // Top disk with a crisp normal. Underside lives inside wood.
 const [r,h]=rings.at(-1),c=m.point([x,y+h,z],[0,1,0],kind,shade,0.5,0.5)
 for(let j=0;j<sides;j++){
  const a=phase+j*TAU/sides,b=phase+(j+1)*TAU/sides
  const v=t=>m.point([x+r*cos(t),y+h,z+r*sin(t)],[0,1,0],kind,shade,.5+.5*cos(t),.5+.5*sin(t))
  m.tri(c,v(b),v(a))
 }
}
export function packDeckFastener(m,p,r,span,phase){
 // The washer is a thin, solid disk with a 1 mm bevel; the hexagonal
 // head rises from the plate and remains fully embedded at the base.
 turned(m,p,[[r*.88,-.007],[r,-.002],[r*.96,.0021]],10,59,span?.78:.68,phase)
 const head=span?.61:.73
 turned(m,p,[[r*head,.0015],[r*head,.0078],[r*head*.87,.0107]],span?6:8,22,span?.89:.79,phase*.71)
}
