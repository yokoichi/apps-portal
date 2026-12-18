// Local granite laid edge-first, with rough joints and breaks at rain
// channels. A scenic interpretation of the ministry trail survey, not a map.
export const kusugawaSegment=z=>z>=93&&z<116
const soilBreak=z=>(z>100.38&&z<101.76)||(z>107.88&&z<109.99)||(z>114.45&&z<115.2)
export const stoneTreadAt=z=>kusugawaSegment(z)&&!soilBreak(z)
const unit=(x,y,z)=>{const s=Math.hypot(x,y,z)||1;return [x/s,y/s,z/s]}
const max=Math.max,min=Math.min
function generator(seed){
  return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32}
}
function slab(m,z,d,w,l,h,angle,R,{path,floor,groundY},edge=false){
  const x0=path(z)+d,y0=groundY(x0,z)
  const mx=R()-.5,mz=R()-.5,q=.66+R()*.24,phase=(R()-.5)*.55
  const A=Math.cos(angle),B=Math.sin(angle),n=8
  const points=Array.from({length:n},(_,i)=>{
    const a=phase+i*Math.PI/4
    const x=w*Math.sign(Math.cos(a))*Math.abs(Math.cos(a))**.58*(.83+R()*.21)
    const f=l*Math.sign(Math.sin(a))*Math.abs(Math.sin(a))**.61*(.81+R()*.26)
    return [x,f,.009+.033*R()]
  })
  const lift= (x,zz,extra)=>edge?y0+h+extra:
    min(floor(zz)+.194,groundY(x,zz)*.42+floor(zz)*.58+h+extra)
  const rockTint=.72+R()*.24
  const ind=[]
  for(let ring=0;ring<3;ring++){
    const s=[.91,1.,q][ring],r=[]
    for(let i=0;i<n;i++){
      const [u,v,k]=points[i],xx=x0+(u*A-v*B)*s,zz=z+(u*B+v*A)*s
      const skew=(u*mx+v*mz)*.15+k
      const top=lift(xx,zz,skew)
      const yy=ring===0?min(y0-.152,groundY(xx,zz)-.133):
        ring===1?min(top-.065-.025*R(),groundY(xx,zz)+(edge?.16:.085)):top
      const N=ring<2?unit(u/(w*w),ring?.29:-.17,v/(l*l)):unit(-.08*mx,.97,-.1*mz)
      r.push(m.point([xx,yy,zz],N,edge?1:72,rockTint*(ring===0?.66:ring===1?.848:1),u,v))
    }
    ind.push(r)
    if(ring)for(let i=0;i<n;i++){
      const j=(i+1)%n,a=ind[ring-1],b=ind[ring]
      m.cell(a[i],b[i],b[j],a[j])
    }
  }
  const center=m.point([x0,lift(x0,z,.031),z],unit(-.08*mx,.97,-.1*mz),
    edge?1:72,rockTint*1.012,0,0)
  for(let i=0;i<n;i++)m.tri(ind[2][(i+1)%n],ind[2][i],center)
}
export function stoneWalk(m,base,span,terrain){
  if(base+span<=92||base>=117.5)return
  const {path,groundY,wetBank}=terrain
  const R=generator(903431)
  const stamp=(z,d,w,l,h,angle,edge=false)=>{
    if(z<base||z>=base+span||wetBank(d,z,.37)||
      wetBank(d-w*.7,z+l*.5,.23)||wetBank(d+w*.7,z-l*.5,.23))return
    if(edge&&(groundY(path(z)+d,z)>terrain.floor(z)+.23||
      Math.abs(d)<1.03))return
    slab(m,z,d,w,l,h,angle,generator(17337003+Math.round(z*5387+d*782)),terrain,edge)
  }
  for(let z=93.42;z<116.2;){
    const side=Math.sin(.66*z+.7)>0?1:-1
    const bare=soilBreak(z)
    const dz=.39+R()*.33,d0=.24*Math.sin(z*1.32)+side*(.06+.03*R())
    if(!bare){
      const joint=side*(.08+R()*.39)+d0
      const c=Math.min(.51,Math.max(-.51,joint))
      const stagger=side*(.19+.29*R())+.10*Math.sin(z*2.14)
      for(const m of [-1,1]){
        const outside=m*(.80+R()*.21)
        const inner=c+m*(.035+R()*.126)
        const width=Math.abs(outside-inner)*(.36+R()*.092)
        const d=(outside+inner)*.5+(R()-.5)*.15
        const r=R()
        if(r>.14||(m<0&&z<99.7))
          stamp(z+m*stagger*.50+(R()-.5)*.19,d,width,.19+R()*.24,
            .043+R()*.077,(R()-.5)*.68+m*.17)
        if(r<.58)
          stamp(z+m*stagger*.39+.21,inner,.066+R()*.18,.069+R()*.121,
            .025+R()*.053,(R()-.5)*.96)
      }
      if(R()>.26){
        const d=side*(1.09+R()*.23)
        stamp(z-.08,d,.31+R()*.19,.33+R()*.28,
          .136+R()*.125,(R()-.5)*.66,true)
      }
    }
    for(let i=0;i<(bare?1:4);i++){
      const dz0=(R()-.5)*.48
      stamp(z+dz0,side*(.53+R()*.48),.031+R()*.066,.031+R()*.086,
        .016+R()*.029,R()*3.14)
    }
    z+=dz
  }
}
