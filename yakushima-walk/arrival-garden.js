// A first glimpse of the rainy, crowded riverbank before the deck opens.
// Small, rooted sprays are built with the entrance tile, not fetched.
import {path,limit} from './trail.js?v=7'
const {sin,cos,hypot,PI}=Math
const placements=[
 [0.79,2.44,.73,.74], [3.12,2.97,.95,-.24], [5.42,2.19,.85,-.89],
 [7.01,2.91,1.09,.42],[10.76,2.33,.85,1.42],[14.62,2.92,1.05,-.21],
 [3.94,-10.77,1.57,1.24],[7.09,-10.54,1.38,.34],[9.63,-11.41,1.44,.63],
 [12.98,-12.19,1.22,.31],[17.1,-11.97,.89,-.33]
]
const bankFerns=[
 // The opposite bank holds a low line of ferns along damp rock seams.
 [-7.42,-10.68,1.23,.72],[-4.26,-10.52,1.43,.58],[-2.15,-9.77,.93,.14],
 [1.82,-9.63,1.41,.99],[3.11,-9.88,.83,.35],[5.02,-10.67,1.31,.77],
 [6.86,-11.02,.74,.45],[8.15,-9.63,1.40,.12],[8.85,-10.51,.82,1.14],
 [11.38,-10.68,1.24,.80],[14.51,-9.96,.97,.65]
]
const normal=(x,y,z)=>{const m=hypot(x,y,z)||1;return [x/m,y/m,z/m]}
export function arrivalGarden(m,base,span,{groundY,wetBank,random}){
 if(base!==0&&base!==-span)return
 const R=random(92853+(base<0?491:0))
 const Q=random(60361)
 for(const [z0,d0,scale,turn] of bankFerns){
  for(let j=0;j<3;j++){
   const z=z0+(Q()-.5)*.76,d=d0+(Q()-.5)*.58,x=path(z)+d
   if(z<base||z>=base+span||wetBank(d,z,.72))continue
   const y=groundY(x,z)
   const normalY=1/hypot(1,(groundY(x+.19,z)-groundY(x-.19,z))/.38,
                           (groundY(x,z+.19)-groundY(x,z-.19))/.38)
   // Fronds start in fissures and at the lip; the two nearest cards
   // bend with the incline instead of hanging down through the stone.
   for(let i=0;i<=5;i++){
    const a=turn+i*1.047+(Q()-.5)*.49,len=scale*(.32+.39*Q())
    const dx=cos(a)*len,dz=sin(a)*len
    if(wetBank(x+dx-path(z+dz),z+dz,.39))continue
    const rise=Math.min(.78,Math.max(.08,groundY(x+dx,z+dz)-y+.23*scale))
    m.spray([x,y-.012,z],a,len,len*(.36+.23*Q()),rise,5,.67+.23*Q(),(.20+.15*normalY)*len)
   }
  }
 }
 for(const [z,d,scale,angle] of placements){
  if(z<base||z>=base+span||wetBank(d,z,.79))continue
  const x=path(z)+d
  const at=(xx,zz)=>[xx,groundY(xx,zz),zz]
  const root=at(x,z)
  const twig=(v,a,h)=>{
    const Z=z+sin(a)*v, X=x+cos(a)*v
    return [X,groundY(X,Z)+h,Z]
  }
  let shade=.69+.24*R()
  for(let branch=0;branch<3;branch++){
    const a=angle+branch*2.02+R()*.36
    const stem=[root[0],root[1]-.15,root[2]]
    const knot=twig(scale*.19,a,.28+scale*.21)
    const tip=twig(scale*(.39+.12*R()),a+.19*R(),scale*(.52+.25*R()))
    if(wetBank(knot[0]-path(knot[2]),knot[2],.25)||wetBank(tip[0]-path(tip[2]),tip[2],.25))continue
    m.tube([stem,knot,tip],[.033*scale,.027*scale,.006],42,6,shade,0,a)
    for(let j=0;j<7;j++){
      const t=(j+.9)/8
      const p=knot.map((v,i)=>v+(tip[i]-v)*t)
      const turn=a+(j%2===0?1:-1)*(.47+R()*.89)
      const length=(.11+R()*.14)*scale
      const head=[p[0]+cos(turn)*length,p[1]+.085*R(),p[2]+sin(turn)*length]
      if(Math.abs(head[0]-path(head[2]))<limit(head[2])+.64)continue
      const w=length*(.233+.11*R())
      const cy=p[1]-w*.11,xx=(head[0]+p[0])*.5,zz=(head[2]+p[2])*.5,Y=(p[1]+head[1])*.5
      const e=normal(-.14*cos(turn),.94,-.18*sin(turn))
      const a0=m.point([p[0],cy,p[2]],e,54,shade,.5,0.)
      const a1=m.point([xx-sin(turn)*w,Y,zz+cos(turn)*w],e,54,shade,.0,.49)
      const c0=m.point([xx,Y+w*.46,zz],e,54,shade,.5,.50)
      const a2=m.point([xx+sin(turn)*w,Y-w*.13,zz-cos(turn)*w],e,54,shade,.99,.51)
      const a3=m.point(head,e,54,shade,.56,1.)
      m.tri(a0,c0,a1);m.tri(a0,a2,c0);m.tri(a1,c0,a3);m.tri(c0,a2,a3)
    }
  }
 }
}
