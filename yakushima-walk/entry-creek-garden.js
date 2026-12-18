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
