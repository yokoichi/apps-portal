// Small physical debris and attached remnant branches at Taikoiwa.
// Everything here is below or well away from the existing walkable line.
const {sin,cos,min,max,hypot,abs}=Math
const TAU=2*Math.PI, WEATHERED=72, QUARTZ=66, SNAG=37, WOOD=53
const blend=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
const move=([x,y,z],a,b,c)=>[x+a,y+b,z+c]
const norm=(x,y,z)=>{const d=hypot(x,y,z)||1;return [x/d,y/d,z/d]}
const sub=(a,b)=>a.map((v,i)=>v-b[i])
const cross=(a,b)=>norm(a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0])
export const graniteLedges=[
  [-2.62,550.48,.37],[-3.08,550.91,.59],[-4.17,551.19,.48],
  [-4.38,552.17,.50],[-4.23,553.25,.40],[-3.67,553.96,.57],
  [2.43,550.46,.34],[3.00,551.68,.61],[2.58,553.44,.80],[4.02,551.39,.57],
]
export function summitChips(m,{path,limit,groundY,shelfTop,random}){
 const R=random(628153),support=(x,z)=>max(groundY(x,z),shelfTop(x,z))
 let count=0
 for(const [d,at,spread] of graniteLedges)for(let i=0;i<13;i++){
   const turn=R()*TAU,dst=R()**.86*spread
   const z=at+dst*sin(turn),x=path(z)+d+dst*cos(turn)
   const r=.031+R()**2.34*.122
   if(abs(x-path(z))<limit(z)+r*1.95+.32||!Number.isFinite(shelfTop(x,z)))continue
   const y=support(x,z),r1=r*(.52+.47*R()),h=r*(.19+.35*R())
   const sides=5+(i%3===2?1:0),rim=[]
   const F=TAU*R(),dark=.72+.22*R(),k=i%5===4?QUARTZ:WEATHERED
   for(let s=0;s<sides;s++){
     const w=F+s*TAU/sides,L=.76+.34*R()
     const a=x+L*r*cos(w),b=z+L*r1*sin(w),seat=support(a,b)
     if(!Number.isFinite(seat)||abs(seat-y)>max(.036,r*.64)){
       rim.length=0
       break
     }
     rim.push([a,seat,b,w,.055+.130*R()])
   }
   if(!rim.length)continue
   const crown=m.point([x+.062*r,y+h,z-.19*r1],[0,1,0],k,dark,.48,.89)
   const ring=rim.map(([x,y,z,w,v])=>[
     m.point([x,y+h*v,z],norm(cos(w),.92,sin(w)),k,dark*.97,w/TAU,.55),
     m.point([x,y-.024,z],norm(cos(w),.22,sin(w)),k,dark*.88,w/TAU,.17)])
   for(let j=0;j<sides;j++){
     const [a,b]=ring[j],[c,d]=ring[(j+1)%sides]
     m.tri(a,crown,c);m.cell(a,c,d,b)
   }
   count++
 }
 return count
}

function exposedCap(m,p,direction,radius,j){
  const N=norm(...direction),A=cross(N,abs(N[1])>.83?[0,0,1]:[0,1,0]),B=cross(N,A)
  const i=m.point(move(p,N[0]*.021,N[1]*.021,N[2]*.021),N,WOOD,.76,.5,.03)
  const ring=[]
  for(let a=0;a<10;a++){
    const phi=a*TAU/10,R=radius*(.82+.21*sin(a*2.9+j))
    const err=radius*.49*cos(a*2.82+j*3.15)
    const pt=p.map((v,b)=>v+R*(cos(phi)*A[b]+sin(phi)*B[b])+err*N[b])
    ring.push(m.point(pt,N,WOOD,.73+.14*sin(a*3.4+j),a/9,.91))
  }
  for(let a=0;a<10;a++)m.tri(i,ring[a],ring[(a+1)%10])
}
export function summitRemnants(m,{path,groundY}){
 // The nearer snag is a separate small Blender mesh, lazy-loaded by the renderer.
 for(const [i,d,z,long,lean,fan] of [[1,-12.4,566.3,7.1,.39,.77]]){
   const x=path(z)+d,y=groundY(x,z)
   const p=[x,y-.28,z]
   const trunk=[p,move(p,lean*.12,long*.20,.09),move(p,-.11,long*.42,.36),
     move(p,lean*.54,long*.65,.34),move(p,lean*.91,long*.87,.06),move(p,lean*1.19,long,.08)]
   const sizes=[.32,.291,.242,.172,.104,.054]
   m.tube(trunk,sizes,SNAG,14,.86-i*.057,0,541+i*.128,true)
   exposedCap(m,trunk.at(-1),sub(trunk.at(-1),trunk.at(-2)),sizes.at(-1)*.81,i)
   for(let j=0;j<4;j++){
     if(j===2&&i===1)continue
     const k=1+Math.round(j*.77),a=trunk[k],b=trunk[k+1]
     const foot=blend(a,b,.22+.10*sin(j*2.94)),side=j%2?-1:1
     const elbow=move(foot,side*(.41+j*.09)*fan,long*(.075+.011*j),.25*side)
     const join=move(elbow,side*.29*fan,.30+j*.07,.062*side)
     const tip=move(join,side*(.44-.071*j)*fan,.22+j*.041,.17*side-.041*j)
     const r=(.101-j*.011)*fan
     m.tube([foot,elbow,join,tip],[r,r*.62,r*.39,.023],SNAG,9,.84,0,.41*i+j*.52)
     exposedCap(m,tip,sub(tip,join),.016,i+j*3)
     if(j%2===1){
       const root=blend(elbow,join,.62),end=move(root,side*.21,.42+.21*i,.12*side)
       m.tube([root,blend(root,end,.56),end],[.036,.025,.009],SNAG,6,.82,0,.018*i+j*.19)
     }
   }
 }
}
