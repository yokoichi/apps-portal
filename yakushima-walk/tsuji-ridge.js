// Tsuji Pass: exposed roots wend through hard-packed soil around the
// large trail-side cedar. Landscape reference, not a surveyed path mesh.
const ROOT=31,ROCK=1,WOOD=3,STONE=60,SIGN=65,DUFF=57,GRAVEL=52
const {sin,cos,min,abs}=Math
export function rootedSaddle(m,{path,floor,groundY,limit,random,cedar,fern}){
  const z0=416.08,d0=2.62,x0=path(z0)+d0,y0=groundY(x0,z0)
  const R=random(90331)
  const root=[x0,y0-.13,z0]
  const previous=m.R,first=m.n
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
        const worn=(.003+.014*sin(t*10.2+a))*(1-t)**.38-.087*t**4
        const raise=bank?(1-t)**2*.58-.057*t-.064:
          min(worn,floor(z)+.102-groundY(x,z))
        roots.push(at(x,z,raise))
      }
      const radii=roots.map(([x,y,z],p)=>{
        const open=Math.abs(x-path(z))<limit(z)+.21
        return open?min(.064+.017*cos(z),k*(1-p/roots.length)**1.18):
          k*(1-p/roots.length)**1.47*(.91+.11*cos(p*.72+a))
      })
      m.tube(roots,radii,ROOT,12,.83,0,1.27+a*1.17)
      for(let j=0;j<2;j++){
        const i=4+Math.round(R()*5),p=roots[i]
        const angle=a+(j===0?.62:-.81)+.24*R(),size=.51+.99*R()
        const x1=p[0]+size*cos(angle),z1=p[2]+size*sin(angle)
        const x2=p[0]+(size+.51)*cos(angle+.24),z2=p[2]+(size+.51)*sin(angle+.24)
        // Keep the lateral root attached to its branching point, then
        // follow the actual local substrate instead of bridging dips.
        const branch=[p],br=[.073],pBase=groundY(p[0],p[2]),offset=p[1]-pBase
        for(let q=1;q<=10;q++){
          const t=q/10, a0=(1-t)**2,b0=2*t*(1-t),c0=t*t
          const xx=p[0]*a0+x1*b0+x2*c0,zz=p[2]*a0+z1*b0+z2*c0
          const radius=.073*(1-t)**1.35+.008
          const lift=offset*(1-t)**5-(.007+.067*t*t)
          branch.push(at(xx,zz,lift));br.push(radius)
        }
        m.tube(branch,br,ROOT,9,.88,0,.74+a)
      }
    }
    for(let j=0;j<28;j++){
      const a=R()*Math.PI*2,l=1.45+R()**1.8*2.2
      const z=z0+l*sin(a),x=x0+l*cos(a),d=Math.abs(x-path(z)),size=.06+R()**2*.28
      if(d<limit(z)+.41)continue
      m.rock(at(x,z,-size*.28),size,size*.60,size*.83,ROCK,.72+.2*R(),8,.47)
      if(j%3===2)fern(m,at(x+.12,z-.04,-.036),.28+.31*R())
    }
    const sZ=z0-1.28,sX=path(sZ)+1.90,soil=groundY(sX,sZ),front=sZ-.102
    m.box([sX,soil+.21,sZ],.26,.49,.33,STONE,.88)
    m.tube([[sX,soil-.30,sZ],[sX-.032,soil+.56,sZ],[sX+.009,soil+1.25,sZ]],
      [.063,.058,.061],WOOD,9,.87,0,3.48)
    m.box([sX,soil+1.07,sZ-.074],.73,.39,.043,WOOD,.91)
    m.rect([sX-.35,soil+.887,front],[sX+.35,soil+.896,front],
      [sX+.35,soil+1.255,front],[sX-.35,soil+1.263,front],SIGN,.95)
    for(const u of [-.315,.315])for(const v of [.923,1.224])
      m.rock([sX+u,soil+v,front-.006],.012,.012,.009,22,.70,6,0,'attached')
    // The official photograph shows a second reddish-brown guidance
    // board on two planted posts to the side of the old tree. This
    // original interpretive plate is not a navigation map.
    const gz=416.35,gx=path(gz)-2.59,gy=groundY(gx,gz),heading=Math.atan2(path(gz+.12)-path(gz-.12),.24)
    const c=cos(heading),s=sin(heading),P=(u,v,w)=>[gx+c*u+s*w,gy+v,gz-s*u+c*w]
    for(const u of [-.43,.43]){
      // Keep the support behind the guide face, with the board back
      // overlapping the post by a small amount for a solid joint.
      const q=P(u,0,.067),g=groundY(q[0],q[2]),h=gy+.90
      m.box([q[0],(g-.18+h)*.5,q[2]],.1,h-g+.18,.105,WOOD,.81)
    }
    const board=(depth)=>[P(-.59,.78,depth),P(.59,.78,depth),P(.59,1.43,depth),P(-.59,1.43,depth)]
    const f=board(-.027),b=board(.027)
    m.rect(...f,85,.95);m.rect(b[3],b[2],b[1],b[0],WOOD,.81)
    for(let j=0;j<4;j++)m.rect(f[j],b[j],b[(j+1)%4],f[(j+1)%4],WOOD,.85)
    for(const u of [-.55,.55])for(const v of [.82,1.39])
      m.rock(P(u,v,-.032),.010,.012,.010,22,.69,6,0,'attached')

  }finally{m.R=previous}
  // The outer ring of an attached root can extend into the corridor
  // farther than its safe centerline. Tuck only that protruding skin
  // below ankle height while preserving the root/trunk attachment.
  if(m.v)for(let j=first*10;j<m.n*10;j+=10){
    const x=m.v[j],z=m.v[j+2],d=abs(x-path(z)),top=floor(z)+.182
    if(m.v[j+6]===ROOT&&z>412&&z<420&&d<limit(z)+.15&&m.v[j+1]>top){
      m.v[j+1]=top
      const nx=m.v[j+3],ny=m.v[j+4]+.20,nz=m.v[j+5],h=Math.hypot(nx,ny,nz)||1
      m.v.set([nx/h,ny/h,nz/h],j+3)
    }
  }
}


// Slightly cupped local cedar: the contact slab and bolts stay in the
// original position. Eight sides have rounded edges and broken end grain
// rather than razor-black silhouettes at the end of uniform boxes.
export function saddleSeatTimber(m,x,y,z,w,h,len,tint,skew,seed){
 const ring=(t,j)=>{
    const ix=w/2*(1-.074*abs(t)**9), b=h/2, chamfer=.012+.004*sin(j+seed)
    const center=x+skew*len*t*.49
    const wear=.007*(t*t-.28)+.004*sin(j*.87+seed)
    const xy=[[-ix+chamfer,-b],[ix-chamfer,-b],[ix,-b+chamfer],[ix,b-chamfer],
      [ix-chamfer,b],[-ix+chamfer,b],[-ix,b-chamfer],[-ix,-b+chamfer]]
    return xy.map(([a,v],i)=>[center+a,y+v+wear,z+len*.5*t+(abs(t)>.9?.013*sin(i*.97+seed):0)])
 }
 const ribs=[-1,-.89,-.48,.05,.57,.91,1].map(ring)
 const facets=[.73,.77,.84,.97,1.05,.95,.81,.75]
 for(let j=1;j<ribs.length;j++)for(let k=0;k<8;k++){
   const a=ribs[j-1],b=ribs[j],n=(k+1)%8
   const l=tint*facets[k]*(1+.026*sin(seed+j*.63+k*.84))
   m.rect(a[k],a[n],b[n],b[k],WOOD,l,.21,(b[k][2]-a[k][2])*.76)
 }
 for(const [side,f] of [[-1,ribs[0]],[1,ribs.at(-1)]]){
   for(const [a,b,c,d] of [[0,1,2,7],[7,2,3,6],[6,3,4,5]]){
     const q=side===1?[a,b,c,d]:[d,c,b,a]
     m.rect(...q.map(i=>f[i]),WOOD,tint*(.83+.02*c),.19,.12)
   }
 }
}

export function saddleRestDressing(m,{path,floor,groundY,limit,random}){
 const R=random(54017)
 const at=(x,z,h=0)=>[x,groundY(x,z)+h,z]
 const slab=414
 const seat=floor(slab)+.44
 for(const side of [-1,1]){
   const d=side*(side<0?2.61:2.64),x=path(slab)+d
   // Three hand-worn seat timbers are supported by embedded blocks on
   // the actual sloped ground. No bounding box alters the walking lane.
   for(let k=-1;k<=1;k++){
     const dx=x+k*.174
     saddleSeatTimber(m,dx,seat+(k===0?.008:-.012),slab-.062*k,.161,.102,2.19-.075*abs(k),.88+.07*R(),.013*k,side*2.3+k*.77)
     for(const z of [slab-.82,slab+.79]){
       const y=seat+.047+(k===0?.008:-.012)
       m.box([dx,y,z],.034,.023,.031,STONE,.70+.21*R())
     }
   }
   for(const zz of [slab-.82,slab+.79]){
     let contact=seat-.20
     for(const a of [-.176,.176])for(const b of [-.135,.135])
       contact=min(contact,groundY(x+a,zz+b)-.155)
     const cap=seat-.030
     m.box([x,(contact+cap)*.5,zz],.359,cap-contact,.244,WOOD,.69+.056*R())
   }
 }
 // Compact dry earth and flattened duff coexist at the rest area. Follow
 // the root-side channels, with no evenly-painted gravel rectangle.
 const mids=[[+.62,413.12,.51],[-.90,414.96,.59],[1.57,416.32,.73],
             [-1.25,417.15,.81],[1.84,418.37,.81],[-1.09,419.68,.59]]
 const previous=m.R;m.R=R
 try{
 for(const [d,z0,spread] of mids)for(let k=0;k<14;k++){
   const u=R()*6.2831853,r=R()**.73*spread
   const z=z0+r*sin(u),x=path(z)+d+r*cos(u)
   if(abs(x-path(z))<limit(z)+.11)continue
   const a=.021+.077*R()**1.75,p=at(x,z)
   if(k%3===0)m.rock(at(x,z,-a*.31),a,a*(.44+.24*R()),a*.83,GRAVEL,.76+.23*R(),5)
   else{
     const yaw=R()*6.2831853
     const xy=(t,w,h)=>at(x+t*cos(yaw)-w*sin(yaw),z+t*sin(yaw)+w*cos(yaw),h)
     m.rect(xy(-a*.45,0,.004),xy(0,a*.29,.008),
        xy(a*.74,a*.02,.017+.078*a),xy(a*.02,-a*.31,.006),DUFF,.85+.17*R())
   }
 }
 }finally{m.R=previous}
 const z=420,x=path(z)-1.86,top=floor(z)+1.702
 let foot=floor(z)-.13
 for(const d of [-.075,.075])for(const t of [-.086,.086])
   foot=min(foot,groundY(x+d,z+t)-.145)
 m.box([x,(foot+top)*.5,z],.14,top-foot,.16,WOOD,.86)
}
