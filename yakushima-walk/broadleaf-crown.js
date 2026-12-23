// A twig as viewed from below, with leathery elliptic leaves in staggered
// pairs. Neighboring shoots have irregular gaps rather than parallel ribs.
const clamp=(x)=>Math.min(.984,Math.max(.016,x))
const point=(x,y)=>[clamp(x),clamp(y)]
export function broadleafCrown(seed,fullness=0){
  const r=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  const center=t=>point(.50+.033*Math.sin(t*6.1)-.021*Math.sin(t*12.),.017+.955*t)
  const stem=Array.from({length:19},(_,i)=>center(i/18)),axes=[]
  for(let i=0;i<22;i++){
    const t=.052+.039*i+(r()-.5)*.039
    const a=center(t),s=i%7===1||i%7===2||i%7===4?-1:1
    const ext=(.10+.34*r())*(.64+.36*Math.sin(t*Math.PI)**.58)+.036
    const reach=(.073+.116*r())*(1-.61*t)
    const b=point(a[0]+s*ext*.37,a[1]+reach*.13+(r()-.5)*.056),c=point(a[0]+s*ext,a[1]+reach)
    const leaves=[],count=4+Math.floor(5*r())
    for(let j=0;j<count;j++){
      const u=.1+.84*(j+.36+.32*r())/count,v=1-u
      const root=[v*v*a[0]+2*u*v*b[0]+u*u*c[0],v*v*a[1]+2*u*v*b[1]+u*u*c[1]]
      const sin=j%2?-1:1
      // Some shoots are densely stocked while others leave open air.
      // Keep every attachment and random draw; expand laminae only.
      const cluster=.5+.5*Math.sin(i*.83+j*.69+.85)
      const length=(.087+.077*r())*(.94-.40*u)*(1+fullness*(.088+.195*cluster))
      const dx=s*length*(.39+.77*r())
      const tip=point(root[0]+dx,root[1]+sin*length*(.39+.51*r()))
      const width=(.174+.156*r())*(1+fullness*(.055+.16*cluster)),kink=(r()-.5)*.54
      leaves.push({root,tip,width,kink,u})
    }
    axes.push({a,b,c,leaves,width:.0087-.0041*t})
  }
  return {stem,axes}
}
export function paintBroadleafCrown(g,seed,fullness=0){
  const cv=([x,y])=>[256*x,256*y]
  const {stem,axes}=broadleafCrown(seed,fullness)
  g.beginPath();g.moveTo(...cv(stem[0]))
  for(const at of stem.slice(1))g.lineTo(...cv(at))
  g.lineWidth=2.9;g.stroke()
  for(const {a,b,c,leaves,width} of axes){
    g.beginPath();g.moveTo(...cv(a));g.quadraticCurveTo(...cv(b),...cv(c))
    g.lineWidth=256*width;g.stroke()
    for(const {root,tip,width,kink} of leaves){
      const [x,y]=cv(root),[ex,ey]=cv(tip),dx=ex-x,dy=ey-y
      const baseX=x+.17*dx,baseY=y+.17*dy
      g.beginPath();g.moveTo(x,y);g.lineTo(baseX,baseY);g.lineWidth=.91;g.stroke()
      g.beginPath();g.moveTo(baseX,baseY)
      const right=width*(1+kink),left=width*(1-kink)
      g.bezierCurveTo(x+dx*.29-dy*right,y+dy*.29+dx*right,x+dx*.74-dy*right*.81,y+dy*.74+dx*right*.81,ex,ey)
      g.bezierCurveTo(x+dx*.85+dy*left*.52,y+dy*.85-dx*left*.52,x+dx*.34+dy*left,y+dy*.34-dx*left,baseX,baseY)
      g.fill()
    }
  }
}
