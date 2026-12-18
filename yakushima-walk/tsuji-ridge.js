// Tsuji Pass: exposed roots wend through hard-packed soil around the
// large trail-side cedar. Landscape reference, not a surveyed path mesh.
const ROOT=31,CEDAR=44,ROCK=1,WOOD=3,STONE=60,SIGN=65
const {sin,cos,min,max,hypot}=Math
export function rootedSaddle(m,{path,floor,groundY,limit,random,cedar,fern}){
  const z0=416.08,d0=2.62,x0=path(z0)+d0,y0=groundY(x0,z0)
  const R=random(90331)
  const root=[x0,y0-.13,z0]
  const previous=m.R
  m.R=R
  try{
    cedar(m,root,.93,19.61,true)
    const at=(x,z,dy=0)=>[x,groundY(x,z)+dy,z]
    for(const [a,l,k] of [[2.51,4.54,.46],[3.25,4.68,.51],[3.92,4.79,.41],[4.86,3.02,.34],
      [.83,2.63,.37],[1.43,3.49,.44],[.14,2.79,.35],[5.54,3.19,.28]]){
      const origin=[x0+.47*cos(a),y0+.81,z0+.48*sin(a)]
      const roots=[origin]
      for(let p=1;p<=14;p++){
        const t=p/14,w=a+.29*sin(t*4.4)-.08*cos(t*7.3),r=l*t
        const x=x0+r*cos(w),z=z0+r*sin(w),d=Math.abs(x-path(z))
        const bank=d>limit(z)+.47
        const raise=(1-t)**2*(bank?.36:.006)-.057*t-.064
        roots.push(at(x,z,raise))
      }
      const radii=roots.map(([x,y,z],p)=>{
        const open=Math.abs(x-path(z))<limit(z)+.21
        return open?min(.064+.017*cos(z),k*(1-p/roots.length)**1.18):
          k*(1-p/roots.length)**1.47*(.91+.11*cos(p*.72+a))
      })
      m.tube(roots,radii,ROOT,9,.88,0,1.27+a*1.17)
      for(let j=0;j<2;j++){
        const i=4+Math.round(R()*5),p=roots[i]
        const angle=a+(j===0?.62:-.81)+.24*R(),size=.51+.99*R()
        const x1=p[0]+size*cos(angle),z1=p[2]+size*sin(angle)
        const x2=p[0]+(size+.51)*cos(angle+.24),z2=p[2]+(size+.51)*sin(angle+.24)
        m.tube([p,at(x1,z1,-.041),at(x2,z2,-.11)],[.075,.044,.012],ROOT,7,.88,0,.74+a)
      }
    }
    for(let j=0;j<28;j++){
      const a=R()*Math.PI*2,l=1.45+R()**1.8*2.2
      const z=z0+l*sin(a),x=x0+l*cos(a),d=Math.abs(x-path(z)),size=.06+R()**2*.28
      if(d<limit(z)+.41)continue
      m.rock(at(x,z,-size*.28),size,size*.60,size*.83,ROCK,.72+.2*R(),8,.47)
      if(j%3===2)fern(m,at(x+.12,z-.04,-.036),.28+.31*R())
    }
    const sZ=z0-1.28,sX=path(sZ)+1.90,soil=groundY(sX,sZ),front=sZ-.078
    m.box([sX,soil+.21,sZ],.26,.49,.33,STONE,.88)
    m.tube([[sX,soil-.30,sZ],[sX-.032,soil+.56,sZ],[sX+.009,soil+1.25,sZ]],
      [.063,.058,.061],WOOD,9,.87,0,3.48)
    m.box([sX,soil+1.055,sZ-.023],.62,.25,.101,WOOD,.91)
    m.rect([sX-.30,soil+.937,front],[sX+.30,soil+.947,front],
      [sX+.30,soil+1.17,front],[sX-.30,soil+1.177,front],SIGN,.95)
  }finally{m.R=previous}
}
