import {boardChip,boardRingSamples} from './bridge-board-chips.js?v=20261224.1'
// Rough-cut cedar at the Shiratani entrance and Satsuki span. The
// footway's crown, width and station coordinates remain independent.
const BOARD=29,IRON=22,ENDGRAIN=80
const {sin,cos,min,max,hypot}=Math
const range=x=>min(1,max(0,x))
const subtract=(a,b)=>a.map((v,i)=>v-b[i])
const normal=(a,b)=>{
  const n=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],s=hypot(...n)||1
  return n.map(v=>v/s)
}
export const boardwalkAt=z=>(z>=-5&&z<17)||(z>=55&&z<=89)
export function plank(m,{x,y,z,w,d,shade,bend,span}){
  const b=.013,s=.008,run=boardRingSamples(z,span)
  const high=(u)=>y+.004*sin(z*28.11)+(.5+u)*bend+.007*cos(u*5.1+z*8.8)
  const J=(u,q)=>.005*sin(z*17.1+u*13.8+q*7.)+.003*cos(z*31.4+u*8.4-q*9.)
  const rings=run.map((u,k)=>{
    const X=x+u*w,Z=z+.014*sin(z*9.5)*u,H=high(u)
    const edge=k===0||k===run.length-1
    const a=Z-d*.5+J(u,-1),c=Z+d*.5+J(u,1)
    const p=(dy,q)=>[X,H+dy,q]
    const front=boardChip(z,u,-1,span),back=boardChip(z,u,1,span)
    return [p(-.11,a+s),p(-.11,c-s),p(-.086,c),p(-b,c-back*.32),
      p(0,c-b-(edge?.005:.0)-back),p(0,a+b+(edge?.006:.0)+front),
      p(-b,a+front*.32),p(-.086,a)]
  })
  for(let i=1;i<rings.length;i++)for(let j=0;j<8;j++){
    const k=(j+1)%8,a=rings[i-1],b=rings[i]
    const A=a[k],B=a[j],C=b[j],D=b[k],n=normal(subtract(B,A),subtract(D,A))
    const ink=shade*[.62,.68,.79,.92,1,.87,.73,.65][j]
    const v=[A,B,C,D].map(p=>m.point(p,n,BOARD,ink,range(.5+(p[0]-x)/w),range(.5+(p[2]-z)/d)))
    m.cell(...v)
  }
  for(const i of [0,rings.length-1]){
    const ring=rings[i],cap=i===0?ring:[...ring].reverse()
    const middle=[cap[0][0],(cap[0][1]+cap[4][1])*.5,z]
    const h=high(run[i]),n=[i===0?-1:1,0,0]
    const lo=min(...cap.map(p=>p[2])),hi=max(...cap.map(p=>p[2]))
    const mark=p=>m.point(p,n,ENDGRAIN,shade*.81,
      range((p[2]-lo)/(hi-lo)),range((p[1]-h+.11)/.11))
    for(let k=0;k<cap.length;k++){
      const a=cap[k],b=cap[(k+1)%cap.length]
      m.tri(mark(middle),mark(a),mark(b))
    }
  }
  // Nail heads sit inside the plank, near each supported end. The odd
  // iron stain varies by plank instead of adding ruler-straight lines.
  if(Math.round((z+2)*4)%3===0){
    for(const v of [-1,1]){
      const u=v*(span?.42:.40)
      const xx=x+u*w+.011*sin(z*21+v)
      const zz=z+.043*sin(z*13.9+v*4.)
      m.box([xx,high(u)-.001,zz],.025,.009,.021,IRON,.60+.12*sin(z*17.11))
    }
  }
}

export function approachZ(z){
  return (z>=50&&z<55)||(z>89&&z<95)
}
