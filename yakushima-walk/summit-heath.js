// Wind-pruned evergreen around the rock lip: multi-stem coppice with
// clustered actual leaves, not uniformly tall forest cards at eye level.
// This scenery is outside the playable strip and on the visible heightfield.
const {sin,cos,hypot,min,max}=Math
const TAU=2*Math.PI, LEAF=54, TWIG=42, FIBRE=28
const tip=(a,r,h,p)=>[p[0]+cos(a)*r,p[1]+h,p[2]+sin(a)*r]
const normal=(x,y,z)=>{const d=hypot(x,y,z)||1;return[x/d,y/d,z/d]}
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)

// Individual ovate, folded leaves. UV follows the blade axis for cuticle
// shading; two strips keep the vein and remove the faceted tent shape.
function blade(m,pos,a,length,width,tilt,cup,tone){
 const dx=cos(a),dz=sin(a),n=normal(-dx*tilt,1,-dz*tilt),rows=[]
 for(const [t,shape] of [[.00,.006],[.24,.76],[.53,1.0],[.77,.72],[1.,.006]]){
  const Y=pos[1]+length*(t*tilt+.19*sin(Math.PI*t)-.07*t*t)
  const q=[]
  for(const f of [-1,0,1]){
   const w=f*width*shape*(f<0?.93:1)
   q.push(m.point([pos[0]+dx*length*t-dz*w,Y+cup*w-.31*Math.abs(w),pos[2]+dz*length*t+dx*w],
    normal(n[0]-dz*f*.24,n[1],n[2]+dx*f*.24),LEAF,tone,.5+.5*f,t))
  }
  rows.push(q)
 }
 for(let i=0;i<rows.length-1;i++)for(let j=0;j<2;j++){
  const a=rows[i][j],b=rows[i+1][j],c=rows[i+1][j+1],d=rows[i][j+1]
  m.cell(a,b,c,d)
 }
}
export function summitHeath(m,{path,groundY,shelfTop,random}){
 const R=random(892361)
 const patches=[
   // Start sides and rock lip are hand composed; the open view stays clear.
   [-3.18,543.04,.93],[-3.56,544.32,.79],[-2.92,545.88,.62],
   [3.58,542.75,.83],[2.93,544.61,1.03],[3.95,545.97,.81],
   [-3.64,547.18,1.15],[-3.76,549.13,.69],[-3.89,550.83,.73],
   [3.23,547.49,.76],[3.64,548.66,.62],[4.69,550.68,.76],
   [-4.61,552.51,.55],[-5.47,553.56,.67],[5.17,552.55,.58],
   [-5.87,554.71,.72],[-6.27,555.47,.52],
 ]
 for(const [d,z,size] of patches){
  const x=path(z)+d, g=groundY(x,z), cap=shelfTop(x,z)
  const y=max(g,Math.min(g+.19,cap))
  if(!Number.isFinite(y)||y>groundY(x-.48,z)+1.46&&y>groundY(x+.48,z)+1.46)continue
  const root=[x,y-.064,z],seed=TAU*R(),lean=.40+(R()-.5)*.72
  const count=4+Math.floor(R()*3)
  for(let j=0;j<count;j++){
    const a=seed+2.399*j,spread=(.39+.33*R())*size
    const gap=(.25+.27*R())*size, joint=tip(a,.39*spread,.56*gap,root)
    const end=tip(a+lean,.73*spread,.47*gap,joint)
    const tone=.69+.23*R(),thick=(.027+.016*R())*size
    m.tube([root,joint,end],[thick,.63*thick,.11*thick],TWIG,5,tone)
    for(let k=0;k<3;k++){
      const base=mix(joint,end,k*.43+.12)
      const angle=a+(k%2===0?1:-1)*(.37+R()*.44)+lean*.32
      const h=(.08+.20*R())*size,w=(.14+.17*R())*size
      const knot=tip(angle,w,h,base)
      m.tube([base,knot],[thick*.41,.0042],TWIG,4,tone)
      for(let n=0;n<6;n++){
        const direc=angle+(n%2===0?1:-1)*(.72+R()*.48)*(n===5?.3:1)
        const p=mix(base,knot,.24+n*.147)
        const L=(.10+.105*R())*size*(n===5?1.05:1)
        if(Math.abs(p[0]-path(p[2]))<1.69||p[1]<groundY(p[0],p[2])+.014)continue
        blade(m,p,direc,L,L*(.24+.071*R()),-.22+.76*R(),-.32+.64*R(),tone*(.83+.18*R()))
      }
    }
  }
  // Low dry grass around the roots signals exposed granite, not a forest
  // growing out of the uniformly irrigated lip.
  for(let i=0;i<9;i++){
    const a=seed+i*2.39,r=.12+.48*R(),xx=x+Math.sin(a)*r,zz=z+Math.cos(a)*r
    const yy=groundY(xx,zz)
    if(Math.abs(yy-y)>.49||Math.abs(xx-path(zz))<1.83)continue
    const position=[xx,yy-.016,zz]
    const w=(.025+R()*.032)*size,l=(.12+.21*R())*size
    const elbow=tip(a,.40*l,.82*l,position),end=tip(a,.67*l,.21*l,elbow)
    const n=normal(cos(a),.69,sin(a))
    const A=m.point(tip(a+1.57,.51*w,0,position),n,FIBRE,.6,.18,0)
    const B=m.point(tip(a-1.57,.48*w,0,position),n,FIBRE,.59,.82,0)
    const C=m.point(tip(a+1.57,.18*w,0,elbow),n,FIBRE,.69,.32,.57)
    const D=m.point(tip(a-1.57,.16*w,0,elbow),n,FIBRE,.66,.68,.57)
    const E=m.point(end,n,FIBRE,.75,.5,1)
    m.cell(A,B,D,C);m.tri(C,D,E)
  }
 }
}
