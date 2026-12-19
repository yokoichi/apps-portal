// Real pinnae and curved leathery leaves beside the entrance footway.
// Separate axes support every leaf, so cameras looking back see structure,
// not cutouts perpendicular to the player. This touches no water or trail.
const {sin,cos,PI,hypot,abs,max,min}=Math
const TAU=2*PI
const mix=(a,b,t)=>a+(b-a)*t
const lerp=(a,b,t)=>a.map((x,i)=>mix(x,b[i],t))
const norm=(x,y,z)=>{const d=hypot(x,y,z)||1;return [x/d,y/d,z/d]}
const STEM=51,LEAF=54,FERN=58
export const creekSpecimens=Object.freeze([
 // positions along the accessible bank, chosen for crossing silhouettes
 [2.35,1.92,1.06,1,1.49], [3.46,2.66,.84,0,.51],
 [5.24,-1.80,.97,1,2.31], [7.88,2.03,1.03,1,.37],
 [9.66,2.53,.88,0,1.92], [12.22,2.28,1.18,1,3.34],
 [15.66,-1.84,1.05,1,3.20], [19.44,2.21,.95,0,1.17],
 [23.78,-1.77,.91,1,-.23],[27.24,2.14,1.02,1,3.19]
].map(Object.freeze))
const widthProfile=[.055,.62,1,.88,.48,.057]
function lamina(m,start,tip,width,bend,shade,mat,seed,allowed){
 const a=tip[0]-start[0],b=tip[2]-start[2],h=hypot(a,b)||1
 const tx=b/h,tz=-a/h,length=hypot(a,tip[1]-start[1],b)
 if(!allowed(...start)||!allowed(...tip)||length<.02)return false
 const grid=[]
 const detail=5,rev=Math.sin(seed*7.5)
 for(let j=0;j<widthProfile.length;j++){
  const t=j/(widthProfile.length-1),c=lerp(start,tip,t),w=widthProfile[j]*width
  c[1]+=sin(t*PI)*bend
  const row=[]
  for(let i=0;i<detail;i++){
   const f=i/(detail-1)*2-1
   const xx=c[0]+f*tx*w,zz=c[2]+f*tz*w,yy=c[1]+width*(.37*(1.-f*f)+.12*rev*f)*sin(t*PI)
   if(!allowed(xx,yy,zz))return false
   const tangent=(tip[1]-start[1]+PI*cos(t*PI)*bend)/length
   const side=sin(t*PI)*(.65*f-.12*rev)
   const n=norm(-tangent*a/h+tx*side,1,-tangent*b/h+tz*side)
   row.push([[xx,yy,zz],n,shade*(.91+.18*t+.06*rev),i/(detail-1),t])
  }
  grid.push(row)
 }
 for(let j=0;j<grid.length;j++)for(let i=0;i<detail;i++){
  const [p,n,k,u,v]=grid[j][i],id=m.point(p,n,mat,k,u,v)
  if(i&&j)m.cell(id-detail-1,id-detail,id,id-1)
 }
 return true
}
export function packCreekGarden(m,base,span,{path,limit,groundY,wetBank,random}){
 if(base<0||base>span)return
 for(const [z,d,k,kind,turn] of creekSpecimens){
  if(z<base||z>=base+span)continue
  const x=path(z)+d,g=groundY(x,z)
  const world=(s,a,h)=>[x+s*cos(a),g+h,z+s*sin(a)]
  const allowed=(xx,y,zz)=>{
   const dx=xx-path(zz)
   return abs(dx)>limit(zz)+.38&&(!wetBank(dx,zz,.05)||y>g+.19)&&y>groundY(xx,zz)-.17
  }
  if(wetBank(d,z,.065))continue
  const R=random(Math.floor(25371+z*19593)),tint=.66+.23*R()
  if(kind===0){
   // A fern's low outer pinnae hang down, younger middle fronds arc up.
   for(let j=0;j<5;j++){
    const a=turn+j*TAU/5+.19*(R()-.5),len=k*(.83+.33*R()),rise=k*(.48+.19*R())
    const curve=t=>world(len*(t*.83+.17*t*t),a+.16*sin(t*2.1),
      -.075+rise*sin(PI*.82*t)+.048*t)
    const nodes=Array.from({length:10},(_,i)=>curve(i/9))
    if(nodes.slice(1).some(p=>!allowed(...p)))continue
    m.tube(nodes,nodes.map((p,i)=>(1-i/10)*k*.013+.0023),STEM,5,tint,0,j*.52)
    for(let i=0;i<8;i++){
     const s=(i+1)/9,b=curve(s)
     const length=len*(.08+.23*sin(PI*s**.69))*(1-.25*s)
     for(const side of [-1,1]){
      const ang=a+side*(1.05-.50*s)+.11*(R()-.5)
      const tip=[b[0]+cos(ang)*length,b[1]+length*(.15+.15*R())-.076*s,b[2]+sin(ang)*length]
      lamina(m,b,tip,length*(.134+.065*R()),length*.10,tint+.095*R(),FERN,a+s,allowed)
     }
    }
   }
  }else{
   const stem=[x,g-.087,z]
   for(let j=0;j<4;j++){
    const a=turn+j*2.38+.37*(R()-.5),len=k*(.36+.48*R()),rise=k*(.81+.64*R())
    const P=[stem,world(len*.21,a,rise*.46),world(len*.54,a+.24,rise*.85),world(len,a+.18,rise)]
    if(P.slice(1).some(q=>!allowed(...q)))continue
    m.tube(P,[.024*k,.024*k,.015*k,.005*k],STEM,6,tint,0,j*.57)
    for(let i=0;i<8;i++){
       const t=.25+.75*i/7,segment=Math.min(2,Math.floor(t*3)),b=lerp(P[segment],P[segment+1],t*3-segment)
       const phi=a+(i%2?1:-1)*(1.01+.69*R()),reach=k*(.15+.16*R())
       const q=[b[0]+cos(phi)*reach*.18,b[1]+.017,b[2]+sin(phi)*reach*.18]
       const e=[b[0]+cos(phi)*reach,b[1]+reach*(-.21+.47*R()),b[2]+sin(phi)*reach]
       if(lamina(m,q,e,reach*(.225+.075*R()),reach*.12,tint+.13*R(),LEAF,a+t,allowed)){
        m.tube([b,q],[.005*k,.003*k],STEM,5,tint,0,i*.49)
       }
    }
   }
  }
 }
}

// A pair of native-like forms on the dry bank: young leathery leaves
// and a low arch of narrow divided fronds. Packed into the existing
// route tile; no new file or asset request is needed at startup.
export const entryBankSites=Object.freeze([[4.67,1.90,.94,5.23,1],[10.55,1.70,.83,1.26,0],
 [17.72,1.92,1.11,4.73,1]].map(Object.freeze))
const add=(a,b)=>a.map((v,i)=>v+b[i])
const sub=(a,b)=>a.map((v,i)=>v-b[i])
const scale=(p,a)=>p.map(x=>x*a)
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const bankLeafProfile=[.025,.58,.95,1.,.763,.481,.021]

function bankBlade(m,start,tip,w,curve,tint,kind,phase,allowed){
 if(!allowed(start)||!allowed(tip))return false
 const d=sub(tip,start),along=norm(...d),u=norm(d[2],0,-d[0]),P=[]
 const N=3,rows=kind===FERN?5:7
 for(let j=0;j<rows;j++){
  const row=[],t=j/(rows-1),s=sin(PI*t),at=lerp(start,tip,t)
  const outline=kind===FERN?max(.018,s**.70)*(1.-.31*t):bankLeafProfile[j]
  at[1]+=curve*s
  for(let k=0;k<N;k++){
   const f=-1+2*k/(N-1),edge=abs(f)
   const widths=outline*(1.+(kind===FERN?.11:.06)*sin(t*24.+phase)*edge)
   const p=add(at,scale(u,f*w*widths))
   const fold=(1-f*f)*w*.36+f*w*.23*sin(phase+4.28*t)
   const shake=.083*w*sin((t*20.+phase))*edge
   p[1]+=(fold+shake)*s
   if(!allowed(p))return false
   row.push(p)
  }
  P.push(row)
 }
 for(let j=0;j<rows;j++)for(let k=0;k<N;k++){
  const q=P[j][k],a=sub(P[j][Math.min(N-1,k+1)],P[j][Math.max(0,k-1)])
  const b=sub(P[Math.min(j+1,rows-1)][k],P[Math.max(0,j-1)][k])
  const n=norm(...cross(b,a))
  const i=m.point(q,n,kind,tint*(.90+.18*j/(rows-1)+.076*sin(phase+k*.35)),k/(N-1),j/(rows-1))
  if(j&&k)m.cell(i-N-1,i-N,i,i-1)
 }
 return true
}

export function packEntryBankPlants(m,base,span,{path,groundY,limit,wetBank}){
 if(base>0||base+span<4.6)return
 for(const [z,d,k,turn,broad] of entryBankSites){
  if(z<base||z>=base+span||wetBank(d,z,.09))continue
  const x=path(z)+d,g=groundY(x,z),S=[x,g-.16,z]
  const allowed=([x,y,z])=>x-path(z)>Math.max(1.09,limit(z)+.56)
    &&!wetBank(x-path(z),z,.09)&&y>groundY(x,z)-.09
  for(let j=0;j<(broad?4:5);j++){
   const angle=turn+(broad?2.39:TAU/5)*j
   const width=k*(.52+.19*sin(1.72*j+z))
   const height=k*(.93+.32*cos(j*.81+z))
   const arc=t=>{
    const swivel=angle+.31*sin(t*2.49+j*.274)
    const lift=broad?height*(1.96*t-1.09*t*t):height*(.96*sin(t*PI*.73)-.028*t)
    const reach=width*(broad?t*t*.78+.22*t:t**1.19)
    return [x+reach*cos(swivel),g-.11+lift,z+reach*sin(swivel)]
   }
   const stem=Array.from({length:9},(_,i)=>i===0?S:arc(i/8))
   if(stem.slice(2).some(p=>!allowed(p)))continue
   m.tube(stem,stem.map((_,i)=>.003+.014*(1-i/9)),STEM,5,.69+.084*sin(j*.63+z),0,j+z*.276)
   for(let q=2;q<8;q++){
    const t=(q+.03*sin(j*5+q))/8,a=arc(t),shift=(j+q)*2.318
    for(const side of broad?[(q+j)%2?1:-1]:[-1,1]){
     const len=k*(broad?.17+.146*sin(PI*t):.063+.175*sin(PI*t**.71))
     const phi=angle+side*(1.33-.54*t)+.21*sin(shift+.61*side)
     const lift=k*(broad?.115*sin(shift)+.073:-.044+sin(shift)*.042)
     const tip=add(a,[len*cos(phi),lift,len*sin(phi)])
     const start=lerp(a,tip,broad?.14:.05)
     const colour=(broad?.76:.73)+.15*sin(shift)+.056*cos(2.9*q)
     const w=len*(broad?.242+.031*sin(shift):.123+.015*cos(shift))
     if(bankBlade(m,start,tip,w,len*.139,colour,broad?LEAF:FERN,shift,allowed)){
      m.tube([a,start],[.0045,.0028],STEM,4,.69,0,q*1.36+j)
     }
    }
   }
  }
 }
}
