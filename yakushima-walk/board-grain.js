// Rough-cut cedar at the Shiratani entrance and Satsuki span. The
// footway's crown, width and station coordinates remain independent.
const BOARD=29,IRON=22
const {sin,cos}=Math
export const boardwalkAt=z=>(z>=-5&&z<17)||(z>=55&&z<=89)
export function plank(m,{x,y,z,w,d,shade,bend,span}){
  const b=.013,s=.008,run=[-.5,-.33,.01,.295,.5]
  const high=(u)=>y+.004*sin(z*28.11)+(.5+u)*bend+.007*cos(u*5.1+z*8.8)
  const J=(u,q)=>.005*sin(z*17.1+u*13.8+q*7.)+.003*cos(z*31.4+u*8.4-q*9.)
  const rings=run.map((u,k)=>{
    const X=x+u*w,Z=z+.014*sin(z*9.5)*u,H=high(u)
    const edge=k===0||k===4
    const a=Z-d*.5+J(u,-1),c=Z+d*.5+J(u,1)
    const p=(dy,q)=>[X,H+dy,q]
    return [p(-.11,a+s),p(-.11,c-s),p(-.086,c),p(-b,c),
      p(0,c-b-(edge?.005:.0)),p(0,a+b+(edge?.006:.0)),
      p(-b,a),p(-.086,a)]
  })
  for(let i=1;i<rings.length;i++)for(let j=0;j<8;j++){
    const k=(j+1)%8,a=rings[i-1],b=rings[i]
    m.rect(a[k],a[j],b[j],b[k],BOARD,shade*[.62,.68,.79,.92,1,.87,.73,.65][j])
  }
  for(const i of [0,rings.length-1]){
    const ring=rings[i],cap=i===0?ring:[...ring].reverse()
    const middle=[cap[0][0],(cap[0][1]+cap[4][1])*.5,z]
    for(let k=0;k<cap.length;k++){
      const a=cap[k],b=cap[(k+1)%cap.length]
      const one=m.point(middle,[i===0?-1:1,0,0],BOARD,shade*.76)
      const two=m.point(a,[i===0?-1:1,0,0],BOARD,shade*.76)
      const three=m.point(b,[i===0?-1:1,0,0],BOARD,shade*.76)
      m.tri(one,two,three)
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
