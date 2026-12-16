// Hiryu Otoshi: a fan of channels cut across the bank, not a ramp down
// the river. All dimensions belong to the compressed scene, not a survey.
const {sin,cos,abs,min,max,hypot}=Math
const STRIDE=10,ROCK=1,RIVER=4,FALL=24,WET_STONE=26,FOAM=27
const smooth=(a,b,x)=>{
  const f=min(1,max(0,(x-a)/(b-a)))
  return f*f*(3-2*f)
}

// Compute normals from the actual neighbouring samples, so an oblique
// break in the rock and the sheet of water above it catch the same light.
function sheet(m,rows,cols,kind,sample){
  const points=[],w=cols+1
  for(let k=0;k<=rows;k++)for(let j=0;j<=cols;j++)points.push(sample(k/rows,2*j/cols-1))
  for(let k=0;k<=rows;k++)for(let j=0;j<=cols;j++){
    const q=k*w+j,p=points[q]
    const a=points[k?q-w:q],b=points[k<rows?q+w:q]
    const c=points[j?q-1:q],d=points[j<cols?q+1:q]
    const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2]
    const u=d[0]-c[0],v=d[1]-c[1],s=d[2]-c[2]
    const nx=y*s-z*v,ny=z*u-x*s,nz=x*v-y*u
    const length=hypot(nx,ny,nz)
    const id=m.point(p,length>1e-10?[nx/length,ny/length,nz/length]:[0,1,0],kind,p[3],p[4],p[5])
    if(k&&j)m.cell(id-w-1,id-w,id,id-1)
  }
}

// Small spatial index over the actual submitted mesh faces. Looking up
// the artist's continuous level() misses interpolation on a steep lip
// and can leave appreciable air between a water sheet and its slab.
function surfaceOf(m,start,end,kind){
  const bins=new Map(),cell=.47,hash=(x,z)=>x+4096*z
  const v=m.v,f=m.f
  for(let i=start;i<end;i+=3){
    const a=f[i]*STRIDE,b=f[i+1]*STRIDE,c=f[i+2]*STRIDE
    if(kind!==undefined&&kind!==v[a+6])continue
    const x=v[a],y=v[a+1],z=v[a+2]
    const dx=v[b]-x,dz=v[b+2]-z,ex=v[c]-x,ez=v[c+2]-z
    const det=dx*ez-dz*ex
    if(abs(det)<1e-8)continue
    const data=[x,y,z,ez/det,ex/det,dz/det,dx/det,v[b+1]-y,v[c+1]-y]
    const x0=Math.floor(min(x,v[b],v[c])/cell),x1=Math.floor(max(x,v[b],v[c])/cell)
    const z0=Math.floor(min(z,v[b+2],v[c+2])/cell),z1=Math.floor(max(z,v[b+2],v[c+2])/cell)
    for(let zz=z0;zz<=z1;zz++)for(let xx=x0;xx<=x1;xx++){
      const h=hash(xx,zz)
      if(!bins.has(h))bins.set(h,[])
      bins.get(h).push(data)
    }
  }
  return (x,z)=>{
    const bucket=bins.get(hash(Math.floor(x/cell),Math.floor(z/cell)))
    let height=-Infinity
    if(bucket)for(const [X,Y,Z,ez,ex,dz,dx,dy,ey] of bucket){
      const p=x-X,q=z-Z
      const a=p*ez-q*ex,b=q*dx-p*dz
      if(a>=-1e-5&&b>=-1e-5&&a+b<=1.00001)height=max(height,Y+a*dy+b*ey)
    }
    return height
  }
}

export function buildHiryu(m,{path,stream,groundY,random}){
  const riffle=random(430126)
  // t increases upstream, u runs across the fan towards the trail. The
  // upstream end disappears into earth; the foot joins the original pool.
  const toe=stream(36.12).h-.35
  const level=(t,u)=>{
    const a=t+.018*sin(u*2.3+t*10)+.022*u*cos(t*15)
    return toe+.56*t+.47*smooth(.076,.164,a)+.91*smooth(.244,.327,a+.037*u)
      +.38*smooth(.418,.488,a)+.82*smooth(.553,.604,a)
      +.78*smooth(.699,.756,a)+.29*smooth(.819,.905,a)
      +.012*sin(t*79+u*6.4)+.013*cos(t*57-u*9.4)
  }
  const position=(t,u,y)=>[-1.52-9.32*t+.737*u,y,36.12+10.30*t+.675*u]
  const bend=t=>.27*sin(10*t)+.15*cos(18*t)+.80*smooth(.76,1,t)
  const breadth=t=>1.70+.23*cos(13*t)-1.53*smooth(.76,1,t)
  // Offset reefs split the current in different places on consecutive
  // steps. The gutters reunite over the lower shelves and in the pool.
  function lane(t,i,s){
    const w=breadth(t),c=bend(t)
    const left=c-w*(.33+.17*sin(14*t)),right=c+w*(.33+.14*cos(21*t))
    const l=min(.028+.24*(.5+.5*cos(32*t))**2,(right-left)*.28)
    const r=min(.027+.23*(.5+.5*sin(24*t))**2,(right-left)*.28)
    const a=i===0?c-w:i===1?left+l:right+r
    const b=i===0?left-l:i===1?right-r:c+w
    return a+(b-a)*(.5+.5*s)
  }
  // Each side broadens down the bank as it loses height. Bury the
  // actual perimeter in the drawn terrain, not in the stream surface.
  function apron(t,s){
    const bank=s>0?3.36+2.05*t:4.11
    const u=s*(bank+.27*sin(17*t+s*2)+.19*cos(29*t-s))
    const p=position(t,u,0),z=p[2]
    p[0]=min(p[0],path(z)-1.48)
    const ground=groundY(p[0],z)-.28
    const dry=smooth(-.14,.30,abs(u-bend(t))-breadth(t))
    const grain=.18*sin(4*u+t*16)+.12*cos(7*u-t*31)+.09*sin(13*u+t*27)
    const top=level(t,u)-.092+grain*.077+dry*(.106+grain*.55)
    const a=s+.038*cos(23*t)+.021*sin(40*t+3*s)
    const rim=s<0?.67*smooth(.47,.993,abs(s)):.42*smooth(.41,.598,a)
      +.38*smooth(.683,.788,a)+.13*smooth(.83,.963,a)
    const edge=smooth(0,.065,t)*(1-smooth(.962,1,t))*(abs(s)<1?1-rim*dry:0)
    p[1]=top-(1-edge)*max(0,top-ground)
    return [...p,.78-dry*.33+grain*.24,u,t*12]
  }
  const apronStart=m.m
  sheet(m,72,36,WET_STONE,apron)
  const apronEnd=m.m,rock=surfaceOf(m,apronStart,apronEnd)
  // Cover the ridge line and split the flow with partially buried masses.
  // Use the same number of chunk RNG draws as the original nine boulders:
  // this change can't reshuffle the trees, pebbles or ferns downstream.
  const R=m.R
  for(const [k,d,r] of [[.17,-1.68,.88],[.23,1.77,.63],[.35,-.61,.51],
    [.44,1.95,.66],[.51,-2.13,1.14],[.54,.42,.47],[.71,1.85,1.07],
    [.76,-1.22,.82],[.86,1.46,1.30]]){
    const t=k+(R()-.5)*.035,u=d+.15*(R()-.5),size=r*(.93+.15*R())
    const shoulder=abs(d)>1
    const y=level(t,u)-size*(.33+R()*.18)
    m.rock(position(t,u,y),size*.93,size*.83,size*1.17,
      shoulder?ROCK:WET_STONE,.8+.24*R(),9,shoulder?.91:0,'outcrop')
  }
  // Slumped boulders at the foot of the granite slabs. Their sides run
  // down to the terrain, not just to a point on the apron.
  for(const [k,u,a,b,h] of [[.307,2.39,.92,.63,1.69],[.20,2.21,.60,.82,1.64],
    [.375,3.74,.66,.68,1.33],[.465,2.98,.72,.66,1.58],[.575,2.69,.59,.77,1.78],
    [.641,3.61,1.29,.91,1.71],[.80,2.8,1.33,1.14,3.06],[.91,2.13,1.41,1.15,3.72],
    [.269,.43,.46,.34,1.89],[.195,-.78,.72,.46,1.42],[.302,1.47,.64,.45,1.74],
    [.318,-1.65,.78,.63,2.36],[.36,3.04,.61,.32,1.42],[.739,3.40,.93,.95,2.39]]){
    const [x,,z]=position(k,u,0),phase=riffle()*6.28
    const wet=u>2.5||abs(u)<.6
    sheet(m,6,12,wet?WET_STONE:ROCK,(v,s)=>{
      const angle=s*Math.PI+phase,j=sin(angle*3)+.58*cos(angle*5+phase)
      const w=(1+.093*j)*Math.pow(max(0,cos(v*Math.PI*.5)),.74)
      const dx=a*w*cos(angle),dz=b*w*sin(angle)+dx*.31*sin(phase)
      const y=h-.72*b*(1-sin(v*Math.PI*.5))+.095*j*w+dx*.23*sin(phase)-.14*dz
      return [x+dx,v===0?min(y-.25,groundY(x+dx,z+dz)-.29):y,z+dz,.31+(wet?.38:.63)*v,phase,v]
    })
  }
  const streamStart=m.m,outcrops=surfaceOf(m,apronEnd,streamStart)
  const bankWater=surfaceOf(m,0,apronStart,RIVER)
  const curved=(q,limit=.98)=>min(limit,max(-limit,q))
  // Each gravity run pinches on a steep face, then fans a little where
  // its speed falls at the foot. The dry seams between them remain open.
  const slope=(t,u)=>(level(min(1,t+.009),u)-level(max(0,t-.009),u))/.018
  function current(i,t,s){
    const a=lane(t,i,-1),b=lane(t,i,1),mid=(a+b)*.5
    const velocity=smooth(2.6,18.3,slope(t,mid))
    const relief=.5-.5*cos(35*t+i*1.7)
    const spread=.56+.062*(i===1)-.17*velocity+.19*relief+.085*sin(21*t+2*i)**2
    const lean=.16*sin(15*t+i)+.09*sin(40*t-i*3)
    const u=mid+curved(lean+s*spread)*(b-a)*.5
    const p=position(t,u,0),h=rock(p[0],p[2])
    // Shallow at the wetted margins; a few cm thicker at the centre of
    // the fast fall. Beneath a boulder the opaque boulder hides the flow.
    const wet=1-abs(s)**1.8
    p[1]=(Number.isFinite(h)?h:level(t,u)-.095)+.016
      +wet*(.027+velocity*.055)+wet*.007*sin(t*119+i*6+s*5)
    return p
  }
  // UV.x is bank-to-bank; UV.y increases uphill for both kinds of fall.
  for(let i=0;i<3;i++){
    sheet(m,94,7,FALL,(t,s)=>[...current(i,t,s),1,s,t*9.2+i*1.34])
  }
  // Two narrow cross-cut gullies turn toward the landing pool. Warp
  // their cross section in longitudinal rock coordinates to follow the
  // fan rather than lying broadside across damp moss.
  const spillRows=56
  const spillPath=(i,v)=>[.300+.199*v+i*.169+.023*sin(5*v+i*4)+.015*sin(v*13+i*2),
    .89-.64*v+.019*sin(12*v+i*2)]
  // Nudge the side paths into gaps between the existing emergent rocks.
  // Constrain the choice to the old gullies and average it along the
  // groove. A steep boulder never raises the flow up over its crown.
  const spillRoute=[0,1].map(i=>{
    let samples=Array.from({length:spillRows+1},(_,k)=>{
      const v=k/spillRows,[t,u]=spillPath(i,v)
      const fade=smooth(.12,.34,v)*(1-smooth(.84,1,v))
      let goal=[0,0],best=Infinity
      for(const du of [-.048,0,.041,.080])for(const dt of [-.053,-.027,0,.022,.047]){
        const p=apron(t+fade*dt,u+fade*du),h=rock(p[0],p[2])
        const shadow=outcrops(p[0],p[2])-h
        const cost=1.12*smooth(.006,.31,shadow)+4.37*abs(dt)+2.43*abs(du)
        if(cost<best){best=cost;goal=[dt*fade,du*fade]}
      }
      return goal
    })
    for(let pass=0;pass<4;pass++)samples=samples.map((q,k)=>k&&k<spillRows?
      q.map((a,j)=>.46*a+.27*(samples[k-1][j]+samples[k+1][j])):q)
    return samples
  })
  function spill(i,v,s){
    const k0=Math.floor(v*spillRows),frac=v*spillRows-k0
    const a=spillRoute[i][k0],b=spillRoute[i][min(spillRows,k0+1)]
    const [T,K]=spillPath(i,v)
    const t=T+a[0]+frac*(b[0]-a[0])
      +s*(.038+.017*smooth(.1,.91,v)+.009*cos(11*v+i*3))
    const k=K+a[1]+frac*(b[1]-a[1])
    const p=apron(t,k),h=rock(p[0],p[2])
    const wet=1-abs(s)**1.55
    p[1]=(Number.isFinite(h)?h:p[1])+.012+wet*(.036+.028*cos(v*13+i)**2)
    return p.slice(0,3)
  }
  for(let i=0;i<2;i++)
    sheet(m,spillRows,7,FALL,(v,s)=>[...spill(i,v,s),.99,s,v*4.8-i*.88])
  const sheetWater=surfaceOf(m,streamStart,m.m,FALL)
  function film(x,z,intensity,s,v){
    const y=max(sheetWater(x,z),bankWater(x,z))
    return Number.isFinite(y)?[x,y+.013,z,intensity,s,v]:[x,groundY(x,z)-.015,z,0,s,v]
  }
  // The toes feather out along the moving water. The seven lobes do
  // not share the same length, angle or radius, so the current carries
  // away ragged lace instead of painting concentric circles.
  for(let i=0;i<2;i++){
    let at=.22
    for(let k=4;k<=61;k++){
      const t=k*.009,[x,y,z]=spill(i,t,0),r=bankWater(x,z)
      if(Number.isFinite(r)&&y>r-.025&&outcrops(x,z)<y+.02){at=t;break}
    }
    const [x,,z]=spill(i,at,0),[xx,,zz]=spill(i,max(.006,at-.062),0)
    const speed=hypot(xx-x,zz-z)||1,dx=(xx-x)/speed,dz=(zz-z)/speed
    for(let j=0;j<7;j++){
      const phase=riffle(),slip=(riffle()-.5)*.35,length=.23+.72*riffle()
      const curve=(j-3)*(.040+.12*riffle()),width=.034+.064*riffle()
      sheet(m,10,3,FOAM,(v,s)=>{
        const t=.002+v*length,off=slip+curve*v**.86+.035*sin(7*v+phase*9)
          +s*(width*(.29+.71*sin(Math.PI*v)))
        return film(x+t*dx-off*dz,z+t*dz+off*dx,.74+.24*phase,s,v)
      })
    }
  }
  // A few narrow aerated filaments below the most visible oblique
  // lips. These lie on the submitted water surface and end rapidly
  // before covering the otherwise clear pockets between channels.
  for(let i=0;i<2;i++)for(const [head,travel,strength] of [[.57,.25,.89],[.73,.16,.78],[.30,.105,.95]]){
    for(let j=0;j<3;j++){
      const phase=riffle(),w=.09+.105*riffle(),side=(j-1)*.44
      sheet(m,12,3,FOAM,(v,s)=>{
        const q=head-(travel*(.69+.31*phase))*v
        const c=side+.077*sin(6.8*v+phase*15)
        const [x,,z]=spill(i,q,c+s*w*(.43+.57*sin(Math.PI*v)))
        return film(x,z,strength,s,v)
      })
    }
  }
  // Broad shallow ledges catch the short rock falls. Start at the
  // downhill lip where the slope becomes steep, then thin and trail
  // out along each channel. Foam UV.y increases downstream.
  for(const toe of [.076,.244,.418,.553,.699,.819])for(let i=0;i<3;i++){
    const u=lane(toe,i,0)
    let at=toe
    for(let q=0;q<13;q++){
      const t=toe+(q-5)*.007
      if(slope(t,u)>6+.6*i){at=t;break}
    }
    const n=2+(i===1)
    for(let j=0;j<n;j++){
      const w=.115+.163*riffle(),length=.028+.034*riffle(),side=(j-(n-1)*.5)*.53
      const phase=riffle(),lateral=.14+.12*riffle()
      sheet(m,10,3,FOAM,(v,s)=>{
        const t=at+.014-length*v
        const x=side+.10*sin(v*7.3+phase*4)+lateral*side*v
          +s*w*(.50+.5*sin(Math.PI*v))
        const [x0,,z0]=current(i,t,x)
        return film(x0,z0,.71+.28*phase,s,v)
      })
    }
  }
}
