// Hiryu Otoshi: a fan of channels cut across the bank, not a ramp down
// the river. All dimensions belong to the compressed scene, not a survey.
const {sin,cos,abs,min,max,hypot}=Math
const ROCK=1,FALL=24,WET_STONE=26,FOAM=27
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
  sheet(m,72,36,WET_STONE,apron)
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
  function current(i,t,s,rise=0){
    const u=lane(t,i,s)
    return position(t,u,level(t,u)+rise+.011*sin(t*112+i+s*6))
  }
  for(let i=0;i<3;i++){
    sheet(m,80,7,FALL,(t,s)=>[...current(i,t,s),.99,s,t*9.2+i*1.34])
  }
  // At high water the right hand channel spills over the broken lip
  // and runs obliquely back down into the stream below the cascade.
  function spill(i,v,s,rise=0){
    const k=.84-.576*v
    const t=.303+.192*v+i*.169+.020*sin(5*v+i*4)+s*(.067+.009*cos(11*v+i*3))
    const p=apron(t,k)
    p[1]+=.084+rise+.018*sin(v*42+s*5)
    return p.slice(0,3)
  }
  for(let i=0;i<2;i++){
    sheet(m,32,10,FALL,(v,s)=>[...spill(i,v,s),1,s,v*4.8-i*.88])
    for(let k=0;k<4;k++){
      const c=(riffle()-.5)*1.42,a=.20+.066*k
      sheet(m,14,3,FOAM,(v,s)=>[...spill(i,v*.54+a,c+s*.174,.019),.85,s,1-v])
    }
  }
  // A short crescent of churn in the pool under each side spill; seat
  // the flecks on the existing river, not on the inclined water sheet.
  for(let i=0;i<2;i++)for(let j=0;j<4;j++){
    const [x,,z]=spill(i,.126,(riffle()-.5)*.31)
    const radius=.29+.16*j
    sheet(m,12,3,FOAM,(v,s)=>{
      const a=(v-.33)*2.9,d=radius+.09*s+.077*cos(8*v+i)
      const xx=x+cos(a)*d,zz=z+sin(a)*d
      return [xx,stream(zz).h+.042+.018*sin(zz*4),zz,.83,s,v]
    })
  }
  // Little broken tongues of aerated water run past the toes of each
  // step. Keep their ends flush with the same banks and surface.
  for(const k of [.128,.289,.464,.575,.733,.857])for(let i=0;i<3;i++){
    const t=k+(riffle()-.5)*.027,c=(riffle()-.5)*.85
    const width=.32+.25*riffle(),span=.066+.044*riffle()
    sheet(m,9,3,FOAM,(v,s)=>{
      const q=t+(v-.58)*span,r=c+s*width+.052*sin(5*v+i)
      return [...current(i,q,r,.023),.84,s,1-v]
    })
  }
}
