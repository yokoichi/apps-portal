// Localized outcrops on the unpaved ascent. The rock crown starts in
// the underlying earth and rises on the outside of the playable tread.
const ROOT=31,STONE=35
const {sin,cos,abs,min,max,hypot,PI}=Math
const TAU=Math.PI*2
const layout=[
 [445.84,-3.50,1.28,2.3,.63,-.33],
 [458.4,3.80,1.42,2.38,1.22,.67],[462.4,4.33,1.56,2.71,.82,.56],
 [480.78,-3.09,1.19,2.36,1.22,-.36],[484.72,-3.82,1.26,2.85,.88,-.71],
 [498.4,3.46,1.21,2.24,1.16,.63],[501.78,4.24,1.53,2.58,1.38,.28],
 [511.68,-3.30,1.26,2.15,1.22,-.44],[515.70,-3.76,1.31,2.37,1.02,-.08],
 [525.99,3.11,1.20,2.28,.91,.45],[529.8,3.73,1.49,3.17,.79,.38],
 [536.79,-3.43,1.17,2.04,.54,.34]
]
export const scrambleRootSites=[
 [453.53,1.67,4.65,.197,-.39],[469.3,-1.59,4.31,.244,.36],
 [482.1,1.71,4.14,.232,.45],[493.2,-1.79,4.42,.203,.72],
 [508.6,1.49,3.53,.247,-.57],[523.1,-1.59,3.02,.202,.87],[531.3,1.61,3.14,.185,.41]
]
const normalized=(a,b,c)=>{const d=hypot(a,b,c)||1;return[a/d,b/d,c/d]}
const dir=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
const cross=(a,b)=>normalized(a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0])
export function scrambleRibs(m,base,span,{path,floor,limit,groundY,random}){
  if(base+span<441||base>539)return
  const R=random(88973+Math.floor(base*113)),N=23
  const profiles=[[.92,-.31],[1.,-.16],[1.02,-.04],[.947,.19],[.87,.32],[.63,.42],[.35,.49],[.014,.57]]
  for(const [z,d,rx,rz,up,yaw] of layout){
    if(z<base||z>=base+span)continue
    const x0=path(z)+d,c=cos(yaw),s=sin(yaw),field=[]
    const seat=groundY(x0,z),weather=sin(z*.327+yaw*3.1)
    const sign=Math.sign(d)
    for(let j=0;j<profiles.length;j++){
      const [r,y]=profiles[j],t=j/(profiles.length-1),row=[]
      for(let k=0;k<N;k++){
        const a=k/N*TAU
        if(z>535||z===515.70){
          // Preserve the summit shoulder and an occupied mature tree pocket.
          const scar=.14*sin(a*3.3+z*.019)+.091*cos(a*7.+z*.047)
          const x=r*sin(a)*rx*(1+scar),Z=r*cos(a)*rz*(1+scar)
          const zz=z+s*x+c*Z
          const xx=x0+c*x-s*Z+.092*sin(j*.86+a)
          const D=xx-path(zz),pad=limit(zz)+1.00
          const X=abs(D)<pad?path(zz)+sign*pad:xx
          const h=groundY(X,zz),Y=h+up*y+(j<3?.065:.112)*cos(a*4.6+j*.88)
          row.push([X,j<2?min(Y,h-.12+.028*j):Y,zz])
          continue
        }
        // Separate broad bedding facets from much smaller chipped edges.
        // The face towards the tread wears back instead of overhanging.
        const scar=.137*sin(a*3+z*.019)+.083*cos(a*6.+z*.047)
        const torn=sin(a*2+z*.091+.78)*.132+cos(a*4-weather*2.)*.047
        const slab=1.+torn*(.44+.56*t)+scar
        const x=r*sin(a)*rx*slab,Z=r*cos(a)*rz*(slab+.067*sin(a*2+1.1))
        let zz=z+s*x+c*Z+t*t*rz*(.12+.15*weather)
        let xx=x0+c*x-s*Z+sign*t*t*rx*(.18+.08*weather)
        let D=xx-path(zz),pad=limit(zz)+1.00
        if(abs(D)<pad){D=sign*pad;xx=path(zz)+D}
        const h=groundY(xx,zz)
        const lithology=up*.184*(.70+.30*weather)*sin(a*2.0+z*.218)*sin(PI*t)
        const fold=up*(.11*cos(a*3.3+j*.70)+.040*sin(a*8.4+j*.51))*(1.-.62*t)
        const lean=.13+.11*weather
        let Y=h+(seat-h)*max(0.,t-.34)*.61+up*y*(1.+lean)+lithology+fold
        if(j<2)Y=min(Y,h-.142+.029*j)
        if(j===2)Y=min(Y,h+.032+up*.045)
        row.push([xx,Y,zz])
      }
      field.push(row)
    }
    for(let j=0;j<profiles.length;j++)for(let k=0;k<N;k++){
      const p=field[j][k],a=dir(field[j][(k+1)%N],field[j][(k+N-1)%N])
      const b=dir(field[min(j+1,profiles.length-1)][k],field[max(0,j-1)][k])
      const n=cross(a,b),uv=k/N
      const v=m.point(p,n,STONE,.78+.19*sin(k*.917+j*.43+z*.173),uv,j/(profiles.length-1))
      if(j){
        const next=k===N-1?v-k:v+1
        m.cell(v-N,next-N,next,v)
      }
      if(j>=4&&j<=6&&n[1]>.36&&R()>.61){
        // Leave a broken cliff crown: tiny tufts follow the rock and
        // no large fern rises unsupported from a guessed summit plane.
        const w=.031+R()*.047,normal=n
        // Delay tufts until the ring is complete so its indices stay contiguous.
        ;(field.tufts??=[]).push([[p[0]+.003*n[0],p[1]+.004*n[1],p[2]+.003*n[2]],normal,w,.71+.18*R(),Math.round(R()*43525)])
      }
    }
    for(const t of field.tufts||[])m.tuft(...t)
  }
  for(const site of scrambleRootSites){
    const [z]=site
    if(z<base||z>=base+span)continue
    for(const strip of buriedRoots(site,{path,limit,groundY,floor}))writeBuriedRoot(m,strip,z)
  }
}
const lanes=10
const clamp=(x,a,b)=>max(a,min(b,x))
const envelope=(lo,hi,x)=>{const t=clamp((x-lo)/(hi-lo),0,1);return t*t*(3-2*t)}
export function buriedRoots([z,d,l,root,tilt],{path,limit,groundY,floor=()=>Infinity}){
 const sign=Math.sign(d)
 const at=(t)=>{
   const zz=z+t*l*.74+sin(t*2.41)*.78
   return [path(zz)+d*(1-t)-.82*sign*t+tilt*sin(3.1*t),zz]
 }
 function layer(axis,count,radius,phase){
   const rows=[]
   for(let i=0;i<=count;i++){
     const t=i/count,p=axis(t),b=axis(min(1,t+.019)),a=axis(max(0,t-.019))
     const len=hypot(b[0]-a[0],b[1]-a[1])||1,ux=(b[1]-a[1])/len,uz=(a[0]-b[0])/len
     const spread=radius*((1-t)**.82+.15)*(1+.16*sin(phase+t*21))
     const taper=envelope(0,.16,t)*(1-envelope(.78,1,t)),row=[]
     for(let j=0;j<=lanes;j++){
       const a=j/lanes*TAU,n=cos(a),h=sin(a)
       const side=n*spread*(1.00+.096*sin(a*5+t*11+phase))
       const x=p[0]+ux*side,zz=p[1]+uz*side,y=groundY(x,zz)
       const rib=1+.096*cos(t*16+a*3+phase)+.053*sin(t*13-a*7)
       let top=rib*spread*.91*max(0,h)*taper
       const inset=abs(x-path(zz))<limit(zz)+.105
       if(inset)top=min(top,.072,max(0,floor(zz)+.105-y))
       const lower=spread*.68*min(0,h)
       row.push([x,y+top+lower-.024,zz])
     }
     rows.push(row)
   }
   return rows
 }
 const strips=[layer(at,22,root,z*.541)]
 for(let j=0;j<=1;j++){
   const anchor=.28+j*.306,a=at(anchor)
   const fork=t=>[a[0]+sign*(.92+j*.165)*t+.097*sin(t*2.8)*sign,a[1]+(j?.77:-.81)*t+sin(t*1.5)*.157]
   strips.push(layer(fork,12,root*(j?.51:.62),z*.36+j))
 }
 return strips
}
function writeBuriedRoot(m,rows,seed){
 const width=lanes+1,last=rows.length-1
 for(let i=0;i<rows.length;i++)for(let k=0;k<=lanes;k++){
   const p=rows[i][k],a=dir(rows[i][(k+1)%lanes],rows[i][(k+lanes-1)%lanes])
   const b=dir(rows[min(i+1,last)][k],rows[max(0,i-1)][k])
   const n=cross(a,b)
   const u=seed*.07611+k/(width-1)
   const v=m.point(p,n,ROOT,.84+.095*cos(seed+.41*k+.43*i),u,i*.16)
   if(i&&k)m.cell(v-width-1,v-width,v,v-1)
 }
}
