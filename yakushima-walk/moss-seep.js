// An off-trail ribbon of rainwater, inspired by the small streams in
// Shiratani photographs. It is not a named ford or another route.
const {sin,cos,abs,min,max,hypot}=Math
const START=262.7,END=284.1
const curve=t=>t*t*(3-2*t)
const smooth=(a,b,t)=>curve(max(0,min(1,(t-a)/(b-a))))
export const seepActive=z=>z>=START&&z<=END
export function seepBed(z){
  const q=(z-START)/(END-START)
  const x=4.59+.55*sin(z*.43+.84)+.23*cos(z*.89)-.73*smooth(265.2,271.3,z)*(1-smooth(276.6,282.3,z))
  const fade=smooth(START,START+3.0,z)*(1-smooth(END-2.6,END,z))
  const width=min(x-2.53,.71+.18*sin(z*.66+.2)+.17*cos(z*.31)+.12*sin(z*1.03)+.48*smooth(267.1,269.4,z)*(1-smooth(274.6,277.7,z)))*(.34+.66*fade)
  // Low shelves alternate with shallow steps. Always rises towards the
  // upstream end, regardless of small changes in adjacent path grade.
  const level=21.12+1.87*q+.21*smooth(269.85,270.77,z)
    +.14*smooth(275.4,276.45,z)+.23*smooth(279.5,280.75,z)
  return {x,width,fade,level}
}
export function seepDepth(d,z){
  if(!seepActive(z))return 0
  const {x,width,fade}=seepBed(z)
  return (1-smooth(width*.42,width+.42,abs(d-x)))*fade
}
export function carveSeep(y,d,z){
  if(!seepActive(z))return y
  const {x,width,fade,level}=seepBed(z),p=abs(d-x)
  if(p>width+1.36||fade<.002)return y
  const near=(1-smooth(width*.65,width+1.27,p))*fade
  const bed=min(y,level-.195-.097*cos(z*.31+d*1.7)-.123*(1-smooth(.08,width,p)))
  const down=y+(bed-y)*near
  const shoulder=smooth(width*.53,width*1.03,p)*(1-smooth(width*1.24,width+1.16,p))*fade
  return down+max(0,level+.107+.092*sin(z*.61+d*.3)-down)*shoulder
}
export function mossSeep(m,base,span,{path,groundY,random}){
 const begin=max(base,START),end=min(base+span,END)
 if(end-begin<.01)return 0
 const R=random(578702+base*771),resolution=7,n=Math.ceil((end-begin)*8)
 const pose=(z,s)=>{
  const {x,width,level}=seepBed(z),d=x+s*width
  return [path(z)+d,level+.019*cos(z*3.61+s*4.55)+.010*sin(z*5.84+s*9.14),z]
 }
 let kept=0
 for(let j=0;j<=n;j++){
   const z=begin+(end-begin)*j/n
   for(let i=0;i<=resolution;i++){
     const u=i/resolution*2-1,p=pose(z,u)
     const a=pose(z-.018,u),b=pose(z+.018,u),s=pose(z,u-.018),t=pose(z,u+.018)
     const D=b.map((v,k)=>v-a[k]),Q=t.map((v,k)=>v-s[k])
     let N=[D[2]*Q[1]-D[1]*Q[2],D[0]*Q[2]-D[2]*Q[0],D[1]*Q[0]-D[0]*Q[1]]
     const length=hypot(...N)*(N[1]<0?-1:1)||1;N=N.map(v=>v/length)
     const fade=seepBed(z).fade
     const g=groundY(p[0],z)
     if(fade<.02)p[1]=min(p[1],g-.07)
     if(g<p[1]-.04&&fade>.25)kept++
     const v=m.point(p,N,75,fade,u,z*.57)
     if(j&&i)m.cell(v-resolution-2,v-resolution-1,v,v-1)
   }
 }
 for(let z=begin+.42+R()*.7;z<end-.18;z+=.44+R()**.73*1.1){
   const {x,width,fade,level}=seepBed(z)
   if(fade<.45)continue
   const side=R()<.49?-1:1,d=x+side*width*(.38+.66*R())
   const [xx,,zz]=pose(z,(d-x)/width),g=groundY(xx,zz),w=.14+R()**.84*.51
   if(g>level+.18||g<level-.75)continue
   const height=(.52+R()*.48)*w
   const p=[xx,min(level+.08,g+height*.51),zz]
   m.rock(p,w,height,w*(.67+R()*.59),26,.66+R()*.25,10,1.04,'rockbank')
   if(z>268&&z<274.9&&R()>.34){
     const q=pose(z+.17,side*.12)
     const g0=groundY(q[0],q[2]),s=.16+.22*R()
     q[1]=min(g0+s*.38,level+.017)
     m.rock(q,s,s*(.68+.18*R()),s*(.61+R()*.43),26,.75+.17*R(),10,.94,'outcrop')
   }
   // Recessed gravel on the bank has actual depth under the bright film.
   if(R()>.47){
     for(let j=0;j<7;j++){
       const t=z+(R()-.5)*.29,u=(d-x)/width*(.23+.61*R()),a=.024+R()**1.95*.083
       const p=pose(t,u)
       p[1]=min(p[1]-.105,groundY(p[0],p[2])+a*.22)
       m.rock(p,a,a*(.39+.37*R()),a*(.62+R()*.66),52,.67+R()*.34,6)
     }
   }
 }
 return kept
}
export const seepOpticsGLSL=`
float seepMovement(vec2 uv,float clear){
  vec2 trace=vec2(uv.x*1.63+.13*sin(uv.y*2.1),uv.y*.76+time*.38);
  float flow=.63*n(trace)+.37*n(trace*vec2(3.45,1.04));
  float lips=smoothstep(.49,.75,flow);
  return (.012+.105*lips)*clear*(1.-smoothstep(.50,.96,abs(uv.x)));
}
`
