// Long wet leaf-litter channels, not evenly graveled rectangles. Qualities
// vary along the compressed walking scene but the route height is fixed.
import {band,smooth,path,limit,floor} from './trail.js?v=7'
const qs=Object.freeze([
 [143,152,185,209,.52],[236.8,252,309,344,.83],[341,356,394,409,.56]
].map(Object.freeze))
export function treadAmount(z){
 return Math.max(...qs.map(([a,b,c,d,f])=>f*band(a,b,c,d,z)))
}
const profile=(z,d)=>.112*Math.sin(z*.81)+.076*Math.sin(2.72*z+d*.84)
export function treadOffset(d,z){
 return profile(z,d)*treadAmount(z)
}
const f=n=>Number(n).toFixed(4)
export const forestTreadGLSL=`
float treadAmount(float z){
  return max(${f(qs[0][4])}*smoothstep(${f(qs[0][0])},${f(qs[0][1])},z)*(1.-smoothstep(${f(qs[0][2])},${f(qs[0][3])},z)),
    max(${f(qs[1][4])}*smoothstep(${f(qs[1][0])},${f(qs[1][1])},z)*(1.-smoothstep(${f(qs[1][2])},${f(qs[1][3])},z)),
    ${f(qs[2][4])}*smoothstep(${f(qs[2][0])},${f(qs[2][1])},z)*(1.-smoothstep(${f(qs[2][2])},${f(qs[2][3])},z))));
}
float treadOffset(float d,float z){
  return treadAmount(z)*(.112*sin(z*.81)+.076*sin(2.72*z+d*.84));
}
`
// The exposed tops follow the visible earth, with a buried rib at either
// side. In the moss glade that avoids long flat chords spanning hollows.
function bend(points,t){
 const l=points.length-1,j=Math.min(l-1,Math.floor(l*t)),u=l*t-j
 const a=points[Math.max(0,j-1)],b=points[j],c=points[j+1],d=points[Math.min(l,j+2)]
 return b.map((v,i)=>(2*v+(-a[i]+c[i])*u+(2*a[i]-5*v+4*c[i]-d[i])*u*u+
   (-a[i]+3*v-3*c[i]+d[i])*u*u*u)*.5)
}
export function mossRootBands(points,radii,groundY,phase,compact=false){
 const fineRunner=!compact&&points.length>=5&&points[0][2]>274&&points[0][2]<320
 const total=compact?(points.length>=5?8:5):points.length>=5?(fineRunner?28:18):10,h=compact?5:8
 const out=[]
 for(let i=0;i<=total;i++){
   const t=i/total,p=bend(points,t),a=bend(points,Math.max(0,t-.025)),b=bend(points,Math.min(1,t+.025))
   const j=Math.min(points.length-2,Math.floor(t*(points.length-1))),u=t*(points.length-1)-j
   const r=radii[j]*(1-u)+radii[j+1]*u
   const run=Math.hypot(b[0]-a[0],b[2]-a[2])||1
   const vx=(b[2]-a[2])/run,vz=(a[0]-b[0])/run
   const w=r*(.99+.16*Math.sin(phase+t*13.1))+.018
   const cinch=fineRunner?.87+.13*Math.sin(phase*1.17+t*21.7):1
   const env=smooth(0,.142,t)*(1-smooth(.71,1,t))
   const above=Math.max(0,p[1]-groundY(p[0],p[2]))
   const loft=Math.min(.192,above*.48+r*(.99+.32*(1-t))+.019)*env
   const row=[]
   for(let k=0;k<=h;k++){
     const v=2*k/h-1,along=v*w*cinch*(1+.12*Math.sin(v*6.1+t*17+phase))
     const x=p[0]+along*vx,z=p[2]+along*vz,soil=groundY(x,z)
     const q=Math.abs(v+.091*Math.sin(t*12+phase)*(1-Math.abs(v)))
     const shape=fineRunner?Math.pow(Math.max(0,1-q*q),1.52):Math.pow(Math.max(0,1-q),1.49)
     let exposed=loft*shape*(.93+.18*Math.cos(v*8+t*17+phase))
     if(fineRunner)exposed*=.86+.19*Math.sin(t*25.8+phase*.81)+.11*Math.cos(t*41.2+phase)
     if(Math.abs(x-path(z))<limit(z)+.05)exposed=Math.min(exposed,.116,Math.max(0,floor(z)+.119-soil))
     row.push([x,soil-.047+exposed,z])
   }
   out.push(row)
 }
 return out
}
function mossRoot(m,points,radii,shade,groundY,phase,compact=false){
 const rows=mossRootBands(points,radii,groundY,phase,compact),N=rows[0].length
 for(let i=0;i<rows.length;i++)for(let j=0;j<N;j++){
   const p=rows[i][j],l=rows[i][Math.max(0,j-1)],r=rows[i][Math.min(j+1,N-1)]
   const before=rows[Math.max(i-1,0)][j],after=rows[Math.min(i+1,rows.length-1)][j]
   const a=r.map((v,k)=>v-l[k]),b=after.map((v,k)=>v-before[k])
   const n=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
   const d=(Math.hypot(...n)||1)*(n[1]<0?-1:1)
   const v=m.point(p,n.map(x=>x/d),31,shade*(.94+.083*Math.cos(j*.91+.37*i+phase))*(rows.length>20?1.07:1),phase+(j/(N-1))*.72,i*.113*(rows.length>20?18/(rows.length-1):1))
   if(j&&i)m.cell(v-N-1,v-N,v,v-1)
 }
 return rows
}
export const compactCedarRib=(m,p,r,c,ground,phase)=>mossRoot(m,p,r,c,ground,phase,true)
export function treadRoots(m,base,span,env,isWet){
 if(treadAmount(base+.01)+treadAmount(base+.5*span)+treadAmount(base+.99*span)<.01)return 0
 const {groundY,random}=env,R=random(632211+base*8803)
 const cache=m.R
 let roots=0
 m.R=R
 const at=(d,z,lift)=>[path(z)+d,groundY(path(z)+d,z)+lift,z]
 try{
 for(let z=base+.82+R();z<base+span-.6;z+=1.38+2.47*R()){
   const zone=treadAmount(z)
   if(zone<.21||(z>156.8&&z<165.5)||(z>262.9&&z<274.2)||R()<.26)continue
   const s=R()>.48?1:-1,k=.37+.42*R(),off=.63+.65*R()
   if(isWet(s*off,z,.45)||isWet(s*2.14,z-.22,.46))continue
   const hook=.23+.33*R(),anchor=at(s*(1.71+R()*.42),z-.36,-.16)
   const joint=at(s*off,z+.10,-.047)
   const tip=z+.50*R()+.26
   const reach=zone>.66?.03+.38*R():.47+.32*R()
   const bedding=z>275&&z<319
   const wood=(points,width,sides,shade)=>{
     if(bedding)mossRoot(m,points,width,shade,groundY,R()*11)
     else m.tube(points,width,31,sides,shade)
   }
   wood([anchor,at(s*off*1.17,z-.16,-.052),joint,
     at(s*reach,z+.31,-.060),at(s*(reach*.61-.17),tip,-.052)],
      [.15+.081*k,.12*k,.086*k,.034*k,.013],8,.72+.24*R())
   if(R()>.33){
     wood([joint,at(s*(off*.6+.25),z+hook,-.039),at(s*(off*.5+.22),z+hook+.36,-.052)],
      [.062*k,.035*k,.009],6,.68+.23*R())
   }
   for(let j=0;j<2;j++){
     const d=s*(.49+.38*R()),zz=z+(.14+j*.25)*R()-.21
     const a=.039+R()**1.65*.093
     if(!isWet(d,zz,.21))
       m.rock(at(d,zz,-a*.33),a,a*(.38+.48*R()),a*(.64+.56*R()),52,.62+.34*R(),6,0)
   }
   roots++
 }
 }finally{m.R=cache}
 return roots
}

// Keep the buttress where it joins the trunk. Past the first bend, fit
// the narrower runner to actual terrain samples, including below hollows.
export function groundGroveRunner(points,widths,groundY,spacing=.15){
 const p=points.slice(0,2),w=widths.slice(0,2)
 const last=points.length-1,joins=p.slice()
 for(let j=1;j<last;j++){
  const count=Math.max(3,Math.ceil(Math.hypot(points[j+1][0]-points[j][0],points[j+1][2]-points[j][2])/spacing))
  for(let k=1;k<=count;k++){
   const u=k/count,at=(j+u)/last,v=bend(points,at)
   const radius=widths[j]*(1-u)+widths[j+1]*u
   const [x,,z]=v,soil=groundY(x,z),d=Math.abs(x-path(z))
   const tuck=smooth(.79,1,at)
   const burial=.038+.031*smooth(.78,1.18,d)
   const run=Math.min(v[1],soil+radius*.43-burial-radius*tuck*1.84)
   const blend=smooth(.25,.47,at)
   v[1]=v[1]*(1-blend)+run*blend
   if(d<Math.max(1.34,limit(z)+.11))v[1]=Math.min(v[1],floor(z)+.11-radius*1.16)
   p.push(v);w.push(radius)
  }
  joins.push(p.at(-1))
 }
 return {points:p,widths:w,joins}
}

// Cedar fingers exposed near the compressed path are narrower and
// interrupted by earth. Preserve the trunk flare, joins and route; vary
// the exposed section's buried radius rather than applying a dark decal.
export function finishedGroveRunner(points,widths,groundY){
 const r=groundGroveRunner(points,widths,groundY)
 const long=Math.hypot(points[0][0]-points.at(-1)[0],points[0][2]-points.at(-1)[2])
 if(long<2.8)return r
 const phase=points[0][0]*.83+points[0][2]*1.19
 for(let j=2;j<r.points.length-1;j++){
   const p=r.points[j],d=Math.abs(p[0]-path(p[2]))
   const corridor=(1-smooth(.83,1.92,d))*smooth(1.8,4.7,j)
   if(corridor<.001)continue
   const wav=.5+.5*Math.sin(j*.91+phase)
   const radius=r.widths[j]*(1-corridor*(.17+.19*wav))
   r.widths[j]=radius
   const g=groundY(p[0],p[2])
   const inset=.012+.012*wav
   const top=(radius*.73+.012)*(1-.21*wav)
   const center=Math.min(p[1],g+top-radius-inset,
       floor(p[2])+.115-radius)
   p[1]=p[1]*(1-corridor)+center*corridor
   if(d<limit(p[2])+.02)p[1]=Math.min(p[1],g+radius-.018,floor(p[2])+.115-radius)
 }
 return r
}
