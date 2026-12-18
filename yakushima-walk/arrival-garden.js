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
const normal=(x,y,z)=>{const m=hypot(x,y,z)||1;return [x/m,y/m,z/m]}
export function arrivalGarden(m,base,span,{groundY,wetBank,random}){
 if(base!==0)return
 const R=random(92853)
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
