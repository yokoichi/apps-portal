import {path as trailCenter} from './trail.js?v=7'
// An off-trail ribbon of rainwater, inspired by the small streams in
// Shiratani photographs. It is not a named ford or another route.
const {sin,cos,abs,min,max,hypot}=Math
const START=262.7,END=284.1
const curve=t=>t*t*(3-2*t)
const smooth=(a,b,t)=>curve(max(0,min(1,(t-a)/(b-a))))
const pocket=(z,a,b,c,d)=>smooth(a,b,z)*(1-smooth(c,d,z))
const firstPool=z=>pocket(z,266.1,268.4,270.05,272.5)
const secondPool=z=>pocket(z,273.5,275.8,277.95,280.22)
export const seepActive=z=>z>=START&&z<=END
export function seepBed(z){
  const q=(z-START)/(END-START)
  const x=4.59+.55*sin(z*.43+.84)+.23*cos(z*.89)-.43*firstPool(z)-.20*secondPool(z)
    -.60*pocket(z,265.2,271.3,276.6,282.3)
  const fade=smooth(START,START+3.0,z)*(1-smooth(END-2.6,END,z))
  const width=min(x-2.58,.71+.18*sin(z*.66+.2)+.17*cos(z*.31)+.12*sin(z*1.03)
    +.56*firstPool(z)+.48*secondPool(z))*(.34+.66*fade)
  // Low shelves alternate with shallow steps. Always rises towards the
  // upstream end, regardless of small changes in adjacent path grade.
  const level=21.12+1.49*q+.30*smooth(270.04,271.00,z)
    +.26*smooth(277.97,278.81,z)+.30*smooth(279.93,280.81,z)
  return {x,width,fade,level}
}
// a few tiny emerging stones split the current where the scene's
// water sheet actually runs. Their downstream wakes share these coordinates.
export const seepEddyStones=Object.freeze([
  [268.78,-.35,.29],[270.22,.37,.22],
  [276.38,-.46,.31],[278.06,.38,.26],
].map(([z,across,radius])=>{
  const {x,width,level}=seepBed(z),d=x+across*width
  return Object.freeze({x:trailCenter(z)+d,z,d,radius,level})
}))
export function seepDepth(d,z){
  if(!seepActive(z))return 0
  const {x,width,fade}=seepBed(z)
  return (1-smooth(width*.42,width+.42,abs(d-x)))*fade
}
export function carveSeep(y,d,z){
  if(!seepActive(z))return y
  const {x,width,fade,level}=seepBed(z),p=abs(d-x)
  if(p>width+1.36||fade<.002)return y
  const near=max((1-smooth(width*.65,width+1.27,p))*fade,
   (1-smooth(width+.34,width+1.23,p))*smooth(.15,.48,fade))
  const bath=.13*firstPool(z)+.16*secondPool(z)
  const bed=min(y,level-.186-.091*cos(z*.31+d*1.7)-(.123+bath)*(1-smooth(.08,width,p)))
  const down=y+(bed-y)*near
  const profile=1-.33*(d<x?firstPool(z)+secondPool(z):0.)
  const shoulder=smooth(width+.34,width+.80,p)*(1-smooth(width+.88,width+1.26,p))*fade*profile
  return down+max(0,level+.107+.092*sin(z*.61+d*.3)-down)*shoulder
}
// Keep the real rill's central flow lane clear of independent procedural
// rocks. A large blocking boulder is placed on the nearest safe bank
// instead of drawing water through its opaque mass. Small river stones
// become submerged gravel. The explicitly authored eddy stones remain.
export function seatRillRock(x,y,z,rx,ry,rz,kind,seat,{path,limit,groundY}){
 if((kind!==1&&kind!==26)||seat==='attached'||z+rz<START||z-rz>END||
   seepEddyStones.some(e=>abs(x-e.x)<.0001&&abs(z-e.z)<.0001))return [x,y,z]
 let left=Infinity,right=-Infinity,blocked=false,level=Infinity
 for(const q of [-1,-.75,-.5,-.25,0,.25,.5,.75,1]){
  const zz=z+q*rz*1.12
  if(!seepActive(zz))continue
  const s=seepBed(zz)
  if(s.fade<.34)continue
  const mid=path(zz)+s.x,w=s.width*.62+.075
  // The rough ring can protrude beyond its nominal radius.
  const r=rx*1.38*Math.sqrt(max(.10,1-q*q*.86))
  left=min(left,mid-w-r);right=max(right,mid+w+r)
  if(x+r>mid-w&&x-r<mid+w&&y+ry*1.19>s.level-.045){blocked=true;level=min(level,s.level)}
 }
 if(!blocked)return [x,y,z]
 if(rx<.34&&ry<.37)return [x,min(y,level-1.30*ry-.08),z]
 const safe=left-path(z)>limit(z)+rx*1.25+.27
 const X=safe&&abs(x-left)<=abs(right-x)?left:right
 const bed=groundY(X,z),offset=min(ry*.18,max(-ry*.78,y-groundY(x,z)))
 return [X,bed+offset,z]
}
// Submerged gravel needs a rounded upper face, not seven concentric rings.
function rillPebble(m,[x,y,z],radius,stretch,height,yaw,shade,phase,groundY){
  const n=radius<.045?4:radius<.075?5:6,ends=[]
  const ca=cos(yaw),sa=sin(yaw)
  const tip=m.point([x,y+height,z],[0,1,0],52,shade,.55,.68)
  for(let j=0;j<n;j++){
    const a=(j/n)*Math.PI*2,c=cos(a),s=sin(a)
    const swell=1+.16*sin(phase+3.1*a)+.10*cos(a*2.-phase)
    const X=radius*c*swell,Z=radius*stretch*s*swell
    const dx=ca*X-sa*Z,dz=sa*X+ca*Z
    const level=groundY(x+dx,z+dz)
    const edge=min(level+.37*height,y+height*(.34+.14*sin(phase+a)))
    const base=min(edge-height*.31,level-.031)
    const norm=hypot(c,1.05,s)
    const g=m.point([x+dx,edge,z+dz],[(ca*c-sa*s)/norm,1.05/norm,(sa*c+ca*s)/norm],52,shade,j/n,.35)
    const h=m.point([x+dx*.77,base,z+dz*.77],[(ca*c-sa*s)*.86,.51,(sa*c+ca*s)*.86],52,shade*.89,j/n,.13)
    ends.push([g,h])
  }
  for(let j=0;j<n;j++){
    const [a,b]=ends[j], [c,d]=ends[(j+1)%n]
    m.tri(a,tip,c);m.cell(a,c,d,b)
  }
}
export function mossSeep(m,base,span,{path,groundY,random}){
 const begin=max(base,START),end=min(base+span,END)
 if(end-begin<.01)return 0
 const firstFace=m.m
 const R=random(578702+base*771),resolution=10,n=Math.ceil((end-begin)*9)
 const pose=(z,s)=>{
  const {x,width,level}=seepBed(z)
  const edge=abs(s)**3
  const notch=.058*sin(z*6.34+s*1.84)+.037*cos(z*3.83-s*3.56)+.022*sin(z*9.16+s*3.65)
  const d=max(2.56,x+s*width+edge*notch)
  const pause=1-.67*(firstPool(z)+secondPool(z))
  return [path(z)+d,level+pause*(.012*cos(z*3.61+s*4.55)+.006*sin(z*5.84+s*9.14)),z]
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
 for(const {x,z,radius,level} of seepEddyStones){
   if(z<begin||z>=end)continue
   const g=groundY(x,z),height=level-g+.114
   // The pale crown breaks the sheet; physical rim and sides descend
   // into the same submerged floor, not a separate floating pebble.
   if(height>.08&&height<.86)
     m.rock([x,g-.035,z],radius,height,radius*.80,26,.79,9,0,'outcrop')
 }
 const small=random(893471+base*2153),gravelBudget=max(0,13900-(m.m-firstFace)/3)
 for(const [mid,spread,skew] of [[268.9,1.53,-.17],[276.85,1.45,.26]]){
   if(mid<begin||mid>=end)continue
   const poolStart=m.m
   for(let j=0;j<94;j++){
     const z=mid+(small()-.5)*2*spread
     const u=skew+(small()-.5)*1.41
     const p=pose(z,u),g=groundY(p[0],p[2])
     const room=p[1]-g
     const r=(.023+small()**2*.089)*(1+.32*(1-abs(u)))
     if(room<r*.78+.048||room>.58)continue
     p[1]=g-.023
     const stretch=.73+small()*.52,height=r*(.57+small()*.22),yaw=small()*Math.PI,
       shade=.71+small()*.48,phase=small()*Math.PI*2
     // The clearer bed accepts more gravel samples; retain a bounded
     // triangle budget for both pools instead of piling on extra geometry.
     if((m.m-poolStart)/3+18>gravelBudget/2)continue
     rillPebble(m,p,r,stretch,height,yaw,shade,phase,groundY)
   }
 }
 return kept
}
export const seepOpticsGLSL=`
float rillPause(float terrainZ){
  float first=smoothstep(266.1,268.4,terrainZ)*(1.-smoothstep(270.05,272.5,terrainZ));
  float second=smoothstep(273.5,275.8,terrainZ)*(1.-smoothstep(277.95,280.22,terrainZ));
  return max(first,second);
}
float rillVee(vec2 here,vec2 centre,float radius,float salt){
  vec2 q=here-centre;
  // The negative-z current leaves oblique ripple arms on both sides.
  float reach=-q.y;
  if(reach<-.2||reach>1.34)return 0.;
  float bank=abs(q.x-.15*reach);
  float path=radius*.66+.38*max(0.,reach);
  float pair=1.-smoothstep(.015,.113,abs(bank-path));
  float trim=smoothstep(.022,.16,reach)*(1.-smoothstep(.61,1.30,reach));
  vec2 trace=vec2(abs(q.x)*4.1,reach*2.97-time*.54+salt);
  float riffle=smoothstep(.49,.793,n(trace)+.19*n(trace*2.87+.05));
  return pair*trim*riffle;
}
float seepSplit(vec2 plane){
  float ribbon=0.;
  ${seepEddyStones.map(({x,z,radius},i)=>`ribbon=max(ribbon,rillVee(plane,vec2(${x.toFixed(6)},${z.toFixed(6)}),${radius.toFixed(3)},${(.15+.19*i).toFixed(3)}));`).join('\n')}
  return ribbon;
}
float seepMovement(vec2 uv,float clear,float run){
  vec2 trace=vec2(uv.x*2.9+.17*sin(uv.y*2.3),uv.y*.88+time*.62);
  float flow=.58*n(trace)+.42*n(trace*vec2(2.12,1.12)+vec2(.052*time,.33*time));
  float lips=smoothstep(.50,.83,flow);
  return (.005+.042*lips+.34*run*lips)*clear*(1.-smoothstep(.48,.94,abs(uv.x)));
}
`
