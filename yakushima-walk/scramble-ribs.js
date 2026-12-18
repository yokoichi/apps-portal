// Localized outcrops on the unpaved ascent. The rock crown starts in
// the underlying earth and rises on the outside of the playable tread.
const ROOT=31,STONE=35
const {sin,cos,abs,min,max,hypot}=Math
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
const roots=[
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
    for(let j=0;j<profiles.length;j++){
      const [r,y]=profiles[j],row=[]
      for(let k=0;k<N;k++){
        const a=k/N*TAU
        const scar=.14*sin(a*3.3+z*.019)+.091*cos(a*7.+z*.047)
        const x=r*sin(a)*rx*(1+scar),Z=r*cos(a)*rz*(1+scar)
        let zz=z+s*x+c*Z
        let xx=x0+c*x-s*Z+.092*sin(j*.86+a)
        let D=xx-path(zz),pad=limit(zz)+1.00
        if(abs(D)<pad){D=Math.sign(d)*pad;xx=path(zz)+D}
        const h=groundY(xx,zz)
        let Y=h+up*y+(j<3?.065:.112)*cos(a*4.6+j*.88)
        if(j<2)Y=min(Y,h-.12+.028*j)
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
  for(const [z,d,l,root,tilt] of roots){
    if(z<base||z>=base+span)continue
    const sign=Math.sign(d)
    const at=(t,s=0)=>{const zz=z+t*l*.74+sin(t*2.41)*.78+s
      const dd=d*(1-t)-.82*sign*t+tilt*sin(3.1*t),x=path(zz)+dd
      return [x,groundY(x,zz),zz,dd]}
    const P=[],radii=[]
    for(let i=0;i<=13;i++){
      const t=i/13,[x,h,z,d]=at(t)
      const w=root*(1.-t)**1.08+.013,inner=abs(d)<limit(z)+.19
      const r=inner?min(w,.079):w
      P.push([x,h-(inner?.035:.055)+.12*sin(t*3.141593)*(inner?.03:.66),z]);radii.push(r)
    }
    m.tube(P,radii,ROOT,8,.82,0,z*.0761)
    for(let j=0;j<=1;j++){
      const k=4+j*4,q=P[k],a=-.44+j*.89
      const x=q[0]+sign*(.81+j*.11),zz=q[2]+a
      const X=x+sign*.32,Z=zz+a*.33
      m.tube([q,[x,groundY(x,zz)-.041,zz],[X,groundY(X,Z)-.103,Z]], [.061,.034,.013],ROOT,6,.80,0,1.4)
    }
  }
}
