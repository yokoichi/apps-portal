// A single local atlas; it needs no extra transfer or texture unit.
// Shoots have empty air between their uneven whorls and smaller axes
// off their tips. Stems and every petiole actually meet in atlas space.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
const mix=(a,b,t)=>a+(b-a)*t
const mainSpine=t=>[.49+.032*Math.sin(t*4.3)-.022*t,.018+.953*t]
export function treeSpray(seed){
  const R=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  const p=(x,y)=>[clamp(x,.023,.977),clamp(y,.014,.985)]
  const along=(a,k,b,t)=>p((1-t)**2*a[0]+2*(1-t)*t*k[0]+t*t*b[0],(1-t)**2*a[1]+2*(1-t)*t*k[1]+t*t*b[1])
  const out=[]
  const spine=t=>p(...mainSpine(t))
  for(let j=0;j<12;j++){
    const t=.07+j*.071+(R()-.5)*.04
    const side=(j%4===1||j%4===2)?-1:1
    const a=spine(t),dx=side*(.18+.252*R())*(.62+.38*Math.sin(Math.PI*t))
    const b=p(a[0]+dx,a[1]+.118+.13*R()),k=p(a[0]+dx*.67,a[1]+.013+.055*R())
    const blades=[],broad=(j===1||j===5||j===8||j===11)
    out.push({a,k,b,blades,width:.0043-.0016*t})
    for(let n=0;n<12;n++){
      const u=(n+.55)/12+(R()-.5)*.043
      const root=along(a,k,b,u),sign=n%2===0?-1:1
      const len=(.053+(broad?.056:.039)*R())*(1-.42*u)
      blades.push({a:root,b:p(root[0]+side*(.30+.53*R())*len,root[1]+sign*len*(.57+.34*R())),
          width:broad?.267+.13*R():.107+.073*R(),roll:(R()-.5)*.31})
    }
    for(let h=0;h<3;h++){
      const a2=along(a,k,b,(.22+.245*h)+R()*.13),s=h===1?-1:1
      const e=p(a2[0]+dx*(.18+.15*R()),a2[1]+s*(.043+.077*R()))
      const k2=p(mix(a2[0],e[0],.42),mix(a2[1],e[1],.65)+.014)
      const f=[]
      for(let i=0;i<8;i++){
        const u=(i+.75)/8.4,q=along(a2,k2,e,u),len=(.040+.048*R())*(1-.43*u)
        f.push({a:q,b:p(q[0]+side*len*(.48+.42*R()),q[1]+len*(i%2?-.66:.70)),
          width:broad?.271+.153*R():.131+.07*R(),roll:(R()-.5)*.38})
      }
      out.push({a:a2,k:k2,b:e,blades:f,width:.0024})
    }
  }
  return out
}
export function paintTreeSpray(ctx,seed,fullness=0){
  const m=490,point=([x,y])=>[11+m*x,10+m*y]
  const optical=v=>'rgb(255,255,'+Math.round(v)+')'
  ctx.strokeStyle=optical(51)
  ctx.beginPath();ctx.moveTo(...point(mainSpine(0)))
  for(let j=1;j<=36;j++)ctx.lineTo(...point(mainSpine(j/36)) )
  ctx.lineWidth=2.7;ctx.stroke()
  for(const {a,k,b,width,blades} of treeSpray(seed)){
    ctx.beginPath();ctx.moveTo(...point(a));ctx.quadraticCurveTo(...point(k),...point(b));ctx.lineWidth=m*width;ctx.stroke()
    for(const leaf of blades){
      const [x,y]=point(leaf.a),[a,b]=point(leaf.b),dx=a-x,dy=b-y
      const expansion=1+Math.max(0,Math.min(1,fullness))*(.27+.13*Math.sin(x*.11+y*.29)**2)
      const u=leaf.width*(1+leaf.roll)*expansion,v=leaf.width*(1-leaf.roll)*expansion
      ctx.beginPath();ctx.moveTo(x,y)
      ctx.bezierCurveTo(x+dx*.32-dy*u,y+dy*.32+dx*u,x+dx*.83-dy*u*.51,y+dy*.83+dx*u*.51,a,b)
      ctx.bezierCurveTo(x+dx*.76+dy*v*.66,y+dy*.76-dx*v*.66,x+dx*.25+dy*v,y+dy*.25-dx*v,x,y)
      // An uneven optically thin lamina and an opaque primary vein.
      // Color encodes transmission only. Keep alpha the original shape.
      ctx.fillStyle=optical(192+28*Math.sin(x*.11+y*.29))
      ctx.fill()
      ctx.save();ctx.clip()
      ctx.strokeStyle=optical(68)
      ctx.lineWidth=Math.max(.54,Math.min(1.67,Math.hypot(dx,dy)*.040))
      ctx.beginPath();ctx.moveTo(x,y)
      ctx.quadraticCurveTo(x+.52*dx-dy*leaf.roll*.14,y+.52*dy+dx*leaf.roll*.14,x+.87*dx,y+.87*dy)
      ctx.stroke();ctx.restore()
    }
  }
}
