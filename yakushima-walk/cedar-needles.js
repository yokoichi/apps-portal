// An original cedar spray: short curved needle leaves rise from several
// uneven branchlets, unlike the long paired blades in the broadleaf cutout.
const point=(x,y)=>[Math.max(.013,Math.min(.987,x)),Math.max(.013,Math.min(.987,y))]
const curve=(a,b,c,t)=>point((1-t)**2*a[0]+2*t*(1-t)*b[0]+t*t*c[0],
  (1-t)**2*a[1]+2*t*(1-t)*b[1]+t*t*c[1])
export function cedarNeedleWhorls(seed){
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  const at=t=>point(.495+.044*Math.sin(t*5.3)+.014*Math.sin(t*11.1),.017+.951*t)
  const spine=Array.from({length:19},(_,i)=>at(i/18))
  const sprays=[]
  for(let j=0;j<25;j++){
    const t=.049+j*.0361+(random()-.5)*.020
    const s=j%5===2||j%5===3?-1:j%5===4&&random()<.55?-1:1
    const root=at(t)
    const breadth=(.13+.34*random())*(.49+.51*Math.sin(Math.PI*t)**.48)
    const tip=point(root[0]+s*breadth,root[1]+(.089+.154*random())*(1-.66*t))
    const bent=point(root[0]+s*breadth*.31,root[1]+(.043+.039*random())*(.23+random()))
    const twigs=[]
    const whorl=3+(j%3)
    for(let k=0;k<whorl;k++){
      const u=.12+(k+.39+.29*random())*.85/whorl
      const a=curve(root,bent,tip,u),sgn=k%2?-1:1
      const l=(.044+.085*random())*(.96-.47*u)
      const c=point(a[0]+s*l*(.75+.37*random()),a[1]+sgn*l*(.41+.39*random()))
      const b=point(a[0]+s*l*.35,a[1]+sgn*l*.18)
      const pins=[]
      const n=7+Math.floor(5*random())
      for(let m=0;m<n;m++){
        const f=(m+.58)/n,p=curve(a,b,c,f)
        const r=(.015+.027*random())*(1-.44*f)
        const rotate=(m%2?-1:1)
        const finish=point(p[0]+s*r*(.56+.48*random()),p[1]+rotate*r*(.83+.65*random()))
        const elbow=point(p[0]+s*r*.31,p[1]+rotate*r*.62)
        pins.push({a:p,b:elbow,c:finish,w:.0107+.0067*random()})
      }
      twigs.push({root:a,bent:b,tip:c,pins,width:.0035+.0018*random()})
    }
    sprays.push({root,bent,tip,twigs,width:.0045+.0022*(1-t)})
  }
  return {spine,sprays}
}
// Preserve each branch and needle attachment; broaden only selected
// laminae to keep layered green in the distant cedar silhouettes.
export function needleProfile(w,fullness){
 const f=Math.max(0,Math.min(1,fullness));
 return {outer:w*(1+.38*f),inner:w*.43*f}
}
export function paintCedarNeedles(g,seed,fullness=0){
  const m=507,to=([x,y])=>[2+m*x,2+m*y]
  const stem=(a,b,c,w)=>{
    g.beginPath();g.moveTo(...to(a));g.quadraticCurveTo(...to(b),...to(c));g.lineWidth=w*m;g.stroke()
  }
  const {spine,sprays}=cedarNeedleWhorls(seed)
  g.beginPath();g.moveTo(...to(spine[0]));for(const p of spine.slice(1))g.lineTo(...to(p))
  g.lineWidth=4.9;g.stroke()
  for(const {root,bent,tip,width,twigs} of sprays){
    stem(root,bent,tip,width)
    for(const t of twigs){
      stem(t.root,t.bent,t.tip,t.width)
      for(const {a,b,c,w} of t.pins){
        const dir=c[1]>=a[1]?1:-1
        const shape=needleProfile(w,fullness*(.69+.31*Math.sin((a[0]*23+a[1]*41))**2))
        const shoulder=point(b[0]+dir*shape.outer,b[1]+shape.outer*.29)
        const opposite=point(b[0]-dir*shape.inner,b[1]-shape.inner*.21)
        g.beginPath();g.moveTo(...to(a));g.quadraticCurveTo(...to(shoulder),...to(c))
        g.quadraticCurveTo(...to(opposite),...to(a));g.fill()
      }
    }
  }
}
